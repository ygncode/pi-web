#!/usr/bin/env bash
# Writes checksums.txt, which install.sh and install.ps1 check their download with,
# and looks whether the npm package has it. Publishes nothing.
#
#   scripts/write-checksums.sh PROGRAMS [TAG]
#
# PROGRAMS is a folder with the built programs of a release and nothing else. With
# TAG, the files of that GitHub release have to be the same ones (needs gh).
set -euo pipefail

die() { echo "write-checksums: $*" >&2; exit 1; }

[[ $# -ge 1 && -d "$1" ]] || die "usage: $0 PROGRAMS [TAG]"
programs="$(cd "$1" && pwd)"
tag="${2:-}"
cd "$(dirname "${BASH_SOURCE[0]}")/.."

work="$(mktemp -d)"
finished=false
cleanup() {
  rm -rf "$work"
  # A list that failed a check must not get into a package.
  [[ "$finished" == true ]] || rm -f checksums.txt
}
trap cleanup EXIT

# The platforms that release.yml builds.
printf '%s\n' pi-web-darwin-amd64 pi-web-darwin-arm64 pi-web-linux-amd64 pi-web-linux-arm64 \
  pi-web-windows-amd64.exe pi-web-windows-arm64.exe > "$work/wanted"
ls -A "$programs" | LC_ALL=C sort > "$work/found"
diff "$work/wanted" "$work/found" >&2 || die "these are not the programs of a release (< missing, > extra)"
while read -r name; do
  [[ -f "$programs/$name" && -s "$programs/$name" ]] || die "$name is empty or not a file"
done < "$work/wanted"

(cd "$programs" && shasum -a 256 pi-web-*) | LC_ALL=C sort -k2 > checksums.txt

if [[ -n "$tag" ]]; then
  gh api "repos/{owner}/{repo}/releases/tags/$tag" \
    --jq '.assets[] | (.digest // "none" | sub("^sha256:"; "")) + "  " + .name' > "$work/unsorted" \
    || die "could not read the release $tag"
  LC_ALL=C sort -k2 "$work/unsorted" > "$work/released"
  diff checksums.txt "$work/released" >&2 || die "the release $tag has other files (< built, > released)"
fi

npm pack --ignore-scripts --silent --pack-destination "$work" > /dev/null
tar -xzOf "$work"/*.tgz package/checksums.txt > "$work/packed" || die "the npm package has no checksums.txt"
cmp checksums.txt "$work/packed" || die "the npm package has another checksums.txt"

finished=true
cat checksums.txt
