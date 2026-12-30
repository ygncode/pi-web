import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";
import { api, removeServer, startQuietServer } from "../lib/machines";
import { collapseScratchpad, expect, isMobileLayout, openCommandMenu, test } from "../lib/test";

// WebKit's service worker can intercept a POST before page.route sees it.
test.use({ serviceWorkers: "block", ...lowDensityInWebKit });

/** An entry of the diff window's ⋯ menu. */
async function choose(page: Page, name: string) {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.locator(".diff-menu").getByText(name, { exact: true }).click();
}

test("explains only on request and keeps old explanations marked as stale", async ({ page, sessionsDir }, info) => {
  const dir = mkdtempSync(join(tmpdir(), "pi-web-explain-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    const file = join(dir, "trails.js");
    writeFileSync(file, "export const trail = 1;\nexport const fallback = 42;\n");
    writeFileSync(join(dir, "other.txt"), "not part of the input\n");
    const id = uniqueSessionName(info, "explain");
    writeSession(sessionsDir, id, buildSession({ cwd: dir }).entries);
    await collapseScratchpad(page);

    const bodies: { file: string; scope: string; code: string }[] = [];
    let behavior: "answer" | "fail" | "hold" = "answer";
    let release: () => void;
    const hold = new Promise<void>((resolve) => (release = resolve));
    await page.route((url) => url.pathname === "/api/diff/explain", async (route) => {
      bodies.push(route.request().postDataJSON());
      if (behavior === "hold") {
        await hold;
        await route.abort().catch(() => {});
      } else if (behavior === "fail") {
        await route.fulfill({ status: 503, json: { error: "offline" } });
      } else {
        await route.fulfill({ json: { text: "This is an explanation.", model: "test/explain" } });
      }
    });
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await page.locator("#tree-status", { hasText: "entries" }).waitFor({ state: "attached" });
    await openCommandMenu(page, '[data-action="diff"]');
    const row = page.locator('.diff-files-open[title="trails.js"]');
    await row.click();
    const buttons = page.locator(".diff-explain-actions");
    const code = page.locator(".diff-codeview diffs-container");
    await expect(code.getByText(/export const trail\s/)).toBeVisible();
    expect(bodies).toEqual([]);

    await choose(page, "Explain file");
    await expect(page.getByText("This is an explanation.")).toBeVisible();
    expect(bodies).toMatchObject([{ file: "trails.js", scope: "file", code: expect.stringContaining("fallback") }]);
    expect(bodies[0].code).not.toContain("not part of the input");

    const gutter = code.locator('[data-column-number="1"]').last();
    if (await isMobileLayout(page)) await gutter.tap();
    else await gutter.click();
    await buttons.getByRole("button", { name: "Explain marked lines" }).click();
    await expect(page.getByText("Explanation of marked lines")).toBeVisible();
    expect(bodies[1]).toMatchObject({
      file: "trails.js",
      scope: "lines",
      code: "+1: export const trail = 1;",
    });

    writeFileSync(file, "export const trail = 3;\nexport const fallback = 42;\n");
    await page.reload();
    await row.click();
    await expect(page.getByText("The diff changed since this explanation was made.")).toBeVisible();
    expect(bodies).toHaveLength(2);

    const answer = page.getByRole("region", { name: "Explanation", exact: true });
    await answer.getByRole("button", { name: "Close", exact: true }).click();
    await expect(answer).toBeHidden();
    await choose(page, "Show explanation");
    await expect(answer.getByText("This is an explanation.")).toBeVisible();
    expect(bodies).toHaveLength(2);

    behavior = "fail";
    await choose(page, "Explain file");
    await expect(answer.getByRole("alert")).toHaveText(/Could not get an explanation/);
    await expect(answer.getByText("This is an explanation.")).toBeVisible();

    behavior = "hold";
    const started = page.waitForRequest((r) => new URL(r.url()).pathname === "/api/diff/explain");
    await choose(page, "Explain file");
    const pending = await started;
    const cancelled = page.waitForEvent("requestfailed", (r) => r === pending);
    try {
      await answer.getByRole("button", { name: "Cancel", exact: true }).click();
      await cancelled;
      await expect(answer.getByText("This is an explanation.")).toBeVisible();
      await expect(answer.getByRole("alert")).toHaveCount(0);
      expect(bodies).toHaveLength(4);
    } finally {
      release!();
    }

    await page.getByRole("button", { name: "More", exact: true }).click();
    await expect(page.locator(".diff-menu")).toContainText("Explain sends code to the model.");
    await page.keyboard.press("Escape");
    await choose(page, "All files in one page");
    await code.getByRole("button", { name: "Show explanation" }).click();
    await expect(answer.getByText("This is an explanation.")).toBeVisible();
    expect(bodies).toHaveLength(4);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("selects an explanation model separately from the chat", async ({ page }) => {
  const key = "pi-web:v1:diff:explain-model";
  await page.route((url) => url.pathname === "/api/models", (route) =>
    route.fulfill({ json: { models: [{ provider: "test", id: "fast", name: "Fast" }] } }),
  );
  await page.route((url) => url.pathname === "/api/settings", (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    return route.fulfill({ json: { ok: true, ...route.request().postDataJSON() } });
  });
  await page.goto("/settings?section=diffReview");
  const select = page.getByRole("combobox", { name: "Explanation model" });
  await expect(select).toHaveValue("");
  const saved = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/settings");
  await select.selectOption({ label: "Fast" });
  expect((await saved).postDataJSON()).toEqual({
    settings: { [key]: "test/fast" },
    // Tells the server which of two changes is the newer one.
    change: { page: expect.stringMatching(/^page-[0-9a-f]{24}$/), number: expect.any(Number) },
  });
});

for (const { name, model } of [
  { name: "a model from an extension", model: "ext/model" },
  { name: "a model that has to think", model: "ext/must-think" },
]) test(`${name} explains the file`, async ({ page }, info) => {
  const dir = mkdtempSync(join(tmpdir(), "pi-web-explain-ext-"));
  const server = await startQuietServer(`agent-explain-${info.workerIndex}`);
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    // The stub pi answers a one-shot prompt with this marker, and like the real
    // one it exits when nothing loads the extension that has the model.
    writeFileSync(join(dir, "trails.js"), "// [[title:It adds a trail.]]\n");
    const saved = await api(server, "", "/api/settings", {
      body: { settings: { "pi-web:v1:diff:explain-model": model } },
    });
    expect(saved.ok).toBe(true);
    const id = uniqueSessionName(info, "explain-ext");
    writeSession(server.sessionsDir, id, buildSession({ cwd: dir }).entries);
    await collapseScratchpad(page);
    await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
    await page.locator("#tree-status", { hasText: "entries" }).waitFor({ state: "attached" });
    await openCommandMenu(page, '[data-action="diff"]');
    await page.locator('.diff-files-open[title="trails.js"]').click();
    await choose(page, "Explain file");
    const answer = page.getByRole("region", { name: "Explanation", exact: true });
    await expect(answer.getByText("It adds a trail.", { exact: true })).toBeVisible();
    await expect(answer.getByText(model)).toBeVisible();
  } finally {
    await removeServer(server);
    rmSync(dir, { recursive: true, force: true });
  }
});
