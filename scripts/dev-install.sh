#!/usr/bin/env bash
# Run a locally built pi-web as your main instance ("dev channel").
#
#   scripts/dev-install.sh install     # put ./pi-web in place of the installed binary, restart
#   scripts/dev-install.sh uninstall   # put the release binary back, restart
#   scripts/dev-install.sh status      # which binary is installed
#
# Uses the same service, port, token and data as the normal install, so the
# Tailscale URL keeps working. The first install keeps the installed release
# binary as <binary>.release; uninstall restores it. A later `pi install` /
# `/pi-web update` still replaces the binary with a release; run install again.
#
# Environment (all optional, mainly for tests):
#   PI_WEB_INSTALL_DIR   where the installed binary lives (default ~/.pi/agent/bin)
#   PI_WEB_DEV_BINARY    the built binary to install (default ./pi-web)
#   PI_WEB_NO_RESTART=1  don't restart the service
set -euo pipefail

INSTALL_DIR="${PI_WEB_INSTALL_DIR:-$HOME/.pi/agent/bin}"
INSTALLED="$INSTALL_DIR/pi-web"
RELEASE_BACKUP="$INSTALLED.release"
BUILT="${PI_WEB_DEV_BINARY:-./pi-web}"

info() { echo "dev-install: $*"; }
die() { echo "dev-install: $*" >&2; exit 1; }

version_of() { "$1" -version 2>/dev/null | head -1 || echo "unknown"; }

restart_service() {
  if [[ "${PI_WEB_NO_RESTART:-}" == "1" ]]; then
    info "not restarting (PI_WEB_NO_RESTART=1)"
    return
  fi
  case "$(uname -s)" in
    Linux)
      if systemctl --user cat pi-web.service >/dev/null 2>&1; then
        systemctl --user restart pi-web.service
        info "restarted pi-web.service"
        return
      fi
      ;;
    Darwin)
      local plist="$HOME/Library/LaunchAgents/com.pi-web.plist"
      if [[ -f "$plist" ]]; then
        launchctl unload "$plist" 2>/dev/null || true
        launchctl load "$plist"
        info "restarted com.pi-web"
        return
      fi
      ;;
  esac
  info "no pi-web service found; restart pi-web yourself to use the new binary"
}

# Copy to a temp file next to the target, then rename: replacing a running
# binary in place fails ("text file busy") and a half-written file must never
# be what the service starts.
install_file() {
  local src="$1" dest="$2" tmp
  tmp="$(mktemp "${dest}.XXXXXX")"
  cp "$src" "$tmp"
  chmod 755 "$tmp"
  mv -f "$tmp" "$dest"
}

cmd_install() {
  [[ -x "$BUILT" ]] || die "no built binary at $BUILT (run make build first)"
  mkdir -p "$INSTALL_DIR"
  if [[ -x "$INSTALLED" && ! -e "$RELEASE_BACKUP" ]]; then
    install_file "$INSTALLED" "$RELEASE_BACKUP"
    info "kept the release binary ($(version_of "$RELEASE_BACKUP")) as $RELEASE_BACKUP"
  fi
  install_file "$BUILT" "$INSTALLED"
  info "installed $(version_of "$INSTALLED") at $INSTALLED"
  restart_service
}

cmd_uninstall() {
  [[ -x "$RELEASE_BACKUP" ]] || die "no release binary kept at $RELEASE_BACKUP; reinstall with: pi install npm:@ygncode/pi-web@beta"
  install_file "$RELEASE_BACKUP" "$INSTALLED"
  rm -f "$RELEASE_BACKUP"
  info "restored the release binary ($(version_of "$INSTALLED"))"
  restart_service
}

cmd_status() {
  if [[ -x "$INSTALLED" ]]; then
    info "installed: $(version_of "$INSTALLED") ($INSTALLED)"
  else
    info "installed: none at $INSTALLED"
  fi
  if [[ -x "$RELEASE_BACKUP" ]]; then
    info "dev channel: on (release kept: $(version_of "$RELEASE_BACKUP"))"
  else
    info "dev channel: off"
  fi
}

case "${1:-}" in
  install) cmd_install ;;
  uninstall) cmd_uninstall ;;
  status) cmd_status ;;
  *) die "usage: $0 install|uninstall|status" ;;
esac
