#!/usr/bin/env bash
# Verifies uninstall.sh in a sandboxed HOME with every service command shimmed.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

fail() { echo "FAIL: $*"$'\n'"$(cat "$work/out.log" "$work/calls.log" 2>/dev/null)" >&2; exit 1; }

os=Linux
home="$work/home"
package_binary="$home/.pi/agent/bin/pi-web"
standalone_binary="$work/standalone/pi-web"
unit="$home/.config/systemd/user/pi-web.service"
plist="$home/Library/LaunchAgents/com.pi-web.plist"
state="$home/.pi/agent/pi-web/pi-web-state.json"

# $1: the binary that the service starts.
setup() {
  rm -rf "${work:?}"/*
  mkdir -p "$work/shim" "$work/standalone" "$(dirname "$package_binary")" "$(dirname "$unit")" \
    "$(dirname "$plist")" "$(dirname "$state")" "$home/.config/pi-web"
  local tool
  for tool in systemctl launchctl pkill; do
    printf '#!/bin/sh\necho "%s $*" >> "%s"\n' "$tool" "$work/calls.log" > "$work/shim/$tool"
  done
  # What is still there when the terminals end: the uninstaller can run in one of them.
  printf '#!/bin/sh\necho "pkill $*" >> "%s"\ncase "$*" in *" keep "*) ls "%s" "%s" "%s" >> "%s" 2>/dev/null ;; esac\n' \
    "$work/calls.log" "$package_binary" "$unit" "$home/.pi/agent/pi-web/remote.json" "$work/left.log" > "$work/shim/pkill"
  printf '#!/bin/sh\necho %s\n' "$os" > "$work/shim/uname"
  printf '#!/bin/sh\n' > "$work/shim/sleep"
  chmod +x "$work/shim"/*
  : > "$work/calls.log"
  touch "$package_binary" "$home/.pi/agent/pi-web.sqlite" "$home/.config/pi-web/env"
  if [[ "$os" == Linux ]]; then
    sed "s|/usr/local/bin/pi-web|$1|" "$REPO_ROOT/init/pi-web.service" > "$unit"
  else
    sed "s|/usr/local/bin/pi-web|$1|" "$REPO_ROOT/init/com.pi-web.plist" > "$plist"
  fi
}

# $1: the program that the service of the website's setup command starts, $2: quotes
# around it, which newer versions of that command write.
website_service() {
  if [[ "$os" == Linux ]]; then
    website="$home/.config/systemd/user/pi-remote-control.service"
    printf '[Service]\nExecStart=%s%s%s\nRestart=on-failure\n' "$2" "$1" "$2" > "$website"
  else
    website="$home/Library/LaunchAgents/com.piremotecontrol.pi-web.plist"
    printf '<plist version="1.0"><dict><key>ProgramArguments</key><array><string>%s</string></array></dict></plist>\n' "$1" > "$website"
  fi
}

run() {
  env -i "HOME=$home" "PATH=$work/shim:/usr/bin:/bin" "PI_WEB_STANDALONE_DIR=$work/standalone" "$@" \
    bash "$REPO_ROOT/uninstall.sh" > "$work/out.log" 2>&1 || fail "uninstall.sh exited non-zero"
}

# Runs program $1 under the name $2, as a pi-web with state file $3.
start() {
  # Bash and not sleep, which can be one program for many commands that goes by its name.
  cp "$BASH" "$1"
  chmod +x "$1"
  [[ -p "$work/wait" ]] || mkfifo "$work/wait"
  bash -c 'exec -a "$0" "$1" -c "read -r -t 30 _ <> \"\$0\"" "$2"' "$2" "$1" "$work/wait" &
  started=$!
  printf '{\n  "pid": %s\n}\n' "$started" > "$3"
  local tries
  for tries in {1..100}; do
    [[ "$(readlink "/proc/$started/exe" 2>/dev/null)" != "$1" ]] || return 0
    /bin/sleep 0.05
  done
  [[ ! -d /proc/self ]] || fail "$1 did not start"
}
end() { kill "$started" || fail "the pi-web of the test ended early"; wait "$started" 2>/dev/null || true; }

called() { grep -q "$1" "$work/calls.log"; }

for os in Linux Darwin; do
  [[ "$os" == Linux ]] && service="$unit" stop="systemctl --user stop" || service="$plist" stop="launchctl bootout"

  # As /pi-web uninstall runs it.
  setup "$package_binary"
  touch "$standalone_binary"
  scope="$home/.pi/agent/npm/node_modules/@ygncode"
  mkdir -p "$scope"/{.pi-web-a,.pi-remote-b,pi-remote}
  run npm_package_name=@ygncode/pi-web
  [[ ! -e "$package_binary" && ! -e "$service" ]] || fail "[$os] the package's pi-web is still there"
  called "$stop" || fail "[$os] the service was not stopped"
  called "pkill -f ^$package_binary( |\$)" || fail "[$os] pkill is not limited to the program"
  [[ -e "$standalone_binary" ]] || fail "[$os] removed the other pi-web"
  [[ "$(ls -A "$scope")" == pi-remote ]] || fail "[$os] left npm's temporary folders, or removed a package"
  [[ -e "$home/.pi/agent/pi-web.sqlite" && -e "$home/.config/pi-web/env" ]] || fail "[$os] removed the user's data"

  # The service starts another pi-web: that one stays.
  setup "$standalone_binary"
  touch "$standalone_binary"
  printf '{\n  "pid": %s\n}\n' "$$" > "$state"
  run npm_package_name=@ygncode/pi-web
  [[ ! -e "$package_binary" ]] || fail "[$os] the package's pi-web is still there"
  [[ -e "$service" && -e "$standalone_binary" && -e "$state" ]] || fail "[$os] removed files of the other pi-web"
  ! grep -Eq 'systemctl|launchctl' "$work/calls.log" || fail "[$os] touched the other pi-web's service"

  # By hand after a plain `pi remove`: nothing says where the binary is.
  setup "$package_binary"
  run
  [[ ! -e "$package_binary" && ! -e "$service" ]] || fail "[$os] by hand: pi-web is still there"

  kept() { [[ -e "$1" ]] && grep -qF "Kept a key for the piremotecontrol website, because another pi-web may use it: $1." "$work/out.log" && grep -qF "To remove it: rm $(printf '%q' "$1")" "$work/out.log"; }

  # The website's key goes, in the folder this pi-web used; sessions stay.
  for where in default "env file" environment; do
    setup "$package_binary"
    agent="$home/.pi/agent" extra=()
    case "$where" in
      "env file") agent="$work/other agent"; printf 'PATH=/bin\nPI_CODING_AGENT_DIR="%s"\n' "$agent" > "$home/.config/pi-web/env" ;;
      environment) agent="$work/other agent"; extra=("PI_CODING_AGENT_DIR=$agent") ;;
    esac
    mkdir -p "$agent/pi-web" "$agent/sessions"
    touch "$agent/pi-web/remote.json" "$agent/pi-web/telegram.json" "$agent/sessions/kept.jsonl"
    printf '{\n  "on": false,\n  "byDefault": true\n}' > "$agent/pi-web/auto-update.json"
    # A pi-web of ours that is still stopping.
    start "$package_binary" pi-web "$agent/pi-web/pi-web-state.json"
    run "${extra[@]}"
    end
    [[ ! -e "$agent/pi-web/remote.json" ]] || fail "[$os, $where] the website's key is still there"
    [[ ! -e "$agent/pi-web/telegram.json" ]] || fail "[$os, $where] the token of the Telegram bot is still there"
    [[ ! -e "$agent/pi-web/auto-update.json" ]] || fail "[$os, $where] nobody would be told again"
    [[ -e "$agent/sessions/kept.jsonl" ]] || fail "[$os, $where] removed a session"
    grep -q "still lists this computer" "$work/out.log" || fail "[$os, $where] does not say what the website keeps"
  done

  # Somebody who switched automatic updates off must not get them with the next pi-web.
  for content in '{"on": false}' '{' ''; do
    setup "$package_binary"
    mkdir -p "$home/.pi/agent/pi-web"
    printf '%s' "$content" > "$home/.pi/agent/pi-web/auto-update.json"
    run
    [[ "$(cat "$home/.pi/agent/pi-web/auto-update.json")" == "$content" ]] || fail "[$os, '$content'] forgot that automatic updates are off"
  done

  # Another pi-web that runs keeps its key, however it was started.
  for where in service development; do
    for command in "$standalone_binary" pi-web; do
      setup "$package_binary"
      touch "$home/.pi/agent/pi-web/"{remote,telegram,auto-update}.json
      [[ "$where" == service ]] && file="$state" || file="${state/state.json/state-dev.json}"
      start "$standalone_binary" "$command" "$file"
      run npm_package_name=@ygncode/pi-web
      end
      kept "$home/.pi/agent/pi-web/remote.json" || fail "[$os, $where, $command] the other pi-web's key is not kept and named"
      [[ -e "$home/.pi/agent/pi-web/telegram.json" ]] && grep -qF "Kept the token of the Telegram bot, because another pi-web may use it: $home/.pi/agent/pi-web/telegram.json." "$work/out.log" || fail "[$os, $where, $command] the other pi-web's Telegram bot is not kept and named"
      [[ -e "$home/.pi/agent/pi-web/auto-update.json" ]] || fail "[$os, $where, $command] the other pi-web's switch for automatic updates is gone"
    done
  done

  # Another pi-web that does not run at the moment: by its service, and without any service.
  for where in "its service" "no service"; do
    setup "$standalone_binary"
    touch "$standalone_binary" "$home/.pi/agent/pi-web/remote.json"
    [[ "$where" == "its service" ]] || rm "$service"
    run npm_package_name=@ygncode/pi-web
    kept "$home/.pi/agent/pi-web/remote.json" || fail "[$os, $where] the other pi-web's key is not kept and named"
  done

  # A key from before the env file named another folder: nobody knows who uses it.
  setup "$package_binary"
  agent="$work/other agent"
  mkdir -p "$agent/pi-web"
  touch "$agent/pi-web/remote.json" "$home/.pi/agent/pi-web/remote.json"
  printf 'PI_CODING_AGENT_DIR=%s\n' "$agent" > "$home/.config/pi-web/env"
  run
  [[ ! -e "$agent/pi-web/remote.json" ]] || fail "[$os] the key of the service's folder is still there"
  kept "$home/.pi/agent/pi-web/remote.json" || fail "[$os] the key of the earlier folder is not kept and named"

  # Without a key nothing is said about a website.
  setup "$package_binary"
  run
  ! grep -qi "website" "$work/out.log" || fail "[$os] mentions a website that was never used"

  # The service of the website's setup command, alone and beside pi-web's own.
  name="$([[ "$os" == Linux ]] && echo pi-remote-control.service || echo com.piremotecontrol.pi-web)"
  for quotes in "" '"'; do
    setup "$package_binary"
    rm "$service"
    website_service "$package_binary" "$quotes"
    touch "$home/.pi/agent/pi-web/remote.json"
    run
    [[ ! -e "$website" && ! -e "$package_binary" ]] || fail "[$os] the website's service is still there"
    called "$stop.*$name" || fail "[$os] the website's service was not stopped"
    [[ "$os" == Darwin ]] || called "disable $name" || fail "[$os] the website's service was not disabled"
    [[ ! -e "$home/.pi/agent/pi-web/remote.json" ]] || fail "[$os] the website's key is still there"
  done
  setup "$package_binary"
  website_service "$package_binary" '"'
  run
  [[ ! -e "$website" && ! -e "$service" ]] || fail "[$os] one of two services is still there"

  # Each of the two services can belong to another pi-web, which keeps its key.
  setup "$package_binary"
  website_service "$standalone_binary" '"'
  touch "$standalone_binary" "$home/.pi/agent/pi-web/remote.json"
  run npm_package_name=@ygncode/pi-web
  [[ -e "$website" && ! -e "$service" ]] || fail "[$os] the website's service of another pi-web was removed, or ours was not"
  ! called "$name" || fail "[$os] touched the website's service of another pi-web"
  kept "$home/.pi/agent/pi-web/remote.json" || fail "[$os] the key of the other pi-web is not kept and named"

  setup "$standalone_binary"
  website_service "$package_binary" '"'
  touch "$standalone_binary" "$home/.pi/agent/pi-web/remote.json"
  run npm_package_name=@ygncode/pi-web
  [[ -e "$service" && ! -e "$website" ]] || fail "[$os] the other pi-web's own service was removed, or the website's was not"
  ! called " \(gui/[0-9]*/\)\{0,1\}$(basename "$service" .plist)\$" || fail "[$os] touched the other pi-web's own service"
  kept "$home/.pi/agent/pi-web/remote.json" || fail "[$os] the key of the other pi-web is not kept and named"

  # The process that holds the open terminals of pi-web.
  if [[ "$os" == Linux ]]; then
    for where in ours "of another pi-web"; do
      setup "$package_binary"
      if [[ "$where" == "of another pi-web" ]]; then start "$standalone_binary" pi-web "$state"; fi
      touch "$home/.pi/agent/pi-web/remote.json"
      run npm_package_name=@ygncode/pi-web # else it takes the standalone one
      if [[ "$where" == "of another pi-web" ]]; then end; fi
      agent="$home/.pi/agent"
      pattern="pkill -u $(id -u) -f --  keep [^ ]+\\.sock ${agent//./\\.}\$"
      if [[ "$where" == ours ]]; then
        grep -qxF -- "$pattern" "$work/calls.log" || fail "[$where] the terminals go on"
        [[ "$(grep -nF -- "$stop" "$work/calls.log" | head -1 | cut -d: -f1)" -lt "$(grep -nxF -- "$pattern" "$work/calls.log" | cut -d: -f1)" ]] ||
          fail "[$where] the terminals end before pi-web, which would show that"
        [[ ! -s "$work/left.log" ]] || fail "[$where] the terminals end before the rest is removed: $(cat "$work/left.log")"
        setup "$package_binary"
        run PI_WEB_TERMINALS_LATER=1
        ! called " keep " || fail "ended the terminals although /pi-web uninstall does it"
        grep -qxF -- "terminals to end: keep [^ ]+\\.sock ${agent//./\\.}\$" "$work/out.log" || fail "does not name the terminals"
      else
        called "$stop" || fail "[$where] our service was not stopped"
        ! grep -qF -- " keep " "$work/calls.log" || fail "[$where] looked for terminals to end"
      fi
    done
  fi

  # By hand with a standalone install.
  setup "$standalone_binary"
  touch "$standalone_binary"
  run
  [[ ! -e "$standalone_binary" && ! -e "$service" && -e "$package_binary" ]] || fail "[$os] by hand: wrong pi-web removed"
done

# npm must not remove pi-web: npm 6 runs uninstall scripts on every update too.
! grep -Eq '"(pre|post)?uninstall"' "$REPO_ROOT/package.json" || fail "package.json has an uninstall script"

echo "PASS: uninstall.sh"
