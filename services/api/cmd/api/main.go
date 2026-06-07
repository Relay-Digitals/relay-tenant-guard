// Command api is the Relay Tenant Guard HTTP server.
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/config"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/database"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"
	"github.com/relay-digitals/relay-tenant-guard/services/api/internal/httpapi"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo}))
	slog.SetDefault(logger)

	if err := run(); err != nil {
		slog.Error("fatal", "err", err)
		os.Exit(1)
	}
}

func run() error {
	cfg, err := config.Load()
	if err != nil {
		return fmt.Errorf("load config: %w", err)
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	pool, err := database.NewPool(ctx, cfg.DatabaseURL)
	if err != nil {
		return fmt.Errorf("connect postgres: %w", err)
	}
	defer pool.Close()

	if cfg.AutoMigrate {
		if err := database.MigrateUp(ctx, pool, "migrations"); err != nil {
			return fmt.Errorf("auto-migrate: %w", err)
		}
	}

	rdb, err := database.NewRedis(ctx, cfg.RedisURL)
	if err != nil {
		// Redis is used for rate-limiting only; degrade gracefully.
		slog.Warn("redis unavailable, rate-limiting disabled", "err", err)
		rdb = nil
	} else {
		defer func() { _ = rdb.Close() }()
	}

	// Background staleness sweep: flips tenants that have stopped reporting to
	// offline. Never touches NULL-heartbeat (seed/demo) rows.
	go runHeartbeatSweep(ctx, db.New(pool), cfg.SweepSeconds, cfg.HeartbeatStaleSeconds)

	handler := httpapi.New(cfg, pool, rdb)
	srv := &http.Server{
		Addr:              fmt.Sprintf(":%d", cfg.HTTPPort),
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
	}

	go func() {
		slog.Info("listening", "port", cfg.HTTPPort, "docs", fmt.Sprintf("http://localhost:%d/docs", cfg.HTTPPort))
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			slog.Error("server error", "err", err)
			stop()
		}
	}()

	<-ctx.Done()
	slog.Info("shutting down")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	return srv.Shutdown(shutdownCtx)
}

// runHeartbeatSweep marks tenants offline when their last heartbeat is older
// than staleSeconds, every sweepSeconds. It exits when ctx is cancelled.
func runHeartbeatSweep(ctx context.Context, q *db.Queries, sweepSeconds, staleSeconds int) {
	if sweepSeconds <= 0 {
		sweepSeconds = 30
	}
	if staleSeconds <= 0 {
		staleSeconds = 90
	}
	ticker := time.NewTicker(time.Duration(sweepSeconds) * time.Second)
	defer ticker.Stop()
	slog.Info("heartbeat sweep started", "intervalSec", sweepSeconds, "staleSec", staleSeconds)
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			sweepCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
			n, err := q.SweepStaleTenants(sweepCtx, staleSeconds)
			cancel()
			if err != nil {
				slog.Warn("heartbeat sweep failed", "err", err)
				continue
			}
			if n > 0 {
				slog.Info("heartbeat sweep flipped tenants offline", "count", n, "staleSec", staleSeconds)
			}
		}
	}
}
