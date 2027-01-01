# Runs in the container of run.sh, as a user with a systemd of his own.
set -uo pipefail
agent="$HOME/.pi/agent"; bad=0
say() { printf '%4d s  %s\n' "$SECONDS" "$*"; }
check() { local what="$1"; shift; if "$@"; then say "ok    $what"; else say "FAIL  $what"; bad=1; fi; }
until_true() { local end=$((SECONDS + $1)); shift; until "$@"; do ((SECONDS < end)) || return 1; sleep 1; done; }
ask() { curl -fsS -m 10 -H "Authorization: Bearer $token" "$@" 2>/dev/null; }
runs() { [[ "$(ask http://127.0.0.1:31415/api/version | jq -r .current)" == "$1" ]]; }
status() { ask http://127.0.0.1:31415/api/auto-update; }
switch() { ask -H 'Content-Type: application/json' -d "{\"on\":$1}" http://127.0.0.1:31415/api/auto-update | jq -c '{on,problem,changedBy}'; }
installed() { jq -r .version "$agent/npm/node_modules/@ygncode/$package/package.json"; }
result() { status | jq -r '.last.result // "none"'; }
is() { [[ "$(eval "$1")" == "$2" ]]; }
no_leftovers() { [[ -z "$(find "$agent/npm" "$agent/bin" -maxdepth 1 -name '.pi-web*')" ]]; }
# put PROGRAM: OLD is installed, and is this program.
put() {
  systemctl --user stop pi-web.service
  pi install "npm:@ygncode/$package@${OLD#v}" >/dev/null 2>&1
  sed -i "s|@ygncode/$package@${OLD#v}|@ygncode/$package@beta|" "$agent/settings.json"
  systemctl --user stop pi-web.service
  cp "/usr/local/bin/$1" "$agent/bin/new" && mv "$agent/bin/new" "$agent/bin/pi-web"
  rm -f "$agent"/pi-web/{auto-update,machine-update,update-refused}.json
  systemctl --user reset-failed pi-web.service; systemctl --user start pi-web.service
  until_true 60 runs "$OLD"
}

package="$PACKAGE"
say "installing the real $OLD"
pi install "npm:@ygncode/$package@${OLD#v}" 2>&1 | tail -3
token="$(sed -n 's/^PI_WEB_TOKEN=//p' "$HOME/.config/pi-web/env")"
want="$(curl -fsS "https://registry.npmjs.org/@ygncode/$package" | jq -r '."dist-tags".beta')"
say "npm's newest is $want, out since $(curl -fsS "https://registry.npmjs.org/@ygncode/$package" | jq -r ".time[\"$want\"]"), now $(date -u +%FT%TZ)"

tell() { ask -H 'Content-Type: application/json' -d "{\"told\":\"$1\"}" http://127.0.0.1:31415/api/auto-update | jq -c '{on,byDefault,tell}'; }

say "== on by default, but nobody was told: nothing happens"
check "$OLD runs as a service" put eager
say "$(status | jq -c '{on,byDefault,tell}')"
sleep 75
check "still $OLD, nothing tried" runs "$OLD"
check "no record" is result none

say "== switched off: nothing happens, also after a restart"
say "$(tell shown)"; say "$(switch false)"
systemctl --user restart pi-web.service
check "$OLD runs" until_true 60 runs "$OLD"
sleep 90
check "still $OLD, nothing tried" runs "$OLD"
check "still off" is 'status | jq -r .on' false
check "no record" is result none

say "== a release that is younger than 12 hours (skipped when it is older)"
if (($(date +%s) - $(date -d "$(curl -fsS "https://registry.npmjs.org/@ygncode/$package" | jq -r ".time[\"$want\"]")" +%s) < 11 * 3600)); then
  check "$OLD runs" put strict; say "$(switch true)"; sleep 75
  check "still $OLD" runs "$OLD"; check "nothing tried" is result none
fi

say "== the new version does not start"
check "$OLD runs" put eager
unit="$HOME/.config/systemd/user/pi-web.service.d"; mkdir -p "$unit"
printf '[Service]\nExecStartPre=/bin/sh -c "test \\"$(%s -version)\\" != v%s"\n' "$agent/bin/pi-web" "$want" > "$unit/broken.conf"
systemctl --user daemon-reload
before="$(sha256sum < "$agent/bin/pi-web")"
say "$(switch true)"
check "it was tried and taken back" until_true 420 is result rolled_back
check "$OLD runs again" runs "$OLD"
check "the old program" is 'sha256sum < "$agent/bin/pi-web"' "$before"
check "the old package" is installed "${OLD#v}"
check "nothing left over" no_leftovers
say "notice: $(ask http://127.0.0.1:31415/api/version | jq -c .autoUpdate)"
at="$(status | jq -r .last.at)"
ask -H 'Content-Type: application/json' -d "{\"read\":\"$at\"}" http://127.0.0.1:31415/api/auto-update >/dev/null
check "the notice is closed" is 'ask http://127.0.0.1:31415/api/version | jq -r ".autoUpdate // \"none\""' none
sleep 75
check "it is not tried again" is 'status | jq -r .last.at' "$at"
rm -r "$unit"; systemctl --user daemon-reload

say "== the update"
check "$OLD runs" put eager
say "$(tell shown)"
sleep 30
check "not at once after it was told" is result none
check "v$want runs" until_true 420 runs "v$want"
sleep 5
check "its package" is installed "$want"
check "pi's entry is not pinned" grep -q "@ygncode/$package@beta" "$agent/settings.json"
check "nothing left over" until_true 20 no_leftovers
check "still on by default" is 'jq -r .byDefault "$agent/pi-web/auto-update.json"' true
say "machine-update.json: $(cat "$agent/pi-web/machine-update.json")"

((bad)) && { journalctl --user --no-pager -n 80 -o cat; say "FAILED"; exit 1; }
say "ALL OK"
