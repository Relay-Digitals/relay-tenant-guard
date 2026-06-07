// Package overview serves the dashboard KPI + activity payload.
package overview

import (
	"context"
	"math"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// Handler serves the overview endpoint.
type Handler struct{ q *db.Queries }

// New builds an overview Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// KPIs is the dashboard counts/sums block.
type KPIs struct {
	Instances   int64 `json:"instances"`
	Clients     int64 `json:"clients"`
	Online      int64 `json:"online"`
	Degraded    int64 `json:"degraded"`
	Offline     int64 `json:"offline"`
	Maintenance int64 `json:"maintenance"`
	Overdue     int64 `json:"overdue"`
	Late        int64 `json:"late"`
	Integrity   int64 `json:"integrity"`
	Clones      int64 `json:"clones"`
	MRR         int64 `json:"mrr"`
	AtRisk      int64 `json:"atRisk"`
}

// Activity is a single recent-alert entry.
type Activity struct {
	Type     string `json:"type"`
	Severity string `json:"severity"`
	Inst     string `json:"inst"`
	PT       string `json:"pt"`
	Message  string `json:"msg"`
	Time     string `json:"time"`
}

// OverviewOutput is the overview response.
type OverviewOutput struct {
	Body struct {
		KPIs       KPIs       `json:"kpis"`
		Recent     []Activity `json:"recent" doc:"5 most recent alerts"`
		Timeseries []int      `json:"timeseries" doc:"Small online-count sparkline"`
	}
}

// Get returns dashboard KPIs, recent activity and a small timeseries.
func (h *Handler) Get(ctx context.Context, _ *struct{}) (*OverviewOutput, error) {
	k, err := h.q.GetKPIs(ctx)
	if err != nil {
		return nil, huma.Error500InternalServerError("kpis", err)
	}
	alerts, err := h.q.ListAlerts(ctx, "")
	if err != nil {
		return nil, huma.Error500InternalServerError("alerts", err)
	}

	out := &OverviewOutput{}
	out.Body.KPIs = KPIs(k)
	out.Body.Recent = make([]Activity, 0, 5)
	for i, a := range alerts {
		if i >= 5 {
			break
		}
		out.Body.Recent = append(out.Body.Recent, Activity{
			Type: a.Type, Severity: a.Severity, Inst: a.Inst, PT: a.PT, Message: a.Message, Time: a.RelTime,
		})
	}
	out.Body.Timeseries = sparkline(int(k.Online))
	return out, nil
}

// sparkline produces a stable 12-point series centred on base (mirrors the
// console's deterministic spk() helper shape).
func sparkline(base int) []int {
	out := make([]int, 12)
	for i := 0; i < 12; i++ {
		out[i] = base + int(math.Round(math.Sin(float64(i)/2)*1)) + (i % 3)
	}
	return out
}

// Register wires the overview operation.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "get-overview", Method: http.MethodGet, Path: "/v1/overview",
		Summary: "Dashboard KPIs, recent activity and timeseries",
		Tags:    []string{"Overview"}, Security: apisec.Bearer(),
	}, h.Get)
}
