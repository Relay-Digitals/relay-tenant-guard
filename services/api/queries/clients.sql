-- name: ListClients :many
SELECT id, pt, short, city FROM clients ORDER BY pt;

-- name: GetClient :one
SELECT id, pt, short, city FROM clients WHERE id = $1;

-- name: GetCity :one
SELECT city, x, y, lat, lng FROM geo_cities WHERE city = $1;
