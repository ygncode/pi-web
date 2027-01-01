#!/usr/bin/env bash
set -uo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "$(uname -s)" == Darwin ]] || { echo "only on a macOS runner of GitHub"; exit 2; }
T=/private/tmp/kbw-tcc; mkdir -p "$T"; G="gui/$(id -u)"; DOC="$HOME/Documents"; DB="$HOME/Library/Application Support/com.apple.TCC/TCC.db"
echo "macOS $(sw_vers -productVersion) $(uname -m); $(csrutil status)"; go build -o "$T/prog" ./try/tcc; codesign -dv "$T/prog" 2>&1 | grep -E "Signature|flags"
echo "--- entries for folders, user and system"; for d in "$DB" "/Library/Application Support/com.apple.TCC/TCC.db"; do sudo sqlite3 "$d" "select service,client,client_type,auth_value,auth_reason from access where service like '%SystemPolicy%'"; done
printf 'import ctypes,sys\nprint(ctypes.CDLL(None).responsibility_get_pid_responsible_for_pid(int(sys.argv[1])))\n' > "$T/resp.py"
plist() { printf '<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>Label</key><string>%s</string><key>ProgramArguments</key><array>%s</array><key>EnvironmentVariables</key><dict><key>KEEP_FILE</key><string>%s</string></dict><key>RunAtLoad</key><true/></dict></plist>' "$1" "$2" "$3" > "$T/$1.plist"; }
entry() { sqlite3 "$DB" "insert or replace into access(service,client,client_type,auth_value,auth_reason,auth_version) values('kTCCServiceSystemPolicyDocumentsFolder','$1',1,$2,2,1)"; killall tccd 2>/dev/null; sleep 1; }
ask() { rm -f "$1/said-$2"; touch "$1/ask-$2"; for _ in {1..140}; do [ -e "$1/said-$2" ] && { cat "$1/said-$2"; echo; return; }; sleep 0.1; done; echo "NO ANSWER"; }
n=0
round() { # words, entry for the program (none|0|2), entry for the keeper's file (none|0|2), keep file
  n=$((n+1)); D="$T/r$n"; mkdir -p "$D/s" "$D/k"; P="$D/prog$n"; cp "$T/prog" "$P"; L="com.kbw-tcc$n"; echo; echo "=== $n $1"
  [ "$2" = none ] || entry "$P" "$2"; [ "$3" = none ] || entry "$D/pi-web-keeper-X" "$3"
  plist "$L" "<string>$P</string><string>svc</string><string>$D</string><string>$DOC</string>" "$4"; launchctl bootstrap "$G" "$T/$L.plist"; sleep 3
  echo "program:                 $(ask "$D/s" 1)"; K=$(cat "$D/keeper.pid"); S=$(cat "$D/svc.pid"); echo "keeper, program lives:   $(ask "$D/k" 1)   [responsible $(python3 "$T/resp.py" "$K"), program $S, keeper $K]"
  launchctl kickstart -k "$G/$L"; sleep 3; echo "program, restarted:      $(ask "$D/s" 2)"; echo "keeper, after restart:   $(ask "$D/k" 2)   [responsible $(python3 "$T/resp.py" "$K")]"
  launchctl bootout "$G/$L"; kill "$K"; echo "entries now: $(sqlite3 "$DB" "select client,auth_value,auth_reason from access where client like '%/r$n/%'" | sed "s|$T/||" | tr '\n' ' ')"; }
round "no entry" none none ""
round "program refused" 0 none ""
round "program allowed" 2 none ""
round "program allowed, keeper's file refused, file deleted" 2 0 ""
round "program allowed, keeper's file refused, file stays" 2 0 1
round "program refused, keeper's file allowed, file stays" 0 2 1
echo; echo "=== a keeper that launchd starts itself (program refused, keeper allowed, and the other way)"
for v in 0 2; do D="$T/a$v"; mkdir -p "$D/k"; cp "$T/prog" "$D/keeper"; entry "$D/keeper" $v; L="com.kbw-tcca$v"; plist "$L" "<string>$D/keeper</string><string>keeper</string><string>$D</string><string>$DOC</string>" ""; launchctl bootstrap "$G" "$T/$L.plist"; sleep 2; echo "entry $v: $(ask "$D/k" 1)"; launchctl bootout "$G/$L"; done
echo; echo "=== a folder that always needs full disk access"; D="$T/f"; mkdir -p "$D/k"; cp "$T/prog" "$D/keeper"; plist com.kbw-tccf "<string>$D/keeper</string><string>keeper</string><string>$D</string><string>$HOME/Library/Application Support/com.apple.TCC</string>" ""; launchctl bootstrap "$G" "$T/com.kbw-tccf.plist"; sleep 2; ask "$D/k" 1; launchctl bootout "$G/com.kbw-tccf"
echo; echo "=== tccd"; log show --last 6m --info --debug --style compact --predicate 'subsystem == "com.apple.TCC"' 2>/dev/null > "$T/tcc.log"; wc -l < "$T/tcc.log"
grep -E "DocumentsFolder" "$T/tcc.log" | sed -E 's/^.{24}//; s/msgID=[0-9.]+//' | cut -c1-330 | sort | uniq -c | sort -rn | head -40
echo "--- attribution"; grep -E "AUTHREQ_ATTRIBUTION|AUTHREQ_RESULT|AUTHREQ_PROMPTING|SUBJECT" "$T/tcc.log" | grep -i kbw | cut -c1-420 | head -30
