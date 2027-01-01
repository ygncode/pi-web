#!/usr/bin/env bash
# Says in the release run whether npm still needed the token for each PACKAGE of the release TAG.
# The token ends on 28 February 2027, see docs/dev/releasing.md.
#
#   scripts/say-how-published.sh TAG PACKAGE...
#
# Never fails because of npm's answer: the packages are out already.
set -euo pipefail

tag="${1:-}"
[[ "$tag" == v* && $# -ge 2 ]] || { echo "usage: $0 TAG PACKAGE..." >&2; exit 1; }
version="${tag#v}"
shift

say_how() {
  local name="$1" attempt answer
  for attempt in {1..42}; do # 7 minutes: npm's answers can be 5 minutes old
    if answer="$(npm view "$name@$version" _npmUser 2> /dev/null)" && [[ -n "$answer" ]]; then
      # npm's name for who published without a token.
      if [[ "$answer" == *npm-oidc-no-reply@github.com* ]]; then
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

for name in "$@"; do say_how "$name"; done
