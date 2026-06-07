#!/bin/sh
# install.sh — install the Relay Tenant Guard monitoring agent as a systemd
# service (or run it once in the foreground for testing).
#
# Pipe-install (matches the console Settings snippet):
#   curl -fsSL https://guard.relay.id/agent/install.sh | RELAY_URL=https://guard.relay.id RELAY_KEY=RTG-XXXX-XXXX-XXXX sh
#
# Foreground test (no install, single heartbeat):
#   curl -fsSL .../install.sh | RELAY_URL=... RELAY_KEY=... sh -s -- --once
set -eu

RELAY_URL="${RELAY_URL:-}"
RELAY_KEY="${RELAY_KEY:-}"
RELAY_INTERVAL="${RELAY_INTERVAL:-30}"
RELAY_VERSION="${RELAY_VERSION:-unknown}"

BIN_PATH="/usr/local/bin/relay-agent"
UNIT_PATH="/etc/systemd/system/relay-agent.service"

# Where to fetch the agent script from. Defaults next to this installer on the
# same host that served it; override with RELAY_AGENT_SRC.
RELAY_AGENT_SRC="${RELAY_AGENT_SRC:-${RELAY_URL%/}/agent/relay-agent.sh}"

ONCE=0
[ "${1:-}" = "--once" ] && ONCE=1

if [ -z "$RELAY_URL" ] || [ -z "$RELAY_KEY" ]; then
  echo "install: RELAY_URL and RELAY_KEY are required" >&2
  echo "  e.g. RELAY_URL=https://guard.relay.id RELAY_KEY=RTG-XXXX-XXXX-XXXX sh install.sh" >&2
  exit 2
fi

log() { echo "[relay-install] $*"; }

# Locate the agent script: a sibling file (local run) or fetch it over HTTP.
SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" 2>/dev/null && pwd || echo "")
fetch_agent() {
  dest="$1"
  if [ -n "$SCRIPT_DIR" ] && [ -r "$SCRIPT_DIR/relay-agent.sh" ]; then
    cp "$SCRIPT_DIR/relay-agent.sh" "$dest"
  else
    log "fetching agent from $RELAY_AGENT_SRC"
    curl -fsSL "$RELAY_AGENT_SRC" -o "$dest"
  fi
  chmod +x "$dest"
}

# ── foreground test mode ────────────────────────────────────────────────────
if [ "$ONCE" -eq 1 ]; then
  TMP=$(mktemp)
  fetch_agent "$TMP"
  log "running one foreground heartbeat (no install)"
  RELAY_URL="$RELAY_URL" RELAY_KEY="$RELAY_KEY" \
    RELAY_INTERVAL="$RELAY_INTERVAL" RELAY_VERSION="$RELAY_VERSION" \
    sh "$TMP" --once
  rc=$?
  rm -f "$TMP"
  exit $rc
fi

# ── systemd install ─────────────────────────────────────────────────────────
SUDO=""
if [ "$(id -u)" -ne 0 ]; then
  if command -v sudo >/dev/null 2>&1; then SUDO="sudo"; else
    echo "install: must run as root (or have sudo) to install the service" >&2
    exit 1
  fi
fi

if ! command -v systemctl >/dev/null 2>&1; then
  echo "install: systemd not found. Use '--once' for foreground, or run relay-agent.sh under your init system." >&2
  exit 1
fi

log "installing agent to $BIN_PATH"
TMP=$(mktemp)
fetch_agent "$TMP"
$SUDO install -m 0755 "$TMP" "$BIN_PATH"
rm -f "$TMP"

log "writing systemd unit $UNIT_PATH"
$SUDO sh -c "cat > '$UNIT_PATH'" <<EOF
[Unit]
Description=Relay Tenant Guard monitoring agent
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
Environment=RELAY_URL=$RELAY_URL
Environment=RELAY_KEY=$RELAY_KEY
Environment=RELAY_INTERVAL=$RELAY_INTERVAL
Environment=RELAY_VERSION=$RELAY_VERSION
ExecStart=$BIN_PATH
Restart=always
RestartSec=10
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
EOF

log "enabling + starting relay-agent.service"
$SUDO systemctl daemon-reload
$SUDO systemctl enable --now relay-agent.service

log "done. Tail logs with: journalctl -u relay-agent -f"
