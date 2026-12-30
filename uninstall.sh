#!/usr/bin/env bash
set -euo pipefail

# pi-web uninstaller — removes binary, service config, and runtime state.
# Run by `/pi-web uninstall` in pi, which removes the pi package afterwards, or
# by hand. `pi remove` alone does not run it: npm 7 and later have no uninstall
# scripts.
#
# The key for the piremotecontrol website goes too: with it, a later install would
# connect again without anybody asking for it. A key that may belong to another
# pi-web on this computer is kept and named.
#
# Kept intact (survives uninstall → preserves data for reinstall):
#   - ~/.pi/agent/pi-web.sqlite          (settings, scratchpads, project prefs)
#   - ~/.config/pi-web/env               (PI_WEB_TOKEN, PATH, etc.)
#   - ~/.pi/agent/sessions/              (session files)

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info()  { echo -e "${GREEN}→${NC} $*" >&2; }
warn()  { echo -e "${YELLOW}⚠${NC} $*" >&2; }
skip()  { echo -e "  ${YELLOW}(skipped)${NC} $*" >&2; }

# Determine binary location (matches install.sh logic). Without a hint, take the
# standalone install if there is one, else what the pi package installed.
STANDALONE_DIR="${PI_WEB_STANDALONE_DIR:-/usr/local/bin}"
if [[ -n "${PI_WEB_INSTALL_DIR:-}" ]]; then
  BINARY="${PI_WEB_INSTALL_DIR}/pi-web"
elif [[ -n "${npm_package_name:-}" || ! -f "${STANDALONE_DIR}/pi-web" ]]; then
  BINARY="${HOME}/.pi/agent/bin/pi-web"
else
  BINARY="${STANDALONE_DIR}/pi-web"
fi

SYSTEMD_SERVICE="${HOME}/.config/systemd/user/pi-web.service"
LAUNCHD_PLIST="${HOME}/Library/LaunchAgents/com.pi-web.plist"

# The service may belong to another pi-web on this computer. Only the one that
# starts $BINARY is ours to stop and remove.
service_is_ours() {
  case "$(uname -s)" in
    Linux)
      [[ -f "$SYSTEMD_SERVICE" ]] || return 1
      local line
      while IFS= read -r line; do
        [[ "$line" == "ExecStart=${BINARY}" || "$line" == "ExecStart=${BINARY} "* ]] && return 0
      done < "$SYSTEMD_SERVICE"
      return 1
      ;;
    Darwin) grep -qF "<string>${BINARY}</string>" "$LAUNCHD_PLIST" 2>/dev/null ;;
    *) return 1 ;;
  esac
}

# ── Stop running instance ──────────────────────────────────────────
stop_service() {
  info "Stopping running pi-web instance..."
  if service_is_ours; then
    if [[ "$(uname -s)" == "Linux" ]]; then
      systemctl --user stop pi-web.service 2>/dev/null || true
    else
      launchctl bootout "gui/$(id -u)/com.pi-web" 2>/dev/null || launchctl unload "$LAUNCHD_PLIST" 2>/dev/null || true
    fi
  fi
  # Only the program itself, not every command that mentions its path.
  pkill -f "^${BINARY}( |\$)" 2>/dev/null || true
  sleep 1
}

