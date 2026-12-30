#!/usr/bin/env node
// Puts the npm package @ygncode/pi-remote into a new folder: what a computer needs to run
// pi for a browser, without the sources and guides that are in @ygncode/pi-web.
//
//   scripts/build-remote-package.mjs FOLDER
//
// Run scripts/write-checksums.sh before: the package needs its checksums.txt.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = (message) => {
  console.error(`build-remote-package: ${message}`);
  process.exit(1);
};

const folder = process.argv[2] && resolve(process.argv[2]);
if (!folder || existsSync(folder)) fail('give a folder that does not exist yet');
if (!existsSync(join(root, 'checksums.txt'))) fail('checksums.txt is missing; run write-checksums.sh first');

// Tracked files only: nothing that a build or a test left. Without what is for development.
const tracked = execFileSync(
  'git',
  ['ls-files', '-z', '--', '.pi/extensions', '.pi/skills', 'init', 'install.sh', 'install.ps1',
    'uninstall.sh', 'uninstall.ps1', 'scripts/run-lifecycle.mjs', 'LICENSE'],
  { cwd: root, encoding: 'utf8' },
);
const files = tracked.split('\0').filter((file) => file && !/(^|\/)(test_[^/]*|package-lock\.json)$/.test(file));
const copies = [
  ...files.map((file) => [file, file]),
  ['checksums.txt', 'checksums.txt'],
  ['npm/pi-remote/README.md', 'README.md'],
];
for (const [from, to] of copies) {
  mkdirSync(dirname(join(folder, to)), { recursive: true });
  copyFileSync(join(root, from), join(folder, to));
}

const { version, keywords, pi, scripts, dependencies, peerDependencies, repository, license } =
  JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const manifest = {
  name: '@ygncode/pi-remote',
  description: 'Use pi on this computer from any browser, through app.piremotecontrol.com',
  version,
  keywords,
  pi,
  scripts: { postinstall: scripts.postinstall },
  dependencies,
  peerDependencies,
  repository,
  license,
};
writeFileSync(join(folder, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`@ygncode/pi-remote ${version} is in ${folder}`);
