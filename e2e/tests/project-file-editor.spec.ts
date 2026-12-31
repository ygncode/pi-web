import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page, TestInfo } from "@playwright/test";
import { collapseScratchpad, expect, test } from "../lib/test";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";

const START = "first line\r\nsecond line\r\n";

async function openFiles(page: Page) {
  await page.locator("#toggle-right-sidebar-btn").click();
  await page.getByRole("tab", { name: "Files", exact: true }).click();
}

/** Runs `check` with trail.txt of a session of its own open in the editor. */
async function withEditor(
  page: Page,
  sessionsDir: string,
  info: TestInfo,
  check: (parts: ReturnType<typeof editorParts> & { file: string }) => Promise<void>,
) {
  const cwd = mkdtempSync(join(tmpdir(), "pi-web-file-editor-"));
  try {
    const file = join(cwd, "trail.txt");
    writeFileSync(file, START);
    const name = uniqueSessionName(info, "project-file-editor");
    writeSession(sessionsDir, name, buildSession({ cwd }).entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openFiles(page);
    const parts = editorParts(page);
    await parts.pane.getByRole("button", { name: "trail.txt", exact: true }).click();
    await parts.pane.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(parts.field).toHaveValue("first line\nsecond line\n");
    await check({ ...parts, file });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

function editorParts(page: Page) {
  const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
  const editor = page.getByRole("dialog", { name: "trail.txt" });
  const field = editor.getByRole("textbox", { name: "File contents" });
  const save = editor.getByRole("button", { name: "Save", exact: true });
  const reopenDraft = async () => {
    await page.reload();
    await openFiles(page);
    await pane.getByRole("button", { name: "trail.txt Unsaved draft" }).click();
    await pane.getByRole("button", { name: "Resume edit" }).click();
  };
  return { pane, editor, field, save, reopenDraft };
}

test("restores a Files draft after a reload, and saves it", async ({ page, sessionsDir }, info) => {
  await withEditor(page, sessionsDir, info, async ({ editor, field, save, reopenDraft, file }) => {
    await expect(field).toBeInViewport({ ratio: 1 });
    await expect(field).toHaveCSS("font-size", "16px");
    expect((await field.boundingBox())?.height).toBeGreaterThan(128);
    // Polled, because the desktop window grows to its size while it opens.
    await expect.poll(async () => (await save.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await field.fill("my edited line\nsecond line\n");
    await expect(editor.getByText("Unsaved draft", { exact: true })).toBeVisible();
    await reopenDraft();
    await expect(editor.getByText("Draft restored")).toBeVisible();
    await expect(field).toHaveValue("my edited line\nsecond line\n");
    expect(readFileSync(file, "utf8")).toBe(START);
    await save.click();
    await expect(editor.getByText("Saved to disk")).toBeVisible();
    expect(readFileSync(file, "utf8")).toBe("my edited line\r\nsecond line\r\n");
  });
});

test("confirms each newer disk version before replacing it", async ({ page, sessionsDir }, info) => {
  await withEditor(page, sessionsDir, info, async ({ pane, editor, field, save, file }) => {
    await field.fill("my edited line\nsecond line\n");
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
  });
});

test("says when a file changed again after saving", async ({ page, sessionsDir }, info) => {
  await withEditor(page, sessionsDir, info, async ({ editor, field, save, file }) => {
    await field.fill("another edit\n");
    await save.click();
    await expect(editor.getByText("Saved to disk")).toBeVisible();
    writeFileSync(file, "an outside writer saved again\r\n");
    await expect(editor.getByText("This file changed again after saving.", { exact: false })).toBeVisible();
  });
});

test("keeps a Files draft whose file was deleted", async ({ page, sessionsDir }, info) => {
  await withEditor(page, sessionsDir, info, async ({ editor, field, save, reopenDraft, file }) => {
    await field.fill("still recoverable after deletion");
    rmSync(file);
    await reopenDraft();
    await expect(field).toHaveValue("still recoverable after deletion");
    await expect(save).toBeDisabled();
    await expect(editor.getByText("This file can no longer be saved here.", { exact: false })).toBeVisible();
  });
});

test("keeps the line being typed above an on-screen keyboard", async ({ page, sessionsDir }, info) => {
  const cwd = mkdtempSync(join(tmpdir(), "pi-web-file-editor-"));
  try {
    const lines = Array.from({ length: 200 }, (_, i) => `${i + 1}. ${"a line that wraps ".repeat(i % 7)}`);
    writeFileSync(join(cwd, "long.txt"), lines.join("\n"));
    const name = uniqueSessionName(info, "project-file-caret");
    writeSession(sessionsDir, name, buildSession({ cwd }).entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await page.locator("#toggle-right-sidebar-btn").click();
    await page.getByRole("tab", { name: "Files", exact: true }).click();
    const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
    await pane.getByRole("button", { name: "long.txt", exact: true }).click();
    await pane.getByRole("button", { name: "Edit", exact: true }).click();
    const editor = page.getByRole("dialog", { name: "long.txt" });
    const field = editor.getByRole("textbox", { name: "File contents" });

    // Where the caret's line is on the page, measured with a second textarea.
    const caretLineIsVisible = () =>
      field.evaluate((el: HTMLTextAreaElement) => {
        const style = getComputedStyle(el);
        const copy = document.createElement("textarea");
        copy.value = el.value.slice(0, el.selectionEnd);
        copy.style.cssText = `position:fixed;visibility:hidden;height:0;border:0;overflow:hidden;box-sizing:border-box;width:${el.clientWidth}px;padding:${style.padding};font:${style.font};line-height:${style.lineHeight};tab-size:${style.tabSize}`;
        document.body.append(copy);
        const height = parseFloat(style.lineHeight);
        const box = el.getBoundingClientRect();
        const bottom = box.top + el.clientTop + copy.scrollHeight - parseFloat(style.paddingBottom) - el.scrollTop;
        copy.remove();
        return bottom - height >= box.top - 1 && bottom <= Math.min(box.bottom, innerHeight) + 1;
      });

    await expect(field).toBeInViewport({ ratio: 1 });
    const { width, height } = page.viewportSize()!;
    await field.evaluate((el: HTMLTextAreaElement) => {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
      el.scrollTop = el.scrollHeight;
    });
    await page.setViewportSize({ width, height: 360 });
    await expect.poll(caretLineIsVisible).toBe(true);
    await expect(editor.getByRole("button", { name: "Save", exact: true })).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Enter");
    await page.keyboard.type("typed at the end");
    await expect.poll(caretLineIsVisible).toBe(true);
    await page.setViewportSize({ width: height, height: 200 });
    await expect.poll(caretLineIsVisible).toBe(true);
    await expect(editor.getByRole("button", { name: "Save", exact: true })).toBeInViewport({ ratio: 1 });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("a file can be renamed right after it was saved", async ({ page, sessionsDir }, info) => {
  await withEditor(page, sessionsDir, info, async ({ pane, editor, field, save, file }) => {
    await field.fill("saved before the new name\n");
    await save.click();
    await expect(editor.getByText("Saved to disk")).toBeVisible();
    await editor.getByRole("button", { name: /^Close/ }).first().click();
    await pane.getByRole("button", { name: "Manage", exact: true }).click();
    const sheet = page.getByRole("dialog", { name: "Manage" });
    await sheet.getByRole("button", { name: "Rename", exact: true }).click();
    await sheet.getByLabel("Rename").fill("path.txt");
    await sheet.getByRole("button", { name: "Rename", exact: true }).click();
    await expect(pane.getByRole("heading", { name: "path.txt" })).toBeVisible();
    expect(readFileSync(file.replace("trail.txt", "path.txt"), "utf8")).toBe(
      "saved before the new name\r\n",
    );
  });
});
