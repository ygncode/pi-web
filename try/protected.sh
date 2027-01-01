#!/usr/bin/env bash
set -uo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "$(uname -s)" == Darwin ]] || { echo "only on a macOS runner of GitHub"; exit 2; }
T=/private/tmp/kbw-protected; mkdir -p "$T"; echo "macOS $(sw_vers -productVersion) $(uname -m); $(csrutil status)"
DB="$HOME/Library/Application Support/com.apple.TCC/TCC.db"; sqlite3 "$DB" ".schema access" | head -30; sqlite3 "$DB" "select service,client,client_type,auth_value from access" | grep -i -E "Folder|AllFiles" | head
(cd web && npm ci --ignore-scripts --no-audit --no-fund >/dev/null && npm run build >/dev/null 2>&1) || exit 3
npm install --global --ignore-scripts --no-audit --no-fund @earendil-works/pi-coding-agent@1.11.0 >/dev/null
sed 's/"com.pi-web", "com.piremotecontrol.pi-web"/"com.kbw-protected"/' internal/app/service_status.go > "$T/o.go"; grep -c com.kbw-protected "$T/o.go"
printf '{"Replace":{"%s":"%s"}}' "$PWD/internal/app/service_status.go" "$T/o.go" > "$T/o.json"
GOFLAGS=-buildvcs=false CGO_ENABLED=0 go build -overlay "$T/o.json" -o "$T/pi-web" ./cmd/pi-web || exit 3
codesign -dv "$T/pi-web" 2>&1 | grep -E "Identifier|Signature"
# The same without a keeper, as in the releases until now.
sed 's/goos == "linux" || goos == "darwin"/goos == "linux"/' internal/app/keeper.go > "$T/k.go"; cmp -s "$T/k.go" internal/app/keeper.go && exit 3
printf '{"Replace":{"%s":"%s","%s":"%s"}}' "$PWD/internal/app/service_status.go" "$T/o.go" "$PWD/internal/app/keeper.go" "$T/k.go" > "$T/o2.json"
GOFLAGS=-buildvcs=false CGO_ENABLED=0 go build -overlay "$T/o2.json" -o "$T/pi-web-without" ./cmd/pi-web || exit 3
node try/protected.mjs "$T"
