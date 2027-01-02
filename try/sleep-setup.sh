#!/bin/bash
# Builds the throwaway pi-web of the passive sleep check. Starts nothing, opens no folder of the user.
set -u; J=$(cd "$(dirname "$0")" && pwd -P); R=$(echo "${J##*.}" | tr 'A-Z' 'a-z'); L="com.kbw-trial-$R"
case "$J" in */kbw-trial.*) ;; *) echo "wrong folder $J"; exit 2;; esac
export GOFLAGS=-buildvcs=false GOPATH="$J/go" GOCACHE="$J/gocache" npm_config_cache="$J/npmcache"
git clone -q --filter=blob:none --no-checkout https://github.com/ygncode/pi-web "$J/src" && cd "$J/src" && git checkout -q 443c1295816ea3ee13d3a8a2336fce500f6b2650 || exit 3
(cd web && npm ci --ignore-scripts --no-audit --no-fund >/dev/null 2>&1 && npm run build >/dev/null 2>&1) || { echo "no frontend"; exit 3; }
sed 's/"com.pi-web", "com.piremotecontrol.pi-web"/"'"$L"'"/' internal/app/service_status.go > "$J/o.go"; [ "$(grep -c "$L" "$J/o.go")" = 1 ] || { echo "label not set"; exit 3; }
printf '{"Replace":{"%s":"%s"}}' "$J/src/internal/app/service_status.go" "$J/o.go" > "$J/o.json"
mkdir -p "$J/t/bin" && go build -overlay "$J/o.json" -o "$J/t/bin/pi-web-trial" ./cmd/pi-web || exit 3
V=$(git rev-parse --short HEAD); cd "$J"; chmod -R u+w go gocache npmcache src 2>/dev/null; rm -rf go gocache npmcache src o.go o.json
echo "SETUP-DONE folder $J label $L commit $V $(ls -la "$J/t/bin/pi-web-trial" | awk '{print $5}') bytes"
