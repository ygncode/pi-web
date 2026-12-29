// Loaded by the pi that OneShotPrompt starts with --no-extensions. It runs the
// user's own extensions, but lets them register models and nothing else: their
// tools, commands, event handlers and MCP servers never reach pi.
import { DefaultPackageManager, getAgentDir, SettingsManager } from "@earendil-works/pi-coding-agent";

const forModels = new Set(["registerProvider", "unregisterProvider", "registerVirtualModel", "unregisterVirtualModel"]);

export default async function (pi) {
  const cwd = process.cwd();
  const agentDir = getAgentDir();
  const settingsManager = SettingsManager.create(cwd, agentDir);
  const packages = new DefaultPackageManager({ cwd, agentDir, settingsManager });
  const { extensions } = await packages.resolve(async () => "skip"); // installs nothing

  const events = { emit() {}, on: () => () => {} };
  const modelsOnly = new Proxy(pi, {
    get: (target, name) => (name === "events" ? events : forModels.has(name) ? target[name]?.bind(target) : () => {}),
  });
  for (const { path, enabled } of extensions) {
    if (!enabled) continue;
    try {
      const loaded = await import(path);
      await (loaded.default ?? loaded)(modelsOnly);
    } catch (error) {
      console.error(`${path}: ${error}`);
    }
  }
}
