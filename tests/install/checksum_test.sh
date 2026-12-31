#!/usr/bin/env bash
# install.sh must not install a program whose checksum is wrong or unknown, and
# must leave the old one installed and running then.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
fail() { echo "FAIL: $*" >&2; exit 1; }

NEW=$'#!/bin/sh\necho v1.2.3'
CHANGED=$'#!/bin/sh\necho v1.2.3 # changed'
sum_of() { printf '%s\n' "$1" | shasum -a 256 | cut -d' ' -f1; }
WRONG="$(printf '0%.0s' {1..64})"

# run_case NAME WANT DOWNLOADED PACKAGE GITHUB
#   WANT        installed | refused
#   DOWNLOADED  the program that arrives
#   PACKAGE     checksum in the package's checksums.txt, "other" for a list without
#               this platform, "none" for a package without a list, or "standalone"
#   GITHUB      checksum that GitHub reports, "none" for a release without one, or
#               "offline"
run_case() {
  local name="$1" want="$2" downloaded="$3" package="$4" github="$5"
  local dir
  dir="$(mktemp -d)"
  mkdir -p "$dir/bin" "$dir/shim" "$dir/package" "$dir/tmp" "$dir/elsewhere"
  cp "$REPO_ROOT/install.sh" "$dir/package/"
  printf '%s\n' "$downloaded" > "$dir/download"

  printf '#!/bin/sh\n[ "$1" = "-m" ] && echo x86_64 || echo Linux\n' > "$dir/shim/uname"
  cat > "$dir/shim/curl" <<SHIM
#!/usr/bin/env bash
out="" url=""
while [[ \$# -gt 0 ]]; do
  case "\$1" in -o) out="\$2"; shift ;; http*) url="\$1" ;; esac
  shift
done
case "\$url" in
  */releases/latest) echo '{"tag_name": "v1.2.3"}' ;;
  */releases/tags/v1.2.3)
    [[ "$github" == offline ]] && exit 22
    echo '{"name": "v1.2.3", "body": "\"name\": \"pi-web-linux-amd64\", \"digest\": \"sha256:$WRONG\"", "assets": ['
    echo '  {"name": "pi-web-linux-arm64", "uploader": {"login": "x"}, "digest": "sha256:$WRONG"},'
    if [[ "$github" == none ]]; then echo '  {"name": "pi-web-linux-amd64", "digest": null},'
    else echo '  {"name": "pi-web-linux-amd64", "uploader": {"login": "x"}, "digest": "sha256:$github"},'; fi
    echo '  {"name": "pi-web-windows-amd64.exe", "digest": "sha256:$WRONG"}]}' ;;
  */releases/download/v1.2.3/pi-web-linux-amd64) cp "$dir/download" "\$out" ;;
  *) [[ -n "\$out" ]] && : > "\$out" || exit 22 ;;
