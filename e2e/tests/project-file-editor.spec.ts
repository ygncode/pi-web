import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Locator, Page, TestInfo } from "@playwright/test";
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
    await expect.poll(() => textOf(parts.field)).toBe("first line\nsecond line\n");
    await check({ ...parts, file });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

/** The text in a CodeMirror field, and setting all of it, as typing would. */
const textOf = (field: Locator) =>
  field.evaluate((el) => (el as any).cmTile?.root?.view?.state.doc.toString() ?? el.textContent);
async function fillCode(field: Locator, text: string) {
  await field.click();
  await field.press("ControlOrMeta+a");
  await field.page().keyboard.insertText(text);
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
    await expect(editor.locator(".cm-scroller")).toBeInViewport({ ratio: 1 });
    if (await page.evaluate(() => matchMedia("(pointer: coarse)").matches))
      await expect(field).toHaveCSS("font-size", "16px");
    expect((await editor.locator(".cm-scroller").boundingBox())?.height).toBeGreaterThan(128);
    // Polled, because the desktop window grows to its size while it opens. 44px
    // for a finger; with a mouse it is as small as GitHub's.
    const touch = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
    await expect
      .poll(async () => (await save.boundingBox())?.height)
      .toBeGreaterThanOrEqual(touch ? 44 : 32);
    await fillCode(field, "my edited line\nsecond line\n");
    await expect(editor.getByText("Unsaved draft", { exact: true })).toBeVisible();
    await reopenDraft();
    await expect(editor.getByText("Draft restored")).toBeVisible();
    await expect.poll(() => textOf(field)).toBe("my edited line\nsecond line\n");
    expect(readFileSync(file, "utf8")).toBe(START);
    await save.click();
    await expect(editor.getByText("Saved to disk")).toBeVisible();
    expect(readFileSync(file, "utf8")).toBe("my edited line\r\nsecond line\r\n");
  });
});

test("confirms each newer disk version before replacing it", async ({ page, sessionsDir }, info) => {
  await withEditor(page, sessionsDir, info, async ({ pane, editor, field, save, file }) => {
    await fillCode(field, "my edited line\nsecond line\n");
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
    await fillCode(field, "another edit\n");
    await save.click();
    await expect(editor.getByText("Saved to disk")).toBeVisible();
    writeFileSync(file, "an outside writer saved again\r\n");
    await expect(editor.getByText("This file changed again after saving.", { exact: false })).toBeVisible();
  });
});

test("keeps a Files draft whose file was deleted", async ({ page, sessionsDir }, info) => {
  await withEditor(page, sessionsDir, info, async ({ editor, field, save, reopenDraft, file }) => {
    await fillCode(field, "still recoverable after deletion");
    rmSync(file);
    await reopenDraft();
    await expect.poll(() => textOf(field)).toBe("still recoverable after deletion");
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

    // Where the caret is on the page, as CodeMirror draws it.
    const caretLineIsVisible = () =>
      field.evaluate((el) => {
        const view = (el as any).cmTile?.root?.view;
        const caret = view.coordsAtPos(view.state.selection.main.head);
        const box = view.scrollDOM.getBoundingClientRect();
        return !!caret && caret.top >= box.top - 1 && caret.bottom <= Math.min(box.bottom, innerHeight) + 1;
      });

    // The text is as tall as the file; the box that scrolls it is on screen.
    await expect(editor.locator(".cm-scroller")).toBeInViewport({ ratio: 1 });
    const { width, height } = page.viewportSize()!;
    await field.click();
    await field.press("ControlOrMeta+End");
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
    await fillCode(field, "saved before the new name\n");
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

test("Tab indents, Esc then Tab leaves the text, and Esc twice closes with the draft kept", async ({
  page,
  sessionsDir,
}, info) => {
  // Phones have no hardware keyboard to test; an iPad can have one (a keyboard case),
  // and there the Esc step must be said although the key hint is hidden on touch.
  test.skip(info.project.name.startsWith("Mobile"), "keys of a hardware keyboard");
  await withEditor(page, sessionsDir, info, async ({ pane, editor, field }) => {
    await field.click();
    await field.press("ControlOrMeta+Home");
    await page.keyboard.press("Tab");
    await expect.poll(() => textOf(field)).toBe("    first line\nsecond line\n");
    await expect(field).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(editor.getByText("Press Tab to leave the text", { exact: false })).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(field).not.toBeFocused();
    await field.click();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(editor).toBeHidden();
    await expect(pane.getByRole("button", { name: "Resume edit" })).toBeVisible();
  });
});

test("shows a markdown file as it reads, and keeps the wrap choice", async ({ page, sessionsDir }, info) => {
  const cwd = mkdtempSync(join(tmpdir(), "pi-web-file-editor-"));
  try {
    writeFileSync(join(cwd, "notes.md"), "# A heading\n\nSome **bold** words.\n");
    const name = uniqueSessionName(info, "project-file-markdown");
    writeSession(sessionsDir, name, buildSession({ cwd }).entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openFiles(page);
    const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
    await pane.getByRole("button", { name: "notes.md", exact: true }).click();
    await expect(pane.getByRole("heading", { name: "A heading" })).toBeVisible();
    await pane.getByRole("button", { name: "Code", exact: true }).click();
    await expect(pane.getByRole("textbox", { name: "Read-only file contents" })).toContainText("# A heading");
    await pane.getByRole("combobox", { name: "Line wrap" }).selectOption("nowrap");
    await pane.getByRole("button", { name: "Edit", exact: true }).click();
    const editor = page.getByRole("dialog", { name: "notes.md" });
    await expect(editor.getByRole("combobox", { name: "Line wrap" })).toHaveValue("nowrap");
    await editor.getByRole("button", { name: "Preview", exact: true }).click();
    await expect(editor.getByRole("heading", { name: "A heading" })).toBeVisible();
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
