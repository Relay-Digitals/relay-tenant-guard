// Package alerts serves the alerts feed and acknowledgement.
package alerts

import (
	"context"
	"errors"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// Handler serves alert endpoints.
type Handler struct{ q *db.Queries }

// New builds an alerts Handler.
func New(q *db.Queries) *Handler { return &Handler{q: q} }

// Alert is the alert shape consumed by the console.
type Alert struct {
	ID       string `json:"id"`
	Type     string `json:"type"`
	Severity string `json:"sev" enum:"critical,warning,info"`
	Inst     string `json:"inst"`
	PT       string `json:"pt"`
	Message  string `json:"msg"`
	Time     string `json:"time"`
	Acked    bool   `json:"acked"`
}

// ToView maps a db.Alert to the API shape.
func ToView(a db.Alert) Alert {
	return Alert{ID: a.ID, Type: a.Type, Severity: a.Severity, Inst: a.Inst, PT: a.PT, Message: a.Message, Time: a.RelTime, Acked: a.Acked}
}

// AlertListInput filters alerts by severity.
type AlertListInput struct {
	Severity string `query:"severity" enum:"critical,warning,info" doc:"Filter by severity"`
}

// AlertListOutput wraps the alert feed.
type AlertListOutput struct {
	Body struct {
		Alerts []Alert `json:"alerts"`
	}
}

// List returns alerts, optionally filtered by severity.
func (h *Handler) List(ctx context.Context, in *AlertListInput) (*AlertListOutput, error) {
	as, err := h.q.ListAlerts(ctx, in.Severity)
	if err != nil {
		return nil, huma.Error500InternalServerError("list alerts", err)
	}
	out := &AlertListOutput{}
	out.Body.Alerts = make([]Alert, 0, len(as))
	for _, a := range as {
		out.Body.Alerts = append(out.Body.Alerts, ToView(a))
	}
	return out, nil
}

// AlertAckInput identifies the alert to acknowledge.
type AlertAckInput struct {
	ID string `path:"id" doc:"Alert id (uuid)"`
}

// AlertAckOutput confirms acknowledgement.
type AlertAckOutput struct {
	Body struct {
		OK bool `json:"ok"`
	}
}

// Ack marks an alert acknowledged.
func (h *Handler) Ack(ctx context.Context, in *AlertAckInput) (*AlertAckOutput, error) {
	err := h.q.AckAlert(ctx, in.ID)
	if errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error404NotFound("alert not found")
	}
	if err != nil {
		return nil, huma.Error500InternalServerError("ack alert", err)
	}
	out := &AlertAckOutput{}
	out.Body.OK = true
	return out, nil
}

// Register wires the alert operations.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "list-alerts", Method: http.MethodGet, Path: "/v1/alerts",
		Summary: "List alerts", Tags: []string{"Alerts"}, Security: apisec.Bearer(),
	}, h.List)
	huma.Register(api, huma.Operation{
		OperationID: "ack-all-alerts", Method: http.MethodPost, Path: "/v1/alerts/ack",
		Summary: "Acknowledge all alerts", Tags: []string{"Alerts"}, Security: apisec.Bearer(),
	}, h.AckAll)
	huma.Register(api, huma.Operation{
		OperationID: "ack-alert", Method: http.MethodPost, Path: "/v1/alerts/{id}/ack",
		Summary: "Acknowledge an alert", Tags: []string{"Alerts"}, Security: apisec.Bearer(),
	}, h.Ack)
}

// AlertAckAllOutput reports how many alerts were acknowledged.
type AlertAckAllOutput struct {
	Body struct {
		OK    bool  `json:"ok"`
		Count int64 `json:"count"`
	}
}

// AckAll marks all unacknowledged alerts as acknowledged ("Tandai semua dibaca").
func (h *Handler) AckAll(ctx context.Context, _ *struct{}) (*AlertAckAllOutput, error) {
	n, err := h.q.AckAllAlerts(ctx)
	if err != nil {
		return nil, huma.Error500InternalServerError("ack all alerts", err)
	}
	out := &AlertAckAllOutput{}
	out.Body.OK = true
	out.Body.Count = n
	return out, nil
}
