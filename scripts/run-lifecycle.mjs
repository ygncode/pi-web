#!/usr/bin/env node
// npm postinstall dispatcher: npm runs scripts through cmd.exe on Windows, where
// `bash install.sh` is unavailable. Route to the PowerShell port there and to
// the bash script everywhere else.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const result =
  process.platform === 'win32'
    ? spawnSync(
        'powershell.exe',
        ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(root, 'install.ps1')],
        { stdio: 'inherit' },
      )
    : spawnSync('bash', [join(root, 'install.sh')], { stdio: 'inherit' });

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
