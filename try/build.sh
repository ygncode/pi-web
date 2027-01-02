#!/usr/bin/env bash
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "$(uname -s)" == Darwin ]] || { echo "only on a macOS runner of GitHub"; exit 2; }
export W=/tmp/kbw-trial/www; mkdir -p "$W/deps" /tmp/kbw-trial/overlay
git worktree add -q --detach /tmp/kbw-trial/old v0.0.1-beta.64
for t in /tmp/kbw-trial/old "$PWD"; do (cd "$t/web" && npm ci --ignore-scripts --no-audit --no-fund >/dev/null && npm run build >/dev/null 2>&1); echo "frontend $t"; done
python3 try/build.py
npm install --global --ignore-scripts --no-audit --no-fund @earendil-works/pi-coding-agent@1.11.0 >/dev/null; pi --version
# What pi-web needs from npm: the real packages.
mkdir -p /tmp/kbw-trial/deps && cd /tmp/kbw-trial/deps && echo '{"private":true}' > package.json && npm install qrcode@^1.5.4 --package-lock-only --ignore-scripts --silent
node --input-type=module -e '
import fs from "node:fs"; let n = 0;
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync("package-lock.json")).packages)) { if (!k) continue;
  const name = k.split("node_modules/").at(-1), get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u); return Buffer.from(await r.arrayBuffer()); };
  fs.writeFileSync(`${process.env.W}/deps/${name.replace("/", "__")}.json`, await get("https://registry.npmjs.org/" + name.replace("/", "%2f"))); fs.writeFileSync(`${process.env.W}/deps/${v.resolved.split("/").at(-1)}`, await get(v.resolved)); n++; }
console.log("packages", n);'
curl -fsS https://app.piremotecontrol.com/install -o /tmp/kbw-trial/website.sh; wc -l /tmp/kbw-trial/website.sh
