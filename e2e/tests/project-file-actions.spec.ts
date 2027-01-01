import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collapseScratchpad, expect, test } from "../lib/test";
import type { Page, TestInfo } from "@playwright/test";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";

let cwd: string;

test.beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "pi-web-file-actions-"));
  writeFileSync(join(cwd, "keep.txt"), "keep me\n");
  mkdirSync(join(cwd, "full"));
  writeFileSync(join(cwd, "full", "inside.txt"), "inside\n");
});

test.afterEach(() => rmSync(cwd, { recursive: true, force: true }));

async function openFiles(page: Page, sessionsDir: string, info: TestInfo) {
  const name = uniqueSessionName(info, "project-file-actions");
  writeSession(sessionsDir, name, buildSession({ cwd }).entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(name)}`);
  await page.locator("#toggle-right-sidebar-btn").click();
  await page.getByRole("tab", { name: "Files", exact: true }).click();
  const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
  const sheet = page.getByRole("dialog", { name: "Manage" });
  const button = (label: string) => sheet.getByRole("button", { name: label, exact: true });
  const manage = async (action: string) => {
    await pane.getByRole("button", { name: "Manage", exact: true }).click();
    await button(action).click();
  };
  return { pane, sheet, button, manage };
}

test("creates a folder and a file in it, and renames the file", async ({ page, sessionsDir }, info) => {
  const { pane, sheet, button, manage } = await openFiles(page, sessionsDir, info);
  await manage("New folder");
  await sheet.getByLabel("New folder").fill("notes");
  await button("New folder").click();
  await expect(pane.getByText("Created notes", { exact: true })).toBeVisible();
  await expect(pane.getByRole("heading", { name: "notes", exact: true })).toBeVisible();

  await manage("New file");
  await sheet.getByLabel("New file").fill("draft.txt");
  await button("New file").click();
  await expect(pane.getByRole("heading", { name: "notes/draft.txt" })).toBeVisible();
  expect(readFileSync(join(cwd, "notes", "draft.txt"), "utf8")).toBe("");

  await manage("Rename");
  await expect(sheet.getByLabel("Rename")).toHaveValue("draft.txt");
  await sheet.getByLabel("Rename").fill("plan.txt");
  await button("Rename").click();
  await expect(pane.getByRole("heading", { name: "notes/plan.txt" })).toBeVisible();
  expect(existsSync(join(cwd, "notes", "draft.txt"))).toBe(false);
});

test("asks before it deletes a file, and says which", async ({ page, sessionsDir }, info) => {
  mkdirSync(join(cwd, "notes"));
  writeFileSync(join(cwd, "notes", "plan.txt"), "");
  const { pane, sheet, button, manage } = await openFiles(page, sessionsDir, info);
  await pane.getByRole("treeitem", { name: "notes", exact: true }).click();
  await pane.getByRole("treeitem", { name: "plan.txt", exact: true }).click();
  await manage("Delete");
  await expect(sheet.getByText("notes/plan.txt", { exact: true })).toBeVisible();
  await expect(button("Delete file")).toBeInViewport({ ratio: 1 });
  // Polled, because the desktop window grows to its size while it opens.
  await expect.poll(async () => (await button("Delete file").boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await button("Cancel").click();
  expect(existsSync(join(cwd, "notes", "plan.txt"))).toBe(true);
  await button("Delete").click();
  await button("Delete file").click();
  await expect(pane.getByText("Deleted notes/plan.txt", { exact: true })).toBeVisible();
  expect(existsSync(join(cwd, "notes", "plan.txt"))).toBe(false);
});

test("replaces nothing and deletes no folder that has something in it", async ({ page, sessionsDir }, info) => {
  const { pane, sheet, button, manage } = await openFiles(page, sessionsDir, info);
  await pane.getByRole("treeitem", { name: "keep.txt", exact: true }).click();
  await manage("Rename");
  await sheet.getByLabel("Rename").fill("full");
  await button("Rename").click();
  await expect(sheet.getByRole("alert")).toContainText("already has that name");
  await sheet.getByRole("button", { name: "Close", exact: true }).click();
  await expect(sheet).toBeHidden();
  await pane.getByRole("button", { name: "Back", exact: true }).click();

  await pane.getByRole("treeitem", { name: "full", exact: true }).click();
  await manage("Delete");
  await button("Delete folder").click();
  await expect(sheet.getByRole("alert")).toContainText("not empty");
  expect(readFileSync(join(cwd, "full", "inside.txt"), "utf8")).toBe("inside\n");
  expect(readFileSync(join(cwd, "keep.txt"), "utf8")).toBe("keep me\n");
});
