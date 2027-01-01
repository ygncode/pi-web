#!/usr/bin/env bash
# pi does not start with two pi-webs. So install.sh adds the npm package only when pi has
# none from a folder or from git.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
# Without the last line, which starts the installation.
sed '$d' "$REPO_ROOT/install.sh" > "$work/install.sh"
export HOME="$work/home"
bin="$HOME/.pi/agent/bin"
mkdir -p "$bin" "$work/shim" "$work/my clone/.pi/extensions" "$work/other" "$work/npm/pi-web"
printf '{\n  "name": "@ygncode/pi-web",\n  "version": "1"\n}\n' | tee "$work/my clone/package.json" > "$work/npm/pi-web/package.json"
printf '{\n  "name": "other"\n}\n' > "$work/other/package.json"
cat > "$bin/pi-web" <<'SHIM'
#!/bin/sh
case "$1" in
  -package-protocol) echo 1 ;;
  package) echo added >> "$ADDED"; exit "${ADD_STATUS:-0}" ;;
esac
SHIM
cat > "$work/shim/pi" <<'SHIM'
#!/bin/sh
[ "$1" = list ] && cat "$LISTED"
SHIM
chmod +x "$bin/pi-web" "$work/shim/pi"
export PATH="$work/shim:$PATH" ADDED="$work/added" LISTED="$work/listed"

# adds NAME YES_OR_NO SAYS: what pi lists comes on standard input.
adds() {
  local added=no
  cat > "$LISTED"
  rm -f "$ADDED"
  # shellcheck disable=SC1091
  (source "$work/install.sh" && add_package) > "$work/out" 2>&1 || { echo "FAIL [$1]: it ended with an error" >&2; cat "$work/out" >&2; exit 1; }
  if [[ -e "$ADDED" ]]; then added=yes; fi
  if [[ "$added" != "$2" ]] || ! grep -qF -- "$3" "$work/out"; then
    echo "FAIL [$1]: wanted $2 and \"$3\"" >&2
    cat "$work/out" >&2
    exit 1
  fi
  echo "ok: $1"
}

adds "no packages" yes "Adding" <<< "No packages installed."
adds "npm" yes "Adding" <<LIST
User packages:
  npm:@ygncode/pi-web@beta
    $work/npm/pi-web
  git:github.com/ygncode/pi-automation
    $work/other
LIST
adds "pi-remote" yes "Adding" <<< "  npm:@ygncode/pi-remote@beta (filtered)"
adds "git" no "from git:github.com/ygncode/pi-web," <<< "  git:github.com/ygncode/pi-web"
adds "git, filtered, with a branch" no "from https://github.com/me/pi-web.git@main (filtered)," <<< "  https://github.com/me/pi-web.git@main (filtered)"
adds "a folder" no "from ../../my clone," <<LIST
User packages:
  npm:@ygncode/pi-web@beta
    $work/npm/pi-web
  ../../my clone
    $work/my clone
LIST
adds "one file of a clone" no "from ../../ask.ts," <<LIST
  ../../ask.ts
    $work/my clone/.pi/extensions/pi-ask.ts
LIST
ADD_STATUS=3 adds "not possible" yes "Adding" <<< ""
if grep -q "try again" "$work/out"; then echo "FAIL: says to try again what cannot work" >&2; exit 1; fi
ADD_STATUS=1 adds "failed" yes "To try again" <<< ""
printf '#!/bin/sh\nexit 1\n' > "$work/shim/pi"
adds "pi does not tell" no "Only if that shows no pi-web" <<< ""
echo "PASS: no second pi-web"
