// Package servermap serves geo points aggregated per city for the server map.
package servermap

import (
	"context"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// Handler serves the server-map endpoint.
type Handler struct{ q *db.Queries }

// New builds a servermap Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// Point is a per-city aggregate map node.
type Point struct {
	ID      string  `json:"id" doc:"City key"`
	Name    string  `json:"name"`
	City    string  `json:"city"`
	Lat     float64 `json:"lat"`
	Lng     float64 `json:"lng"`
	X       float64 `json:"x" doc:"Stylized map x"`
	Y       float64 `json:"y" doc:"Stylized map y"`
	Status  string  `json:"status" doc:"Worst status among instances in this city"`
	Count   int     `json:"count"`
	Offline int     `json:"offline"`
	Issues  int     `json:"issues" doc:"Instances with integrity!=ok or sub!=paid"`
}

// MapOutput wraps the map points.
type MapOutput struct {
	Body struct {
		Points []Point `json:"points"`
	}
}

// statusRank orders statuses worst-first for city aggregation.
var statusRank = map[string]int{"offline": 3, "maintenance": 2, "degraded": 1, "online": 0}

// Get returns geo points grouped by city.
func (h *Handler) Get(ctx context.Context, _ *struct{}) (*MapOutput, error) {
	ts, err := h.q.ListTenants(ctx, db.ListTenantsParams{})
	if err != nil {
		return nil, huma.Error500InternalServerError("list tenants", err)
	}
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

	out := &MapOutput{}
	out.Body.Points = make([]Point, 0, len(order))
	for _, city := range order {
		a := byCity[city]
		g, err := h.q.GetCity(ctx, city)
		if err != nil {
			return nil, huma.Error500InternalServerError("geo lookup", err)
		}
		out.Body.Points = append(out.Body.Points, Point{
			ID: city, Name: city, City: city, Lat: g.Lat, Lng: g.Lng, X: g.X, Y: g.Y,
			Status: a.worst, Count: a.count, Offline: a.offline, Issues: a.issues,
		})
	}
	return out, nil
}

// Register wires the map operation.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "get-map", Method: http.MethodGet, Path: "/v1/map",
		Summary: "Server locations grouped by city", Tags: []string{"Server Map"}, Security: apisec.Bearer(),
	}, h.Get)
}
