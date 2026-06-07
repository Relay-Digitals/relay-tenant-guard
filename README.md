# Relay Tenant Guard — `relay-tenant-guard`

Multi-tenant service monitoring for IT consultants — implemented from the Claude Design
handoff in `.design-reference/`. Model: **Client (PT) → many App instances (tenants)**,
monitored for uptime, integrity (anti-clone), billing, and remote maintenance.

## Apps & services

| Path | What | Stack |
|------|------|-------|
| `apps/landing`  | Marketing landing + auth (login / signup / workspace) | TanStack Start · Mantine · Motion |
| `apps/console`  | Tenant Guard console — Overview, Tenants, Server Map (Leaflet), Alerts, Billing, Lisensi & Integrity, Maintenance, Settings | TanStack Start · Mantine · TanStack Table/Query · Leaflet |
| `packages/theme`| Shared Mantine theme + design tokens | — |
| `services/api`  | Go/Huma OpenAPI backend, all domains | Go 1.23 · Huma · sqlc · pgx v5 · golang-migrate · Redis |

Full-bleed web (no device/browser frame). The mobile companion from the prototype is out of scope.

## Quick start

```bash
cp .env.example .env
docker compose up -d postgres redis garage
pnpm install && pnpm dev          # landing :3000, console :3001
cd services/api && make migrate-up && make dev   # API :8090 (/docs)
```

## Design system

Warm cream (`#F3EEE3`), surface white, ink `#14161C`, **brand amber `#BE6E16`** / orange `#EDA233`,
navy sidebar `#16171C`. Status: ok green / warn amber / crit red / maint purple. Fonts:
Hanken Grotesk (UI), Newsreader (italic serif accent), IBM Plex Mono (numbers/IDs). Tokens in
`packages/theme/src/tokens.ts`.
