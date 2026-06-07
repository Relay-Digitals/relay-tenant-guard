// Package auth provides registration, login, refresh, logout and /me endpoints.
package auth

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/redis/go-redis/v9"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/apisec"
	jwtauth "github.com/relay-digitals/relay-tenant-guard/services/api/internal/auth"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
)

// Handler serves authentication endpoints.
type Handler struct {
	q      *db.Queries
	tokens *jwtauth.Manager
	rdb    *redis.Client
	secure bool // set Secure flag on cookies (prod)
}

// New builds an auth Handler.
func New(q *db.Queries, tokens *jwtauth.Manager, rdb *redis.Client, secure bool) *Handler {
	return &Handler{q: q, tokens: tokens, rdb: rdb, secure: secure}
}

// userOut is the public user shape.
type userOut struct {
	Name  string `json:"name"`
	Role  string `json:"role"`
	Email string `json:"email"`
}

// ── register ────────────────────────────────────────────────────────────────

// RegisterInput is the signup payload.
type RegisterInput struct {
	Body struct {
		Name     string `json:"name" minLength:"2" maxLength:"120"`
		Email    string `json:"email" format:"email"`
		Password string `json:"password" minLength:"8" maxLength:"128"`
	}
}

// AuthOutput returns the authenticated user and sets auth cookies.
type AuthOutput struct {
	SetCookie []http.Cookie `header:"Set-Cookie"`
	Body      struct {
		User        userOut `json:"user"`
		AccessToken string  `json:"accessToken" doc:"Also set as httpOnly cookie"`
	}
}

// Signup creates a new user, logs them in and issues tokens.
func (h *Handler) Signup(ctx context.Context, in *RegisterInput) (*AuthOutput, error) {
	if _, err := h.q.GetUserByEmail(ctx, in.Body.Email); err == nil {
		return nil, huma.Error409Conflict("email already registered")
	} else if !errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error500InternalServerError("lookup user", err)
	}
	hash, err := jwtauth.HashPassword(in.Body.Password)
	if err != nil {
		return nil, huma.Error500InternalServerError("hash password", err)
	}
	u, err := h.q.CreateUser(ctx, db.CreateUserParams{
		Email: in.Body.Email, Name: in.Body.Name, Role: "Admin", PasswordHash: hash,
	})
	if err != nil {
		return nil, huma.Error500InternalServerError("create user", err)
	}
	return h.issue(ctx, u)
}

// ── login ───────────────────────────────────────────────────────────────────

// LoginInput is the login payload.
type LoginInput struct {
	Body struct {
		Email    string `json:"email" format:"email"`
		Password string `json:"password" minLength:"1"`
	}
}

// Login authenticates a user with rate limiting and issues tokens.
func (h *Handler) Login(ctx context.Context, in *LoginInput) (*AuthOutput, error) {
	if err := h.rateLimit(ctx, "login:"+in.Body.Email); err != nil {
		return nil, err
	}
	u, err := h.q.GetUserByEmail(ctx, in.Body.Email)
	if errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error401Unauthorized("invalid email or password")
	}
	if err != nil {
		return nil, huma.Error500InternalServerError("lookup user", err)
	}
	if !jwtauth.CheckPassword(u.PasswordHash, in.Body.Password) {
		return nil, huma.Error401Unauthorized("invalid email or password")
	}
	return h.issue(ctx, u)
}

// ── refresh ─────────────────────────────────────────────────────────────────

// RefreshInput reads the refresh token from the rtg_refresh cookie or, failing
// that, an `Authorization: Bearer <refresh>` header. No request body is needed.
type RefreshInput struct {
	Cookie        http.Cookie `cookie:"rtg_refresh"`
	Authorization string      `header:"Authorization" doc:"Optional 'Bearer <refresh-token>' fallback"`
}

// Refresh re-issues an access token from a valid refresh token.
func (h *Handler) Refresh(ctx context.Context, in *RefreshInput) (*AuthOutput, error) {
	token := in.Cookie.Value
	if token == "" {
		if after, ok := strings.CutPrefix(in.Authorization, "Bearer "); ok {
			token = strings.TrimSpace(after)
		}
	}
	if token == "" {
		return nil, huma.Error401Unauthorized("missing refresh token")
	}
	claims, err := h.tokens.Verify(token, jwtauth.RefreshToken)
	if err != nil {
		return nil, huma.Error401Unauthorized("invalid or expired refresh token")
	}
	u, err := h.q.GetUserByID(ctx, claims.UserID)
	if errors.Is(err, db.ErrNotFound) {
		return nil, huma.Error401Unauthorized("user no longer exists")
	}
	if err != nil {
		return nil, huma.Error500InternalServerError("lookup user", err)
	}
	return h.issue(ctx, u)
}

