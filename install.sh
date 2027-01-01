#!/usr/bin/env bash
set -euo pipefail

# pi-web installer — downloads the binary and sets up auto-start
#
# On a new computer. Asks to install pi if it is missing (its installer brings Node.js),
# and adds pi-web's pi package:
#   curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
#
# Via pi package (also registers /remote, /refresh commands):
#   pi install npm:@ygncode/pi-web@beta
#
# Updates are handled by re-running the same command.

REPO="ygncode/pi-web"
if [[ -n "${PI_WEB_INSTALL_DIR:-}" ]]; then
  INSTALL_DIR="$PI_WEB_INSTALL_DIR"
elif [[ -z "${npm_package_name:-}" && -f "${PI_WEB_STANDALONE_DIR:-/usr/local/bin}/pi-web" ]]; then
  # Where this script put it before it knew the pi package.
  INSTALL_DIR="${PI_WEB_STANDALONE_DIR:-/usr/local/bin}"
else
  # Needs no sudo, and is where the pi package has its program.
  INSTALL_DIR="${HOME}/.pi/agent/bin"
fi
BINARY="$INSTALL_DIR/pi-web"
SRC_DIR="$(cd "$(dirname "$0")" && pwd)"
VERSION_FILE="${HOME}/.pi/agent/pi-web-version"
LAUNCHD_LABEL="com.pi-web"
SYSTEMD_UNIT="pi-web.service"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

info()  { echo -e "${GREEN}→${NC} $*" >&2; }
warn()  { echo -e "${YELLOW}⚠${NC} $*" >&2; }
err()   { echo -e "${RED}✗${NC} $*" >&2; }

# ── Detect platform ─────────────────────────────────────────────────
detect_platform() {
  local os arch
  case "$(uname -s)" in
    Darwin) os="darwin" ;;
    Linux)  os="linux" ;;
    *)
      err "Unsupported OS: $(uname -s)"
      exit 1
      ;;
  esac

  case "$(uname -m)" in
    x86_64|amd64) arch="amd64" ;;
    arm64|aarch64) arch="arm64" ;;
    *)
      err "Unsupported architecture: $(uname -m)"
      exit 1
      ;;
  esac

  echo "${os}-${arch}"
}

# ── Choose release tag ──────────────────────────────────────────────
package_tag() {
  # When install.sh runs as an npm lifecycle script, install the binary that
  # matches the npm package version. This keeps pinned installs such as
  # `pi install npm:@ygncode/pi-web@0.0.1-beta.25` pinned for both the extension
  # package and the downloaded pi-web binary.
  if [[ "${npm_package_name:-}" =~ ^@ygncode/pi-(web|remote)$ && -n "${npm_package_version:-}" ]]; then
    echo "v${npm_package_version#v}"
  fi
}

# GitHub answers only 60 questions an hour for each network address, which an office or a
# VPN shares. npm has the same version, and its package the checksums.
NPM_REGISTRY="https://registry.npmjs.org/@ygncode/pi-web"

fetch_url() {
  if command -v curl &>/dev/null; then curl -fsSL "$1" 2>/dev/null; else wget -qO- "$1" 2>/dev/null; fi
}

