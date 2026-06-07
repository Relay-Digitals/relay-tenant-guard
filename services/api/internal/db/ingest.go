package db

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
)

// HeartbeatParams is the runtime sample reported by a monitoring agent.
type HeartbeatParams struct {
	Key       string // agent key (X-Relay-Key), matched against tenants.agent_key
	MachineID string // machine id the agent observed on its host
	Version   string // running app version (optional; "" keeps current)
	IP        string // current public/host IP (optional; "" keeps current)
	Status    string // agent-asserted status (optional; "" => online)
	CPU       int32
	RAM       int32
	Disk      int32
}

// HeartbeatResult is the outcome of applying a heartbeat.
type HeartbeatResult struct {
	TenantID    string
	App         string
	ClientPT    string
	Integrity   string // ok | mismatch | clone
	Maintenance bool   // tenant is in maintenance — agent should show the screen
	Status      string // resulting tenant status
	CloneNew    bool   // a clone was newly detected on this heartbeat (alert raised)
}

// DecideIntegrity is the pure clone/mismatch decision used by ApplyHeartbeat.
//
//	registered    = tenants.fp_machine (the machine the license was issued for)
//	lastActual    = actual_machine_id previously reported ("" if never)
//	reported      = machineId on THIS heartbeat
//
// Rules:
//   - reported == registered                         => "ok"
//   - reported != registered, and a *different*       => "clone"
//     non-empty machine id was previously reported
//     (two distinct machines using one key)
//   - reported != registered otherwise               => "mismatch"
func DecideIntegrity(registered, lastActual, reported string) string {
	if reported == "" {
		// Agent did not report a machine id: can't prove a clone, keep mismatch
		// only if we already know it diverged, else treat as ok.
		if lastActual != "" && lastActual != registered {
			return "mismatch"
		}
		return "ok"
	}
	if reported == registered {
		return "ok"
	}
	// reported diverges from the registered fingerprint.
	if lastActual != "" && lastActual != reported && lastActual != registered {
		// A second, distinct machine id has now used the same key => clone.
		return "clone"
	}
	return "mismatch"
}

// GetTenantByAgentKey loads a tenant by its agent key (heartbeat credential).
func (q *Queries) GetTenantByAgentKey(ctx context.Context, key string) (Tenant, error) {
	row := q.pool.QueryRow(ctx,
		`SELECT `+tenantCols+` FROM tenants t JOIN clients c ON c.id=t.client_id
		 WHERE t.agent_key=$1`, key)
	t, err := scanTenant(row)
	if errors.Is(err, pgx.ErrNoRows) {
		return Tenant{}, ErrNotFound
	}
	return t, err
}

// ApplyHeartbeat finds the tenant by key, records the runtime sample, computes
// integrity, and (on a newly-detected clone) raises a critical alert — all in
// one transaction. Returns ErrNotFound if the key is unknown.
func (q *Queries) ApplyHeartbeat(ctx context.Context, p HeartbeatParams) (HeartbeatResult, error) {
	var res HeartbeatResult

	tx, err := q.pool.Begin(ctx)
	if err != nil {
		return res, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	// Load the current identity row, locking it so two concurrent heartbeats for
	// the same key serialize (so a true clone race is observed, not lost).
	var (
		tenantID, app, clientPT, registered, status string
		lastActual                                   *string
		maintenance                                  bool
		prevIntegrity                                string
	)
	err = tx.QueryRow(ctx,
		`SELECT t.id, t.app, c.pt, t.fp_machine, t.status, t.actual_machine_id,
		        t.maintenance, t.integrity
		   FROM tenants t JOIN clients c ON c.id=t.client_id
		  WHERE t.agent_key=$1
		  FOR UPDATE OF t`, p.Key).
		Scan(&tenantID, &app, &clientPT, &registered, &status, &lastActual, &maintenance, &prevIntegrity)
	if errors.Is(err, pgx.ErrNoRows) {
		return res, ErrNotFound
	}
	if err != nil {
		return res, err
	}

	last := ""
	if lastActual != nil {
		last = *lastActual
	}
	integrity := DecideIntegrity(registered, last, p.MachineID)

	// Resulting status: maintenance always wins; otherwise the agent's asserted
	// status, defaulting to online.
	newStatus := "online"
	if p.Status != "" {
		newStatus = p.Status
	}
	if maintenance {
		newStatus = "maintenance"
	}

	// fp_cur_machine surfaces the divergent machine id to the console (clone view).
	var fpCurMachine any
	if integrity == "ok" {
		fpCurMachine = nil
	} else if p.MachineID != "" {
		fpCurMachine = p.MachineID
	} else {
		fpCurMachine = nil
	}

	if _, err := tx.Exec(ctx, `
		UPDATE tenants SET
			cpu               = $2,
			ram               = $3,
			disk              = $4,
			version           = COALESCE(NULLIF($5,''), version),
			ip                = COALESCE(NULLIF($6,''), ip),
			fp_cur_ip         = COALESCE(NULLIF($6,''), fp_cur_ip),
			actual_machine_id = NULLIF($7,''),
			fp_cur_machine    = $8,
			integrity         = $9,
			status            = $10,
			last_heartbeat_at = now(),
			last_beat         = 'baru saja'
		WHERE id = $1`,
		tenantID, p.CPU, p.RAM, p.Disk, p.Version, p.IP, p.MachineID, fpCurMachine, integrity, newStatus,
	); err != nil {
		return res, err
	}

	// Raise a critical integrity alert only on a fresh clone transition.
	cloneNew := integrity == "clone" && prevIntegrity != "clone"
	if cloneNew {
		if _, err := tx.Exec(ctx,
			`INSERT INTO alerts (type,severity,inst,pt,message,rel_time,sort_key)
			 VALUES ('clone','critical',$1,$2,$3,'baru saja',0)`,
			app, clientPT,
			"Clone terdeteksi: "+app+" — mesin berbeda memakai lisensi yang sama ("+p.MachineID+")",
		); err != nil {
			return res, err
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return res, err
	}

	res = HeartbeatResult{
		TenantID: tenantID, App: app, ClientPT: clientPT,
		Integrity: integrity, Maintenance: maintenance, Status: newStatus, CloneNew: cloneNew,
	}
	return res, nil
}

// SweepStaleTenants marks tenants offline when their last heartbeat is older
// than staleSeconds. It NEVER touches rows that have never reported
// (last_heartbeat_at IS NULL) — so authored seed/demo data is preserved — nor
// tenants currently in maintenance. Returns the number of rows flipped.
func (q *Queries) SweepStaleTenants(ctx context.Context, staleSeconds int) (int64, error) {
	tag, err := q.pool.Exec(ctx, `
		UPDATE tenants
		   SET status = 'offline',
		       cpu = 0, ram = 0,
		       last_beat = 'tidak ada sinyal'
		 WHERE last_heartbeat_at IS NOT NULL
		   AND maintenance = false
		   AND status <> 'offline'
		   AND last_heartbeat_at < now() - make_interval(secs => $1)`,
		staleSeconds)
	if err != nil {
		return 0, err
	}
	return tag.RowsAffected(), nil
}
