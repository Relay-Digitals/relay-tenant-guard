// Package clients serves client (PT) listing and detail with their instances.
package clients

import (
	"context"
	"errors"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/tenants"
)

// Handler serves client endpoints.
type Handler struct{ q *db.Queries }

// New builds a clients Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// ClientView is the client (PT) shape with aggregate stats.
type ClientView struct {
	ID        string `json:"id"`
	PT        string `json:"pt"`
	Short     string `json:"short"`
	City      string `json:"city"`
	Instances int    `json:"instances"`
	MRR       int64  `json:"mrr"`
}

// ClientListOutput wraps the client list.
type ClientListOutput struct {
	Body struct {
		Clients []ClientView `json:"clients"`
	}
}

// List returns all clients with instance counts and MRR.
func (h *Handler) List(ctx context.Context, _ *struct{}) (*ClientListOutput, error) {
	cs, err := h.q.ListClients(ctx)
	if err != nil {
		return nil, huma.Error500InternalServerError("list clients", err)
	}
	all, err := h.q.ListTenants(ctx, db.ListTenantsParams{})
	if err != nil {
		return nil, huma.Error500InternalServerError("list tenants", err)
	}
	count := map[string]int{}
	mrr := map[string]int64{}
	for _, t := range all {
		count[t.ClientID]++
		mrr[t.ClientID] += t.MRR
	}
	out := &ClientListOutput{}
	out.Body.Clients = make([]ClientView, 0, len(cs))
	for _, c := range cs {
		out.Body.Clients = append(out.Body.Clients, ClientView{
			ID: c.ID, PT: c.PT, Short: c.Short, City: c.City,
			Instances: count[c.ID], MRR: mrr[c.ID],
		})
	}
	return out, nil
}

// ClientGetInput identifies a client.
type ClientGetInput struct {
	ID string `path:"id" doc:"Client id (slug)"`
}

// ClientGetOutput is a client with its app instances.
type ClientGetOutput struct {
	Body struct {
		Client    ClientView       `json:"client"`
		Instances []tenants.Tenant `json:"instances"`
	}
}

// Get returns one client and its instances.
func (h *Handler) Get(ctx context.Context, in *ClientGetInput) (*ClientGetOutput, error) {
	c, err := h.q.GetClient(ctx, in.ID)
	if errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error404NotFound("client not found")
	}
	if err != nil {
		return nil, huma.Error500InternalServerError("get client", err)
	}
	ts, err := h.q.ListTenants(ctx, db.ListTenantsParams{ClientID: in.ID})
	if err != nil {
		return nil, huma.Error500InternalServerError("list instances", err)
	}
	var mrr int64
	for _, t := range ts {
		mrr += t.MRR
	}
	out := &ClientGetOutput{}
	out.Body.Client = ClientView{ID: c.ID, PT: c.PT, Short: c.Short, City: c.City, Instances: len(ts), MRR: mrr}
	out.Body.Instances = tenants.ToViews(ts)
	return out, nil
}

// Register wires the client operations.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "list-clients", Method: http.MethodGet, Path: "/v1/clients",
		Summary: "List clients (PT)", Tags: []string{"Clients"}, Security: apisec.Bearer(),
	}, h.List)
	huma.Register(api, huma.Operation{
		OperationID: "get-client", Method: http.MethodGet, Path: "/v1/clients/{id}",
		Summary: "Get a client with its instances", Tags: []string{"Clients"}, Security: apisec.Bearer(),
	}, h.Get)
}
