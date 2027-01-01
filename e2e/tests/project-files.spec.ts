import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collapseScratchpad, expect, isMobileLayout, test } from "../lib/test";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";

test("browses working files and changes without leaving the session folder", async ({
  page,
  sessionsDir,
}, info) => {
  const root = mkdtempSync(join(tmpdir(), "pi-web-project-files-"));
  try {
    const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "pipe" });
    git("init", "-q");
    git("config", "user.email", "t@e2e.test");
    git("config", "user.name", "E2E");
    const cwd = join(root, "work");
    mkdirSync(join(cwd, "src"), { recursive: true });
    const longName = "formatting-section-with-a-long-file-name-that-must-wrap.js";
    const source = join(cwd, "src", longName);
    writeFileSync(source, "export const trail = 1;\n");
    writeFileSync(join(cwd, "old.txt"), "old text\n");
    writeFileSync(join(cwd, ".gitignore"), "scratch.txt\n");
    git("add", ".");
    git("commit", "-qm", "start");
    writeFileSync(source, "export const trail = 3;\n" + "// trail ".repeat(50));
    git("rm", "-q", "work/old.txt");
    writeFileSync(join(root, "outside.txt"), "outside the session folder\n");
    writeFileSync(join(cwd, "scratch.txt"), "notes\n");
    writeFileSync(join(cwd, "blob.bin"), Buffer.from([0, 255]));
    writeFileSync(join(cwd, "large.txt"), "");
    truncateSync(join(cwd, "large.txt"), (1 << 20) + 1);

    const name = uniqueSessionName(info, "project-files");
    const { entries, lastId } = buildSession({ cwd });
    const call = { type: "toolCall", id: "c1", name: "edit", arguments: { path: `src/${longName}` } };
    const answer = { role: "toolResult", toolCallId: "c1", toolName: "edit", isError: false, content: [] };
    const timestamp = new Date().toISOString();
    writeSession(sessionsDir, name, [
      ...entries,
      { type: "message", id: "call", parentId: lastId, timestamp, message: { role: "assistant", content: [call] } },
      { type: "message", id: "answer", parentId: "call", timestamp, message: answer },
    ]);
    await collapseScratchpad(page);
    const requests: URL[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.pathname === "/api/project-files") requests.push(url);
    });
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await page.locator("#toggle-right-sidebar-btn").click();
    expect(requests).toHaveLength(0);
    await page.getByRole("tab", { name: "Files", exact: true }).click();
    const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
    await expect(pane.getByRole("treeitem", { name: "src", exact: true })).toBeVisible();
    expect(requests).toHaveLength(1);
    const rowParts = await pane.getByRole("treeitem", { name: "src", exact: true }).evaluate((row) =>
      [row, row.querySelector("svg")!, row.querySelector(".project-files-path")!].map((el) => {
        const { top, height } = el.getBoundingClientRect();
        return top + height / 2;
      }),
    );
    expect(Math.max(...rowParts) - Math.min(...rowParts)).toBeLessThan(1.5);
    const sidebar = page.locator("#right-sidebar");
    await expect(sidebar.locator("#scratchpad-status")).toBeHidden();
    if (await isMobileLayout(page)) {
      const width = await page.evaluate(() => document.documentElement.clientWidth);
      expect((await sidebar.boundingBox())?.width).toBe(width);
      await expect(sidebar.locator("#expand-right-sidebar")).toBeHidden();
      expect((await sidebar.locator("#close-right-sidebar").boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }
    await expect(pane.getByRole("treeitem", { name: "scratch.txt" })).toHaveCount(0);
    const showIgnored = pane.getByRole("checkbox", { name: "Show ignored files" });
    await showIgnored.check();
    await expect(pane.getByRole("treeitem", { name: "scratch.txt" })).toBeVisible();
    await showIgnored.uncheck();

    await pane.getByRole("treeitem", { name: "src", exact: true }).click();
    await pane.getByRole("treeitem", { name: longName }).click();
    await expect(pane.getByLabel("Read-only file contents")).toContainText("export const trail = 3;");
    await expect(pane.getByRole("heading", { name: `src/${longName}` })).toBeFocused();
    const back = pane.getByRole("button", { name: "Back", exact: true });
    await back.click();
    await expect(pane.getByRole("treeitem", { name: longName })).toBeFocused();
    const src = pane.getByRole("treeitem", { name: "src", exact: true });
    await page.keyboard.press("ArrowLeft");
    await expect(src).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(pane.getByRole("treeitem", { name: longName })).toHaveCount(0);
    await page.keyboard.press("ArrowRight");
    await expect(pane.getByRole("treeitem", { name: longName })).toBeVisible();
    await pane.getByRole("treeitem", { name: "blob.bin" }).click();
    await expect(pane.getByText("Only text files can be shown here.")).toBeVisible();
    await back.click();
    await pane.getByRole("treeitem", { name: "large.txt" }).click();
    await expect(pane.getByText(/over 1 MiB/)).toBeVisible();
    await back.click();

    const search = pane.getByRole("searchbox", { name: "Search file names and paths" });
    await search.fill("formatting-section");
    await expect(pane.getByRole("button", { name: `src/${longName}` })).toBeVisible();
    await search.fill("outside.txt");
    await expect(pane.getByText("No matching files.")).toBeVisible();
    await pane.getByRole("button", { name: "Changes", exact: true }).click();
    await expect(pane.getByRole("button", { name: `src/${longName} Edited in this session Modified` })).toBeVisible();
    await expect(pane.getByRole("list", { name: "Staged 1", exact: true }).getByRole("button")).toHaveText(/old\.txt/);
    await expect(pane.getByRole("list", { name: /^Not staged/ }).getByRole("button", { name: /old\.txt/ })).toHaveCount(0);
    await expect(pane.getByText("outside.txt")).toHaveCount(0);
    await pane.getByRole("button", { name: "old.txt Deleted" }).click();
    await expect(pane.getByText(/This file was deleted/)).toBeVisible();
    await back.click();
    await pane.getByRole("button", { name: "Review diff" }).click();
    await expect(page.getByRole("dialog", { name: "Diff" })).toBeVisible();
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
