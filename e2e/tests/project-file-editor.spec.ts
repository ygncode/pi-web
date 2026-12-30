import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collapseScratchpad, expect, isMobileLayout, test } from "../lib/test";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";

test("restores a Files draft and confirms each newer disk version before replacing it", async ({
  page,
  sessionsDir,
}, info) => {
  const cwd = mkdtempSync(join(tmpdir(), "pi-web-file-editor-"));
  try {
    const file = join(cwd, "trail.txt");
    writeFileSync(file, "first line\r\nsecond line\r\n");
    const name = uniqueSessionName(info, "project-file-editor");
    writeSession(sessionsDir, name, buildSession({ cwd }).entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
    const openFiles = async () => {
      await page.locator("#toggle-right-sidebar-btn").click();
      await page.getByRole("tab", { name: "Files", exact: true }).click();
    };
    const editor = page.getByRole("dialog", { name: "trail.txt" });
    const field = editor.getByRole("textbox", { name: "File contents" });
    const save = editor.getByRole("button", { name: "Save", exact: true });
    await openFiles();
    await pane.getByRole("button", { name: "trail.txt", exact: true }).click();
    await pane.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(field).toHaveValue("first line\nsecond line\n");
    if (await isMobileLayout(page)) {
      expect((await save.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }
    await field.fill("my edited line\nsecond line\n");
    await expect(editor.getByText("Unsaved draft", { exact: true })).toBeVisible();
    await page.reload();
    await openFiles();
    await pane.getByRole("button", { name: "trail.txt Unsaved draft" }).click();
    await pane.getByRole("button", { name: "Resume edit" }).click();
    await expect(editor.getByText("Draft restored")).toBeVisible();
    await expect(field).toHaveValue("my edited line\nsecond line\n");

    writeFileSync(file, "someone else's edit\r\n");
    await save.click();
    const overwrite = editor.getByRole("button", { name: "Overwrite disk version" });
    await expect(overwrite).toBeVisible();
    await expect(save).toBeDisabled();
    expect(readFileSync(file, "utf8")).toBe("someone else's edit\r\n");
    await editor.getByText("View disk version", { exact: true }).click();
    await expect(editor.getByLabel("View disk version")).toContainText("someone else's edit");

    writeFileSync(file, "a newer edit\r\n");
    await overwrite.click();
    await expect(editor.getByLabel("View disk version")).toContainText("a newer edit");
    expect(readFileSync(file, "utf8")).toBe("a newer edit\r\n");
    await overwrite.click();
    await expect(editor.getByText("Saved to disk")).toBeVisible();
    expect(readFileSync(file, "utf8")).toBe("my edited line\r\nsecond line\r\n");
    await editor.getByRole("button", { name: "Close", exact: true }).click();
    await expect(editor).toBeHidden();
    await expect(pane.getByLabel("Read-only file contents")).toContainText("my edited line");
    await expect(pane.getByRole("button", { name: "Resume edit" })).toHaveCount(0);

    await pane.getByRole("button", { name: "Edit", exact: true }).click();
    await field.fill("still recoverable after deletion");
    rmSync(file);
    await page.reload();
    await openFiles();
    await pane.getByRole("button", { name: "trail.txt Unsaved draft" }).click();
    await pane.getByRole("button", { name: "Resume edit" }).click();
    await expect(field).toHaveValue("still recoverable after deletion");
    await expect(save).toBeDisabled();
    await expect(editor.getByText("This file can no longer be saved here.", { exact: false })).toBeVisible();
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
