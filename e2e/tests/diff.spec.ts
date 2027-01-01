import { test, expect } from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";

// The diff viewer (@pierre/diffs) ships a heavy shiki + worker renderer. Verify
// the actual rendering on Desktop Chrome only — the mobile layout uses a
// different command-menu surface, and cross-browser worker/highlighter behavior
// is out of scope and prone to flake. testInfo is only available inside hooks,
// not in module-level test.skip, so gate via beforeEach.
test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "Desktop Chrome",
    "diff renderer is verified on Desktop Chrome only",
  );
});

/** A temp git repo with one committed file, an uncommitted edit, and an untracked file. */
function gitRepoWithChanges(): string {
  const dir = mkdtempSync(join(tmpdir(), "pi-web-e2e-gitdiff-"));
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: dir, stdio: "pipe" });
  git("init", "-q");
  git("config", "user.email", "t@e2e.test");
  git("config", "user.name", "E2E");
  writeFileSync(join(dir, "hello.txt"), "line one\nline two\nline three\n");
  git("add", "hello.txt");
  git("commit", "-q", "-m", "add hello");
  writeFileSync(join(dir, "hello.txt"), "line one\nCHANGED two\nline three\n");
  writeFileSync(join(dir, "newfile.txt"), "fresh content\nsecond line\n");
  return dir;
}

/** A temp git repo where three consecutive lines (2-4) are modified. */
function gitRepoWithBlockChange(): string {
  const dir = mkdtempSync(join(tmpdir(), "pi-web-e2e-gitblock-"));
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: dir, stdio: "pipe" });
  git("init", "-q");
  git("config", "user.email", "t@e2e.test");
  git("config", "user.name", "E2E");
  writeFileSync(join(dir, "block.txt"), "a\nb\nc\nd\ne\nf\n");
  git("add", "block.txt");
  git("commit", "-q", "-m", "add block");
  writeFileSync(join(dir, "block.txt"), "a\nB2\nC3\nD4\ne\nf\n");
  return dir;
}

async function waitSessionReady(page: Page) {
  await page
    .locator("#tree-status", { hasText: "entries" })
    .waitFor({ state: "attached" });
}

async function openDiffModal(page: Page) {
  await waitSessionReady(page);
  await page.locator("#command-menu-btn").click();
  await page.locator('#command-menu-popover [data-action="diff"]').click();
  await expect(page.locator(".diff-file-bar")).toBeVisible();
}

/** An entry of the window's ⋯ menu. */
async function choose(page: Page, name: string) {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.locator(".diff-menu").getByText(name, { exact: true }).click();
}

