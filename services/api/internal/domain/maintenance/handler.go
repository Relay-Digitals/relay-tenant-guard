// Package maintenance serves the remote maintenance-screen toggle per tenant.
package maintenance

import (
	"context"
	"errors"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// Handler serves maintenance endpoints.
type Handler struct{ q *db.Queries }

// New builds a maintenance Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// State is one tenant's maintenance state with display fields.
type State struct {
	TenantID string `json:"tenantId"`
	App      string `json:"app"`
	Client   string `json:"client"`
	Status   string `json:"status"`
	Enabled  bool   `json:"enabled"`
	Message  string `json:"message"`
}

// MaintListOutput wraps maintenance states for all tenants.
type MaintListOutput struct {
	Body struct {
		States []State `json:"states"`
		Active int     `json:"active"`
	}
}

// List returns the maintenance state for every tenant.
func (h *Handler) List(ctx context.Context, _ *struct{}) (*MaintListOutput, error) {
	ts, err := h.q.ListTenants(ctx, db.ListTenantsParams{})
	if err != nil {
		return nil, huma.Error500InternalServerError("list tenants", err)
	}
	states, err := h.q.ListMaintenance(ctx)
	if err != nil {
		return nil, huma.Error500InternalServerError("list maintenance", err)
	}
	msgByID := map[string]string{}
	enByID := map[string]bool{}
	for _, s := range states {
		msgByID[s.TenantID] = s.Message
		enByID[s.TenantID] = s.Enabled
	}

	out := &MaintListOutput{}
	out.Body.States = make([]State, 0, len(ts))
	for _, t := range ts {
		enabled := enByID[t.ID] || t.Status == "maintenance"
		if enabled {
			out.Body.Active++
		}
		out.Body.States = append(out.Body.States, State{
			TenantID: t.ID, App: t.App, Client: t.ClientShort, Status: t.Status,
			Enabled: enabled, Message: msgByID[t.ID],
		})
	}
	return out, nil
}

// ToggleInput is the per-tenant maintenance toggle payload.
type ToggleInput struct {
	TenantID string `path:"tenantId" doc:"Tenant id, e.g. inst_013"`
	Body     struct {
		Enabled bool   `json:"enabled"`
		Message string `json:"message,omitempty" maxLength:"1000"`
	}
}

// ToggleOutput confirms the new state.
type ToggleOutput struct {
	Body struct {
		TenantID string `json:"tenantId"`
		Enabled  bool   `json:"enabled"`
		Message  string `json:"message"`
	}
}

// Toggle enables/disables the maintenance screen for a tenant.
func (h *Handler) Toggle(ctx context.Context, in *ToggleInput) (*ToggleOutput, error) {
	err := h.q.SetMaintenance(ctx, in.TenantID, in.Body.Enabled, in.Body.Message)
	if errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error404NotFound("tenant not found")
	}
	if err != nil {
		return nil, huma.Error500InternalServerError("set maintenance", err)
	}
	out := &ToggleOutput{}
	out.Body.TenantID = in.TenantID
	out.Body.Enabled = in.Body.Enabled
	out.Body.Message = in.Body.Message
	return out, nil
}

// Register wires the maintenance operations.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "list-maintenance", Method: http.MethodGet, Path: "/v1/maintenance",
		Summary: "Maintenance state per tenant", Tags: []string{"Maintenance"}, Security: apisec.Bearer(),
	}, h.List)
	huma.Register(api, huma.Operation{
		OperationID: "toggle-maintenance", Method: http.MethodPost, Path: "/v1/maintenance/{tenantId}",
		Summary: "Toggle remote maintenance screen", Tags: []string{"Maintenance"}, Security: apisec.Bearer(),
	}, h.Toggle)
}
