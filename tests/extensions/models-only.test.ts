import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const resolved = vi.hoisted(() => ({ extensions: [] as { path: string; enabled: boolean }[] }));
vi.mock('@earendil-works/pi-coding-agent', () => ({
  getAgentDir: () => '/agent',
  SettingsManager: { create: () => ({}) },
  DefaultPackageManager: class {
    resolve = async () => resolved;
  },
}));

import modelsOnly from '../../internal/rpc/models_only.ts';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'models-only-'));
  resolved.extensions = [];
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function install(name: string, code: string, enabled = true) {
  const path = join(dir, name);
  writeFileSync(path, code);
  resolved.extensions.push({ path, enabled });
}

it('lets extensions register models and nothing else', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  install('broken.mjs', 'throw new Error("broken")');
  install('off.mjs', 'export default (pi) => pi.registerProvider("off", {})', false);
  install(
    'busy.mjs',
    `export default async (pi) => {
      pi.on("session_start", () => {});
      pi.registerTool({ name: "t" });
      pi.registerMcpServer?.("m", {});
      pi.sendUserMessage("hello");
      pi.events.on("x", () => {})();
      pi.events.emit("x");
      await 0;
      pi.registerProvider("ext", { models: [] });
    }`,
  );
  const calls: unknown[][] = [];
  const pi = new Proxy(
    {},
    { get: (_, name) => (...args: unknown[]) => void calls.push([name, ...args]) },
  );

  await modelsOnly(pi);

  expect(calls).toEqual([['registerProvider', 'ext', { models: [] }]]);
  expect(errors).toHaveBeenCalledOnce();
  errors.mockRestore();
});
