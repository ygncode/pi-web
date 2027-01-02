import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Locator, Page, TestInfo } from "@playwright/test";
import { collapseScratchpad, expect, test } from "../lib/test";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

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
    await parts.pane.getByRole("treeitem", { name: "trail.txt", exact: true }).click();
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
    // 0.99: WebKit on macOS rounds the sheet a fraction of a pixel past the edge.
    await expect(editor.locator(".cm-scroller")).toBeInViewport({ ratio: 0.99 });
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
    await pane.getByRole("treeitem", { name: "long.txt", exact: true }).click();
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
    // 0.99: WebKit on macOS rounds the sheet a fraction of a pixel past the edge.
    await expect(editor.locator(".cm-scroller")).toBeInViewport({ ratio: 0.99 });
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
    await pane.getByRole("treeitem", { name: "notes.md", exact: true }).click();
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

/** A session whose folder has `files`, opened on its Files tab. */
async function openFolder(page: Page, sessionsDir: string, info: TestInfo, files: Record<string, string>) {
  const cwd = mkdtempSync(join(tmpdir(), "pi-web-file-editor-"));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(cwd, name), text);
  const name = uniqueSessionName(info, "project-file-more");
  writeSession(sessionsDir, name, buildSession({ cwd }).entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(name)}`);
  await openFiles(page);
  return { cwd, pane: page.getByRole("tabpanel", { name: "Files", exact: true }) };
}

const LONG = Array.from({ length: 3000 }, (_, i) => `line ${i} of a file that is long enough`).join("\n") + "\n";

test("keeps every key typed in a long file, also when it closes at once", async ({ page, sessionsDir }, info) => {
  const { cwd, pane } = await openFolder(page, sessionsDir, info, { "long.txt": LONG });
  try {
    expect(LONG.length).toBeGreaterThan(100_000);
    await pane.getByRole("treeitem", { name: "long.txt", exact: true }).click();
    await pane.getByRole("button", { name: "Edit", exact: true }).click();
    const editor = page.getByRole("dialog", { name: "long.txt" });
    const field = editor.getByRole("textbox", { name: "File contents" });
    await expect.poll(() => textOf(field)).toBe(LONG);
    await field.click();
    await field.press("ControlOrMeta+Home");
    const stored = () =>
      page.evaluate(() => {
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i)!;
          if (key.includes(":files:draft:")) return JSON.parse(sessionStorage.getItem(key)!).text as string;
        }
        return "";
      });
    // Nonstop typing, a key each 100 ms: the draft follows within about a second.
    for (let i = 0; i < 16; i++) {
      await page.keyboard.type("k");
      await page.waitForTimeout(100);
    }
    expect((await stored()).startsWith("kkkkkk")).toBe(true);
    // Closed right after a key, before the pause that would store it.
    await page.keyboard.type("LAST");
    if (info.project.name.startsWith("Mobile") || info.project.name === "iPad") await page.goBack();
    else await page.keyboard.press("Escape").then(() => page.keyboard.press("Escape"));
    await expect(editor).toBeHidden();
    await pane.getByRole("button", { name: "Resume edit" }).click();
    await expect.poll(() => textOf(field)).toBe(`kkkkkkkkkkkkkkkkLAST${LONG}`);
    await page.keyboard.type("!");
    await expect.poll(stored).toBe(`kkkkkkkkkkkkkkkkLAST${LONG}`.replace(/^/, "!"));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("Select all and copy in the view give the whole file", async ({ page, sessionsDir }, info) => {
  test.skip(info.project.name.startsWith("Mobile") || info.project.name === "iPad", "keys of a hardware keyboard");
  const { cwd, pane } = await openFolder(page, sessionsDir, info, { "long.txt": LONG });
  try {
    await pane.getByRole("treeitem", { name: "long.txt", exact: true }).click();
    const view = pane.getByRole("textbox", { name: "Read-only file contents" });
    await expect(view).toContainText("line 0 of");
    await page.evaluate(() => {
      (window as any).__copied = null;
      // After the editor's own handler: what ends up on the clipboard.
      window.addEventListener("copy", (event) => {
        (window as any).__copied = event.clipboardData?.getData("text/plain") ?? null;
      });
    });
    await view.click();
    const selectsAll = () =>
      view.evaluate((el) => {
        const { selection, doc } = (el as any).cmTile.root.view.state;
        return selection.main.from === 0 && selection.main.to === doc.length;
      });
    await page.keyboard.press("ControlOrMeta+a");
    // CodeMirror counts an iPad as Apple's (Meta) from its browser, though the
    // runner's platform is Linux.
    if (!(await selectsAll())) await page.keyboard.press("Meta+a");
    expect(await selectsAll()).toBe(true);
    // Copy as the menu gives it: WebKit on Linux has no copy key that Playwright can press.
    await page.evaluate(() => document.execCommand("copy"));
    await expect.poll(() => page.evaluate(() => (window as any).__copied?.length ?? 0)).toBe(LONG.length);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test.describe(() => {
  // On WebKit the service worker hides the chunk requests from page.route(), see hold.ts.
  test.use({ serviceWorkers: "block" });

  test("says when the editor cannot load, and Edit tries again", async ({ page, sessionsDir }, info) => {
    const { cwd, pane } = await openFolder(page, sessionsDir, info, { "notes.txt": "hello\n" });
    try {
      const refuse = (route: import("@playwright/test").Route) => route.abort("internetdisconnected");
      await page.route(/\/static\/assets\/(code-view|ProjectFileEditor)-[^/]+\.js/, refuse);
      await pane.getByRole("treeitem", { name: "notes.txt", exact: true }).click();
      await expect(pane.getByText("hello")).toBeVisible();
      await pane.getByRole("button", { name: "Edit", exact: true }).click();
      await expect(pane.getByRole("alert")).toContainText("The editor could not be loaded");
      await page.unroute(/\/static\/assets\/(code-view|ProjectFileEditor)-[^/]+\.js/, refuse);
      await pane.getByRole("button", { name: "Edit", exact: true }).click();
      const field = page.getByRole("dialog", { name: "notes.txt" }).getByRole("textbox", { name: "File contents" });
      await expect.poll(() => textOf(field)).toBe("hello\n");
      await expect(pane.getByRole("alert")).toHaveCount(0);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
});

test("markdown preview shows its pictures and opens linked files in Files", async ({ page, sessionsDir }, info) => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );
  const { cwd, pane } = await openFolder(page, sessionsDir, info, {
    "README.md": "# Top\n\n![the logo](logo.png)\n\nSee [the other page](other.md).\n",
    "other.md": "# Other page\n",
  });
  writeFileSync(join(cwd, "logo.png"), png);
  try {
    await pane.getByRole("treeitem", { name: "README.md", exact: true }).click();
    await expect(pane.getByRole("heading", { name: "Top" })).toBeVisible();
    await expect(pane.getByRole("img", { name: "the logo" })).toBeVisible();
    const before = page.url();
    await pane.getByRole("link", { name: "the other page" }).click();
    await expect(pane.getByRole("heading", { name: "Other page" })).toBeVisible();
    expect(page.url()).toBe(before);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("shows a folder's path left to right in the editor, cut on the left", async ({ page, sessionsDir }, info) => {
  const cwd = mkdtempSync(join(tmpdir(), "pi-web-file-editor-"));
  try {
    mkdirSync(join(cwd, ".github", "workflows"), { recursive: true });
    writeFileSync(join(cwd, ".github", "workflows", "ci.yml"), "on: push\n");
    const name = uniqueSessionName(info, "project-file-path");
    writeSession(sessionsDir, name, buildSession({ cwd }).entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openFiles(page);
    const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
    await pane.getByLabel("Show ignored files").check();
    await pane.getByRole("treeitem", { name: ".github", exact: true }).click();
    await pane.getByRole("treeitem", { name: "workflows", exact: true }).click();
    await pane.getByRole("treeitem", { name: "ci.yml", exact: true }).click();
    await pane.getByRole("button", { name: "Edit", exact: true }).click();
    const heading = page.getByRole("dialog", { name: ".github/workflows/ci.yml" }).locator(".file-editor-path");
    await expect(heading).toHaveText(".github/workflows/ci.yml");
    // Where each character is drawn: left to right in the order it is written.
    const order = await heading.evaluate((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const drawn: [string, number][] = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (let i = 0; i < node.textContent!.length; i++) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const { left, width } = range.getBoundingClientRect();
          if (width) drawn.push([node.textContent![i], left]);
        }
      }
      return drawn.sort((a, b) => a[1] - b[1]).map(([char]) => char).join("");
    });
    // On a narrow phone the folder is cut, and WebKit draws no width for what is under
    // the ellipsis: what is drawn must then be the path's end, with some of its folder.
    expect(order.length).toBeGreaterThan("ci.yml".length);
    expect(".github/workflows/ci.yml".endsWith(order), order).toBe(true);
    if (info.project.name.startsWith("Mobile") || info.project.name === "iPad") {
      // One row on a phone: the path gives way to Cancel, Save and Close.
      const header = page.locator(".file-editor-header");
      const middle = async (box: Promise<{ y: number; height: number } | null>) => {
        const { y, height } = (await box)!;
        return y + height / 2;
      };
      // Measured in one go, the sheet may still be sliding up.
      const offsets = () =>
        Promise.all(
          ["Cancel", "Save", "Close"].map(
            async (name) =>
              Math.abs(
                (await middle(header.getByRole("button", { name, exact: true }).boundingBox())) -
                  (await middle(heading.boundingBox())),
              ) < 12,
          ),
        );
      await expect.poll(offsets).toEqual([true, true, true]);
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("links in the editor's preview keep the editor open", async ({ page, sessionsDir }, info) => {
  const filler = Array.from({ length: 80 }, (_, i) => `Paragraph ${i}.`).join("\n\n");
  const { cwd, pane } = await openFolder(page, sessionsDir, info, {
    "toc.md": `# Top\n\n- [Far](#far)\n- [Root link](/toc.md)\n- [Other](other.md)\n\n${filler}\n\n## Far\n\nThe end.\n`,
    "other.md": "# Other\n",
  });
  try {
    await pane.getByRole("treeitem", { name: "toc.md", exact: true }).click();
    await pane.getByRole("button", { name: "Edit", exact: true }).click();
    const editor = page.getByRole("dialog", { name: "toc.md" });
    await editor.getByRole("button", { name: "Preview", exact: true }).click();
    const before = page.url();
    await editor.getByRole("link", { name: "Far" }).click();
    await expect(editor.getByRole("heading", { name: "Far" })).toBeInViewport();
    for (const name of ["Root link", "Other"]) {
      await editor.getByRole("link", { name }).click();
      await page.waitForTimeout(300);
    }
    await expect(editor).toBeVisible();
    expect(page.url()).toBe(before);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("a long markdown file opens as code, with Preview one click away", async ({ page, sessionsDir }, info) => {
  const long = `# Changes\n\n${Array.from({ length: 9000 }, (_, i) => `- change number ${i} in this release`).join("\n")}\n`;
  const { cwd, pane } = await openFolder(page, sessionsDir, info, { "CHANGELOG.md": long, "short.md": "# Short\n" });
  try {
    expect(long.length).toBeGreaterThan(200 * 1024);
    await pane.getByRole("treeitem", { name: "CHANGELOG.md", exact: true }).click();
    await expect(pane.getByRole("button", { name: "Code", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(pane.getByRole("textbox", { name: "Read-only file contents" })).toContainText("# Changes");
    await pane.getByRole("button", { name: "Preview", exact: true }).click();
    await expect(pane.getByRole("heading", { name: "Changes", exact: true })).toBeVisible();
    await pane.getByRole("button", { name: "Back", exact: true }).click();
    await pane.getByRole("treeitem", { name: "short.md", exact: true }).click();
    await expect(pane.getByRole("heading", { name: "Short", exact: true })).toBeVisible();
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
