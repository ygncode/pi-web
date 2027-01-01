#!/usr/bin/env bash
# The line for a new Mac or Linux computer, for real. ONLY on a computer that is thrown
# away, such as a GitHub runner: it installs pi and pi-web and starts a service.
set -euo pipefail
[[ -n "${GITHUB_ACTIONS:-}" ]] || { echo "Only on a GitHub runner." >&2; exit 1; }
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
failures=0
check() {
  local what="$1"; shift
  if "$@"; then echo "ok   $what"; else echo "!!   $what"; failures=$((failures + 1)); fi
}
answers() { curl -s -o /dev/null --max-time 3 http://127.0.0.1:31415/; }
gone() { [[ ! -e "$HOME/.pi/agent/bin/pi-web" ]] && ! answers; }

python="$(command -v python3)"
# Without the Node.js of the runner: only folders that do not have it.
clean=""
IFS=: read -ra folders <<< "$PATH"
for folder in "${folders[@]}"; do
  if [[ ! -x "$folder/node" && ! -x "$folder/npm" ]]; then clean="${clean:+$clean:}$folder"; fi
done
if [[ "$(uname -s)" == Linux ]]; then export XDG_RUNTIME_DIR="/run/user/$(id -u)"; fi
echo "FACT: $(uname -sm), node: $(PATH="$clean" command -v node || echo none)"
# PS1 and no start files: the window of a user who never installed anything.
status=0
(cd "$root" && PATH="$clean" PS1='$ ' TYPE_LINE='cat install.sh | bash' "$python" "$here/type.py" \
  'Done! pi-web|does not answer yet|nothing starts it|was not installed\.|The installation failed' \
  'Install pi now\? \[Y/n\] =y' 'npm[^\r\n]*\[Y/n\] =y' 'Do nothing=y!' 'PATH in [^\r\n]* now\? \[Y/n\] =y' 'Start pi now\? \[Y/n\] =n' \
  -- bash --norc --noprofile) || status=$?
check "the installer ends, with the window open" test "$status" = 0
check "pi is there" test -x "$HOME/.pi/agent/bin/pi"
check "pi-web answers" answers
check "pi has the package" grep -q 'npm:@ygncode/pi-web@beta' "$HOME/.pi/agent/settings.json"
check "pi-web-ctl is there" test -x "$HOME/.pi/agent/bin/pi-web-ctl"
check "nothing in /usr/local/bin" test ! -e /usr/local/bin/pi-web
bash "$root/uninstall.sh"
check "the uninstaller removes it" gone
echo "$failures failed"
exit "$failures"
