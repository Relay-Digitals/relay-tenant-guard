// Package httpapi wires the chi router, Huma API, CORS and all domain handlers.
package httpapi

import (
	"encoding/json"
	"net/http"
	"slices"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humachi"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/auth"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/config"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/alerts"
	authdom "github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/auth"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/billing"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/bootstrap"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/clients"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/ingest"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/licenses"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/maintenance"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/overview"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/servermap"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/domain/tenants"
)

// registrar is implemented by every domain handler.
type registrar interface{ Register(huma.API) }

// New builds the chi router with the Huma API and all routes mounted.
func New(cfg *config.Config, pool *pgxpool.Pool, rdb *redis.Client) http.Handler {
	q := db.New(pool)
	tokens := auth.NewManager(cfg.JWTSecret, cfg.AccessTTL, cfg.RefreshTTL)

	r := chi.NewMux()
	r.Use(corsMiddleware(cfg.AllowedOrigins()))

	// healthz lives outside the OpenAPI surface.
	r.Get("/healthz", func(w http.ResponseWriter, req *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_ = json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
	})

	humaCfg := huma.DefaultConfig("Relay Tenant Guard API", "1.0.0")
	humaCfg.Servers = []*huma.Server{{URL: "http://localhost:8090", Description: "Local"}}
	humaCfg.Components.SecuritySchemes = map[string]*huma.SecurityScheme{
		"bearerAuth": {
			Type:         "http",
			Scheme:       "bearer",
			BearerFormat: "JWT",
			Description:  "JWT access token via Authorization: Bearer or the rtg_access cookie.",
		},
	}
	humaCfg.Info.Description = "Multi-tenant service-monitoring API for IT consultants. " +
		"Model: Client (PT) -> many app instances (tenants)."

	api := humachi.New(r, humaCfg)
	api.UseMiddleware(tokens.Middleware(api))

	secure := cfg.CookieSecure
	handlers := []registrar{
		authdom.New(q, tokens, rdb, secure),
		overview.New(q),
		clients.New(q),
		tenants.New(q),
		servermap.New(q),
		alerts.New(q),
		billing.New(q),
		licenses.New(q),
		maintenance.New(q),
		bootstrap.New(q),
		ingest.New(q),
	}
	for _, h := range handlers {
		h.Register(api)
	}
	return r
}

// corsMiddleware allows the given origins with credentials.
func corsMiddleware(allowed []string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
			origin := req.Header.Get("Origin")
			if origin != "" && slices.Contains(allowed, origin) {
				h := w.Header()
				h.Set("Access-Control-Allow-Origin", origin)
				h.Set("Access-Control-Allow-Credentials", "true")
				h.Set("Vary", "Origin")
				h.Set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS")
				h.Set("Access-Control-Allow-Headers", "Authorization,Content-Type")
				h.Set("Access-Control-Max-Age", "600")
			}
			if req.Method == http.MethodOptions {
				w.WriteHeader(http.StatusNoContent)
				return
			}
			next.ServeHTTP(w, req)
		})
	}
}
