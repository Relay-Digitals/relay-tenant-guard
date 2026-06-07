package auth

import (
	"context"
	"net/http"
	"strings"
	"time"

	"github.com/danielgtaylor/huma/v2"
)

type ctxKey string

const claimsKey ctxKey = "rtg.claims"

// Cookie names for the access and refresh tokens.
const (
	AccessCookie  = "rtg_access"
	RefreshCookie = "rtg_refresh"
)

// FromContext returns the authenticated claims, if any.
func FromContext(ctx context.Context) (*Claims, bool) {
	c, ok := ctx.Value(claimsKey).(*Claims)
	return c, ok
}

// WithClaims stores claims on a context (used by middleware and tests).
func WithClaims(ctx context.Context, c *Claims) context.Context {
	return context.WithValue(ctx, claimsKey, c)
}

// extractToken pulls a bearer token from the Authorization header or, failing
// that, from the access cookie.
func extractToken(ctx huma.Context) string {
	if h := ctx.Header("Authorization"); h != "" {
		if after, ok := strings.CutPrefix(h, "Bearer "); ok {
			return strings.TrimSpace(after)
		}
	}
	if c, err := huma.ReadCookie(ctx, AccessCookie); err == nil && c != nil {
		return c.Value
	}
	return ""
}

// Middleware returns Huma middleware that enforces auth on operations tagged
// with the "auth" security scheme. Operations without that scheme pass through.
func (m *Manager) Middleware(api huma.API) func(huma.Context, func(huma.Context)) {
	return func(ctx huma.Context, next func(huma.Context)) {
		op := ctx.Operation()
		if !requiresAuth(op) {
			next(ctx)
			return
		}
		token := extractToken(ctx)
		if token == "" {
			_ = huma.WriteErr(api, ctx, http.StatusUnauthorized, "missing credentials")
			return
		}
		claims, err := m.Verify(token, AccessToken)
		if err != nil {
			_ = huma.WriteErr(api, ctx, http.StatusUnauthorized, "invalid or expired token")
			return
		}
		ctx = huma.WithValue(ctx, claimsKey, claims)
		next(ctx)
	}
}

func requiresAuth(op *huma.Operation) bool {
	for _, s := range op.Security {
		if _, ok := s["bearerAuth"]; ok {
			return true
		}
	}
	return false
}

// AuthCookies returns the access + refresh Set-Cookie values for a fresh login.
// Handlers attach these to an output struct's `Set-Cookie` header field.
func AuthCookies(access, refresh string, accessTTL, refreshTTL time.Duration, secure bool) []http.Cookie {
	return []http.Cookie{
		{
			Name: AccessCookie, Value: access, Path: "/", HttpOnly: true,
			Secure: secure, SameSite: http.SameSiteLaxMode, MaxAge: int(accessTTL.Seconds()),
		},
		{
			Name: RefreshCookie, Value: refresh, Path: "/", HttpOnly: true,
			Secure: secure, SameSite: http.SameSiteLaxMode, MaxAge: int(refreshTTL.Seconds()),
		},
	}
}

// ClearCookies returns expired access + refresh cookies for logout.
func ClearCookies(secure bool) []http.Cookie {
	out := make([]http.Cookie, 0, 2)
	for _, name := range []string{AccessCookie, RefreshCookie} {
		out = append(out, http.Cookie{
			Name: name, Value: "", Path: "/", HttpOnly: true,
			Secure: secure, SameSite: http.SameSiteLaxMode, MaxAge: -1,
		})
	}
	return out
}
