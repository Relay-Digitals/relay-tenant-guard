-- name: ListAlerts :many
SELECT id, type, severity, inst, pt, message, rel_time, sort_key, acked
FROM alerts
WHERE ($1::text = '' OR severity = $1)
ORDER BY sort_key;

-- name: AckAlert :execrows
UPDATE alerts SET acked = true, acked_at = now() WHERE id = $1;

-- name: ListMaintenance :many
SELECT tenant_id, enabled, message, updated_at
FROM maintenance_state ORDER BY updated_at DESC;

-- name: GetMaintenance :one
SELECT tenant_id, enabled, message, updated_at
FROM maintenance_state WHERE tenant_id = $1;

-- name: SetMaintenance :exec
INSERT INTO maintenance_state (tenant_id, enabled, message, updated_at)
VALUES ($1, $2, $3, now())
ON CONFLICT (tenant_id) DO UPDATE SET enabled = $2, message = $3, updated_at = now();