# ── Remove the website's key ───────────────────────────────────────
# The agent dir of the service: the env file's, else the default one.
service_agent_dir() {
  local dir
  dir="$(sed -n 's/^[[:space:]]*PI_CODING_AGENT_DIR=//p' "${HOME}/.config/pi-web/env" 2>/dev/null | tail -1 | tr -d '\r' || true)"
  dir="${dir%"${dir##*[![:space:]]}"}"
  case "$dir" in
    \"*\" | \'*\') dir="${dir:1:${#dir}-2}" ;;
  esac
  printf '%s\n' "${dir:-${HOME}/.pi/agent}"
}

# The program that process $1 runs. Its command line would not do: a pi-web that
# was found through PATH is only called "pi-web" there.
program_of() {
  local program
  program="$(readlink "/proc/$1/exe" 2>/dev/null || true)"
  if [[ -z "$program" ]]; then
    program="$(PATH="$PATH:/usr/sbin" lsof -a -p "$1" -d txt -Fn 2>/dev/null | sed -n 's/^n//p' | head -1 || true)"
  fi
  printf '%s\n' "${program% (deleted)}"
}

# Whether a program other than $BINARY runs on agent dir $1, or may do so. Ours can
# take some seconds to stop.
used_by_another() {
  local state pid program
  for state in "$1/pi-web/pi-web-state.json" "$1/pi-web/pi-web-state-dev.json"; do
    [[ -e "$state" ]] || continue
    pid="$(sed -n 's/.*"pid": *\([0-9][0-9]*\).*/\1/p' "$state" 2>/dev/null | head -1 || true)"
    [[ -n "$pid" ]] || return 0
    [[ -n "$(ps -p "$pid" -o command= 2>/dev/null || true)" ]] || continue
    program="$(program_of "$pid")"
    [[ "$program" == "$BINARY" || "$program" -ef "$BINARY" ]] || return 0
  done
  return 1
}

# Whether there is another pi-web on this computer that $BINARY is not.
another_is_installed() {
  local other
  if [[ -f "$SYSTEMD_SERVICE" || -f "$LAUNCHD_PLIST" ]] && ! service_is_ours; then return 0; fi
  for other in "${HOME}/.pi/agent/bin/pi-web" "${STANDALONE_DIR}/pi-web" "$(command -v pi-web || true)"; do
    if [[ -f "$other" && ! "$other" -ef "$BINARY" ]]; then return 0; fi
  done
  return 1
}

# Whether the key in agent dir $1 is certainly the one of the pi-web that goes.
key_is_ours() {
  if used_by_another "$1"; then return 1; fi
  if [[ "$1" -ef "$(service_agent_dir)" ]]; then
    service_is_ours || ! another_is_installed
  else
    [[ -n "${PI_CODING_AGENT_DIR:-}" && "$1" -ef "$PI_CODING_AGENT_DIR" ]] && ! another_is_installed
  fi
}

# A key that may belong to another pi-web stays, but never without a word.
# /pi-web uninstall shows every line about the piremotecontrol website.
remove_website_key() {
  local dir key
  for dir in "$(service_agent_dir)" "${PI_CODING_AGENT_DIR:-}" "${HOME}/.pi/agent"; do
    key="${dir}/pi-web/remote.json"
    if [[ -z "$dir" ]] || [[ ! -e "$key" && ! -L "$key" ]]; then continue; fi
    if key_is_ours "$dir"; then
      rm -f "$key"
      info "Removed the key for the piremotecontrol website: ${key}. The website still lists this computer until you remove it there, in Settings > Machines."
    elif [[ "${kept_keys:-}" != *"|${key}|"* ]]; then
      kept_keys="${kept_keys:-}|${key}|"
      warn "Kept a key for the piremotecontrol website, because another pi-web may use it: ${key}. A pi-web that uses this folder connects with it. To remove it: rm $(printf '%q' "$key")"
    fi
  done
}

# ── Remove binary ──────────────────────────────────────────────────
remove_binary() {
  if [[ -f "$BINARY" ]]; then
    info "Removing binary: ${BINARY}"
    rm -f "$BINARY"
  else
    skip "binary not found at ${BINARY}"
  fi
  local ctl="${BINARY%/*}/pi-web-ctl"
  if [[ -f "$ctl" ]]; then
    info "Removing skill CLI: ${ctl}"
    rm -f "$ctl"
  fi
}

# ── Remove version file ─────────────────────────────────────────────
remove_version_file() {
  local vf="${HOME}/.pi/agent/pi-web-version"
  if [[ -f "$vf" ]]; then
    info "Removing version file: ${vf}"
    rm -f "$vf"
  else
    skip "version file not found"
  fi
}

# ── Remove runtime state ────────────────────────────────────────────
remove_state() {
  local state="${HOME}/.pi/agent/pi-web/pi-web-state.json"
  local pid
  pid="$(sed -n 's/.*"pid": *\([0-9][0-9]*\).*/\1/p' "$state" 2>/dev/null | head -1 || true)"
  if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
    skip "state file belongs to another running pi-web: ${state}"
  elif [[ -f "$state" ]]; then
    info "Removing state file: ${state}"
    rm -f "$state"
  else
    skip "state file not found"
  fi

  # Remove the parent dir if empty
  local parent_dir="${HOME}/.pi/agent/pi-web"
  if [[ -d "$parent_dir" ]]; then
    rmdir "$parent_dir" 2>/dev/null || true
  fi
}

# ── Clean up stale npm temp dirs ────────────────────────────────────
cleanup_npm_temps() {
  local pattern="${HOME}/.pi/agent/npm/node_modules/@ygncode/.pi-web-*"
  local count=0
  for d in $pattern; do
    if [[ -d "$d" ]]; then
      rm -rf "$d"
      count=$((count + 1))
    fi
  done
  if [[ $count -gt 0 ]]; then
    info "Cleaned up ${count} stale npm temp dir(s)"
  fi
}

# ── Remove macOS launchd plist ─────────────────────────────────────
remove_macos_plist() {
  if service_is_ours; then
    info "Removing launchd plist: ${LAUNCHD_PLIST}"
    rm -f "$LAUNCHD_PLIST"
  elif [[ -f "$LAUNCHD_PLIST" ]]; then
    skip "launchd plist starts another pi-web: ${LAUNCHD_PLIST}"
  else
    skip "launchd plist not found"
  fi
}

# ── Remove Linux systemd service ────────────────────────────────────
remove_linux_service() {
  if service_is_ours; then
    info "Removing systemd user service: ${SYSTEMD_SERVICE}"
    # Disable first (while the unit file still exists) to clear the
    # default.target.wants symlink that `systemctl --user enable` created;
    # removing the file alone would leave a dangling symlink.
    systemctl --user disable pi-web.service 2>/dev/null || true
    rm -f "$SYSTEMD_SERVICE"
    systemctl --user daemon-reload 2>/dev/null || true
  elif [[ -f "$SYSTEMD_SERVICE" ]]; then
    skip "systemd service starts another pi-web: ${SYSTEMD_SERVICE}"
  else
    skip "systemd service not found"
  fi
}

# ── Main ────────────────────────────────────────────────────────────
main() {
  echo ""
  info "pi-web uninstaller"
  echo ""

  stop_service
  # Before the binary: if this fails, the uninstall can be run again.
  remove_website_key
  remove_binary
  remove_version_file
  remove_state
  cleanup_npm_temps

  case "$(uname -s)" in
    Darwin) remove_macos_plist ;;
    Linux)  remove_linux_service ;;
  esac

  info "pi-web service and binary removed."
  info "Data preserved: ~/.pi/agent/pi-web.sqlite, ~/.config/pi-web/env"
  echo ""
}

main
