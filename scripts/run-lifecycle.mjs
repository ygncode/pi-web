#!/usr/bin/env node
// npm postinstall dispatcher: npm runs scripts through cmd.exe on Windows, where
// `bash install.sh` is unavailable. Route to the PowerShell port there and to
// the bash script everywhere else. An installed pi-web also runs this file, from the
// package it updated to, when npm did not: npm 12 blocks install scripts by
// default. So keep its path.
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// What pi's package manager passes for a git source: npm install --omit=dev --legacy-peer-deps.
// The same settings from an .npmrc look the same here. npm does not hand on omit when
// NODE_ENV has the same effect.
function isInstallOfPi() {
  const { npm_command, npm_config_omit, npm_config_legacy_peer_deps, NODE_ENV } = process.env;
  return (
    npm_command === 'install' &&
    npm_config_legacy_peer_deps === 'true' &&
    (npm_config_omit === 'dev' || NODE_ENV === 'production')
  );
}

// Where pi clones git sources to: HOST/OWNER/REPO, with more parts for groups.
function isCloneFolderOfPi() {
  if (/[\\/]\.pi[\\/]git([\\/][^\\/]+){3,}$/.test(root)) return true; // pi install -l
  const agentDir =
    process.env.PI_CODING_AGENT_DIR?.replace(/^~(?=$|[\\/])/, homedir()) || join(homedir(), '.pi', 'agent');
  return [
    [join(agentDir, 'git'), /^(?!\.\.[\\/])[^\\/]+([\\/][^\\/]+){2,}$/],
    [join(agentDir, 'tmp', 'extensions'), /^git-[^\\/]+[\\/][0-9a-f]{8}([\\/][^\\/]+){2,}$/],
  ].some(([folder, layout]) => {
    if (!existsSync(folder)) return false;
    const path = relative(realpathSync(folder), root);
    return !isAbsolute(path) && layout.test(path);
  });
}

// `npm ci` in a checkout is for its dependencies. The installer would replace the
// user's pi-web and restart it. In a worktree .git is a file, which pi never makes.
const git = lstatSync(join(root, '.git'), { throwIfNoEntry: false });
if (git && !(git.isDirectory() && isInstallOfPi() && isCloneFolderOfPi())) {
  console.log('pi-web: this is a git checkout, so the pi-web program is not installed. To run your build: make dev-install');
  process.exit(0);
}

const { name, version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
// npm sets these too. The installer takes the release to install from them.
const env = { ...process.env, npm_package_name: name, npm_package_version: version };
const result =
  process.platform === 'win32'
    ? spawnSync(
        'powershell.exe',
        ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(root, 'install.ps1')],
        { stdio: 'inherit', env },
      )
    : spawnSync('bash', [join(root, 'install.sh')], { stdio: 'inherit', env });

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
