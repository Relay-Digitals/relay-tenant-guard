package auth_test

import (
	"context"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/humatest"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/auth"
)

// pingOut is the smoke endpoint response.
type pingOut struct {
	Body struct {
		User string `json:"user"`
	}
}

// TestAuthMiddlewareSmoke verifies a protected endpoint rejects anonymous
// requests and accepts a valid bearer token, surfacing claims to the handler.
func TestAuthMiddlewareSmoke(t *testing.T) {
	m := auth.NewManager("smoke-secret-that-is-32-bytes-long!!", 15*time.Minute, time.Hour)

	_, api := humatest.New(t)
	api.UseMiddleware(m.Middleware(api))

	huma.Register(api, huma.Operation{
		OperationID: "ping",
		Method:      http.MethodGet,
		Path:        "/ping",
		Security:    apisec.Bearer(),
	}, func(ctx context.Context, _ *struct{}) (*pingOut, error) {
		claims, ok := auth.FromContext(ctx)
		if !ok {
			return nil, huma.Error401Unauthorized("no claims")
		}
		out := &pingOut{}
		out.Body.User = claims.Name
		return out, nil
	})

	// No token -> 401.
	if resp := api.Get("/ping"); resp.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 without token, got %d", resp.Code)
	}

	// Valid token -> 200 with claims surfaced.
	token, err := m.Issue(auth.User{ID: "u1", Name: "Reza Pratama", Email: "reza@relay.id", Role: "Admin"}, auth.AccessToken)
	if err != nil {
		t.Fatalf("issue: %v", err)
	}
	resp := api.Get("/ping", "Authorization: Bearer "+token)
	if resp.Code != http.StatusOK {
		t.Fatalf("expected 200 with token, got %d: %s", resp.Code, resp.Body.String())
	}
	if got := resp.Body.String(); !strings.Contains(got, "Reza Pratama") {
		t.Fatalf("expected claims in body, got %s", got)
	}
}
