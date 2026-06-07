package licenses

import (
	"testing"

	"github.com/danielgtaylor/huma/v2/humatest"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// TestRevokeOperationRegistered verifies the revoke route is wired onto the API
// with a Bearer security requirement. It uses a nil-pool Queries: registration
// does not touch the database, so no query runs here.
func TestRevokeOperationRegistered(t *testing.T) {
	_, api := humatest.New(t)
	New(db.New(nil)).Register(api)

	path, ok := api.OpenAPI().Paths["/v1/licenses/{id}/revoke"]
	if !ok || path.Post == nil {
		t.Fatalf("POST /v1/licenses/{id}/revoke not registered")
	}
	if len(path.Post.Security) == 0 {
		t.Fatalf("revoke operation must require Bearer security")
	}
}
