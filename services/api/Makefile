SHELL := /bin/bash

# Load .env from the repo root if present (DATABASE_URL etc.).
ENV_FILE ?= ../../.env
ifneq (,$(wildcard $(ENV_FILE)))
include $(ENV_FILE)
export
endif

DATABASE_URL ?= postgres://relay:relay@localhost:5432/relay?sslmode=disable
MIGRATIONS   := migrations
BIN          := bin/api

.PHONY: dev build run migrate-up migrate-down sqlc seed test tidy docker

## dev: hot-reload via air (falls back to `go run` if air is absent)
dev:
	@command -v air >/dev/null 2>&1 && air || go run ./cmd/api

## build: compile the server binary
build:
	mkdir -p bin
	go build -o $(BIN) ./cmd/api

## run: build then run
run: build
	$(BIN)

## migrate-up: apply all migrations
migrate-up:
	migrate -path $(MIGRATIONS) -database "$(DATABASE_URL)" up

## migrate-down: roll back one migration
migrate-down:
	migrate -path $(MIGRATIONS) -database "$(DATABASE_URL)" down 1

## sqlc: regenerate typed queries into internal/dbgen
sqlc:
	sqlc generate

## seed: regenerate the deterministic data seed from data.js, then migrate
seed:
	node $(MIGRATIONS)/gen_seed.js > $(MIGRATIONS)/0002_seed.up.sql
	$(MAKE) migrate-up

## test: run unit tests
test:
	go test ./... -count=1

## tidy: tidy go.mod
tidy:
	go mod tidy

## docker: build the container image
docker:
	docker build -t relay-tenant-guard-api .
