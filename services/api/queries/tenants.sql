-- name: GetTenant :one
SELECT t.*, c.pt AS client_pt, c.short AS client_short
FROM tenants t JOIN clients c ON c.id = t.client_id
WHERE t.id = $1;

-- name: ListTenants :many
-- Filters: $1 status ('' = any), $2 client_id ('' = any), $3 search ('' = any).
SELECT t.*, c.pt AS client_pt, c.short AS client_short
FROM tenants t JOIN clients c ON c.id = t.client_id
WHERE ($1 = '' OR t.status = $1)
  AND ($2 = '' OR t.client_id = $2)
  AND ($3 = '' OR (
        t.app ILIKE '%' || $3 || '%' OR c.pt ILIKE '%' || $3 || '%'
     OR c.short ILIKE '%' || $3 || '%' OR t.fp_cur_domain ILIKE '%' || $3 || '%'
     OR t.ip ILIKE '%' || $3 || '%' OR t.city ILIKE '%' || $3 || '%'))
ORDER BY c.pt, t.app;

-- name: GetKPIs :one
SELECT
  COUNT(*)                                                  AS instances,
  (SELECT COUNT(*) FROM clients)                            AS clients,
  COUNT(*) FILTER (WHERE status IN ('online','degraded'))   AS online,
  COUNT(*) FILTER (WHERE status = 'degraded')               AS degraded,
  COUNT(*) FILTER (WHERE status = 'offline')                AS offline,
  COUNT(*) FILTER (WHERE status = 'maintenance')            AS maintenance,
  COUNT(*) FILTER (WHERE sub = 'overdue')                   AS overdue,
  COUNT(*) FILTER (WHERE sub = 'late')                      AS late,
  COUNT(*) FILTER (WHERE integrity <> 'ok')                 AS integrity,
  COUNT(*) FILTER (WHERE integrity = 'clone')               AS clones,
  COALESCE(SUM(mrr), 0)                                     AS mrr,
  COALESCE(SUM(mrr) FILTER (WHERE sub <> 'paid'), 0)        AS at_risk
FROM tenants;