test.describe("diff review modal", () => {
  test("renders the working-tree diff full-page with a split/unified toggle", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: gitRepoWithChanges() });
    const name = uniqueSessionName(testInfo, "diff");
    writeSession(sessionsDir, name, entries);

    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);

    // The renderer mounts a <diffs-container> custom element per file once the
    // diff + highlighter finish loading.
    await expect(
      page.locator(".diff-codeview diffs-container").first(),
    ).toBeVisible({
      timeout: 15000,
    });

    // The sheet should fill the viewport, not sit as a small centered dialog.
    const panel = page.locator(".diff-sheet-panel");
    const box = await panel.boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport && box.width).toBeGreaterThan(
      viewport!.width * 0.95,
    );
    expect(box && viewport && box.height).toBeGreaterThan(
      viewport!.height * 0.95,
    );

    // Toggle to unified and confirm the renderer is still present.
    const shownAs = (type: string) =>
      page.locator(`.diff-codeview diffs-container pre[data-diff-type="${type}"]`).first();
    await expect(shownAs("split")).toBeVisible();
    await page.getByRole("button", { name: "One column" }).click();
    await expect(shownAs("single")).toBeVisible();
  });

  test("shows a not-a-repo message when the session cwd is not a git repo", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const name = uniqueSessionName(testInfo, "diffnorepo");
    writeSession(sessionsDir, name, entries);

    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);

    await expect(page.locator(".diff-status")).toContainText(
      "Not a git repository",
    );
  });

  test("adds a comment from the gutter, persists it across reload, and submits it", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: gitRepoWithChanges() });
    const name = uniqueSessionName(testInfo, "diffreview");
    writeSession(sessionsDir, name, entries);

    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);
    const container = page.locator(".diff-codeview diffs-container").first();
    await expect(container).toBeVisible({ timeout: 15000 });

    // Hover the changed line, click the gutter "+", type a comment, and save.
    await container.getByText("CHANGED two").hover();
    await container
      .locator("button[data-utility-button]")
      .first()
      .click({ force: true });
    await container.locator("textarea").first().fill("please revert this");
    await container.getByRole("button", { name: "Save" }).click();
    await expect(container.locator("text=please revert this")).toBeVisible();

    // Reload — the modal restores itself from the `?diff=open` URL param and
    // the comment is still there (persisted server-side, fetched on re-init).
    await page.reload();
    await expect(page.locator(".diff-file-bar")).toBeVisible({ timeout: 15000 });
    const container2 = page.locator(".diff-codeview diffs-container").first();
    await expect(container2).toBeVisible({ timeout: 15000 });
    await expect(container2.locator("text=please revert this")).toBeVisible();

    // Submitting composes the comment into the chat composer.
    await page.locator(".diff-submit").click();
    await expect(page.locator("#pi-chat-message")).toHaveValue(
      /please revert this/,
    );
    await expect(page.locator(".diff-file-bar")).toBeHidden();
  });

  test("reclaims the annotation's height after deleting the last comment", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: gitRepoWithChanges() });
    const name = uniqueSessionName(testInfo, "diffgap");
    writeSession(sessionsDir, name, entries);

    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);
    const container = page.locator(".diff-codeview diffs-container").first();
    await expect(container).toBeVisible({ timeout: 15000 });

    // Distance from the top of the viewport to the file — must not balloon after
    // a comment is added and removed (the virtualizer used to strand the
    // annotation's reserved height, leaving a large gap).
    const fileOffset = async () => {
      const view = await page.locator(".diff-codeview").boundingBox();
      const file = await container.boundingBox();
      return file!.y - view!.y;
    };
    const baseline = await fileOffset();

    await container.getByText("CHANGED two").hover();
    await container
      .locator("button[data-utility-button]")
      .first()
      .click({ force: true });
    await container.locator("textarea").first().fill("temporary");
    await container.getByRole("button", { name: "Save" }).click();
    await expect(container.locator("text=temporary")).toBeVisible();

    await container.getByRole("button", { name: "Delete" }).click();
    await expect(container.locator("text=temporary")).toHaveCount(0);

    await expect.poll(fileOffset).toBeLessThan(baseline + 40);
  });

  test("re-themes the diff when the app theme changes", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: gitRepoWithChanges() });
    const name = uniqueSessionName(testInfo, "difftheme");
    writeSession(sessionsDir, name, entries);

    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);
    const container = page.locator(".diff-codeview diffs-container").first();
    await expect(container).toBeVisible({ timeout: 15000 });

    const colorScheme = () =>
      page.evaluate(
        () =>
          getComputedStyle(
            document.querySelector(
              ".diff-codeview diffs-container",
            ) as HTMLElement,
          ).colorScheme,
      );

    await expect.poll(colorScheme).toBe("dark");
    await page.evaluate(
      () => (document.documentElement.dataset.theme = "light"),
    );
    await expect.poll(colorScheme).toBe("light");
  });

  for (const isOldBrowser of [false, true]) test(`the code has the colors of every theme, and changes are easy to see${isOldBrowser ? ", also without relative colors" : ""}`, async ({
    page,
    sessionsDir,
  }, testInfo) => {
    if (isOldBrowser) {
      await page.addInitScript(() => {
        const supports = CSS.supports.bind(CSS);
        CSS.supports = ((...args: [string, string]) =>
          !args.join().includes("oklch(from") && supports(...args)) as typeof CSS.supports;
      });
      await page.route("**/session?id=*", async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replaceAll("oklch(from", "unknown(from");
        await route.fulfill({ response, body });
      });
    }
    const repo = gitRepoWithChanges();
    const code = (limit: number) =>
      `// A comment\nexport function add(a, b = 2) {\n  return \`\${a}\` + 'text' + b;\n}\nexport const limit = ${limit};\n`;
    writeFileSync(join(repo, "code.js"), code(20));
    execFileSync("git", ["add", "code.js"], { cwd: repo });
    execFileSync("git", ["commit", "-q", "-m", "code"], { cwd: repo });
    writeFileSync(join(repo, "code.js"), code(50));
    const { entries } = buildSession({ cwd: repo });
    const name = uniqueSessionName(testInfo, "diffcolors");
    writeSession(sessionsDir, name, entries);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);
    await page.locator('.diff-files-open[title="code.js"]').click();
    const diff = page.locator(".diff-codeview diffs-container");
    await expect(diff.locator("[data-diff-span]")).toHaveCount(2);
    for (const theme of ["christmas-2026", "2027-new-year"]) {
      await page.addStyleTag({ url: `/themes/${theme}.css` });
    }
    // Users' themes that set only backgrounds and text. The rest comes from Dark.
    await page.addStyleTag({
      content: `[data-theme="user-light"] { --body-bg: #f4ecd8; --text: #433422; }
        [data-theme="user-dark"] { --body-bg: #1d2433; --text: #cdd6e4; }`,
    });

    type Rgb = [number, number, number];
    const themes = await diff.evaluate(async (host) => {
      const canvas = document.createElement("canvas").getContext("2d")!;
      // The colors lie on top of each other: a highlight may be half transparent.
      const rgb = (...layers: string[]) => {
        for (const color of layers) {
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
        }
        return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3) as Rgb;
      };
      const root = host.shadowRoot!;
      const backOf = (...elements: Element[]) =>
        rgb(...elements.map((element) => getComputedStyle(element).backgroundColor));
      const shown = document.documentElement.dataset.theme;
      const names = ["dark", "light", "nord", "dracula", "christmas-2026", "2027-new-year", "user-light", "user-dark"];
      const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      const measure = (theme: string) => {
        const change = (side: string) => {
          const line = root.querySelector(`[data-line][data-line-type="change-${side}"]`)!;
          return { line: backOf(line), word: backOf(line, line.querySelector("[data-diff-span]")!) };
        };
        const texts = [...root.querySelectorAll("[data-line]")].flatMap((line) =>
          [...line.querySelectorAll("span")]
            .filter((span) => !span.querySelector("span") && span.textContent!.trim())
            .map((span) => ({
              text: span.textContent!.trim(),
              color: rgb(getComputedStyle(span).color),
              back: backOf(line, span.closest("[data-diff-span]") ?? line),
            })),
        );
        return {
          theme,
          code: backOf(host),
          pane: backOf(document.querySelector(".diff-codeview")!),
          plain: rgb(getComputedStyle(host).color),
          added: change("addition"),
          removed: change("deletion"),
          texts,
        };
      };
      const result = [];
      for (const theme of names) {
        // Another test on the shared server can change the theme in between.
        do {
          document.documentElement.dataset.theme = theme;
          for (let i = 0; i < 4; i++) await nextFrame();
        } while (document.documentElement.dataset.theme !== theme);
        result.push(measure(theme));
      }
      document.documentElement.dataset.theme = shown;
      return result;
    });

    const linear = (color: Rgb) =>
      color.map((value) => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
    const times = (matrix: number[][], [r, g, b]: number[]) =>
      matrix.map((row) => row[0] * r + row[1] * g + row[2] * b);
    const contrast = (a: Rgb, b: Rgb) => {
      const [dark, light] = [a, b]
        .map((color) => times([[0.2126, 0.7152, 0.0722]], linear(color))[0])
        .sort((x, y) => x - y);
      return (light + 0.05) / (dark + 0.05);
    };
    // How people without the green or the red cones see it (Machado 2009).
    const NO_GREEN = [
      [0.367322, 0.860646, -0.227968],
      [0.280085, 0.672501, 0.047413],
      [-0.01182, 0.04294, 0.968881],
    ];
    const NO_RED = [
      [0.152286, 1.052583, -0.204868],
      [0.114503, 0.786281, 0.099216],
      [-0.003882, -0.048116, 1.051998],
    ];
    // Distance in OKLab, times 100. About 2 is the smallest difference one can see.
    const distance = (a: Rgb, b: Rgb, sight?: number[][]) => {
      const [p, q] = [a, b].map((color) => {
        const seen = sight ? times(sight, linear(color)).map((v) => Math.max(v, 0)) : linear(color);
        const cones = times(
          [
            [0.4122214708, 0.5363325363, 0.0514459929],
            [0.2119034982, 0.6806995451, 0.1073969566],
            [0.0883024619, 0.2817188376, 0.6299787005],
          ],
          seen,
        ).map(Math.cbrt);
        return times(
          [
            [0.2104542553, 0.793617785, -0.0040720468],
            [1.9779984951, -2.428592205, 0.4505937099],
            [0.0259040371, 0.7827717662, -0.808675766],
          ],
          cones,
        );
      });
      return 100 * Math.hypot(...p.map((value, i) => value - q[i]));
    };

    for (const { theme, code: codeBack, pane, plain, added, removed, texts } of themes) {
      // Such a browser cannot limit the lightness of a color that a theme did not set.
      if (isOldBrowser && theme === "user-light") continue;
      expect(codeBack, theme).toEqual(pane);
      expect(texts.length, theme).toBeGreaterThan(10);
      for (const { text, color, back } of texts) {
        expect(contrast(color, back), `${theme}: "${text}"`).toBeGreaterThanOrEqual(4.5);
      }
      const keyword = texts.find(({ text }) => text === "function")!;
      // Dracula's cyan keywords are the closest to the text: 10, and 8 without relative colors.
      expect(distance(keyword.color, plain), `${theme}: keywords`).toBeGreaterThan(8);
      expect(distance(added.line, removed.line), theme).toBeGreaterThan(8);
      if (!isOldBrowser) {
        expect(distance(added.line, removed.line, NO_GREEN), theme).toBeGreaterThan(3.5);
        expect(distance(added.line, removed.line, NO_RED), theme).toBeGreaterThan(6.5);
      }
      for (const { line, word } of [added, removed]) {
        expect(distance(line, codeBack), theme).toBeGreaterThan(4.5);
        expect(distance(line, word), theme).toBeGreaterThan(5);
      }
    }
    expect(new Set(themes.map(({ code: codeBack }) => codeBack.join())).size).toBe(themes.length);
  });

  test("buttons and marks are readable in every theme, also in a user theme with few colors", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: gitRepoWithChanges() });
    const name = uniqueSessionName(testInfo, "diffmarks");
    writeSession(sessionsDir, name, entries);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);
    const code = page.locator(".diff-codeview diffs-container");
    const comment = async () => {
      await code.getByText("CHANGED two").hover();
      await code.locator("button[data-utility-button]").first().click({ force: true });
    };
    await comment();
    await code.locator("textarea").fill("a comment");
    await code.getByRole("button", { name: "Save" }).click();
    await expect(page.locator(".diff-submit")).toBeVisible();
    await comment();
    await expect(code.getByRole("button", { name: "Save" })).toBeVisible();
    for (const theme of ["christmas-2026", "2027-new-year"]) {
      await page.addStyleTag({ url: `/themes/${theme}.css` });
    }
    await page.addStyleTag({
      content: `*, *::before { transition: none !important; }
        [data-theme="user-light"] { --body-bg: #f4ecd8; --text: #433422; }
        [data-theme="user-dark"] { --body-bg: #1d2433; --text: #cdd6e4; }`,
    });
    const tooPale = await page.evaluate(() => {
      const canvas = document.createElement("canvas").getContext("2d")!;
      const luminance = (color: string) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const save = [
        ...document.querySelectorAll<HTMLElement>(".diff-codeview diffs-container button"),
      ].find((button) => button.textContent === "Save")!;
      const pairs: [string, Element, Element][] = [
        ["send", document.querySelector(".diff-submit")!, document.querySelector(".diff-submit")!],
        ["new", document.querySelector(".diff-files-new")!, document.querySelector(".diff-sheet-body")!],
        ["progress", document.querySelector(".diff-files-progress")!, document.querySelector(".diff-sheet-body")!],
        ["save", save, save.parentElement!.parentElement!],
      ];
      const shown = document.documentElement.dataset.theme;
      const themes = ["dark", "light", "nord", "dracula", "christmas-2026", "2027-new-year", "user-light", "user-dark"];
      const result = themes.flatMap((theme) => {
        document.documentElement.dataset.theme = theme;
        return pairs.flatMap(([what, front, back]) => {
          const [dark, light] = [
            luminance(getComputedStyle(front).color),
            luminance(getComputedStyle(back).backgroundColor),
          ].sort((a, b) => a - b);
          const contrast = (light + 0.05) / (dark + 0.05);
          return contrast < 4.5 ? [`${theme}: ${what} ${contrast.toFixed(2)}`] : [];
        });
      });
      document.documentElement.dataset.theme = shown;
      return result;
    });
    expect(tooPale).toEqual([]);
  });

  test("collapses and expands a single file via its header chevron", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: gitRepoWithChanges() });
    const name = uniqueSessionName(testInfo, "diffcollapse");
    writeSession(sessionsDir, name, entries);

    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);
    const container = page.locator(".diff-codeview diffs-container").first();
    await expect(container).toBeVisible({ timeout: 15000 });

    await choose(page, "All files in one page");

    // hello.txt body shows the edited line until collapsed.
    await expect(container.getByText("CHANGED two")).toBeVisible();

    // Header chevron is rendered via renderHeaderPrefix with an aria-label
    // that flips between "Collapse file" and "Expand file".
    await container.locator('button[aria-label="Collapse file"]').click();
    await expect(container.getByText("CHANGED two")).toBeHidden();

    await container.locator('button[aria-label="Expand file"]').click();
    await expect(container.getByText("CHANGED two")).toBeVisible();
  });

  test("collapses every file with one toolbar click and re-expands them", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: gitRepoWithChanges() });
    const name = uniqueSessionName(testInfo, "diffcollapseall");
    writeSession(sessionsDir, name, entries);

    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);
    const containers = page.locator(".diff-codeview diffs-container");
    await expect(containers.first()).toBeVisible({ timeout: 15000 });
    await choose(page, "All files in one page");
    // Two files: modified hello.txt + untracked newfile.txt.
    await expect(containers).toHaveCount(2);
    await expect(containers.first().getByText("CHANGED two")).toBeVisible();
    await expect(containers.nth(1).getByText("fresh content")).toBeVisible();

    // Toolbar toggle starts as "Collapse all" and flips to "Expand all" once
    // every file is collapsed (derived from collapsedCount vs fileCount).
    await choose(page, "Collapse all");
    await expect(containers.first().getByText("CHANGED two")).toBeHidden();
    await expect(containers.nth(1).getByText("fresh content")).toBeHidden();

    await choose(page, "Expand all");
    await expect(containers.first().getByText("CHANGED two")).toBeVisible();
    await expect(containers.nth(1).getByText("fresh content")).toBeVisible();
  });

  test("comments on a multi-line range selected by dragging the gutter", async ({
    page,
    sessionsDir,
    baseURL,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: gitRepoWithBlockChange() });
    const name = uniqueSessionName(testInfo, "diffrange");
    writeSession(sessionsDir, name, entries);

    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await openDiffModal(page);
    // Unified gives a single line-number column, simplest to drag-select.
    await page.getByRole("button", { name: "One column" }).click();
    const container = page.locator(".diff-codeview diffs-container").first();
    await expect(container).toBeVisible({ timeout: 15000 });

    // Drag across the line-number gutter from line 2 to line 4 to select a range.
    const lineNumber = (n: number) =>
      container.locator(`[data-column-number="${n}"]`).first();
    // The split layout stays up until the unified one replaces its lines a frame
    // later; boundingBox returns null for a line that was just replaced.
    await expect(container.locator('pre[data-diff-type="single"]')).toBeVisible();
    await lineNumber(2).waitFor({ state: "visible" });
    await lineNumber(4).waitFor({ state: "visible" });
    const top = await lineNumber(2).boundingBox();
    const bottom = await lineNumber(4).boundingBox();
    await page.mouse.move(top!.x + 12, top!.y + top!.height / 2);
    await page.mouse.down();
    await page.mouse.move(top!.x + 12, top!.y + top!.height, { steps: 3 });
    await page.mouse.move(bottom!.x + 12, bottom!.y + bottom!.height / 2, {
      steps: 12,
    });
    await page.mouse.up();
    // Nudge to surface the gutter "+" over the selection, then open the composer.
    await page.mouse.move(bottom!.x + 80, bottom!.y + bottom!.height / 2);
    await container
      .locator("button[data-utility-button]")
      .first()
      .click({ force: true });
    await container
      .locator("textarea")
      .first()
      .fill("address this whole block");
    await container.getByRole("button", { name: "Save" }).click();
    await expect(
      container.locator("text=address this whole block"),
    ).toBeVisible();

    // The persisted comment spans more than one line.
    const res = await page.request.get(
      `${baseURL}/api/diff/reviews?session=${encodeURIComponent(name)}`,
    );
    const { comments } = await res.json();
    expect(comments).toHaveLength(1);
    expect(comments[0].endLine).toBeGreaterThan(comments[0].startLine);
  });
});
