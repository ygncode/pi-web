#!/usr/bin/env bash
set -uo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "$(uname -s)" == Darwin ]] || { echo "only on a macOS runner of GitHub"; exit 2; }
T=/private/tmp/kbw-kept; mkdir -p "$T"; echo "macOS $(sw_vers -productVersion) $(uname -m)"
(cd web && npm ci --ignore-scripts --no-audit --no-fund >/dev/null && npm run build >/dev/null 2>&1) || exit 3
go test -count=1 -run 'NotKept|VolumesOf|Keeper|RefusedLater' ./internal/app || exit 4
go test -count=1 -run 'MayNotBeKept' ./internal/pikeeper ./internal/terminal ./internal/rpc || exit 4
npm install --global --ignore-scripts --no-audit --no-fund @earendil-works/pi-coding-agent@1.11.0 >/dev/null
sed 's/"com.pi-web", "com.piremotecontrol.pi-web"/"com.kbw-kept"/' internal/app/service_status.go > "$T/o.go"; [ "$(grep -c com.kbw-kept "$T/o.go")" = 1 ] || exit 3
printf '{"Replace":{"%s":"%s"}}' "$PWD/internal/app/service_status.go" "$T/o.go" > "$T/o.json"
GOFLAGS=-buildvcs=false go build -overlay "$T/o.json" -o "$T/pi-web" ./cmd/pi-web || exit 3
hdiutil create -quiet -size 20m -fs APFS -volname kbwtrial "$T/disk.dmg" && hdiutil attach -quiet "$T/disk.dmg" && ls -d /Volumes/kbwtrial || exit 3
node try/kept.mjs "$T"
