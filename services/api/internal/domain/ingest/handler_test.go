package ingest

import (
	"net/http"
	"testing"

	"github.com/danielgtaylor/huma/v2/humatest"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// newTestAPI mounts the ingest handler on a humatest API. The handler is built
// with a nil-pool Queries: the paths exercised here (missing key, health) return
// before any database access.
func newTestAPI(t *testing.T) humatest.TestAPI {
	t.Helper()
	_, api := humatest.New(t)
	New(db.New(nil)).Register(api)
	return api
}

func TestHealthIsPublic(t *testing.T) {
	api := newTestAPI(t)
	resp := api.Get("/v1/ingest/health")
	if resp.Code != http.StatusOK {
		t.Fatalf("health status = %d, want 200; body=%s", resp.Code, resp.Body.String())
	}
}

func TestHeartbeatMissingKeyIs401(t *testing.T) {
	api := newTestAPI(t)
	// No X-Relay-Key header and no body.key => 401 before any DB call.
	resp := api.Post("/v1/ingest/heartbeat", map[string]any{
		"cpu": 10, "ram": 20, "disk": 30,
	})
	if resp.Code != http.StatusUnauthorized {
		t.Fatalf("missing-key status = %d, want 401; body=%s", resp.Code, resp.Body.String())
	}
}
