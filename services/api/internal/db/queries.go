package db

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// ErrNotFound is returned when a single-row query matches nothing.
var ErrNotFound = errors.New("not found")

// Queries is the data-access façade over a pgx pool.
type Queries struct {
	pool *pgxpool.Pool
}

// New constructs a Queries bound to the given pool.
func New(pool *pgxpool.Pool) *Queries { return &Queries{pool: pool} }

const tenantCols = `t.id,t.client_id,t.app,t.city,t.env,t.domain,t.ip,t.version,t.latest,
	t.outdated,t.status,t.maintenance,t.uptime,t.last_beat,t.cpu,t.ram,t.disk,t.users,
	t.resp_ms,t.plan,t.mrr,t.sub,t.due_days,t.integrity,t.license,t.fp_machine,
	t.fp_reg_domain,t.fp_reg_ip,t.fp_cur_domain,t.fp_cur_ip,t.fp_cur_machine,
	t.issued,t.expires,t.created_at,t.blocked,c.pt,c.short`

func scanTenant(row pgx.Row) (Tenant, error) {
	var t Tenant
	err := row.Scan(
		&t.ID, &t.ClientID, &t.App, &t.City, &t.Env, &t.Domain, &t.IP, &t.Version, &t.Latest,
		&t.Outdated, &t.Status, &t.Maintenance, &t.Uptime, &t.LastBeat, &t.CPU, &t.RAM, &t.Disk, &t.Users,
		&t.RespMs, &t.Plan, &t.MRR, &t.Sub, &t.DueDays, &t.Integrity, &t.License, &t.FpMachine,
		&t.FpRegDomain, &t.FpRegIP, &t.FpCurDomain, &t.FpCurIP, &t.FpCurMachine,
		&t.Issued, &t.Expires, &t.CreatedAt, &t.Blocked, &t.ClientPT, &t.ClientShort,
	)
	return t, err
}

// ── users ──────────────────────────────────────────────────────────────────

// GetUserByEmail loads a user by email.
func (q *Queries) GetUserByEmail(ctx context.Context, email string) (User, error) {
	var u User
	err := q.pool.QueryRow(ctx,
		`SELECT id,email,name,role,password_hash,created_at FROM users WHERE email=$1`, email,
	).Scan(&u.ID, &u.Email, &u.Name, &u.Role, &u.PasswordHash, &u.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return User{}, ErrNotFound
	}
	return u, err
}

// GetUserByID loads a user by id.
func (q *Queries) GetUserByID(ctx context.Context, id string) (User, error) {
	var u User
	err := q.pool.QueryRow(ctx,
		`SELECT id,email,name,role,password_hash,created_at FROM users WHERE id=$1`, id,
	).Scan(&u.ID, &u.Email, &u.Name, &u.Role, &u.PasswordHash, &u.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return User{}, ErrNotFound
	}
	return u, err
}

// CreateUserParams holds inputs for CreateUser.
type CreateUserParams struct {
	Email, Name, Role, PasswordHash string
}

// CreateUser inserts a new user and returns it.
func (q *Queries) CreateUser(ctx context.Context, p CreateUserParams) (User, error) {
	var u User
	err := q.pool.QueryRow(ctx,
		`INSERT INTO users (email,name,role,password_hash)
		 VALUES ($1,$2,$3,$4)
		 RETURNING id,email,name,role,password_hash,created_at`,
		p.Email, p.Name, p.Role, p.PasswordHash,
	).Scan(&u.ID, &u.Email, &u.Name, &u.Role, &u.PasswordHash, &u.CreatedAt)
	return u, err
}

// ── clients ─────────────────────────────────────────────────────────────────

