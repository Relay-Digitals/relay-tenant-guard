// Package ingest receives live heartbeats from deployed monitoring agents.
//
// Unlike the console-facing domains, ingest endpoints are NOT behind JWT auth.
// An agent authenticates with its per-tenant agent key, supplied either via the
// X-Relay-Key header or in the request body. The key is matched against
// tenants.agent_key; an unknown key is rejected with 401.
package ingest

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"strings"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// Handler serves the agent ingest endpoints.
type Handler struct{ q *db.Queries }

// New builds an ingest Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// HeartbeatInput is one runtime sample from a monitoring agent.
type HeartbeatInput struct {
	Key  string `header:"X-Relay-Key" doc:"Per-tenant agent key (or supply in body.key)"`
	Body struct {
		Key       string `json:"key,omitempty" doc:"Agent key (fallback if header omitted)"`
		MachineID string `json:"machineId,omitempty" doc:"Machine id the agent observed"`
		Version   string `json:"version,omitempty" doc:"Running app version"`
		IP        string `json:"ip,omitempty" doc:"Current public/host IP"`
		Status    string `json:"status,omitempty" enum:"online,degraded" doc:"Agent-asserted status; defaults to online"`
		CPU       int32  `json:"cpu" minimum:"0" maximum:"100" doc:"CPU utilisation %"`
		RAM       int32  `json:"ram" minimum:"0" maximum:"100" doc:"Memory utilisation %"`
		Disk      int32  `json:"disk" minimum:"0" maximum:"100" doc:"Disk utilisation %"`
	}
}

// HeartbeatOutput tells the agent the accepted state. `maintenance` lets the
// agent render the remote maintenance screen.
type HeartbeatOutput struct {
	Body struct {
		OK          bool   `json:"ok"`
		Integrity   string `json:"integrity" enum:"ok,mismatch,clone"`
		Status      string `json:"status"`
		Maintenance bool   `json:"maintenance"`
		Message     string `json:"message,omitempty"`
	}
}

// Heartbeat records a runtime sample and returns the resulting state.
func (h *Handler) Heartbeat(ctx context.Context, in *HeartbeatInput) (*HeartbeatOutput, error) {
	key := strings.TrimSpace(in.Key)
	if key == "" {
		key = strings.TrimSpace(in.Body.Key)
	}
	if key == "" {
		return nil, huma.Error401Unauthorized("missing agent key")
	}

	res, err := h.q.ApplyHeartbeat(ctx, db.HeartbeatParams{
		Key:       key,
		MachineID: strings.TrimSpace(in.Body.MachineID),
		Version:   strings.TrimSpace(in.Body.Version),
		IP:        strings.TrimSpace(in.Body.IP),
		Status:    in.Body.Status,
		CPU:       clampPct(in.Body.CPU),
		RAM:       clampPct(in.Body.RAM),
		Disk:      clampPct(in.Body.Disk),
	})
	if errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error401Unauthorized("unknown agent key")
	}
	if err != nil {
		return nil, huma.Error500InternalServerError("apply heartbeat", err)
	}

	if res.CloneNew {
		slog.Warn("clone detected via heartbeat",
			"tenant", res.TenantID, "app", res.App, "client", res.ClientPT)
	}

	out := &HeartbeatOutput{}
	out.Body.OK = true
	out.Body.Integrity = res.Integrity
	out.Body.Status = res.Status
	out.Body.Maintenance = res.Maintenance
	switch {
	case res.Maintenance:
		out.Body.Message = "maintenance mode active"
	case res.Integrity == "clone":
		out.Body.Message = "integrity violation: clone detected"
	case res.Integrity == "mismatch":
		out.Body.Message = "integrity warning: machine fingerprint mismatch"
	}
	return out, nil
}

// HealthOutput is a trivial connectivity probe for agents.
type HealthOutput struct {
	Body struct {
		OK      bool   `json:"ok"`
		Service string `json:"service"`
	}
}

// Health is a public connectivity check for agents (no auth, no key).
func (h *Handler) Health(_ context.Context, _ *struct{}) (*HealthOutput, error) {
	out := &HealthOutput{}
	out.Body.OK = true
	out.Body.Service = "relay-ingest"
	return out, nil
}

func clampPct(v int32) int32 {
	if v < 0 {
		return 0
	}
	if v > 100 {
		return 100
	}
	return v
}

// Register wires the ingest operations. Both are PUBLIC (no bearerAuth):
// the heartbeat authenticates by agent key, health is an open probe.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "ingest-heartbeat", Method: http.MethodPost, Path: "/v1/ingest/heartbeat",
		Summary: "Agent heartbeat (auth via X-Relay-Key)", Tags: []string{"Ingest"},
	}, h.Heartbeat)
	huma.Register(api, huma.Operation{
		OperationID: "ingest-health", Method: http.MethodGet, Path: "/v1/ingest/health",
		Summary: "Agent connectivity probe (public)", Tags: []string{"Ingest"},
	}, h.Health)
}
