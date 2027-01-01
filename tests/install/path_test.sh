#!/usr/bin/env bash
# The PATH that install.sh saves must have ~/.local/bin, where Claude Code is.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
# Without the last line, which starts the installation.
[[ "$(tail -n 1 "$REPO_ROOT/install.sh")" == main ]] || { echo "FAIL: install.sh does not end with main" >&2; exit 1; }
sed '$d' "$REPO_ROOT/install.sh" > "$work/install.sh"

# saves PATH_BEFORE WANT
saves() {
  rm -rf "$work/home"
  mkdir -p "$work/home"
  (
    export HOME="$work/home" PI_WEB_TOKEN=made-up
    # shellcheck disable=SC1091
    source "$work/install.sh"
    PATH="$1"
    setup_env
  ) > /dev/null
  grep -qxF "PATH=$2" "$work/home/.config/pi-web/env" || {
    echo "FAIL: with PATH=$1 the file has:" >&2
    grep '^PATH=' "$work/home/.config/pi-web/env" >&2
    exit 1
  }
}
local_bin="$work/home/.local/bin"
saves "/usr/bin:/bin" "/usr/bin:/bin:$local_bin"
saves "$local_bin:/usr/bin:/bin" "$local_bin:/usr/bin:/bin"
echo "install.sh PATH test passed"
