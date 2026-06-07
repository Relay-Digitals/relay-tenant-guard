package tenants

import (
	"context"
	"errors"
	"net/http"

	"github.com/danielgtaylor/huma/v2"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// Handler serves tenant endpoints.
type Handler struct{ q *db.Queries }

// New builds a tenants Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// TenantListInput filters the tenant list.
type TenantListInput struct {
	Status string `query:"status" enum:"online,degraded,offline,maintenance" doc:"Filter by device status"`
	Client string `query:"client" doc:"Filter by client id (slug)"`
	Q      string `query:"q" doc:"Free-text search across app/client/domain/ip/city"`
}

// TenantListOutput is the tenant list response.
type TenantListOutput struct {
	Body struct {
		Tenants []Tenant `json:"tenants"`
		Total   int      `json:"total"`
	}
}

// List returns app instances matching the filters.
func (h *Handler) List(ctx context.Context, in *TenantListInput) (*TenantListOutput, error) {
	ts, err := h.q.ListTenants(ctx, db.ListTenantsParams{Status: in.Status, ClientID: in.Client, Query: in.Q})
	if err != nil {
		return nil, huma.Error500InternalServerError("list tenants", err)
	}
	out := &TenantListOutput{}
	out.Body.Tenants = ToViews(ts)
	out.Body.Total = len(out.Body.Tenants)
	return out, nil
}

// TenantGetInput identifies a tenant.
type TenantGetInput struct {
	ID string `path:"id" doc:"Tenant (instance) id, e.g. inst_001"`
}

// TenantGetOutput wraps a single tenant.
type TenantGetOutput struct {
	Body Tenant
}

// Get returns one tenant by id.
func (h *Handler) Get(ctx context.Context, in *TenantGetInput) (*TenantGetOutput, error) {
	t, err := h.q.GetTenant(ctx, in.ID)
	if errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error404NotFound("tenant not found")
	}
	if err != nil {
		return nil, huma.Error500InternalServerError("get tenant", err)
	}
	return &TenantGetOutput{Body: ToView(t)}, nil
}

// Register wires tenant operations onto the API.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "list-tenants",
		Method:      http.MethodGet,
		Path:        "/v1/tenants",
		Summary:     "List app instances (tenants)",
		Tags:        []string{"Tenants"},
		Security:    apisec.Bearer(),
	}, h.List)

	huma.Register(api, huma.Operation{
		OperationID: "get-tenant",
		Method:      http.MethodGet,
		Path:        "/v1/tenants/{id}",
		Summary:     "Get a tenant by id",
		Tags:        []string{"Tenants"},
		Security:    apisec.Bearer(),
	}, h.Get)
}
