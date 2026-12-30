#!/usr/bin/env bash
# scripts/write-checksums.sh, which the release workflow runs, with a small package,
# small files and a stand-in for gh. It must leave no list behind when it fails.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
fail() { echo "FAIL: $*" >&2; exit 1; }

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/package/scripts" "$work/shim"
cp "$REPO_ROOT/scripts/write-checksums.sh" "$work/package/scripts/"
echo '{"name": "@ygncode/pi-web", "version": "1.2.3"}' > "$work/package/package.json"
# What gh prints: the files as they were released.
printf '#!/bin/sh\ncat "%s"\n' "$work/released" > "$work/shim/gh"
chmod +x "$work/shim/gh"

# run_case NAME WANT CHANGE [TAG]: CHANGE is a command that runs among the programs.
run_case() {
  local name="$1" want="$2" change="$3" tag="${4:-}"
  local list="$work/package/checksums.txt" status=0
  rm -rf "$work/programs" "$list" "$work/package/.npmignore"
  mkdir "$work/programs"
  local platform
  for platform in darwin-amd64 darwin-arm64 linux-amd64 linux-arm64 windows-amd64.exe windows-arm64.exe; do
    echo "program for $platform" > "$work/programs/pi-web-$platform"
  done
  # In another order than the list.
  (cd "$work/programs" && shasum -a 256 pi-web-* | sort -r) > "$work/released"
  (cd "$work/programs" && eval "$change")

  PATH="$work/shim:$PATH" bash "$work/package/scripts/write-checksums.sh" "$work/programs" ${tag:+"$tag"} \
    > "$work/out.log" 2>&1 || status=$?
  if [[ "$want" == written ]]; then
    [[ "$status" == 0 ]] || fail "[$name] exit $status:"$'\n'"$(cat "$work/out.log")"
    [[ "$(wc -l < "$list")" -eq 6 ]] || fail "[$name] not six checksums"
    (cd "$work/programs" && shasum -a 256 -c "$list" > /dev/null) || fail "[$name] wrong checksums"
  else
    [[ "$status" != 0 ]] || fail "[$name] was accepted"
    grep -q '^write-checksums: ' "$work/out.log" || fail "[$name] no message:"$'\n'"$(cat "$work/out.log")"
    [[ ! -e "$list" ]] || fail "[$name] left a list behind"
  fi
  echo "ok: $name"
}

run_case "six files" written true
run_case "six files, the same as released" written true v1.2.3
run_case "missing file" refused "rm pi-web-linux-arm64"
run_case "extra file" refused "echo x > pi-web-linux-riscv64"
run_case "other name" refused "mv pi-web-linux-arm64 pi-web-linux-arm"
run_case "empty file" refused ": > pi-web-linux-arm64"
run_case "changed since the release" refused "echo x >> pi-web-linux-amd64" v1.2.3
run_case "missing in the release" refused "sed -i.bak /darwin/d '$work/released'" v1.2.3
run_case "list left out of the package" refused "echo checksums.txt > '$work/package/.npmignore'"
echo "PASS: write-checksums"
