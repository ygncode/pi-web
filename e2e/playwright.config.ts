import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;

// Temporary, since 2026-12-30: to find why clicks sometimes hang for 20 to 30 seconds in
// WebKit. Records every first try and keeps the ones that fail, without page snapshots,
// which cost the most time. To remove: revert the commit that added this.
const webkitTrace = isCI
  ? ({ trace: { mode: "retain-on-first-failure", snapshots: false } } as const)
  : {};

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 4 : undefined,
  reporter: isCI ? [["blob"], ["list"]] : [["list"]],
  globalSetup: "./global-setup.ts",
  globalTeardown: "./global-teardown.ts",
  use: {
    trace: "on-first-retry",
    // baseURL is injected per-test by the fixture in lib/test.ts from the
    // server started in global-setup (random free port).
  },
  projects: [
    { name: "Desktop Chrome", use: { ...devices["Desktop Chrome"] } },
    { name: "Desktop Firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "Desktop Safari", use: { ...devices["Desktop Safari"], ...webkitTrace } },
    { name: "Mobile Chrome", use: { ...devices["Pixel 5"] } },
    { name: "Mobile Safari", use: { ...devices["iPhone 13"], ...webkitTrace } },
    // iPad portrait (810px) -> mobile layout; landscape (~1080px) -> desktop layout.
    { name: "iPad", use: { ...devices["iPad (gen 7)"], ...webkitTrace } },
    { name: "iPad landscape", use: { ...devices["iPad (gen 7) landscape"], ...webkitTrace } },
  ],
});
