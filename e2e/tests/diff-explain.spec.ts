import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";
import { collapseScratchpad, expect, isMobileLayout, openCommandMenu, test } from "../lib/test";

// WebKit's service worker can intercept a POST before page.route sees it.
test.use({ serviceWorkers: "block" });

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
    await page.route((url) => url.pathname === "/api/diff/explain", async (route) => {
      bodies.push(route.request().postDataJSON());
      await route.fulfill({ json: { text: "This is an explanation.", model: "test/explain" } });
    });
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await page.locator("#tree-container .tree-node").first().waitFor({ state: "attached" });
    await openCommandMenu(page, '[data-action="diff"]');
    const row = page.locator('.diff-files-open[title="trails.js"]');
    await row.click();
    const buttons = page.locator(".diff-explain-actions");
    const code = page.locator(".diff-codeview diffs-container");
    await expect(code.getByText(/export const trail\s/)).toBeVisible();
    expect(bodies).toEqual([]);

    await buttons.getByRole("button", { name: "Explain file" }).click();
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
  expect((await saved).postDataJSON()).toEqual({ settings: { [key]: "test/fast" } });
});
