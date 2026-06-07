// Package licenses serves license + integrity (anti-clone fingerprint) rows.
package licenses

import (
	"context"
	"errors"
	"net/http"
	"sort"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/tenants"
)

// Handler serves the licenses/integrity endpoint.
type Handler struct{ q *db.Queries }

// New builds a licenses Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// Row is a license + fingerprint integrity record.
type Row struct {
	TenantID  string              `json:"tenantId"`
	Tenant    string              `json:"tenant" doc:"App/instance name"`
	Client    string              `json:"client"`
	License   string              `json:"license"`
	MachineID string              `json:"machineId" doc:"Registered machine fingerprint"`
	FP        tenants.Fingerprint `json:"fp"`
	Integrity string              `json:"integrity" enum:"ok,mismatch,clone"`
	Issued    string              `json:"issued"`
	Expires   string              `json:"expires"`
	LastCheck string              `json:"lastCheck"`
}

// LicensesOutput wraps the license rows plus a verified summary.
type LicensesOutput struct {
	Body struct {
		Verified int   `json:"verified"`
		Total    int   `json:"total"`
		Rows     []Row `json:"rows" doc:"Sorted clone -> mismatch -> ok"`
	}
}

// Get returns license + integrity rows.
func (h *Handler) Get(ctx context.Context, _ *struct{}) (*LicensesOutput, error) {
	ts, err := h.q.ListTenants(ctx, db.ListTenantsParams{})
	if err != nil {
		return nil, huma.Error500InternalServerError("list tenants", err)
	}
	rows := make([]Row, 0, len(ts))
	verified := 0
	for _, t := range ts {
		v := tenants.ToView(t)
		if t.Integrity == "ok" {
			verified++
		}
		rows = append(rows, Row{
			TenantID: t.ID, Tenant: t.App, Client: t.ClientShort, License: t.License,
			MachineID: t.FpMachine, FP: v.FP, Integrity: t.Integrity,
			Issued: t.Issued, Expires: t.Expires, LastCheck: t.LastBeat,
		})
	}
	rank := map[string]int{"clone": 0, "mismatch": 1, "ok": 2}
	sort.SliceStable(rows, func(i, j int) bool { return rank[rows[i].Integrity] < rank[rows[j].Integrity] })

	out := &LicensesOutput{}
	out.Body.Verified = verified
	out.Body.Total = len(rows)
	out.Body.Rows = rows
	return out, nil
}

// Register wires the licenses operation.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "get-licenses", Method: http.MethodGet, Path: "/v1/licenses",
		Summary: "License & integrity fingerprints", Tags: []string{"Licenses"}, Security: apisec.Bearer(),
	}, h.Get)
	huma.Register(api, huma.Operation{
		OperationID: "revoke-license", Method: http.MethodPost, Path: "/v1/licenses/{id}/revoke",
		Summary: "Block or restore a tenant's license", Tags: []string{"Licenses"}, Security: apisec.Bearer(),
	}, h.Revoke)
}

// RevokeInput toggles a tenant's license block.
type RevokeInput struct {
	ID   string `path:"id" doc:"Tenant id, e.g. inst_013"`
	Body struct {
		Blocked bool `json:"blocked" doc:"true = revoke/block (offline); false = restore (online)"`
	}
}

// RevokeOutput confirms the operation.
type RevokeOutput struct {
	Body struct {
		OK bool `json:"ok"`
	}
}

// Revoke blocks or restores a tenant's license, persisting the flag and syncing
// the tenant's live status (blocked => offline, restored => online).
func (h *Handler) Revoke(ctx context.Context, in *RevokeInput) (*RevokeOutput, error) {
	err := h.q.SetBlocked(ctx, in.ID, in.Body.Blocked)
	if errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error404NotFound("tenant not found")
	}
	if err != nil {
		return nil, huma.Error500InternalServerError("set blocked", err)
	}
	out := &RevokeOutput{}
	out.Body.OK = true
	return out, nil
}
