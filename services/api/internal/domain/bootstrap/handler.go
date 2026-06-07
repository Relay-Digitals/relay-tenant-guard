// Package bootstrap serves one aggregate payload for the console's first paint.
package bootstrap

import (
	"context"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/alerts"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/overview"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/servermap"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/tenants"
)

// Handler serves the public bootstrap endpoint.
type Handler struct{ q *db.Queries }

// New builds a bootstrap Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// Me is the seed/default user shown before login.
type Me struct {
	Name  string `json:"name"`
	Role  string `json:"role"`
	Email string `json:"email"`
}

// BillingSummary is the lightweight revenue block for first paint.
type BillingSummary struct {
	MRR     int64 `json:"mrr"`
	AtRisk  int64 `json:"atRisk"`
	Overdue int64 `json:"overdue"`
	Late    int64 `json:"late"`
}

// BootstrapOutput is the aggregate first-paint payload.
type BootstrapOutput struct {
	Body struct {
		Me      Me                `json:"me"`
		KPIs    overview.KPIs     `json:"kpis"`
		Tenants []tenants.Tenant  `json:"tenants"`
		Alerts  []alerts.Alert    `json:"alerts"`
		Map     []servermap.Point `json:"map"`
		Billing BillingSummary    `json:"billing"`
	}
}

// Get returns the aggregate payload, mirroring the data.js dataset.
func (h *Handler) Get(ctx context.Context, _ *struct{}) (*BootstrapOutput, error) {
	k, err := h.q.GetKPIs(ctx)
	if err != nil {
		return nil, huma.Error500InternalServerError("kpis", err)
	}
	ts, err := h.q.ListTenants(ctx, db.ListTenantsParams{})
	if err != nil {
		return nil, huma.Error500InternalServerError("list tenants", err)
	}
	as, err := h.q.ListAlerts(ctx, "")
	if err != nil {
		return nil, huma.Error500InternalServerError("list alerts", err)
	}

	out := &BootstrapOutput{}
	out.Body.Me = h.defaultMe(ctx)
	out.Body.KPIs = overview.KPIs(k)
	out.Body.Tenants = tenants.ToViews(ts)
	out.Body.Alerts = make([]alerts.Alert, 0, len(as))
	for _, a := range as {
		out.Body.Alerts = append(out.Body.Alerts, alerts.ToView(a))
	}
	out.Body.Map = buildMap(ctx, h.q, ts)
	out.Body.Billing = BillingSummary{MRR: k.MRR, AtRisk: k.AtRisk, Overdue: k.Overdue, Late: k.Late}
	return out, nil
}

// defaultMe returns the seed user, falling back to a static profile.
func (h *Handler) defaultMe(ctx context.Context) Me {
	if u, err := h.q.GetUserByEmail(ctx, "reza@relay.id"); err == nil {
		return Me{Name: u.Name, Role: u.Role, Email: u.Email}
	}
	return Me{Name: "Reza Pratama", Role: "IT Consultant · Admin", Email: "reza@relay.id"}
}

// buildMap aggregates tenants into per-city map points (mirrors servermap).
func buildMap(ctx context.Context, q *db.Queries, ts []db.Tenant) []servermap.Point {
	statusRank := map[string]int{"offline": 3, "maintenance": 2, "degraded": 1, "online": 0}
	type agg struct {
		count, offline, issues int
		worst                  string
	}
	byCity := map[string]*agg{}
	order := []string{}
	for _, t := range ts {
		a := byCity[t.City]
		if a == nil {
			a = &agg{worst: "online"}
			byCity[t.City] = a
			order = append(order, t.City)
		}
		a.count++
		if t.Status == "offline" {
			a.offline++
		}
		if t.Integrity != "ok" || t.Sub != "paid" {
			a.issues++
		}
		if statusRank[t.Status] > statusRank[a.worst] {
			a.worst = t.Status
		}
	}
	points := make([]servermap.Point, 0, len(order))
	for _, city := range order {
		a := byCity[city]
		g, err := q.GetCity(ctx, city)
		if err != nil {
			continue
		}
		points = append(points, servermap.Point{
			ID: city, Name: city, City: city, Lat: g.Lat, Lng: g.Lng, X: g.X, Y: g.Y,
			Status: a.worst, Count: a.count, Offline: a.offline, Issues: a.issues,
		})
	}
	return points
}

// Register wires the public bootstrap operation (no auth).
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "get-bootstrap", Method: http.MethodGet, Path: "/v1/bootstrap",
		Summary: "Aggregate first-paint payload (public)", Tags: []string{"Bootstrap"},
	}, h.Get)
}
