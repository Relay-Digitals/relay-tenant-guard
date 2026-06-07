// Package config loads runtime configuration from the environment.
package config

import (
	"fmt"
	"strings"
	"time"

	"github.com/caarlos0/env/v11"
)

// Config holds all runtime settings for the API.
type Config struct {
	AppEnv      string        `env:"APP_ENV" envDefault:"development"`
	HTTPPort    int           `env:"HTTP_PORT" envDefault:"8090"`
	JWTSecret   string        `env:"JWT_SECRET" envDefault:"change-me-in-prod-use-32-bytes-minimum"`
	AccessTTL   time.Duration `env:"-"`
	RefreshTTL  time.Duration `env:"-"`
	AccessMin   int           `env:"ACCESS_TTL_MIN" envDefault:"15"`
	RefreshHrs  int           `env:"REFRESH_TTL_HOURS" envDefault:"720"`
	CORSOrigins []string      `env:"CORS_ORIGINS" envSeparator:","`
	// Set the Secure flag on auth cookies. MUST be false when served over plain
	// HTTP (browsers drop Secure cookies on http://); set true behind HTTPS/TLS.
	CookieSecure bool   `env:"COOKIE_SECURE" envDefault:"false"`
	DatabaseURL  string `env:"DATABASE_URL" envDefault:"postgres://relay:relay@localhost:5432/relay?sslmode=disable"`
	RedisURL    string        `env:"REDIS_URL" envDefault:"redis://localhost:6379/0"`
	AutoMigrate bool          `env:"AUTO_MIGRATE" envDefault:"false"`

	// Heartbeat staleness sweep: a tenant that has reported at least once but
	// not within HeartbeatStaleSeconds is marked offline every SweepSeconds.
	HeartbeatStaleSeconds int `env:"HEARTBEAT_STALE_SECONDS" envDefault:"90"`
	SweepSeconds          int `env:"HEARTBEAT_SWEEP_SECONDS" envDefault:"30"`

	S3Endpoint  string `env:"S3_ENDPOINT"`
	S3Bucket    string `env:"S3_BUCKET"`
	S3AccessKey string `env:"S3_ACCESS_KEY"`
	S3SecretKey string `env:"S3_SECRET_KEY"`
}

// Load reads configuration from the environment, applying defaults.
func Load() (*Config, error) {
	cfg := &Config{}
	if err := env.Parse(cfg); err != nil {
		return nil, fmt.Errorf("parse env: %w", err)
	}
	cfg.AccessTTL = time.Duration(cfg.AccessMin) * time.Minute
	cfg.RefreshTTL = time.Duration(cfg.RefreshHrs) * time.Hour
	return cfg, nil
}

// IsProd reports whether the app is running in a production environment.
func (c *Config) IsProd() bool {
	return strings.EqualFold(c.AppEnv, "production")
}

// AllowedOrigins returns the CORS origins: the two local dev hosts plus any
// configured via CORS_ORIGINS (comma-separated).
func (c *Config) AllowedOrigins() []string {
	out := []string{"http://localhost:3000", "http://localhost:3001"}
	for _, o := range c.CORSOrigins {
		o = strings.TrimSpace(o)
		if o != "" {
			out = append(out, o)
		}
	}
	return out
}
