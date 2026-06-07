DROP INDEX IF EXISTS idx_tenants_agent_key;
ALTER TABLE tenants DROP COLUMN IF EXISTS agent_key;
ALTER TABLE tenants DROP COLUMN IF EXISTS last_heartbeat_at;
ALTER TABLE tenants DROP COLUMN IF EXISTS actual_machine_id;
