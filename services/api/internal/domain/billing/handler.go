// Package billing serves MRR, revenue-at-risk and per-instance subscriptions.
package billing

import (
	"context"
	"net/http"
	"sort"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// Handler serves the billing endpoint.
type Handler struct{ q *db.Queries }

// New builds a billing Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// Subscription is a per-instance billing row.
type Subscription struct {
	TenantID string `json:"tenantId"`
	App      string `json:"app"`
	Client   string `json:"client"`
	PT       string `json:"pt"`
	Plan     string `json:"plan"`
	Amount   int64  `json:"amount" doc:"Monthly amount, IDR integer"`
	Status   string `json:"status" enum:"paid,late,overdue"`
	DueDays  int32  `json:"dueDays" doc:"Days until/over due (negative = overdue)"`
	NextDue  string `json:"nextDue"`
}

// BillingOutput is the billing response.
type BillingOutput struct {
	Body struct {
		MRR           int64          `json:"mrr"`
		AtRisk        int64          `json:"atRisk"`
		Overdue       int64          `json:"overdue"`
		Late          int64          `json:"late"`
		Subscriptions []Subscription `json:"subscriptions" doc:"All subscriptions, problematic first"`
	}
}

// Get returns billing aggregates and subscriptions.
func (h *Handler) Get(ctx context.Context, _ *struct{}) (*BillingOutput, error) {
	k, err := h.q.GetKPIs(ctx)
	if err != nil {
		return nil, huma.Error500InternalServerError("kpis", err)
	}
	ts, err := h.q.ListTenants(ctx, db.ListTenantsParams{})
	if err != nil {
		return nil, huma.Error500InternalServerError("list tenants", err)
	}

	subs := make([]Subscription, 0, len(ts))
	for _, t := range ts {
		subs = append(subs, Subscription{
			TenantID: t.ID, App: t.App, Client: t.ClientShort, PT: t.ClientPT,
			Plan: t.Plan, Amount: t.MRR, Status: t.Sub, DueDays: t.DueDays, NextDue: t.Expires,
		})
	}
	// Problematic first (overdue < late < paid), then by dueDays ascending.
	rank := map[string]int{"overdue": 0, "late": 1, "paid": 2}
	sort.SliceStable(subs, func(i, j int) bool {
		if rank[subs[i].Status] != rank[subs[j].Status] {
			return rank[subs[i].Status] < rank[subs[j].Status]
		}
		return subs[i].DueDays < subs[j].DueDays
	})

	out := &BillingOutput{}
	out.Body.MRR = k.MRR
	out.Body.AtRisk = k.AtRisk
	out.Body.Overdue = k.Overdue
	out.Body.Late = k.Late
	out.Body.Subscriptions = subs
	return out, nil
}

// Register wires the billing operation.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "get-billing", Method: http.MethodGet, Path: "/v1/billing",
		Summary: "Billing summary and subscriptions", Tags: []string{"Billing"}, Security: apisec.Bearer(),
	}, h.Get)
}
