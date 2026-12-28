#!/usr/bin/env bash
# Verifies uninstall.sh in a sandboxed HOME with every service command shimmed.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

fail() { echo "FAIL: $*"$'\n'"$(cat "$work/out.log" "$work/calls.log" 2>/dev/null)" >&2; exit 1; }

os=Linux
home="$work/home"
package_binary="$home/.pi/agent/bin/pi-web"
standalone_binary="$work/standalone/pi-web"
unit="$home/.config/systemd/user/pi-web.service"
plist="$home/Library/LaunchAgents/com.pi-web.plist"
state="$home/.pi/agent/pi-web/pi-web-state.json"

# $1: the binary that the service starts.
setup() {
  rm -rf "${work:?}"/*
  mkdir -p "$work/shim" "$work/standalone" "$(dirname "$package_binary")" "$(dirname "$unit")" \
    "$(dirname "$plist")" "$(dirname "$state")" "$home/.config/pi-web"
  local tool
  for tool in systemctl launchctl pkill; do
    printf '#!/bin/sh\necho "%s $*" >> "%s"\n' "$tool" "$work/calls.log" > "$work/shim/$tool"
  done
  printf '#!/bin/sh\necho %s\n' "$os" > "$work/shim/uname"
  printf '#!/bin/sh\n' > "$work/shim/sleep"
  chmod +x "$work/shim"/*
  : > "$work/calls.log"
  touch "$package_binary" "$home/.pi/agent/pi-web.sqlite" "$home/.config/pi-web/env"
  if [[ "$os" == Linux ]]; then
    sed "s|/usr/local/bin/pi-web|$1|" "$REPO_ROOT/init/pi-web.service" > "$unit"
  else
    sed "s|/usr/local/bin/pi-web|$1|" "$REPO_ROOT/init/com.pi-web.plist" > "$plist"
  fi
}

run() {
  env -i "HOME=$home" "PATH=$work/shim:/usr/bin:/bin" "PI_WEB_STANDALONE_DIR=$work/standalone" "$@" \
    bash "$REPO_ROOT/uninstall.sh" > "$work/out.log" 2>&1 || fail "uninstall.sh exited non-zero"
}

called() { grep -q "$1" "$work/calls.log"; }

for os in Linux Darwin; do
  [[ "$os" == Linux ]] && service="$unit" stop="systemctl --user stop" || service="$plist" stop="launchctl bootout"

  # As /pi-web uninstall runs it.
  setup "$package_binary"
  touch "$standalone_binary"
  run npm_package_name=@ygncode/pi-web
  [[ ! -e "$package_binary" && ! -e "$service" ]] || fail "[$os] the package's pi-web is still there"
  called "$stop" || fail "[$os] the service was not stopped"
  called "pkill -f ^$package_binary( |\$)" || fail "[$os] pkill is not limited to the program"
  [[ -e "$standalone_binary" ]] || fail "[$os] removed the other pi-web"
  [[ -e "$home/.pi/agent/pi-web.sqlite" && -e "$home/.config/pi-web/env" ]] || fail "[$os] removed the user's data"

  # The service starts another pi-web: that one stays.
  setup "$standalone_binary"
  touch "$standalone_binary"
  printf '{\n  "pid": %s\n}\n' "$$" > "$state"
  run npm_package_name=@ygncode/pi-web
  [[ ! -e "$package_binary" ]] || fail "[$os] the package's pi-web is still there"
  [[ -e "$service" && -e "$standalone_binary" && -e "$state" ]] || fail "[$os] removed files of the other pi-web"
  ! grep -Eq 'systemctl|launchctl' "$work/calls.log" || fail "[$os] touched the other pi-web's service"

  # By hand after a plain `pi remove`: nothing says where the binary is.
  setup "$package_binary"
  run
  [[ ! -e "$package_binary" && ! -e "$service" ]] || fail "[$os] by hand: pi-web is still there"

  # By hand with a standalone install.
  setup "$standalone_binary"
  touch "$standalone_binary"
  run
  [[ ! -e "$standalone_binary" && ! -e "$service" && -e "$package_binary" ]] || fail "[$os] by hand: wrong pi-web removed"
done

# npm must not remove pi-web: npm 6 runs uninstall scripts on every update too.
! grep -Eq '"(pre|post)?uninstall"' "$REPO_ROOT/package.json" || fail "package.json has an uninstall script"

echo "PASS: uninstall.sh"
