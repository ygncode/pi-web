#!/usr/bin/env bash
# Verifies install.sh's in-place self-update path: when PI_WEB_INPLACE_UPDATE is
# set, it must NOT stop/restart the service (doing so kills the npm process that
# spawned it — see internal/app/update.go), and must still swap the binary.
# Without the flag, the normal path must still stop the running instance.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
INSTALL_SH="$REPO_ROOT/install.sh"

fail() { echo "FAIL: $*" >&2; exit 1; }

# Run install.sh in a sandboxed HOME with all external commands shimmed.
# $1: "inplace" or "normal".
# $2: optional npm package version. When set, install.sh should download the
#     matching release tag instead of querying the latest release.
run_case() {
  local mode="$1"
  local package_version="${2:-}"
  local expected_tag="v9.9.9"
  [[ -n "$package_version" ]] && expected_tag="v${package_version#v}"
  local workdir bindir shimdir calllog
  workdir="$(mktemp -d)"
  bindir="$workdir/bin"
  shimdir="$workdir/shim"
  calllog="$workdir/calls.log"
  mkdir -p "$bindir" "$shimdir"

  # curl shim: serve the GitHub "latest release" JSON and a fake binary download.
  # The fake binary echoes the release tag from its download URL so tests can
  # assert whether install.sh chose latest or the npm package's pinned version.
  cat > "$shimdir/curl" <<'SHIM'
#!/usr/bin/env bash
out="" url=""
args=("$@")
for ((i = 0; i < ${#args[@]}; i++)); do
  case "${args[i]}" in
    -o) out="${args[i+1]}" ;;
    http*) url="${args[i]}" ;;
  esac
done
if [[ "$url" == *api.github.com*/releases/tags/* ]]; then
  sum="$(printf '#!/bin/sh\necho %s\n' "${url##*/}" | shasum -a 256 | cut -d' ' -f1)"
  for asset in linux-amd64 linux-arm64 darwin-amd64 darwin-arm64; do
    echo "{\"name\": \"pi-web-$asset\", \"digest\": \"sha256:$sum\"},"
  done
elif [[ "$url" == *api.github.com* ]]; then
  echo '{"tag_name": "v9.9.9"}'
elif [[ "$url" == *releases/download* ]]; then
  tag="${url#*/releases/download/}"
  tag="${tag%%/*}"
  printf '#!/bin/sh\necho %s\n' "$tag" > "$out"
fi
exit 0
SHIM

  # Service managers / pkill / sudo: log the call so we can assert on it.
  local tool
  for tool in systemctl launchctl pkill sudo; do
    cat > "$shimdir/$tool" <<SHIM
#!/usr/bin/env bash
echo "$tool \$*" >> "$calllog"
[[ "$tool" == "sudo" ]] && exec "\$@"
exit 0
SHIM
  done
  chmod +x "$shimdir"/*
  : > "$calllog"

  # A stale binary so the "stop running instance" path is reachable in normal mode.
  printf '#!/bin/sh\necho v0.0.0\n' > "$bindir/pi-web"
  chmod +x "$bindir/pi-web"

  # An install or update without an uninstall keeps the connection to the website.
  local key="$workdir/.pi/agent/pi-web/remote.json"
  mkdir -p "$(dirname "$key")"
  echo '{"key": "made-up"}' > "$key"
  chmod 600 "$key"

  local env_vars=(
    "HOME=$workdir"
    "PI_WEB_INSTALL_DIR=$bindir" PI_WEB_READY_WAIT=0
    "PATH=$shimdir:/usr/bin:/bin"
  )
  [[ "$mode" == "inplace" ]] && env_vars+=("PI_WEB_INPLACE_UPDATE=1")
  if [[ -n "$package_version" ]]; then
    env_vars+=("npm_package_name=@ygncode/pi-web" "npm_package_version=$package_version")
  fi

  env -i "${env_vars[@]}" bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1 \
    || fail "[$mode] install.sh exited non-zero:"$'\n'"$(cat "$workdir/out.log")"

  [[ -x "$bindir/pi-web" ]] || fail "[$mode] binary missing after install"
  grep -q "$expected_tag" "$bindir/pi-web" \
    || fail "[$mode] binary not replaced with expected version $expected_tag"

  if [[ "$mode" == normal ]]; then
    grep -qF "with the key in $key" "$workdir/out.log" || fail "[$mode] does not say that this pi-web connects to the website"
  fi
  grep -q made-up "$key" || fail "[$mode] the website's key was changed"

  if [[ "$mode" == "inplace" ]]; then
    [[ ! -s "$calllog" ]] \
      || fail "[inplace] expected no service/pkill calls, got:"$'\n'"$(cat "$calllog")"
  else
    grep -Eq 'systemctl|launchctl|pkill' "$calllog" \
      || fail "[normal] expected the running instance to be stopped, but nothing was called"
  fi

  echo "ok: $mode"
  rm -rf "$workdir"
}

# A copy in the launchd plist would outlive a changed env file, so no
# value may be copied there. pi-web reads the file itself.
run_macos_case() {
  local workdir shimdir plist
  workdir="$(mktemp -d)"
  shimdir="$workdir/shim"
  plist="$workdir/Library/LaunchAgents/com.pi-web.plist"
  mkdir -p "$shimdir" "$workdir/.config/pi-web" "$workdir/bin"
  printf 'PI_WEB_TOKEN=made-up-token\nOTHER=made-up-value\n' > "$workdir/.config/pi-web/env"

  cat > "$shimdir/uname" <<'SHIM'
#!/bin/sh
[ "$1" = "-m" ] && echo arm64 || echo Darwin
SHIM
  cat > "$shimdir/curl" <<'SHIM'
#!/usr/bin/env bash
program() { printf '#!/bin/sh\necho v1.2.3\n'; }
if [[ "$*" == *api.github.com* ]]; then
  echo "{\"name\": \"pi-web-darwin-arm64\", \"digest\": \"sha256:$(program | shasum -a 256 | cut -d' ' -f1)\"}"
fi
while [[ $# -gt 0 ]]; do
  [[ "$1" == "-o" ]] && program > "$2"
  shift
done
SHIM
  # A new Mac: launchd knows the service only once it was loaded.
  printf '#!/bin/sh\ncase "$1" in\n  bootstrap|load) touch "%s" ;;\n  *) [ -f "%s" ] ;;\nesac\n' \
    "$workdir/loaded" "$workdir/loaded" > "$shimdir/launchctl"
  chmod +x "$shimdir"/*

  env -i "HOME=$workdir" "PI_WEB_INSTALL_DIR=$workdir/bin" PI_WEB_READY_WAIT=0 "PATH=$shimdir:/usr/bin:/bin" \
    npm_package_name=@ygncode/pi-web npm_package_version=1.2.3 \
    bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1 \
    || fail "[macos] install.sh exited non-zero:"$'\n'"$(cat "$workdir/out.log")"

  [[ -f "$workdir/loaded" ]] || fail "[macos] pi-web was not started"
  grep -q "<string>$workdir/bin/pi-web</string>" "$plist" || fail "[macos] plist does not start the installed binary"
  ! grep -Eq 'made-up|EnvironmentVariables' "$plist" || fail "[macos] plist contains the environment"
  grep -q '^OTHER=made-up-value$' "$workdir/.config/pi-web/env" || fail "[macos] env file lost a variable"

  echo "ok: macos"
  rm -rf "$workdir"
}

# launchd forgets a service that was unloaded, so kickstart and start do not
# help: the installer has to load it again. The stub behaves like that.
run_macos_update_case() {
  local failing="$1" loading="$2" seconds="${3:-0}"
  local name="macos update, ${failing:-nothing} fails, loading $loading, stopping takes $seconds s"
  local workdir shimdir plist
  workdir="$(mktemp -d)"
  shimdir="$workdir/shim"
  plist="$workdir/Library/LaunchAgents/com.pi-web.plist"
  mkdir -p "$shimdir" "$workdir/bin" "$workdir/.config/pi-web" "$(dirname "$plist")"
  printf '#!/bin/sh\n[ "$1" = -m ] && echo arm64 || echo Darwin\n' > "$shimdir/uname"
  printf '#!/bin/sh\nexit 0\n' > "$shimdir/pkill"
  program_download_shim > "$shimdir/curl"
  cat > "$shimdir/launchctl" <<SHIM
#!/bin/sh
state="$workdir/loaded"
echo "\$*" >> "$workdir/calls.log"
case "\$1" in
  unload|bootout)
    [ -f "\$state" ] || exit 1
    # launchd answers before pi-web has ended. Until then it lists the service,
    # and does not load it again.
    [ "$seconds" = never ] && exit 0
    if [ "$seconds" = 0 ]; then rm "\$state"; else (/bin/sleep "$seconds"; rm "\$state") >/dev/null 2>&1 & fi ;;
  bootstrap) [ "$loading" = works ] && [ ! -f "\$state" ] && touch "\$state" ;;
  load) [ "$loading" != fails ] && [ ! -f "\$state" ] && touch "\$state"; exit 0 ;;
  list|kickstart|start|stop) [ -f "\$state" ] ;;
esac
SHIM
  if [[ -n "$failing" ]]; then
    printf '#!/bin/sh\ncase "$*" in *%s*) exit 1 ;; esac\nexec /bin/cp "$@"\n' "$failing" > "$shimdir/cp"
  fi
  # The installer waits half a minute then; the test need not.
  [[ "$seconds" != never ]] || printf '#!/bin/sh\n' > "$shimdir/sleep"
  chmod +x "$shimdir"/*
  sed "s|/usr/local/bin/pi-web|$workdir/bin/pi-web|g" "$REPO_ROOT/init/com.pi-web.plist" > "$plist"
  cp "$plist" "$workdir/plist.before"
  printf 'PI_WEB_TOKEN=made-up-token\n' > "$workdir/.config/pi-web/env"
  printf '#!/bin/sh\necho v0.0.0\n' > "$workdir/bin/pi-web"
  chmod +x "$workdir/bin/pi-web"
  touch "$workdir/loaded"

  local status=0
  env -i "HOME=$workdir" "PI_WEB_INSTALL_DIR=$workdir/bin" PI_WEB_READY_WAIT=0 "PATH=$shimdir:/usr/bin:/bin" \
    npm_package_name=@ygncode/pi-web npm_package_version=1.2.3 \
    bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1 || status=$?

  # What launchd still had to do is done by now.
  [[ "$seconds" == never ]] || sleep "$seconds"

  if [[ "$loading" == fails || "$seconds" == never ]]; then
    [[ "$status" -ne 0 ]] || fail "[$name] reported success"
    grep -q "launchctl load .*com.pi-web.plist" "$workdir/out.log" || fail "[$name] does not say how to start pi-web:"$'\n'"$(cat "$workdir/out.log")"
    [[ "$seconds" != never || "$("$workdir/bin/pi-web")" == v0.0.0 ]] || fail "[$name] the program was replaced"
    echo "ok: $name"
    rm -rf "$workdir"
    return
  fi
  if [[ -n "$failing" ]]; then
    [[ "$status" -ne 0 ]] || fail "[$name] a failed step reported success"
  else
    [[ "$status" -eq 0 ]] || fail "[$name] install.sh exited $status:"$'\n'"$(cat "$workdir/out.log")"
    [[ "$("$workdir/bin/pi-web")" == v1.2.3 ]] || fail "[$name] the program was not replaced"
  fi
  if [[ "$failing" == bin/pi-web ]]; then
    [[ ! -e "$workdir/calls.log" ]] || ! grep -Eq '^(bootout|unload)' "$workdir/calls.log" || fail "[$name] pi-web was stopped for nothing"
  else
    grep -Eq '^(bootout|unload)' "$workdir/calls.log" || fail "[$name] pi-web was not stopped"
  fi
  [[ -f "$workdir/loaded" ]] || fail "[$name] pi-web stays stopped:"$'\n'"$(cat "$workdir/calls.log")"
  cmp -s "$plist" "$workdir/plist.before" || fail "[$name] the plist changed"
  grep -q '^PI_WEB_TOKEN=made-up-token$' "$workdir/.config/pi-web/env" || fail "[$name] the token changed"

  echo "ok: $name"
  rm -rf "$workdir"
}

# A failed download must fail the install and leave the running pi-web alone.
run_failed_download_case() {
  local workdir
  workdir="$(mktemp -d)"
  mkdir -p "$workdir/bin" "$workdir/shim"
  printf '#!/bin/sh\nexit 6\n' > "$workdir/shim/curl"
  local tool
  for tool in systemctl launchctl pkill; do
    printf '#!/bin/sh\necho %s >> "%s"\n' "$tool" "$workdir/calls.log" > "$workdir/shim/$tool"
  done
  printf '#!/bin/sh\necho v0.0.0\n' > "$workdir/bin/pi-web"
  chmod +x "$workdir/shim"/* "$workdir/bin/pi-web"

  if env -i "HOME=$workdir" "PI_WEB_INSTALL_DIR=$workdir/bin" PI_WEB_READY_WAIT=0 "PATH=$workdir/shim:/usr/bin:/bin" \
    npm_package_name=@ygncode/pi-web npm_package_version=1.2.3 \
    bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1; then
    fail "[download] a failed download reported success:"$'\n'"$(cat "$workdir/out.log")"
  fi
  [[ "$("$workdir/bin/pi-web")" == v0.0.0 ]] || fail "[download] the installed binary was changed"
  [[ ! -e "$workdir/calls.log" ]] || fail "[download] the running pi-web was stopped"

  echo "ok: failed download"
  rm -rf "$workdir"
}

# When the program cannot be written, the old one stays, its service runs, and
# nobody reads "Done".
run_failed_copy_case() {
  local failing="$1" mode="$2" name="$1 fails, $2"
  local workdir shimdir
  workdir="$(mktemp -d)"
  shimdir="$workdir/shim"
  mkdir -p "$shimdir" "$workdir/bin" "$workdir/.pi/agent"
  printf '#!/bin/sh\necho v0.0.0\n' > "$workdir/bin/pi-web"
  echo v0.0.0 > "$workdir/.pi/agent/pi-web-version"
  program_download_shim > "$shimdir/curl"
  printf '#!/bin/sh\nexit 0\n' > "$shimdir/pkill"
  # A service that runs, and that stop and start change.
  cat > "$shimdir/systemctl" <<SHIM
#!/bin/sh
case "\$2" in
  is-active) [ ! -f "$workdir/stopped" ] ;;
  stop) touch "$workdir/stopped" ;;
  start|restart) rm -f "$workdir/stopped" ;;
esac
SHIM
  case "$failing" in
    # As with a full disk: a part is written, then the command fails.
    cp) printf '#!/bin/sh\nfor last; do :; done\ncase "$last" in *bin/pi-web|*bin/pi-web.new.*) echo part > "$last"; echo "No space left on device" >&2; exit 1 ;; esac\nexec /bin/cp "$@"\n' > "$shimdir/cp" ;;
    chmod | mv) printf '#!/bin/sh\nfor last; do :; done\ncase "$last" in *bin/pi-web|*bin/pi-web.new.*) exit 1 ;; esac\nexec /bin/%s "$@"\n' "$failing" > "$shimdir/$failing" ;;
    sudo) printf '#!/bin/sh\necho "sudo: a password is required" >&2\nexit 1\n' > "$shimdir/sudo" ;;
  esac
  /bin/chmod +x "$shimdir"/* "$workdir/bin/pi-web"
  [[ "$failing" != sudo ]] || /bin/chmod 555 "$workdir/bin"

  local env_vars=("HOME=$workdir" "PI_WEB_INSTALL_DIR=$workdir/bin" PI_WEB_READY_WAIT=0 "PATH=$shimdir:/usr/bin:/bin"
    "npm_package_name=@ygncode/pi-web" "npm_package_version=1.2.3")
  [[ "$mode" != inplace ]] || env_vars+=("PI_WEB_INPLACE_UPDATE=1")
  if env -i "${env_vars[@]}" bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1; then
    fail "[$name] reported success:"$'\n'"$(cat "$workdir/out.log")"
  fi
  /bin/chmod 755 "$workdir/bin"
  grep -q "pi-web v0.0.0 is installed at" "$workdir/out.log" || fail "[$name] does not say what is installed:"$'\n'"$(cat "$workdir/out.log")"
  ! grep -Eq 'Done!|installed to' "$workdir/out.log" || fail "[$name] says that it is done"
  [[ "$("$workdir/bin/pi-web")" == v0.0.0 ]] || fail "[$name] the old program is gone"
  [[ "$(cat "$workdir/.pi/agent/pi-web-version")" == v0.0.0 ]] || fail "[$name] the version file changed"
  [[ ! -e "$workdir/stopped" ]] || fail "[$name] pi-web stays stopped"
  [[ "$(ls "$workdir/bin")" == pi-web ]] || fail "[$name] left files behind: $(ls "$workdir/bin")"

  echo "ok: $name"
  rm -rf "$workdir"
}

# After the program was replaced a later step can fail too: pi-web runs again, and
# nobody reads "Done".
run_failed_later_step_case() {
  local failing="$1" name="$1 fails after the program was replaced"
  local workdir shimdir
  workdir="$(mktemp -d)"
  shimdir="$workdir/shim"
  mkdir -p "$shimdir" "$workdir/bin"
  printf '#!/bin/sh\necho v0.0.0\n' > "$workdir/bin/pi-web"
  program_download_shim > "$shimdir/curl"
  printf '#!/bin/sh\nexit 0\n' > "$shimdir/pkill"
  cat > "$shimdir/systemctl" <<SHIM
#!/bin/sh
case "\$2" in
  is-active) [ ! -f "$workdir/stopped" ] ;;
  stop) touch "$workdir/stopped" ;;
  start|restart) [ "$failing" != start ] && rm -f "$workdir/stopped" ;;
esac
SHIM
  chmod +x "$shimdir"/* "$workdir/bin/pi-web"
  # A file where the folder of the env file belongs.
  [[ "$failing" != "env file" ]] || touch "$workdir/.config"

  if env -i "HOME=$workdir" "PI_WEB_INSTALL_DIR=$workdir/bin" PI_WEB_READY_WAIT=0 "PATH=$shimdir:/usr/bin:/bin" \
    npm_package_name=@ygncode/pi-web npm_package_version=1.2.3 \
    bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1; then
    fail "[$name] reported success:"$'\n'"$(cat "$workdir/out.log")"
  fi
  ! grep -q 'Done!' "$workdir/out.log" || fail "[$name] says that it is done"
  grep -q "pi-web v1.2.3 is installed at" "$workdir/out.log" || fail "[$name] does not say what is installed"
  if [[ "$failing" == start ]]; then
    grep -q "Start it with: systemctl --user start pi-web.service" "$workdir/out.log" || fail "[$name] does not say how to start pi-web"
  else
    [[ ! -e "$workdir/stopped" ]] || fail "[$name] pi-web stays stopped"
  fi

  echo "ok: $name"
  rm -rf "$workdir"
}

# A curl that delivers a program and its right checksum.
program_download_shim() {
  cat <<'SHIM'
#!/usr/bin/env bash
program() { printf '#!/bin/sh\necho v1.2.3\n'; }
if [[ "$*" == *api.github.com* ]]; then
  for asset in linux-amd64 linux-arm64 darwin-amd64 darwin-arm64; do
    echo "{\"name\": \"pi-web-$asset\", \"digest\": \"sha256:$(program | shasum -a 256 | cut -d' ' -f1)\"},"
  done
fi
while [[ $# -gt 0 ]]; do
  [[ "$1" == "-o" ]] && program > "$2"
  shift
done
exit 0
SHIM
}

# Everybody on the computer may run the program, whatever the umask of the one
# who installs it: through sudo it belongs to root.
run_umask_case() {
  local mode="$1" name="umask 077, $1"
  local workdir shimdir file
  workdir="$(mktemp -d)"
  shimdir="$workdir/shim"
  mkdir -p "$shimdir" "$workdir/bin"
  program_download_shim > "$shimdir/curl"
  local tool
  for tool in systemctl launchctl pkill; do printf '#!/bin/sh\nexit 0\n' > "$shimdir/$tool"; done
  # Only sudo may write into the folder.
  printf '#!/bin/sh\nchmod 755 "%s"\n"$@"\nstatus=$?\nchmod 555 "%s"\nexit $status\n' "$workdir/bin" "$workdir/bin" > "$shimdir/sudo"
  if [[ "$mode" == *update* ]]; then printf '#!/bin/sh\necho v0.0.0\n' > "$workdir/bin/pi-web"; chmod 755 "$workdir/bin/pi-web"; fi
  chmod +x "$shimdir"/*
  [[ "$mode" != sudo* ]] || chmod 555 "$workdir/bin"

  (umask 077 && env -i "HOME=$workdir" "PI_WEB_INSTALL_DIR=$workdir/bin" PI_WEB_READY_WAIT=0 "PATH=$shimdir:/usr/bin:/bin" \
    npm_package_name=@ygncode/pi-web npm_package_version=1.2.3 \
    bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1) || fail "[$name] install.sh failed:"$'\n'"$(cat "$workdir/out.log")"
  chmod 755 "$workdir/bin"
  [[ "$("$workdir/bin/pi-web")" == v1.2.3 ]] || fail "[$name] the program was not replaced"
  for file in pi-web pi-web-ctl; do
    [[ "$(ls -l "$workdir/bin/$file")" == -rwxr-xr-x* ]] || fail "[$name] not everybody can run $file: $(ls -l "$workdir/bin/$file")"
  done

  echo "ok: $name"
  rm -rf "$workdir"
}

# The setup command of the piremotecontrol website makes a service of its own.
# An update restarts that one and does not make a second.
run_website_service_case() {
  local os="$1" own="$2" name="website's service, $1, $2"
  local workdir shimdir units website file
  workdir="$(mktemp -d)"
  shimdir="$workdir/shim"
  mkdir -p "$shimdir" "$workdir/bin" "$workdir/running"
  program_download_shim > "$shimdir/curl"
  printf '#!/bin/sh\nexit 0\n' > "$shimdir/pkill"
  [[ "$os" == Linux ]] || printf '#!/bin/sh\n[ "$1" = -m ] && echo arm64 || echo Darwin\n' > "$shimdir/uname"
  # Both keep which services run, and note what is asked of them.
  cat > "$shimdir/systemctl" <<SHIM
#!/bin/sh
for unit; do :; done
[ "\$2" = is-active ] || echo "\$2 \$unit" >> "$workdir/calls.log"
case "\$2" in
  is-active) [ -f "$workdir/running/\$unit" ] ;;
  stop) rm -f "$workdir/running/\$unit" ;;
  start|restart) touch "$workdir/running/\$unit" ;;
esac
SHIM
  cat > "$shimdir/launchctl" <<SHIM
#!/bin/sh
for last; do :; done
label="\$(basename "\$last" .plist)"
[ "\$1" = list ] || echo "\$1 \$label" >> "$workdir/calls.log"
case "\$1" in
  bootout|unload) rm "$workdir/running/\$label" ;;
  bootstrap|load) touch "$workdir/running/\$label" ;;
  *) [ -f "$workdir/running/\$label" ] && printf '{\n\t"PID" = %s;\n};\n' "\$(cat "$workdir/running/\$label")" ;;
esac
SHIM
  printf '#!/bin/sh\necho v0.0.0\n' > "$workdir/bin/pi-web"
  chmod +x "$shimdir"/* "$workdir/bin/pi-web"
  if [[ "$os" == Linux ]]; then
    units="$workdir/.config/systemd/user" website=pi-remote-control.service file=pi-web.service
    mkdir -p "$units"
    printf '[Service]\nExecStart="%s"\n' "$workdir/bin/pi-web" > "$units/$website"
    website_name="$website" own_name="$file"
  else
    units="$workdir/Library/LaunchAgents" website=com.piremotecontrol.pi-web.plist file=com.pi-web.plist
    mkdir -p "$units"
    printf '<plist><array><string>%s</string></array></plist>\n' "$workdir/bin/pi-web" > "$units/$website"
    website_name="${website%.plist}" own_name="${file%.plist}"
  fi
  case "$own" in
    "alone") touch "$workdir/running/$website_name" ;;
    "a second one does not run") touch "$workdir/running/$website_name" "$units/$file" ;;
    # launchd starts it again and again, because the port is taken.
    "a second one fails all the time")
      touch "$units/$file"
      echo 11 > "$workdir/running/$website_name"
      echo 22 > "$workdir/running/$own_name"
      mkdir -p "$workdir/.pi/agent/pi-web"
      echo '{"pid": 11}' > "$workdir/.pi/agent/pi-web/pi-web-state.json" ;;
    "pi-web's own runs") touch "$workdir/running/$own_name" "$units/$file" ;;
    "for another program") sed -i "s|$workdir/bin/pi-web|/elsewhere/pi-web|" "$units/$website"; touch "$workdir/running/$website_name" ;;
  esac
  cp "$units/$website" "$workdir/before"

  env -i "HOME=$workdir" "PI_WEB_INSTALL_DIR=$workdir/bin" PI_WEB_READY_WAIT=0 "PATH=$shimdir:/usr/bin:/bin" \
    npm_package_name=@ygncode/pi-web npm_package_version=1.2.3 \
    bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1 || fail "[$name] install.sh failed:"$'\n'"$(cat "$workdir/out.log")"
  [[ "$("$workdir/bin/pi-web")" == v1.2.3 ]] || fail "[$name] the program was not replaced"
  cmp -s "$units/$website" "$workdir/before" || fail "[$name] the website's service was changed"

  local expected other
  case "$own" in
    "alone" | "a second one"*) expected="$website_name" other="$own_name" ;;
    *) expected="$own_name" other="$website_name" ;;
  esac
  [[ -f "$workdir/running/$expected" ]] || fail "[$name] $expected does not run:"$'\n'"$(cat "$workdir/calls.log")"
  grep -Eq "^(stop|bootout|unload) $expected\$" "$workdir/calls.log" || fail "[$name] $expected was not restarted"
  ! grep -q " $other\$" "$workdir/calls.log" || fail "[$name] $other was touched:"$'\n'"$(cat "$workdir/calls.log")"
  [[ "$own" != alone || ! -e "$units/$file" ]] || fail "[$name] a second service was made"

  echo "ok: $name"
  rm -rf "$workdir"
}

# "Done" is only for a pi-web of this version that answers.
run_ready_case() {
  local name="ready: $1" want="$2" version="$3" answers_after="$4" systemd="${5:-works}"
  local workdir shimdir
  workdir="$(mktemp -d)"
  shimdir="$workdir/shim"
  mkdir -p "$shimdir" "$workdir/bin" "$workdir/.pi/agent/pi-web"
  # The answer of pi-web is the only request without a download.
  { echo '#!/usr/bin/env bash'
    echo "if [[ \"\$*\" == *http://127.0.0.1:4321/* ]]; then"
    echo "  echo x >> '$workdir/asked'; [[ \$(wc -l < '$workdir/asked') -gt $answers_after ]]; exit; fi"
    program_download_shim | tail -n +2; } > "$shimdir/curl"
  printf '#!/bin/sh\n[ "$1" = -m ] && echo x86_64 || echo Linux\n' > "$shimdir/uname"
  printf '#!/bin/sh\nexit 0\n' | tee "$shimdir/pkill" > "$shimdir/sleep"
  printf '#!/bin/sh\necho "pi-web cannot start: made up"\n' > "$shimdir/journalctl"
  printf '#!/bin/sh\n[ "$2" != show-environment ] || [ "%s" = works ]\n' "$systemd" > "$shimdir/systemctl"
  chmod +x "$shimdir"/*
  [[ -z "$version" ]] || printf '{"host":"127.0.0.1","pid":1,"port":"4321","version":"%s"}' "$version" > "$workdir/.pi/agent/pi-web/pi-web-state.json"

  env -i "HOME=$workdir" "PI_WEB_INSTALL_DIR=$workdir/bin" PI_WEB_READY_WAIT=5 "PATH=$shimdir:/usr/bin:/bin" \
    npm_package_name=@ygncode/pi-web npm_package_version=1.2.3 \
    bash "$INSTALL_SH" </dev/null > "$workdir/out.log" 2>&1 || fail "[$name] install.sh failed:"$'\n'"$(cat "$workdir/out.log")"
  if [[ "$want" == ready ]]; then
    grep -q 'Done! pi-web v1.2.3 is ready' "$workdir/out.log" || fail "[$name] does not say so:"$'\n'"$(cat "$workdir/out.log")"
  else
    ! grep -q 'Done!' "$workdir/out.log" || fail "[$name] says that it is ready"
    grep -q "$want" "$workdir/out.log" || fail "[$name] does not say what is missing:"$'\n'"$(cat "$workdir/out.log")"
  fi

  echo "ok: $name"
  rm -rf "$workdir"
}

run_ready_case "it answers" ready v1.2.3 0
run_ready_case "it answers late" ready v1.2.3 3
run_ready_case "it has its port, but never answers" "cannot start: made up" v1.2.3 99
run_ready_case "it never starts" "does not answer yet" "" 0
run_ready_case "only the old version answers" "does not answer yet" v1.2.2 0
run_ready_case "nothing starts it" "Start it with: .*/bin/pi-web" "" 0 none
run_failed_download_case
for os in Linux Darwin; do
  run_website_service_case "$os" alone
  run_website_service_case "$os" "a second one does not run"
  run_website_service_case "$os" "pi-web's own runs"
done
run_website_service_case Darwin "a second one fails all the time"
run_website_service_case Linux "for another program"
run_umask_case "first install"
run_umask_case update
if [[ "$(id -u)" -ne 0 ]]; then
  run_umask_case "sudo, first install"
  run_umask_case "sudo, update"
fi
run_failed_later_step_case "env file"
run_failed_later_step_case start
for command in cp chmod mv; do
  run_failed_copy_case "$command" normal
  run_failed_copy_case "$command" inplace
done
# Root may write everywhere.
if [[ "$(id -u)" -ne 0 ]]; then run_failed_copy_case sudo normal; fi
run_case inplace
run_case normal
run_case normal 1.2.3-beta.4
run_macos_case
run_macos_update_case "" works
run_macos_update_case "" "works only with load"
run_macos_update_case "" fails
run_macos_update_case "" works 3
run_macos_update_case "" works never
run_macos_update_case bin/pi-web works
run_macos_update_case pi-web-ctl works
echo "PASS: install.sh"
