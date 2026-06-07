-- Relay Tenant Guard — live monitoring-agent ingest support.
-- Adds the columns the heartbeat endpoint + staleness sweep need.
--
-- Auth model: the existing per-tenant `license` value doubles as the agent key
-- (header X-Relay-Key). It is already unique-ish per tenant and present in seed.
-- A dedicated `agent_key` column is added as a stable, indexable handle and is
-- backfilled from `license` (falling back to a deterministic value).
--
-- Fingerprint model (unchanged intent):
--   fp_machine        = REGISTERED machine fingerprint (from the license).
--   actual_machine_id = what the AGENT last reported (clone/mismatch => differ).
--   fp_cur_machine    = the divergent machine id surfaced to the console (clones).

-- ── agent key (heartbeat credential) ───────────────────────────────────────
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS agent_key text;

-- Backfill: prefer the existing license as the key; else a deterministic value.
UPDATE tenants
   SET agent_key = COALESCE(NULLIF(license, ''), 'relay_live_' || left(md5(id), 8))
 WHERE agent_key IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_tenants_agent_key ON tenants(agent_key);

-- ── live heartbeat tracking ────────────────────────────────────────────────
-- NULL = this tenant has never reported (seed/demo rows stay authored).
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS last_heartbeat_at timestamptz;

-- Machine id the agent actually reports. Distinct from fp_machine (registered).
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS actual_machine_id text;

-- Runtime columns (status, cpu, ram, disk, version, ip, fp_machine) already
-- exist in 0001_init; nothing else to add.