// ListClients returns all clients ordered by name.
func (q *Queries) ListClients(ctx context.Context) ([]Client, error) {
	rows, err := q.pool.Query(ctx, `SELECT id,pt,short,city FROM clients ORDER BY pt`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Client
	for rows.Next() {
		var c Client
		if err := rows.Scan(&c.ID, &c.PT, &c.Short, &c.City); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

// GetClient loads one client by id.
func (q *Queries) GetClient(ctx context.Context, id string) (Client, error) {
	var c Client
	err := q.pool.QueryRow(ctx, `SELECT id,pt,short,city FROM clients WHERE id=$1`, id).
		Scan(&c.ID, &c.PT, &c.Short, &c.City)
	if errors.Is(err, pgx.ErrNoRows) {
		return Client{}, ErrNotFound
	}
	return c, err
}

// ── tenants ─────────────────────────────────────────────────────────────────

// ListTenantsParams filters the tenant list.
type ListTenantsParams struct {
	Status   string // "" = any
	ClientID string // "" = any
	Query    string // "" = any (matches app/pt/short/domain/ip/city)
}

// ListTenants returns app instances matching the filters.
func (q *Queries) ListTenants(ctx context.Context, p ListTenantsParams) ([]Tenant, error) {
	sql := `SELECT ` + tenantCols + ` FROM tenants t JOIN clients c ON c.id=t.client_id WHERE 1=1`
	args := []any{}
	idx := 1
	if p.Status != "" {
		sql += ` AND t.status=$` + itoa(idx)
		args = append(args, p.Status)
		idx++
	}
	if p.ClientID != "" {
		sql += ` AND t.client_id=$` + itoa(idx)
		args = append(args, p.ClientID)
		idx++
	}
	if p.Query != "" {
		sql += ` AND (t.app ILIKE $` + itoa(idx) + ` OR c.pt ILIKE $` + itoa(idx) +
			` OR c.short ILIKE $` + itoa(idx) + ` OR t.fp_cur_domain ILIKE $` + itoa(idx) +
			` OR t.ip ILIKE $` + itoa(idx) + ` OR t.city ILIKE $` + itoa(idx) + `)`
		args = append(args, "%"+p.Query+"%")
		idx++
	}
	sql += ` ORDER BY c.pt, t.app`

	rows, err := q.pool.Query(ctx, sql, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Tenant
	for rows.Next() {
		t, err := scanTenant(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, t)
	}
	return out, rows.Err()
}

// GetTenant loads one tenant by id.
func (q *Queries) GetTenant(ctx context.Context, id string) (Tenant, error) {
	row := q.pool.QueryRow(ctx,
		`SELECT `+tenantCols+` FROM tenants t JOIN clients c ON c.id=t.client_id WHERE t.id=$1`, id)
	t, err := scanTenant(row)
	if errors.Is(err, pgx.ErrNoRows) {
		return Tenant{}, ErrNotFound
	}
	return t, err
}

// SetBlocked toggles a tenant's license-block flag and syncs its live status:
// blocked => 'offline', unblocked => 'online'. Returns ErrNotFound if missing.
func (q *Queries) SetBlocked(ctx context.Context, id string, blocked bool) error {
	tag, err := q.pool.Exec(ctx,
		`UPDATE tenants
		 SET blocked=$2, status=CASE WHEN $2 THEN 'offline' ELSE 'online' END
		 WHERE id=$1`, id, blocked)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// ── alerts ──────────────────────────────────────────────────────────────────

// ListAlerts returns alerts, optionally filtered by severity, in authored order.
func (q *Queries) ListAlerts(ctx context.Context, severity string) ([]Alert, error) {
	sql := `SELECT id::text,type,severity,inst,pt,message,rel_time,sort_key,acked FROM alerts`
	args := []any{}
	if severity != "" {
		sql += ` WHERE severity=$1`
		args = append(args, severity)
	}
	sql += ` ORDER BY sort_key`
	rows, err := q.pool.Query(ctx, sql, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Alert
	for rows.Next() {
		var a Alert
		if err := rows.Scan(&a.ID, &a.Type, &a.Severity, &a.Inst, &a.PT, &a.Message, &a.RelTime, &a.SortKey, &a.Acked); err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}

// AckAlert marks an alert acknowledged; returns ErrNotFound if missing.
func (q *Queries) AckAlert(ctx context.Context, id string) error {
	tag, err := q.pool.Exec(ctx, `UPDATE alerts SET acked=true, acked_at=now() WHERE id=$1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// AckAllAlerts marks every unacknowledged alert as acknowledged. Returns the count.
func (q *Queries) AckAllAlerts(ctx context.Context) (int64, error) {
	tag, err := q.pool.Exec(ctx, `UPDATE alerts SET acked=true, acked_at=now() WHERE acked=false`)
	if err != nil {
		return 0, err
	}
	return tag.RowsAffected(), nil
}

// ── maintenance ─────────────────────────────────────────────────────────────

// GetMaintenance returns the maintenance state for a tenant (or zero value).
func (q *Queries) GetMaintenance(ctx context.Context, tenantID string) (MaintenanceState, error) {
	var m MaintenanceState
	err := q.pool.QueryRow(ctx,
		`SELECT tenant_id,enabled,message,updated_at FROM maintenance_state WHERE tenant_id=$1`, tenantID,
	).Scan(&m.TenantID, &m.Enabled, &m.Message, &m.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return MaintenanceState{TenantID: tenantID}, nil
	}
	return m, err
}

// SetMaintenance upserts a tenant's maintenance state and syncs tenant.status.
func (q *Queries) SetMaintenance(ctx context.Context, tenantID string, enabled bool, message string) error {
	tx, err := q.pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	tag, err := tx.Exec(ctx, `SELECT 1 FROM tenants WHERE id=$1`, tenantID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}

	if _, err := tx.Exec(ctx,
		`INSERT INTO maintenance_state (tenant_id,enabled,message,updated_at)
		 VALUES ($1,$2,$3,now())
		 ON CONFLICT (tenant_id) DO UPDATE SET enabled=$2, message=$3, updated_at=now()`,
		tenantID, enabled, message,
	); err != nil {
		return err
	}

	// Reflect maintenance toggle onto the tenant's live status.
	if enabled {
		if _, err := tx.Exec(ctx,
			`UPDATE tenants SET maintenance=true, status='maintenance' WHERE id=$1`, tenantID); err != nil {
			return err
		}
	} else {
		if _, err := tx.Exec(ctx,
			`UPDATE tenants SET maintenance=false,
			 status=CASE WHEN status='maintenance' THEN 'online' ELSE status END WHERE id=$1`, tenantID); err != nil {
			return err
		}
	}
	return tx.Commit(ctx)
}

// ListMaintenance returns all maintenance rows.
func (q *Queries) ListMaintenance(ctx context.Context) ([]MaintenanceState, error) {
	rows, err := q.pool.Query(ctx,
		`SELECT tenant_id,enabled,message,updated_at FROM maintenance_state ORDER BY updated_at DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []MaintenanceState
	for rows.Next() {
		var m MaintenanceState
		if err := rows.Scan(&m.TenantID, &m.Enabled, &m.Message, &m.UpdatedAt); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}

// ── geo ─────────────────────────────────────────────────────────────────────

// GetCity loads geo coordinates for a city.
func (q *Queries) GetCity(ctx context.Context, city string) (GeoCity, error) {
	var g GeoCity
	err := q.pool.QueryRow(ctx, `SELECT city,x,y,lat,lng FROM geo_cities WHERE city=$1`, city).
		Scan(&g.City, &g.X, &g.Y, &g.Lat, &g.Lng)
	if errors.Is(err, pgx.ErrNoRows) {
		return GeoCity{}, ErrNotFound
	}
	return g, err
}

// ── KPIs ────────────────────────────────────────────────────────────────────

// KPIs is the aggregate counts/sums used by overview and billing.
type KPIs struct {
	Instances   int64
	Clients     int64
	Online      int64
	Degraded    int64
	Offline     int64
	Maintenance int64
	Overdue     int64
	Late        int64
	Integrity   int64
	Clones      int64
	MRR         int64
	AtRisk      int64
}

// GetKPIs computes the dashboard aggregates in a single query.
func (q *Queries) GetKPIs(ctx context.Context) (KPIs, error) {
	var k KPIs
	err := q.pool.QueryRow(ctx, `
		SELECT
			COUNT(*) AS instances,
			(SELECT COUNT(*) FROM clients) AS clients,
			COUNT(*) FILTER (WHERE status IN ('online','degraded')) AS online,
			COUNT(*) FILTER (WHERE status='degraded') AS degraded,
			COUNT(*) FILTER (WHERE status='offline') AS offline,
			COUNT(*) FILTER (WHERE status='maintenance') AS maintenance,
			COUNT(*) FILTER (WHERE sub='overdue') AS overdue,
			COUNT(*) FILTER (WHERE sub='late') AS late,
			COUNT(*) FILTER (WHERE integrity<>'ok') AS integrity,
			COUNT(*) FILTER (WHERE integrity='clone') AS clones,
			COALESCE(SUM(mrr),0) AS mrr,
			COALESCE(SUM(mrr) FILTER (WHERE sub<>'paid'),0) AS at_risk
		FROM tenants`).
		Scan(&k.Instances, &k.Clients, &k.Online, &k.Degraded, &k.Offline, &k.Maintenance,
			&k.Overdue, &k.Late, &k.Integrity, &k.Clones, &k.MRR, &k.AtRisk)
	return k, err
}

func itoa(i int) string {
	const digits = "0123456789"
	if i == 0 {
		return "0"
	}
	var b [20]byte
	pos := len(b)
	for i > 0 {
		pos--
		b[pos] = digits[i%10]
		i /= 10
	}
	return string(b[pos:])
}