// ── logout ──────────────────────────────────────────────────────────────────

// LogoutOutput clears auth cookies.
type LogoutOutput struct {
	SetCookie []http.Cookie `header:"Set-Cookie"`
	Body      struct {
		OK bool `json:"ok"`
	}
}

// Logout clears the auth cookies.
func (h *Handler) Logout(_ context.Context, _ *struct{}) (*LogoutOutput, error) {
	out := &LogoutOutput{SetCookie: jwtauth.ClearCookies(h.secure)}
	out.Body.OK = true
	return out, nil
}

// ── me ──────────────────────────────────────────────────────────────────────

// MeOutput returns the current user.
type MeOutput struct{ Body userOut }

// Me returns the authenticated user's profile.
func (h *Handler) Me(ctx context.Context, _ *struct{}) (*MeOutput, error) {
	claims, ok := jwtauth.FromContext(ctx)
	if !ok {
		return nil, huma.Error401Unauthorized("not authenticated")
	}
	return &MeOutput{Body: userOut{Name: claims.Name, Role: claims.Role, Email: claims.Email}}, nil
}

// ── helpers ─────────────────────────────────────────────────────────────────

// issue mints tokens, sets cookies and returns the auth response.
func (h *Handler) issue(_ context.Context, u db.User) (*AuthOutput, error) {
	au := jwtauth.User{ID: u.ID, Email: u.Email, Role: u.Role, Name: u.Name}
	access, err := h.tokens.Issue(au, jwtauth.AccessToken)
	if err != nil {
		return nil, huma.Error500InternalServerError("issue access token", err)
	}
	refresh, err := h.tokens.Issue(au, jwtauth.RefreshToken)
	if err != nil {
		return nil, huma.Error500InternalServerError("issue refresh token", err)
	}
	out := &AuthOutput{
		SetCookie: jwtauth.AuthCookies(access, refresh, h.tokens.AccessTTL(), h.tokens.RefreshTTL(), h.secure),
	}
	out.Body.User = userOut{Name: u.Name, Role: u.Role, Email: u.Email}
	out.Body.AccessToken = access
	return out, nil
}

// rateLimit allows up to 10 attempts per key per minute (best-effort; if Redis
// is unavailable the request is allowed).
func (h *Handler) rateLimit(ctx context.Context, key string) error {
	if h.rdb == nil {
		return nil
	}
	rkey := "rl:" + key
	n, err := h.rdb.Incr(ctx, rkey).Result()
	if err != nil {
		return nil // fail open
	}
	if n == 1 {
		_ = h.rdb.Expire(ctx, rkey, time.Minute).Err()
	}
	if n > 10 {
		return huma.Error429TooManyRequests("too many attempts, slow down")
	}
	return nil
}

// Register wires the auth operations onto the API.
func (h *Handler) Register(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "auth-register", Method: http.MethodPost, Path: "/v1/auth/register",
		Summary: "Register a new user", Tags: []string{"Auth"},
		DefaultStatus: http.StatusCreated,
	}, h.Signup)

	huma.Register(api, huma.Operation{
		OperationID: "auth-login", Method: http.MethodPost, Path: "/v1/auth/login",
		Summary: "Log in", Tags: []string{"Auth"},
	}, h.Login)

	huma.Register(api, huma.Operation{
		OperationID: "auth-refresh", Method: http.MethodPost, Path: "/v1/auth/refresh",
		Summary: "Refresh access token", Tags: []string{"Auth"},
	}, h.Refresh)

	huma.Register(api, huma.Operation{
		OperationID: "auth-logout", Method: http.MethodPost, Path: "/v1/auth/logout",
		Summary: "Log out", Tags: []string{"Auth"},
	}, h.Logout)

	huma.Register(api, huma.Operation{
		OperationID: "auth-me", Method: http.MethodGet, Path: "/v1/me",
		Summary: "Current user", Tags: []string{"Auth"}, Security: apisec.Bearer(),
	}, h.Me)
}
