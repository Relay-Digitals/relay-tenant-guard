-- name: GetUserByEmail :one
SELECT id, email, name, role, password_hash, created_at
FROM users WHERE email = $1;

-- name: GetUserByID :one
SELECT id, email, name, role, password_hash, created_at
FROM users WHERE id = $1;

-- name: CreateUser :one
INSERT INTO users (email, name, role, password_hash)
VALUES ($1, $2, $3, $4)
RETURNING id, email, name, role, password_hash, created_at;
