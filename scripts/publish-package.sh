#!/usr/bin/env bash
# Publishes the npm package in FOLDER as the release TAG. release.yml runs it for both packages.
#
#   scripts/publish-package.sh FOLDER TAG [--dry-run]
#
# On GitHub npm needs no token when npmjs.com trusts release.yml for the package ("trusted
# publishing"). NODE_AUTH_TOKEN is the way until that is set up everywhere, see
# docs/dev/releasing.md.
#
# It can run again after any failure: what npm has already is compared, not published
# again, and no tag of npm goes back to an older version.
set -euo pipefail

die() { echo "publish-package: $*" >&2; exit 1; }

folder="${1:-}" tag="${2:-}" dry_run="${3:-}"
[[ -f "$folder/package.json" && "$tag" == v* && ( -z "$dry_run" || "$dry_run" == --dry-run ) ]] ||
  die "usage: $0 FOLDER TAG [--dry-run]"
folder="$(cd "$folder" && pwd)"
name="$(node -p 'require(process.argv[1]).name' "$folder/package.json")"
version="$(node -p 'require(process.argv[1]).version' "$folder/package.json")"
[[ "v$version" == "$tag" ]] || die "$name is $version, not $tag"
channel=latest
if [[ "$version" == *-* ]]; then channel=beta; fi

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# on_npm SPEC FIELD: empty when npm does not have it. Any other problem ends the script.
on_npm() {
  if npm view "$1" "$2" --json > "$work/answer" 2> "$work/errors"; then
    node -e 'const text = require("fs").readFileSync(process.argv[1], "utf8").trim(); if (text) console.log(JSON.parse(text))' "$work/answer"
  elif ! grep -q E404 "$work/errors"; then
    cat "$work/errors" >&2
    die "npm does not say what it has of $1"
  fi
}

# unpacked SPEC NAME: the files of a package in $work/NAME.
unpacked() {
  mkdir "$work/$2" "$work/$2.tgz"
  npm pack "$1" --ignore-scripts --silent --pack-destination "$work/$2.tgz" > /dev/null
  tar -xzf "$work/$2.tgz"/*.tgz -C "$work/$2"
}

# sort -V puts "~" before the end, as a beta comes before its release.
is_older() {
  [[ "$1" != "$2" && "$(printf '%s\n' "${1/-/\~}" "${2/-/\~}" | sort -V | head -1)" == "${1/-/\~}" ]]
}

# npm_write ARGS: without the token where npm allows that, else with it. npm itself takes
# the token only when nothing at all is set up: with a setting that does not allow this
# action, such as the tag, it fails although the token could do it.
npm_write() {
  npm "$@" && return
  [[ -n "${NODE_AUTH_TOKEN:-}" ]] || return 1
  echo "::warning title=npm token::npm refused \"npm $1\" for $name. Trying it again with the token only."
  # Not GitHub's identity, so npm has only the token left. The provenance does not use this.
  NPM_ID_TOKEN=unused npm "$@"
}

# The token ends on 28 February 2027, so say whether a release still needed it. npm's
# answers are cached for 5 minutes, and on_npm asked right before the package was published.
say_which_way() {
  local attempt
  for attempt in {1..42}; do # 7 minutes
    if npm view "$name@$version" _npmUser > "$work/answer" 2> /dev/null && [[ -s "$work/answer" ]]; then
      # npm's name for who published without a token.
      if grep -q 'npm-oidc-no-reply@github.com' "$work/answer"; then
        echo "::notice title=npm::$name $version was published without the token."
      else
        echo "::warning title=npm token::$name $version was published with the token, which npm ends on 28 February 2027. The setting on npmjs.com is missing, expired or does not match."
      fi
      return
    fi
    sleep "${PUBLISH_POLL_SECONDS:-10}"
  done
  echo "::notice title=npm::npm does not say yet how $name $version was published."
}

published=""
newest="$(on_npm "$name" "dist-tags.$channel")"
there="$(on_npm "$name@$version" version)"
if [[ -n "$there" ]]; then
  unpacked "$name@$version" published
  unpacked "$folder" built
  diff -r "$work/published" "$work/built" >&2 || die "npm has another $name $version than this one; find out why before anything else"
  echo "$name $version is on npm already."
elif [[ -n "$newest" ]] && is_older "$version" "$newest"; then
  die "npm has $name $newest already, which is newer than $version. Nothing was published."
elif [[ -n "$dry_run" ]]; then
  npm publish "$folder" --dry-run --ignore-scripts --access public --tag "$channel"
else
  npm_write publish "$folder" --access public --tag "$channel" --provenance
  published=yes
  newest="$version"
fi

# There are only betas so far, so a plain `pi install` gets the newest of them too.
if [[ "$channel" == beta && -z "$dry_run" && "$newest" == "$version" ]]; then
  npm_write dist-tag add "$name@$version" latest
fi

# Last, because it can wait: by now everybody gets the new version.
if [[ -n "$published" ]]; then say_which_way; fi
