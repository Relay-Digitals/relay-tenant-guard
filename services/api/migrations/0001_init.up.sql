-- Relay Tenant Guard — core schema
-- Model: Client (PT) -> many App instances ("tenants").

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── users ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'Admin',
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── geo (city reference) ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS geo_cities (
    city TEXT PRIMARY KEY,
    x    DOUBLE PRECISION NOT NULL,
    y    DOUBLE PRECISION NOT NULL,
    lat  DOUBLE PRECISION NOT NULL,
    lng  DOUBLE PRECISION NOT NULL
);

-- ── clients (PT) ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clients (
    id    TEXT PRIMARY KEY,                 -- slug, e.g. "garuda-retail"
    pt    TEXT NOT NULL,                    -- legal name "PT Garuda Retail Group"
    short TEXT NOT NULL,                    -- display "Garuda Retail"
    city  TEXT NOT NULL REFERENCES geo_cities(city)
);

-- ── tenants (app instances) ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tenants (
    id          TEXT PRIMARY KEY,           -- "inst_001"
    client_id   TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    app         TEXT NOT NULL,
    city        TEXT NOT NULL REFERENCES geo_cities(city),
    env         TEXT NOT NULL,
    domain      TEXT NOT NULL,              -- registered domain
    ip          TEXT NOT NULL,              -- current/actual IP
    version     TEXT NOT NULL,
    latest      TEXT NOT NULL,
    outdated    BOOLEAN NOT NULL DEFAULT false,
    status      TEXT NOT NULL,              -- online|degraded|offline|maintenance
    maintenance BOOLEAN NOT NULL DEFAULT false,
    uptime      DOUBLE PRECISION NOT NULL,
    last_beat   TEXT NOT NULL,
    cpu         INTEGER NOT NULL DEFAULT 0,
    ram         INTEGER NOT NULL DEFAULT 0,
    disk        INTEGER NOT NULL DEFAULT 0,
    users       INTEGER NOT NULL DEFAULT 0,
    resp_ms     INTEGER[] NOT NULL DEFAULT '{}',  -- response-time sparkline
    plan        TEXT NOT NULL,
    mrr         BIGINT NOT NULL,            -- IDR integer
    sub         TEXT NOT NULL,              -- paid|late|overdue
    due_days    INTEGER NOT NULL,
    integrity   TEXT NOT NULL,              -- ok|mismatch|clone
    license     TEXT NOT NULL,
    fp_machine  TEXT NOT NULL,
    fp_reg_domain TEXT NOT NULL,
    fp_reg_ip   TEXT NOT NULL,
    fp_cur_domain TEXT NOT NULL,
    fp_cur_ip   TEXT NOT NULL,
    fp_cur_machine TEXT,                    -- non-null only for clones
    issued      TEXT NOT NULL,
    expires     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tenants_client ON tenants(client_id);
CREATE INDEX IF NOT EXISTS idx_tenants_status ON tenants(status);
CREATE INDEX IF NOT EXISTS idx_tenants_sub ON tenants(sub);
CREATE INDEX IF NOT EXISTS idx_tenants_integrity ON tenants(integrity);

-- ── alerts ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS alerts (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type      TEXT NOT NULL,                -- clone|offline|overdue|mismatch|maintenance|resource|version
    severity  TEXT NOT NULL,                -- critical|warning|info
    inst      TEXT NOT NULL,                -- app/instance name
    pt        TEXT NOT NULL,                -- client legal name
    message   TEXT NOT NULL,
    rel_time  TEXT NOT NULL,                -- human "8 mnt lalu"
    sort_key  INTEGER NOT NULL DEFAULT 0,   -- preserves authored ordering
    acked     BOOLEAN NOT NULL DEFAULT false,
    acked_at  TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);

-- ── maintenance_state (remote screen toggle) ────────────────────────────────
CREATE TABLE IF NOT EXISTS maintenance_state (
    tenant_id  TEXT PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
    enabled    BOOLEAN NOT NULL DEFAULT false,
    message    TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