esac
SHIM
  local tool
  for tool in systemctl launchctl pkill; do
    printf '#!/bin/sh\necho %s >> "%s"\n' "$tool" "$dir/calls.log" > "$dir/shim/$tool"
  done
  printf '#!/bin/sh\necho v0.0.0\n' > "$dir/bin/pi-web"
  chmod +x "$dir/shim"/* "$dir/bin/pi-web"

  local env_vars=("HOME=$dir" "TMPDIR=$dir/tmp" "PI_WEB_INSTALL_DIR=$dir/bin" PI_WEB_READY_WAIT=0 "PATH=$dir/shim:/usr/bin:/bin")
  local status=0
  if [[ "$package" == standalone ]]; then
    # Piped into bash, in a folder that happens to have a list.
    echo "$WRONG  pi-web-linux-amd64" > "$dir/elsewhere/checksums.txt"
    (cd "$dir/elsewhere" && env -i "${env_vars[@]}" bash < "$dir/package/install.sh") > "$dir/out.log" 2>&1 || status=$?
  else
    case "$package" in
      none) ;;
      other) echo "$(sum_of "$NEW")  pi-web-linux-arm64" > "$dir/package/checksums.txt" ;;
      *) printf '%s\n' "$WRONG  pi-web-linux-arm64" "$package  pi-web-linux-amd64" > "$dir/package/checksums.txt" ;;
    esac
    env -i "${env_vars[@]}" npm_package_name="${PACKAGE_NAME:-@ygncode/pi-web}" npm_package_version=1.2.3 \
      bash "$dir/package/install.sh" </dev/null > "$dir/out.log" 2>&1 || status=$?
  fi

  local log version
  log="$(cat "$dir/out.log")"
  version="$("$dir/bin/pi-web")"
  if [[ "$want" == installed ]]; then
    [[ "$status" == 0 && "$version" == v1.2.3 ]] || fail "[$name] not installed ($status, $version):"$'\n'"$log"
  else
    [[ "$status" != 0 ]] || fail "[$name] reported success:"$'\n'"$log"
    [[ "$version" == v0.0.0 ]] || fail "[$name] the installed program was changed"
    [[ ! -e "$dir/calls.log" ]] || fail "[$name] the running pi-web was stopped"
    [[ ! -e "$dir/.pi/agent/pi-web-version" ]] || fail "[$name] the version was recorded"
    [[ "$log" == *checksum* && "$log" == *"Nothing was installed"* ]] || fail "[$name] no clear message:"$'\n'"$log"
    [[ -z "$(ls -A "$dir/tmp")" ]] || fail "[$name] the download was left behind"
  fi
  echo "ok: $name"
  rm -rf "$dir"
}

# On macOS an unloaded service stays stopped until the next login.
run_macos_refused_case() {
  local dir
  dir="$(mktemp -d)"
  mkdir -p "$dir/bin" "$dir/shim" "$dir/package" "$dir/Library/LaunchAgents"
  cp "$REPO_ROOT/install.sh" "$dir/package/"
  echo "$WRONG  pi-web-darwin-arm64" > "$dir/package/checksums.txt"
  printf '#!/bin/sh\n[ "$1" = "-m" ] && echo arm64 || echo Darwin\n' > "$dir/shim/uname"
  printf '#!/usr/bin/env bash\nwhile [[ $# -gt 0 ]]; do [[ "$1" == -o ]] && echo changed > "$2"; shift; done\n' > "$dir/shim/curl"
  printf '#!/bin/sh\necho "$0 $*" >> "%s"\n' "$dir/calls.log" | tee "$dir/shim/launchctl" > "$dir/shim/pkill"
  printf '#!/bin/sh\necho v0.0.0\n' > "$dir/bin/pi-web"
  chmod +x "$dir/shim"/* "$dir/bin/pi-web"
  echo "the service" > "$dir/Library/LaunchAgents/com.pi-web.plist"

  if env -i "HOME=$dir" "PI_WEB_INSTALL_DIR=$dir/bin" PI_WEB_READY_WAIT=0 "PATH=$dir/shim:/usr/bin:/bin" \
    npm_package_name=@ygncode/pi-web npm_package_version=1.2.3 \
    bash "$dir/package/install.sh" </dev/null > "$dir/out.log" 2>&1; then
    fail "[macos] reported success:"$'\n'"$(cat "$dir/out.log")"
  fi
  grep -q "checksum is wrong" "$dir/out.log" || fail "[macos] failed for another reason:"$'\n'"$(cat "$dir/out.log")"
  [[ ! -e "$dir/calls.log" ]] || fail "[macos] the service was touched:"$'\n'"$(cat "$dir/calls.log")"
  [[ "$("$dir/bin/pi-web")" == v0.0.0 ]] || fail "[macos] the installed program was changed"
  [[ "$(cat "$dir/Library/LaunchAgents/com.pi-web.plist")" == "the service" ]] || fail "[macos] the service file was changed"
  echo "ok: macos, changed download"
  rm -rf "$dir"
}

RIGHT="$(sum_of "$NEW")"
run_case "package" installed "$NEW" "$RIGHT" offline
PACKAGE_NAME=@ygncode/pi-remote run_case "pi-remote package" installed "$NEW" "$RIGHT" offline
PACKAGE_NAME=@ygncode/pi-remote run_case "pi-remote package, changed download" refused "$CHANGED" "$RIGHT" "$(sum_of "$CHANGED")"

# pi-remote beside pi-web leaves the program alone.
beside="$(mktemp -d)"
mkdir -p "$beside/pi-remote" "$beside/pi-web" "$beside/bin"
cp "$REPO_ROOT/install.sh" "$beside/pi-remote/"
echo '{}' > "$beside/pi-web/package.json"
printf '#!/bin/sh\necho v9.9.9\n' | tee "$beside/bin/pi-web" > "$beside/before"
chmod +x "$beside/bin/pi-web"
env -i "HOME=$beside" "PI_WEB_INSTALL_DIR=$beside/bin" PI_WEB_READY_WAIT=0 PATH=/usr/bin:/bin npm_package_name=@ygncode/pi-remote npm_package_version=1.2.3 \
  bash "$beside/pi-remote/install.sh" < /dev/null > "$beside/out.log" 2>&1 || fail "[beside pi-web] failed:"$'\n'"$(cat "$beside/out.log")"
cmp -s "$beside/bin/pi-web" "$beside/before" || fail "[beside pi-web] the program was replaced"
[[ ! -e "$beside/.config" ]] || fail "[beside pi-web] set up a service or its settings"
rm -rf "$beside"
echo "ok: pi-remote beside pi-web"

PACKAGE_NAME=@ygncode/pi-web-x run_case "package of a similar name" refused "$CHANGED" "$RIGHT" offline
run_case "package, changed download" refused "$CHANGED" "$RIGHT" "$RIGHT"
run_case "package, cut download" refused "${NEW:0:15}" "$RIGHT" "$RIGHT"
run_case "package, program exchanged on GitHub" refused "$CHANGED" "$RIGHT" "$(sum_of "$CHANGED")"
run_case "package, list without this platform" refused "$NEW" other "$RIGHT"
run_case "package without a list" installed "$NEW" none "$RIGHT"
run_case "package without a list, changed download" refused "$CHANGED" none "$RIGHT"
run_case "standalone" installed "$NEW" standalone "$RIGHT"
run_case "standalone, changed download" refused "$CHANGED" standalone "$RIGHT"
run_case "standalone, release without a checksum" refused "$NEW" standalone none
run_case "standalone, checksum not reachable" refused "$NEW" standalone offline
run_macos_refused_case
echo "PASS: checksums"
