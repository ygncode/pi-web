#!/usr/bin/env bash
# Automatic updates for real, in a container of its own: npm, the signature check, pi, systemd
# and the restart are the real ones. See docs/dev/e2e-testing.md.
#
#   e2e/auto-update/run.sh OLD [pi-web|pi-remote]
#
#                                   OLD is the name that the program of this checkout gets,
#                                   such as v0.0.1-beta.60: older than npm's newest.
set -euo pipefail
old="${1:?name an older release, such as v0.0.1-beta.60}"
here="$(cd "$(dirname "$0")" && pwd)"; root="$(cd "$here/../.." && pwd)"
[[ -d "$root/web/dist/assets" ]] || { echo "run make build first" >&2; exit 1; }
work="$(mktemp -d)"; name="pi-web-auto-update-$$"
trap 'podman rm -f "$name" >/dev/null 2>&1 || true; rm -rf "$work"' EXIT

# Two programs with shorter waits: "strict" keeps the 12 hours, "eager" takes any release.
mkdir "$work/src"
(cd "$root" && { git ls-files -z --cached --others --exclude-standard; find web/dist -type f -print0; } |
  xargs -0 cp --parents -t "$work/src")
waits="$work/src/internal/server/auto_update.go"
build() { (cd "$work/src" && CGO_ENABLED=0 go build -ldflags="-X main.version=$old" -o "$work/$1" ./cmd/pi-web); }
sed -i -E 's/(autoUpdateIdle +=).*/\1 20 * time.Second/; s/(autoUpdateLook +=).*/\1 20 * time.Second/; s/(autoUpdateLast +=).*/\1 24 * time.Hour/; s/(autoUpdateFrom +=).*/\1 time.Duration(0)/; s/(autoUpdateToldBefore +=).*/\1 40 * time.Second/' "$waits"
build strict
sed -i -E 's/(autoUpdateReleaseAge +=).*/\1 time.Minute/' "$waits"
build eager

podman build -q -t pi-web-auto-update "$here" >/dev/null
podman run -d --name "$name" --systemd=always pi-web-auto-update >/dev/null
podman cp "$work/strict" "$name:/usr/local/bin/strict"
podman cp "$work/eager" "$name:/usr/local/bin/eager"
podman cp "$here/inside.sh" "$name:/usr/local/bin/inside.sh"
podman exec "$name" sh -c 'until [ -S /run/user/$(id -u me)/bus ]; do sleep 0.5; done'
podman exec --user me --env HOME=/home/me --env OLD="$old" --env PACKAGE="${2:-pi-web}" --workdir /home/me "$name" \
  bash -c 'export XDG_RUNTIME_DIR=/run/user/$(id -u) DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus; bash /usr/local/bin/inside.sh'