# ── Check latest release tag ────────────────────────────────────────
latest_tag() {
  local latest_url="https://api.github.com/repos/${REPO}/releases/latest"
  local releases_url="https://api.github.com/repos/${REPO}/releases?per_page=100"
  local tag=""

  if command -v curl &>/dev/null; then
    tag="$(curl -fsS "$latest_url" 2>/dev/null | grep '"tag_name"' | head -1 | sed 's/.*"tag_name": *"\([^"]*\)".*/\1/' || true)"
    if [[ -z "$tag" ]]; then
      # /latest ignores prereleases. Fall back to the highest semver release of any type.
      tag="$(curl -fsS "$releases_url" 2>/dev/null | grep '"tag_name"' | sed 's/.*"tag_name": *"\([^"]*\)".*/\1/' | sort -V | tail -1 || true)"
    fi
  elif command -v wget &>/dev/null; then
    tag="$(wget -qO- "$latest_url" 2>/dev/null | grep '"tag_name"' | head -1 | sed 's/.*"tag_name": *"\([^"]*\)".*/\1/' || true)"
    if [[ -z "$tag" ]]; then
      # /latest ignores prereleases. Fall back to the highest semver release of any type.
      tag="$(wget -qO- "$releases_url" 2>/dev/null | grep '"tag_name"' | sed 's/.*"tag_name": *"\([^"]*\)".*/\1/' | sort -V | tail -1 || true)"
    fi
  else
    err "Neither curl nor wget found."
    exit 1
  fi

  if [[ -z "$tag" ]]; then
    tag="$(fetch_url "${NPM_REGISTRY}/beta" | grep -o '"version":"[0-9][^"]*"' | head -1 | sed 's/.*:"\(.*\)"/v\1/' || true)"
  fi

  if [[ -z "$tag" ]]; then
    err "Could not determine latest release tag from ${REPO}."
    exit 1
  fi

  echo "$tag"
}

# ── Get installed version ───────────────────────────────────────────
installed_version() {
  if [[ -x "$BINARY" ]]; then
    "$BINARY" -version 2>/dev/null || true
  elif [[ -f "$VERSION_FILE" ]]; then
    # Binary not executable yet (e.g., partial install); fall back to version file
    cat "$VERSION_FILE"
  fi
}

# ── Check if update is needed ───────────────────────────────────────
needs_update() {
  local latest="$1"

  if [[ ! -f "$BINARY" ]]; then
    return 0  # not installed yet
  fi

  local installed
  installed="$(installed_version)"
  if [[ -n "$installed" ]] && [[ "$installed" == "$latest" ]]; then
    return 1  # already up-to-date
  fi

  if [[ -n "$installed" ]]; then
    info "Update available: ${installed} → ${latest}"
  else
    info "Existing binary found (unknown version). Installing ${latest}."
  fi

  return 0  # needs update
}

# ── Download binary ─────────────────────────────────────────────────
download_binary() {
  local platform="$1"
  local tag="$2"
  local asset="pi-web-${platform}"
  local url="https://github.com/${REPO}/releases/download/${tag}/${asset}"

  info "Downloading pi-web ${tag} (${platform})..."
  info "  ${url}"

  local tmp
  tmp="$(mktemp -d)" || { err "Could not create a temporary folder."; exit 1; }

  # `set -e` does not reach into the $(...) that calls this function.
  if command -v curl &>/dev/null; then
    curl -fsSL --progress-bar -o "${tmp}/pi-web" "$url" || { err "Download failed."; exit 1; }
  elif command -v wget &>/dev/null; then
    wget -q --show-progress -O "${tmp}/pi-web" "$url" || { err "Download failed."; exit 1; }
  else
    err "Neither curl nor wget found. Install one and try again."
    exit 1
  fi

  chmod +x "${tmp}/pi-web" || { err "Could not make the download executable."; exit 1; }
  echo "${tmp}/pi-web"
}

# ── Check the download ──────────────────────────────────────────────
sha256_of() {
  if command -v sha256sum &>/dev/null; then
    sha256sum < "$1" | cut -d' ' -f1
  elif command -v shasum &>/dev/null; then
    shasum -a 256 < "$1" | cut -d' ' -f1
  elif command -v openssl &>/dev/null; then
    openssl dgst -sha256 < "$1" | sed 's/.* //'
  fi
}

# The npm package has the checksums of its own version, written by the release
# workflow. They also notice a program that was exchanged on GitHub later.
# Without them GitHub's own checksum is used, which only notices a bad download.
expected_checksum() {
  local asset="$1"
  local tag="$2"
  local list="${SRC_DIR}/checksums.txt"
  # Only in a package: piped into bash, SRC_DIR is any folder.
  if [[ -n "$(package_tag)" && -f "$list" ]]; then
    awk -v asset="$asset" '$2 == asset { print $1; exit }' "$list"
    return
  fi

  info "Asking GitHub for the checksum."
  local url="https://api.github.com/repos/${REPO}/releases/tags/${tag}"
  local release
  if command -v curl &>/dev/null; then
    release="$(curl -fsS "$url" || true)"
  else
    release="$(wget -qO- "$url" || true)"
  fi
  local sum
  sum="$(tr '{,' '\n\n' <<< "$release" | awk -v asset="$asset" -F'"' '
    $2 == "name" { found = ($4 == asset) }
    $2 == "digest" && found && !done { sub(/^sha256:/, "", $4); print $4; done = 1 }')"
  if [[ -z "$sum" ]]; then
    sum="$(fetch_url "${NPM_REGISTRY}/-/pi-web-${tag#v}.tgz" | tar -xzOf - package/checksums.txt 2>/dev/null | awk -v asset="$asset" '$2 == asset { print $1; exit }' || true)"
  fi
  printf '%s\n' "$sum"
}

check_download() {
  local file="$1"
  local asset="$2"
  local tag="$3"
  local expected actual
  expected="$(expected_checksum "$asset" "$tag")"
  actual="$(sha256_of "$file")"

  if [[ ! "$expected" =~ ^[0-9a-f]{64}$ ]]; then
    err "Found no checksum for ${asset} ${tag}, so the download cannot be checked."
    err "Nothing was installed. Try again later."
  elif [[ -z "$actual" ]]; then
    err "Checking the download needs sha256sum, shasum or openssl. Nothing was installed."
  elif [[ "$actual" != "$expected" ]]; then
    err "The download is damaged or not the published program: its checksum is wrong."
    err "Nothing was installed. Try again. If it happens again, please report it:"
    err "https://github.com/${REPO}/issues"
  else
    info "Checksum is right."
    return 0
  fi
  rm -rf "$(dirname "$file")"
  exit 1
}

# ── Which service ───────────────────────────────────────────────────
# Whether launchd service $1 runs the pi-web that has the port. That it is loaded says
# less: launchd also keeps one loaded that fails all the time, because the port is taken.
launchctl_runs_pi_web() {
  local pid
  pid="$(sed -n 's/.*"pid": *\([0-9][0-9]*\).*/\1/p' "$(service_agent_dir)/pi-web/pi-web-state.json" 2>/dev/null | head -1 || true)"
  [[ -n "$pid" ]] && launchctl list "$1" 2>/dev/null | grep -q "\"PID\" = ${pid};"
}

# The setup command of the piremotecontrol website makes a service of its own for the
# same program. Then that one is stopped and started here, and no second one is made.
choose_service() {
  local agents="${HOME}/Library/LaunchAgents" units="${HOME}/.config/systemd/user"
  website_service=""
  if [[ "$(uname -s)" == "Darwin" ]]; then
    local label="com.piremotecontrol.pi-web"
    if grep -qF "<string>${BINARY}</string>" "${agents}/${label}.plist" 2>/dev/null; then
      if [[ ! -f "${agents}/${LAUNCHD_LABEL}.plist" ]] ||
        launchctl_runs_pi_web "$label" ||
        { launchctl list "$label" && ! launchctl list "$LAUNCHD_LABEL"; } &>/dev/null; then
        website_service="$label"
        LAUNCHD_LABEL="$label"
      fi
    fi
  else
    local unit="pi-remote-control.service"
    if grep -qxF -e "ExecStart=${BINARY}" -e "ExecStart=\"${BINARY}\"" "${units}/${unit}" 2>/dev/null; then
      if [[ ! -f "${units}/${SYSTEMD_UNIT}" ]] ||
        { systemctl --user is-active --quiet "$unit" && ! systemctl --user is-active --quiet "$SYSTEMD_UNIT"; } 2>/dev/null; then
        website_service="$unit"
        SYSTEMD_UNIT="$unit"
      fi
    fi
  fi
  LAUNCHD_PLIST="${agents}/${LAUNCHD_LABEL}.plist"
}

# ── pi ──────────────────────────────────────────────────────────────
find_pi() {
  if command -v pi &>/dev/null; then return 0; fi
  # Where pi's installer puts Node.js and pi. This shell got its PATH before.
  local dir
  for dir in "${HOME}/bin" "${HOME}/.local/bin" "${PI_CODING_AGENT_DIR:-${HOME}/.pi/agent}/bin" "${XDG_DATA_HOME:-${HOME}/.local/share}/pi-node/current/bin"; do
    if [[ -d "$dir" && ":${PATH}:" != *":${dir}:"* ]]; then PATH="${dir}:${PATH}"; fi
  done
  command -v pi &>/dev/null
}

# pi-web can be installed without pi, but does nothing useful then.
ensure_pi() {
  if find_pi; then return 0; fi
  local by_hand="curl -fsSL https://pi.dev/install.sh | sh"
  # Standard input is this script.
  if [[ ! -t 1 ]] || ! ( : <>/dev/tty ) 2>/dev/null; then
    warn "pi is not installed, and there is no terminal to ask. pi-web needs it: ${by_hand}"
    return 0
  fi
  info "pi-web needs pi, which is not installed. pi's official installer, https://pi.dev/install.sh, can"
  info "also bring Node.js, and may ask for your password for apt or apk."
  local answer="" script
  read -rp "  Install pi now? [Y/n] " answer </dev/tty || answer=n
  if [[ "$answer" =~ ^[Nn] ]]; then
    warn "pi-web is installed without pi. To install pi later: ${by_hand}"
    return 0
  fi
  script="$(mktemp)"
  # Complete before it runs.
  if command -v curl &>/dev/null; then
    curl -fsSL -o "$script" https://pi.dev/install.sh || { err "pi's installer could not be downloaded. Nothing was installed."; exit 1; }
  else
    wget -qO "$script" https://pi.dev/install.sh || { err "pi's installer could not be downloaded. Nothing was installed."; exit 1; }
  fi
  info "When it asks \"Start pi now?\", answer n: pi-web is installed after it."
  if ! sh "$script" </dev/tty; then
    rm -f "$script"
    err "pi's installer stopped. Fix what it said, then run this again. pi-web was not installed."
    exit 1
  fi
  rm -f "$script"
  if ! find_pi; then
    err "pi was not installed, or is not found here. Open a new terminal and run this again. pi-web was not installed."
    exit 1
  fi
  new_pi=1
}

# The entry of pi's settings that is a pi-web from a folder or from git, also of a fork. pi
# does not start with two packages that have the same tools. Fails when pi does not tell.
other_pi_web() {
  local listed line source="" folder
  # In a folder that is no project, whose packages pi would list too.
  listed="$(cd "$INSTALL_DIR" && pi list 2>/dev/null </dev/null)" || return 1
  while IFS= read -r line; do
    case "$line" in
      "    "*)
        folder="${line#    }"
        while [[ "$source" != npm:@ygncode/* && "$folder" == /?* ]]; do
          if grep -qsE '^[[:space:]]*"name": *"@ygncode/pi-(web|remote)"' "$folder/package.json"; then
            echo "$source"
            return 0
          fi
          folder="${folder%/*}"
        done
        ;;
      "  "*)
        source="${line#  }"
        # Not downloaded yet: then it has no folder.
        if [[ "$source" != npm:@ygncode/* && "${source% (filtered)}" =~ [/:]pi-(web|remote)(\.git)?([@#][^/]*)?$ ]]; then
          echo "$source"
          return 0
        fi
        ;;
    esac
  done <<< "$listed"
}

# The pi package of the same version: pi-web's commands and skill in pi, and its updates.
# pi-web checks where it was built. Nothing is lost when it fails.
add_package() {
  if [[ -n "$(package_tag)" || "$BINARY" != "${HOME}/.pi/agent/bin/pi-web" ]] || ! command -v pi &>/dev/null; then return 0; fi
  # Asked first: a pi-web without this command would start a server.
  if [[ "$("$BINARY" -package-protocol 2>/dev/null </dev/null)" != 1 ]]; then return 0; fi
  local other status=0
  if ! other="$(other_pi_web)"; then
    warn "pi did not say which packages it has, so pi-web's package was not added. Once pi works, look at: pi list"
    warn "Only if that shows no pi-web: pi install npm:@ygncode/pi-web@beta"
    return 0
  fi
  if [[ -n "$other" ]]; then
    info "pi has pi-web from ${other}, so its package from npm is not added: pi does not start with both."
    return 0
  fi
  info "Adding pi-web's package to pi. This can take some minutes."
  "$BINARY" package add </dev/null >&2 || status=$?
  case "$status" in
    0 | 3) ;; # 3: it said why, and trying again changes nothing
    *) warn "pi-web works without it. To try again: ${BINARY} package add" ;;
  esac
}

# ── Install binary ──────────────────────────────────────────────────
may_overwrite() {
  [[ -f "$BINARY" && -t 0 ]] || return 0
  warn "pi-web already installed at ${BINARY}"
  read -rp "  Overwrite? [y/N] " answer
  [[ "$answer" =~ ^[Yy]$ ]]
}

# Runs when the installer ends, however it ends.
finish() {
  local status=$?
  trap - EXIT
  # Only if there is one: sudo would ask again for nothing.
  if [[ -n "${staged:-}" && -e "$staged" ]]; then $as_root rm -f "$staged" || true; fi
  if [[ -n "${stopped_service:-}" ]] && ! start_service_again; then status=1; fi
  if [[ "$status" -ne 0 ]]; then
    local installed
    installed="$(installed_version)"
    err "The installation failed. ${installed:+pi-web ${installed} is installed at ${BINARY}.}"
    err "Fix the error above, then run the installer again."
  fi
  exit "$status"
}

start_service_again() {
  if [[ "$(uname -s)" == "Darwin" ]]; then
    bring_macos_service_back
  elif ! systemctl --user start "$SYSTEMD_UNIT"; then
    err "pi-web is stopped. Start it with: systemctl --user start ${SYSTEMD_UNIT}"
    # Not a bare "return": in a trap that is the status from before the trap.
    return 1
  fi
}

# Call it plainly, not in an "if" or before "||": bash ignores `set -e` there.
install_binary() {
  local src="$1"
  local tag="$2"
  local inplace="${PI_WEB_INPLACE_UPDATE:-}"

  mkdir -p "$INSTALL_DIR"
  if [[ ! -w "$INSTALL_DIR" ]]; then
    info "Installing to ${INSTALL_DIR} (requires sudo)..."
    as_root=sudo
  fi
  # Copied beside the old program before that is stopped: a full disk or a folder
  # without write access is noticed here, and the mv below is a pure rename(2),
  # which also works while the old program runs. Not "chmod +x", which leaves out what
  # the umask forbids: a program of root would then be for root only.
  staged="${BINARY}.new.$$"
  if ! $as_root cp "$src" "$staged" || ! $as_root chmod 755 "$staged"; then
    err "Could not write the new program to ${INSTALL_DIR}. Is the disk full, or may you not write there?"
    return 1
  fi

  # Stop running instance before replacing. Skipped for in-place self-updates:
  # pi-web spawned this script (via `pi install`), so stopping the service here
  # would kill the very npm process running it. pi-web triggers its own detached
  # restart afterward (see internal/app/update.go).
  if [[ -f "$BINARY" && -z "$inplace" ]]; then
    if [[ "$(uname -s)" == "Linux" ]]; then
      if systemctl --user is-active --quiet "$SYSTEMD_UNIT" 2>/dev/null; then stopped_service=1; fi
      systemctl --user stop "$SYSTEMD_UNIT" 2>/dev/null || true
    elif [[ "$(uname -s)" == "Darwin" ]]; then
      if macos_service_is_loaded; then
        stopped_service=1
        unload_macos_service || exit 1
      fi
    fi
    # Also try pkill for manually-started instances
    pkill -f "${BINARY}" 2>/dev/null || true
    sleep 1
  fi

  $as_root mv -f "$staged" "$BINARY"
  staged=""

  # Record version
  mkdir -p "$(dirname "$VERSION_FILE")"
  echo "$tag" > "$VERSION_FILE"

  info "pi-web ${tag} installed to ${BINARY}"
}

# Copy the skill CLI next to the binary so `pi-web-ctl` works from any cwd.
# Missing source (standalone binary-only install) is a no-op — skills ship
# with the npm package, not the GitHub release tarball.
install_ctl() {
  local src="${SRC_DIR}/.pi/skills/pi-web/scripts/pi_web.py"
  if [[ ! -f "$src" ]]; then
    return 0
  fi
  mkdir -p "$INSTALL_DIR"
  local dest="${INSTALL_DIR}/pi-web-ctl"
  if [[ ! -w "$INSTALL_DIR" ]]; then
    sudo cp "$src" "$dest"
    sudo chmod 755 "$dest"
  else
    cp "$src" "$dest"
    chmod 755 "$dest"
  fi
  info "pi-web-ctl installed to ${dest}"
}

# ── Fetch config file from repo (for standalone installs) ──────────
fetch_config() {
  local file="$1"
  local dest="$2"
  local url="https://raw.githubusercontent.com/${REPO}/main/${file}"

  if command -v curl &>/dev/null; then
    curl -fsSL -o "$dest" "$url"
  else
    wget -q -O "$dest" "$url"
  fi
}

# ── macOS auto-start ─────────────────────────────────────────────────
macos_service_is_loaded() { launchctl list "$LAUNCHD_LABEL" &>/dev/null; }

# launchctl answers before the service has ended, and launchd does not load it again
# until then. It kills a service that takes longer than 20 seconds.
unload_macos_service() {
  launchctl bootout "gui/$(id -u)" "$LAUNCHD_PLIST" 2>/dev/null || launchctl unload "$LAUNCHD_PLIST" 2>/dev/null || true
  local second
  for second in {1..30}; do
    macos_service_is_loaded || return 0
    sleep 1
  done
  err "launchd did not stop pi-web within 30 seconds. If pi-web does not run afterwards, start it with: launchctl load \"${LAUNCHD_PLIST}\""
  return 1
}

load_macos_service() {
  if [[ ! -f "$LAUNCHD_PLIST" ]] || macos_service_is_loaded; then return 0; fi
  launchctl bootstrap "gui/$(id -u)" "$LAUNCHD_PLIST" 2>/dev/null || launchctl load "$LAUNCHD_PLIST" || true
  macos_service_is_loaded
}

bring_macos_service_back() {
  if ! load_macos_service; then
    err "pi-web is stopped: launchd did not load it. Start it with: launchctl load \"${LAUNCHD_PLIST}\""
    return 1
  fi
}

setup_macos() {
  local plist_dst="$LAUNCHD_PLIST"
  local needs_reload=true

  mkdir -p "${HOME}/Library/LaunchAgents"

  # Generate plist from local file or fetch from repo
  local generated
  generated="$(mktemp)"
  local plist_src="${SRC_DIR}/init/com.pi-web.plist"
  if [[ -f "$plist_src" ]]; then
    sed "s|/usr/local/bin/pi-web|${BINARY}|g" "$plist_src" > "$generated"
  else
    info "Fetching launchd config from repo..."
    local raw
    raw="$(mktemp)"
    fetch_config "init/com.pi-web.plist" "$raw"
    sed "s|/usr/local/bin/pi-web|${BINARY}|g" "$raw" > "$generated"
    rm -f "$raw"
  fi

  info "pi-web will listen on localhost; if Tailscale is running, it will publish HTTPS with Tailscale Serve."

  # The environment is not copied into the plist: pi-web reads
  # ~/.config/pi-web/env itself (see internal/app/env_file.go).

  # Check if plist changed
  if [[ -f "$plist_dst" ]]; then
    if cmp -s "$generated" "$plist_dst"; then
      info "Auto-start config unchanged."
      needs_reload=false
    fi
  fi

  if [[ "$needs_reload" == "true" ]]; then
    cp "$generated" "$plist_dst"
    unload_macos_service || exit 1
    info "macOS auto-start configured (launchd)"
  fi
  # Not an error on a Mac that was set up over ssh, where nobody is logged in yet.
  load_macos_service || warn "launchd did not load pi-web. It starts at the next login, or with: launchctl load \"${plist_dst}\""

  rm -f "$generated"

  # Restart if already running
  launchctl kickstart -k "gui/$(id -u)/com.pi-web" 2>/dev/null || {
    launchctl stop com.pi-web 2>/dev/null || true
    launchctl start com.pi-web 2>/dev/null || true
  }
}

# ── Linux auto-start (systemd user service) ──────────────────────────
setup_linux() {
  local service_dir="${HOME}/.config/systemd/user"
  local service_dst="${service_dir}/pi-web.service"
  local needs_reload=true

  mkdir -p "$service_dir"

  # Get service file from local clone or fetch from repo
  local service_src="${SRC_DIR}/init/pi-web.service"
  if [[ ! -f "$service_src" ]]; then
    info "Fetching systemd service file from repo..."
    service_src="$(mktemp)"
    fetch_config "init/pi-web.service" "$service_src"
  fi

  local generated_service
  generated_service="$(mktemp)"
  sed "s|/usr/local/bin/pi-web|${BINARY}|g" "$service_src" > "$generated_service"
  info "pi-web will listen on localhost; if Tailscale is running, it will publish HTTPS with Tailscale Serve."

  # Check if service file changed
  if [[ -f "$service_dst" ]]; then
    if cmp -s "$generated_service" "$service_dst"; then
      info "Service config unchanged."
      needs_reload=false
    fi
  fi

  if [[ "$needs_reload" == "true" ]]; then
    cp "$generated_service" "$service_dst"
    systemctl --user daemon-reload 2>/dev/null || {
      warn "Could not reload user systemd; skipping auto-start setup."
      return 0
    }
    info "Linux auto-start updated (systemd user service)"
  fi

  # Enable and restart when user systemd is available.
  systemctl --user enable pi-web.service 2>/dev/null || true
  systemctl --user restart pi-web.service 2>/dev/null || {
    # Service may not be running yet (first install)
    systemctl --user start pi-web.service 2>/dev/null || true
  }
}

# ── Environment setup ────────────────────────────────────────────────
set_env_var() {
  local file="$1"
  local key="$2"
  local value="$3"

  if [[ -f "$file" ]] && grep -q "^${key}=" "$file"; then
    local escaped
    escaped="$(printf '%s' "$value" | sed 's/[&\\]/\\&/g')"
    sed -i.bak "s|^${key}=.*|${key}=${escaped}|" "$file"
    rm -f "${file}.bak"
  else
    printf '%s=%s\n' "$key" "$value" >> "$file"
  fi
}

setup_env() {
  local env_dir="${HOME}/.config/pi-web"
  local env_file="${env_dir}/env"

  mkdir -p "$env_dir"
  chmod 700 "$env_dir" 2>/dev/null || true
  touch "$env_file"
  chmod 600 "$env_file" 2>/dev/null || true

  if [[ -z "${PI_WEB_TOKEN:-}" ]] && ! grep -q '^PI_WEB_TOKEN=' "$env_file"; then
    local token
    if command -v openssl &>/dev/null; then
      token="$(openssl rand -hex 16)"
    else
      token="$(date +%s%N)-$RANDOM-$RANDOM"
    fi

    set_env_var "$env_file" "PI_WEB_TOKEN" "$token"
    info "Generated PI_WEB_TOKEN in ${env_file}"
    warn "Use this token when opening pi-web from another device: ${token}"
  fi

  # Persist PI_CODING_AGENT_DIR so auto-started pi-web finds the right sessions.
  if [[ -n "${PI_CODING_AGENT_DIR:-}" ]]; then
    set_env_var "$env_file" "PI_CODING_AGENT_DIR" "${PI_CODING_AGENT_DIR}"
  fi

  # Services launched by systemd/launchd often have a minimal PATH. Preserve the
  # install-time PATH so pi-web can find `pi` for browser chat (`pi --mode rpc`).
  # ~/.local/bin is where installers put programs that extensions of pi need, such as claude.
  local saved_path="$PATH"
  [[ ":${PATH}:" == *":${HOME}/.local/bin:"* ]] || saved_path="${PATH}:${HOME}/.local/bin"
  set_env_var "$env_file" "PATH" "$saved_path"
}

# A key from an earlier pi-web makes this one connect: nobody should have to guess.
report_website_keys() {
  local previous="$1" dir current key reported=""
  current="$(service_agent_dir)"
  for dir in "$current" "$previous" "${HOME}/.pi/agent"; do
    key="${dir}/pi-web/remote.json"
    if [[ ! -e "$key" || "$reported" == *"|${key}|"* ]]; then continue; fi
    reported="${reported}|${key}|"
    if [[ "$dir" == "$current" ]]; then
      info "This pi-web connects to the piremotecontrol website, with the key in ${key}. To stop that: rm $(printf '%q' "$key")"
    else
      warn "Another folder has a key for the piremotecontrol website, which this pi-web does not use: ${key}. To remove it: rm $(printf '%q' "$key")"
    fi
  done
}

service_agent_dir() {
  local dir
  dir="$(sed -n 's/^[[:space:]]*PI_CODING_AGENT_DIR=//p' "${HOME}/.config/pi-web/env" 2>/dev/null | tail -1 | tr -d '\r' || true)"
  dir="${dir%"${dir##*[![:space:]]}"}"
  case "$dir" in
    \"*\" | \'*\') dir="${dir:1:${#dir}-2}" ;;
  esac
  printf '%s\n' "${dir:-${HOME}/.pi/agent}"
}

# ── Is it running? ───────────────────────────────────────────────────
# pi-web writes this file once it has its port.
state_value() {
  sed -n "s/.*\"$1\":\"\([^\"]*\)\".*/\1/p" "$(service_agent_dir)/pi-web/pi-web-state.json" 2>/dev/null || true
}

# Whether the version that was just installed answers. Asking for a token is an answer.
answers() {
  local version host port status=0
  version="$(state_value version)" host="$(state_value host)" port="$(state_value port)"
  # Versions before beta.57 do not write theirs.
  if [[ -z "$port" || ( -n "$version" && "$version" != "$1" ) ]]; then return 1; fi
  case "$host" in "" | 0.0.0.0 | ::) host=127.0.0.1 ;; *:*) host="[${host}]" ;; esac
  if command -v curl &>/dev/null; then
    curl -s --noproxy '*' --max-time 3 -o /dev/null "http://${host}:${port}/" || return 1
  else
    wget -q --no-proxy --timeout=3 --tries=1 -O /dev/null "http://${host}:${port}/" || status=$?
    # 6 and 8: it answered, but wants a token or has another error.
    [[ "$status" == 0 || "$status" == 6 || "$status" == 8 ]]
  fi
}

# Asking Tailscale can take pi-web 12 seconds before it has its port.
wait_until_it_answers() {
  local waited=0
  until answers "$1"; do
    if (( waited >= ${PI_WEB_READY_WAIT:-30} )); then return 1; fi
    waited=$((waited + 1))
    sleep 1
  done
}

# Not an error for npm: that would take the package away again.
report_result() {
  local tag="$1" log
  if [[ "$(uname -s)" == Linux ]] && ! systemctl --user show-environment &>/dev/null; then
    warn "pi-web ${tag} is installed, but nothing starts it on this computer: systemd does not run for this user."
    warn "Start it with: ${BINARY}"
    return
  fi
  info "Waiting for pi-web to answer..."
  if wait_until_it_answers "$tag"; then
    info "Done! pi-web ${tag} is ready: http://127.0.0.1:$(state_value port)"
    if [[ -n "${new_pi:-}" ]]; then info "pi needs a model once: open a new terminal, run pi, type /login and choose a provider."; fi
    return
  fi
  warn "pi-web ${tag} is installed, but it does not answer yet."
  if [[ "$(uname -s)" == Darwin ]]; then
    warn "To see why: tail /tmp/pi-web.error.log"
    return
  fi
  # Only what pi-web said, not systemd.
  log="$(journalctl --user "_SYSTEMD_USER_UNIT=${SYSTEMD_UNIT}" --since "-2min" -n 5 -o cat --no-pager 2>/dev/null || true)"
  if [[ -n "$log" ]]; then
    warn "It says:"
    printf '%s\n' "$log" | sed 's/^/    /' >&2
  fi
  warn "To see more: journalctl --user -u ${SYSTEMD_UNIT} -n 50"
}

# ── Main ────────────────────────────────────────────────────────────
main() {
  echo ""
  info "pi-web installer"
  echo ""

  # pi-remote beside pi-web does nothing, and one of an older version would put its
  # older program in place.
  if [[ "${npm_package_name:-}" == "@ygncode/pi-remote" && -f "${SRC_DIR}/../pi-web/package.json" ]]; then
    info "The package @ygncode/pi-web is installed too, and has the program. Nothing to do."
    exit 0
  fi

  local platform
  platform="$(detect_platform)"

  local tag
  tag="$(package_tag)"
  if [[ -n "$tag" ]]; then
    info "Using pi-web package version ${tag}."
  else
    tag="$(latest_tag)"
  fi

  # The package comes with pi, and an update must not ask anything.
  if [[ -z "$(package_tag)" && -z "${PI_WEB_INPLACE_UPDATE:-}" ]]; then ensure_pi; fi

  if ! needs_update "$tag"; then
    install_ctl
    add_package
    info "Already up-to-date (${tag})."
    echo ""
    exit 0
  fi

  choose_service
  # Read by finish.
  as_root="" staged="" stopped_service=""
  trap finish EXIT

  local tmp_binary
  tmp_binary="$(download_binary "$platform" "$tag")"
  # Before anything is stopped or replaced.
  check_download "$tmp_binary" "pi-web-${platform}" "$tag"

  if ! may_overwrite; then
    info "Skipping binary install."
    exit 0
  fi
  install_binary "$tmp_binary" "$tag"

  # In-place self-update: pi-web triggered this and restarts itself afterward
  # via its own /api/restart. Skip env/service setup so we don't restart (and
  # kill) the npm process running this script, or clobber the service's PATH.
  if [[ -n "${PI_WEB_INPLACE_UPDATE:-}" ]]; then
    install_ctl
    info "Binary updated to ${tag}; pi-web will restart to apply it."
    echo ""
    exit 0
  fi

  install_ctl
  local previous_agent_dir
  previous_agent_dir="$(service_agent_dir)"
  setup_env

  if [[ -n "$website_service" ]]; then
    info "pi-web runs as the service ${website_service}, which stays as it is."
    if ! start_service_again; then
      stopped_service=""
      exit 1
    fi
  else
    case "$(uname -s)" in
      Darwin) setup_macos ;;
      Linux)  setup_linux ;;
    esac
  fi

  # Before "Done": finish would notice it only afterwards.
  if [[ -n "$stopped_service" ]] && ! start_service_again; then
    stopped_service=""
    exit 1
  fi
  stopped_service=""

  add_package
  report_website_keys "$previous_agent_dir"
  report_result "$tag"
  echo ""
}

main
