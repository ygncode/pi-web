#!/usr/bin/env bash
# GitHub's API refuses after 60 questions an hour from one network address. The version
# and the checksum then come from npm.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
# Without the last line, which starts the installation.
sed '$d' "$REPO_ROOT/install.sh" > "$work/install.sh"
sum="$(printf 'a%.0s' {1..64})"
mkdir "$work/package"
printf '%s  pi-web-linux-arm64\n%s  pi-web-linux-amd64\n' "${sum//a/b}" "$sum" > "$work/package/checksums.txt"
tar -czf "$work/package.tgz" -C "$work" package

curl() {
  case "$*" in
    *"registry.npmjs.org/@ygncode/pi-web/beta") echo '{"name":"@ygncode/pi-web","author":{"name":"x"},"version":"1.2.3-beta.4","dist":{"x":{"version":"9"}}}' ;;
    *"registry.npmjs.org/@ygncode/pi-web/-/pi-web-1.2.3-beta.4.tgz") cat "$work/package.tgz" ;;
    *) return 22 ;;
  esac
}
# shellcheck disable=SC1091
source "$work/install.sh"
tag="$(latest_tag)"
[[ "$tag" == v1.2.3-beta.4 ]] || { echo "FAIL: the version is $tag" >&2; exit 1; }
got="$(expected_checksum pi-web-linux-amd64 "$tag" 2>/dev/null)"
[[ "$got" == "$sum" ]] || { echo "FAIL: the checksum is $got" >&2; exit 1; }
echo "PASS: version and checksum from npm"
