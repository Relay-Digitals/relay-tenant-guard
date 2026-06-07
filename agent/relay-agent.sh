#!/bin/sh
# relay-agent — portable POSIX monitoring agent for Relay Tenant Guard.
#
# Collects host metrics and POSTs a heartbeat to the Relay ingest endpoint on a
# fixed interval. Dependencies: curl + coreutils only (no jq, no bash-isms).
#
# Configuration (environment):
#   RELAY_URL       Base API URL, e.g. https://guard.relay.id        (required)
#   RELAY_KEY       Per-tenant agent key (X-Relay-Key)               (required)
#   RELAY_INTERVAL  Seconds between heartbeats                       (default 30)
#   RELAY_VERSION   App version string to report                     (default unknown)
#
# Usage:
#   RELAY_URL=... RELAY_KEY=... ./relay-agent.sh           # run forever
#   RELAY_URL=... RELAY_KEY=... ./relay-agent.sh --once    # single heartbeat
set -eu

RELAY_URL="${RELAY_URL:-}"
RELAY_KEY="${RELAY_KEY:-}"
RELAY_INTERVAL="${RELAY_INTERVAL:-30}"
RELAY_VERSION="${RELAY_VERSION:-unknown}"

ONCE=0
[ "${1:-}" = "--once" ] && ONCE=1

if [ -z "$RELAY_URL" ] || [ -z "$RELAY_KEY" ]; then
  echo "relay-agent: RELAY_URL and RELAY_KEY are required" >&2
  exit 2
fi

# Strip a trailing slash from the URL so we can append paths cleanly.
RELAY_URL="${RELAY_URL%/}"

log() { echo "[relay-agent] $*"; }

# ── machine id ──────────────────────────────────────────────────────────────
read_machine_id() {
  if [ -r /etc/machine-id ]; then
    cat /etc/machine-id
  elif [ -r /var/lib/dbus/machine-id ]; then
    cat /var/lib/dbus/machine-id
  elif command -v hostname >/dev/null 2>&1; then
    # Fallback for hosts without a machine-id (e.g. macOS): stable per host.
    hostname | cksum | tr -d ' '
  else
    echo "unknown-machine"
  fi
}

# ── cpu% (delta over /proc/stat, ~1s sample) ────────────────────────────────
cpu_pct() {
  if [ ! -r /proc/stat ]; then echo 0; return; fi
  set -- $(awk '/^cpu /{print $2,$3,$4,$5,$6,$7,$8}' /proc/stat)
  idle1=$4; total1=$(( $1 + $2 + $3 + $4 + $5 + $6 + $7 ))
  sleep 1
  set -- $(awk '/^cpu /{print $2,$3,$4,$5,$6,$7,$8}' /proc/stat)
  idle2=$4; total2=$(( $1 + $2 + $3 + $4 + $5 + $6 + $7 ))
  dt=$(( total2 - total1 )); di=$(( idle2 - idle1 ))
  if [ "$dt" -le 0 ]; then echo 0; return; fi
  echo $(( (100 * (dt - di)) / dt ))
}

# ── mem% (from /proc/meminfo) ───────────────────────────────────────────────
mem_pct() {
  if [ ! -r /proc/meminfo ]; then echo 0; return; fi
  awk '
    /^MemTotal:/     {tot=$2}
    /^MemAvailable:/ {avail=$2}
    END {
      if (tot > 0) printf "%d", (100 * (tot - avail)) / tot; else print 0
    }' /proc/meminfo
}

# ── disk% (df on root, POSIX output) ────────────────────────────────────────
disk_pct() {
  df -P / 2>/dev/null | awk 'NR==2 {gsub(/%/,"",$5); print $5+0}' || echo 0
}

# ── one heartbeat ───────────────────────────────────────────────────────────
heartbeat() {
  MID=$(read_machine_id)
  CPU=$(cpu_pct)
  RAM=$(mem_pct)
  DISK=$(disk_pct)

  BODY=$(printf '{"machineId":"%s","version":"%s","cpu":%s,"ram":%s,"disk":%s}' \
    "$MID" "$RELAY_VERSION" "$CPU" "$RAM" "$DISK")

  RESP=$(curl -fsS -X POST \
    -H "Content-Type: application/json" \
    -H "X-Relay-Key: $RELAY_KEY" \
    -d "$BODY" \
    "$RELAY_URL/v1/ingest/heartbeat" 2>/dev/null) || {
      log "heartbeat failed (network/key); cpu=$CPU ram=$RAM disk=$DISK"
      return 1
    }

  log "ok cpu=$CPU ram=$RAM disk=$DISK -> $RESP"

  # Honor the maintenance flag (grep, since we avoid jq).
  if printf '%s' "$RESP" | grep -q '"maintenance":true'; then
    log "NOTICE: maintenance mode is ACTIVE for this instance — app should show the maintenance screen."
  fi
  # Surface integrity warnings.
  if printf '%s' "$RESP" | grep -q '"integrity":"clone"'; then
    log "ALERT: integrity=clone reported by server (license used on another machine)."
  elif printf '%s' "$RESP" | grep -q '"integrity":"mismatch"'; then
    log "WARN: integrity=mismatch reported by server."
  fi
  return 0
}

log "starting url=$RELAY_URL interval=${RELAY_INTERVAL}s version=$RELAY_VERSION"

if [ "$ONCE" -eq 1 ]; then
  heartbeat
  exit $?
fi

while :; do
  heartbeat || true
  sleep "$RELAY_INTERVAL"
done
