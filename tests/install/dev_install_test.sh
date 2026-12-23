#!/usr/bin/env bash
# Verifies scripts/dev-install.sh against a sandboxed install dir with fake
# binaries (no real service is touched: PI_WEB_NO_RESTART=1).
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SCRIPT="$REPO_ROOT/scripts/dev-install.sh"

fail() { echo "FAIL: $*" >&2; exit 1; }

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
bin="$work/bin"
mkdir -p "$bin"

fake_binary() {
  printf '#!/usr/bin/env bash\necho "%s"\n' "$2" > "$1"
  chmod +x "$1"
}

fake_binary "$bin/pi-web" "v0.0.1-beta.40"
fake_binary "$work/built" "v0.0.1-beta.40-3-gabc1234"

run() {
  PI_WEB_INSTALL_DIR="$bin" PI_WEB_DEV_BINARY="$work/built" PI_WEB_NO_RESTART=1 bash "$SCRIPT" "$@"
}

# install: keeps the release, installs the build.
run install > "$work/out" || fail "install exited non-zero"
[[ "$("$bin/pi-web")" == "v0.0.1-beta.40-3-gabc1234" ]] || fail "install did not put the build in place"
[[ "$("$bin/pi-web.release")" == "v0.0.1-beta.40" ]] || fail "install did not keep the release binary"
grep -q "kept the release binary" "$work/out" || fail "install did not report keeping the release"

# install again with a newer build: replaces the build, keeps the original release.
fake_binary "$work/built" "v0.0.1-beta.40-5-gdef5678"
run install > "$work/out" || fail "second install exited non-zero"
[[ "$("$bin/pi-web")" == "v0.0.1-beta.40-5-gdef5678" ]] || fail "second install did not update the build"
[[ "$("$bin/pi-web.release")" == "v0.0.1-beta.40" ]] || fail "second install overwrote the kept release"

run status | grep -q "dev channel: on" || fail "status does not report the dev channel"

# uninstall: restores the release and drops the backup.
run uninstall > "$work/out" || fail "uninstall exited non-zero"
[[ "$("$bin/pi-web")" == "v0.0.1-beta.40" ]] || fail "uninstall did not restore the release"
[[ ! -e "$bin/pi-web.release" ]] || fail "uninstall left the backup behind"
run status | grep -q "dev channel: off" || fail "status does not report the dev channel off"

# uninstall with nothing kept fails with guidance.
if run uninstall > "$work/out" 2>&1; then fail "uninstall without a kept release should fail"; fi
grep -q "pi install npm:@ygncode/pi-web@beta" "$work/out" || fail "uninstall failure does not explain how to reinstall"

# install without a build fails.
rm -f "$work/built"
if run install > "$work/out" 2>&1; then fail "install without a build should fail"; fi
grep -q "make build" "$work/out" || fail "install failure does not mention make build"

echo "PASS: dev-install install/uninstall/status"
