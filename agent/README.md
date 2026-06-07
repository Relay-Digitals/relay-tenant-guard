# Relay Tenant Guard — Monitoring Agent

A tiny, portable monitoring agent that runs on each deployed app instance and
reports live health to the Relay Tenant Guard backend. It turns the console from
static demo data into a real, live monitor.

The shell agent (`relay-agent.sh`) needs only **`curl` + coreutils** — no
runtime, no jq, no bash-isms. It POSTs a heartbeat every interval to
`POST /v1/ingest/heartbeat`, authenticating with a per-tenant **agent key** via
the `X-Relay-Key` header.

## What it reports

| Field       | Source                                            |
| ----------- | ------------------------------------------------- |
| `machineId` | `/etc/machine-id` (or `/var/lib/dbus/machine-id`) |
| `cpu`       | `/proc/stat` delta over a ~1s sample (%)          |
| `ram`       | `/proc/meminfo` (used / total %)                  |
| `disk`      | `df -P /` (root filesystem use %)                 |
| `version`   | `RELAY_VERSION` env                               |

The server uses `machineId` vs. the license's **registered** fingerprint to
detect tampering: equal → `ok`; different → `mismatch`; a *second distinct*
machine using the same key → `clone` (raises a critical alert).

## Configuration (environment)

| Variable         | Required | Default   | Meaning                          |
| ---------------- | -------- | --------- | -------------------------------- |
| `RELAY_URL`      | yes      | —         | API base URL, e.g. `https://guard.relay.id` |
| `RELAY_KEY`      | yes      | —         | Per-tenant agent key (`X-Relay-Key`) |
| `RELAY_INTERVAL` | no       | `30`      | Seconds between heartbeats        |
| `RELAY_VERSION`  | no       | `unknown` | App version string to report      |

## Install (one-liner)

This is the exact snippet the console **Settings** view shows for an instance:

```sh
curl -fsSL https://guard.relay.id/agent/install.sh | RELAY_URL=https://guard.relay.id RELAY_KEY=RTG-XXXX-XXXX-XXXX sh
```

It drops `relay-agent` into `/usr/local/bin`, writes a `relay-agent.service`
systemd unit baked with your env, then `enable --now`s it. Follow logs with:

```sh
journalctl -u relay-agent -f
```

## Test without installing (`--once`)

Send a single foreground heartbeat — no systemd, no files left behind:

```sh
curl -fsSL https://guard.relay.id/agent/install.sh | RELAY_URL=https://guard.relay.id RELAY_KEY=RTG-XXXX-XXXX-XXXX sh -s -- --once
```

Or run the script directly from this folder:

```sh
RELAY_URL=http://localhost:8090 RELAY_KEY=RTG-XXXX-XXXX-XXXX ./relay-agent.sh --once
```

## Connectivity probe

```sh
curl -fsS https://guard.relay.id/v1/ingest/health
# {"ok":true,"service":"relay-ingest"}
```

## Maintenance screen

Each heartbeat response includes `maintenance: true|false`. When `true`, the
agent logs a NOTICE and your app should render its maintenance screen. Toggle it
from the console (or `POST /v1/maintenance/{tenantId}`).

## Manual heartbeat (curl)

```sh
curl -fsS -X POST http://localhost:8090/v1/ingest/heartbeat \
  -H 'Content-Type: application/json' \
  -H 'X-Relay-Key: RTG-7596-ACA2-5798' \
  -d '{"machineId":"77342762-a1e1-cf44-efd85aa127a0","version":"4.7.0","cpu":21,"ram":47,"disk":49}'
```

The agent key is the tenant's `license` value (visible in the console Licenses
view, or `SELECT agent_key FROM tenants WHERE id='inst_001';`).
