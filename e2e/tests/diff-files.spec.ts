import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page, TestInfo } from "@playwright/test";
import {
  collapseScratchpad,
  expect,
  isMobileLayout,
  openCommandMenu,
  test,
} from "../lib/test";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

/** A repo with changes in four files; the session works in its src folder. */
function repoWithChanges(): string {
  const dir = mkdtempSync(join(tmpdir(), "pi-web-e2e-files-"));
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: dir, stdio: "pipe" });
  git("init", "-q");
  git("config", "user.email", "t@e2e.test");
  git("config", "user.name", "E2E");
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src/list.js"), "one\ntwo\n");
  writeFileSync(join(dir, "src/trails.js"), "alpha\nbeta\ngamma\n");
  git("add", ".");
  git("commit", "-q", "-m", "start");
  writeFileSync(join(dir, "src/list.js"), "one\nTWO in list\n");
  writeFileSync(
    join(dir, "src/trails.js"),
    "alpha\nBETA in trails\ngamma\n" + "more\n".repeat(120),
  );
  writeFileSync(join(dir, "src/trails.test.js"), "a test\n");
  writeFileSync(join(dir, "notes.md"), "outside the session folder\n");
  return dir;
}

async function openDiff(page: Page, sessionsDir: string, testInfo: TestInfo) {
  const repo = repoWithChanges();
  const name = uniqueSessionName(testInfo, "difffiles");
  const { entries } = buildSession({ cwd: join(repo, "src") });
  writeSession(sessionsDir, name, entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(name)}`);
  await page
    .locator("#tree-status", { hasText: "entries" })
    .waitFor({ state: "attached" });
  await openCommandMenu(page, '[data-action="diff"]');
  await expect(page.locator(".diff-files")).toBeVisible({ timeout: 15000 });
  return { repo, name };
}

/** An entry of the window's ⋯ menu. On a phone it belongs to the open file. */
async function choose(page: Page, name: string) {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.locator(".diff-menu").getByText(name, { exact: true }).click();
}
const isPhone = (page: Page) =>
  page.evaluate(() => matchMedia("(max-width: 700px)").matches);
const row = (page: Page, path: string) =>
  page.locator(`.diff-files-open[title="${path}"]`);
/** The renderer holds on to its own scroll target until the user touches the page. */
const scrollDiff = (page: Page, top: number) =>
  page.locator(".diff-codeview").evaluate((el, scrollTop) => {
    el.dispatchEvent(new PointerEvent("pointerdown"));
    el.scrollTop = scrollTop;
  }, top);
/** notes.md is in the folded group. */
async function openNotes(page: Page) {
  await page.getByRole("button", { name: "Probably less important" }).click();
  await row(page, "notes.md").click();
}
const code = (page: Page) => page.locator(".diff-codeview diffs-container");

test("goes through the changed files one at a time", async ({
  page,
  sessionsDir,
}, testInfo) => {
  await openDiff(page, sessionsDir, testInfo);
  // Tests and documents are folded away until one is opened.
  const files = page.locator(".diff-files-open:not(.diff-files-fold)");
  await expect(files).toHaveCount(2);
  await page.getByRole("button", { name: "Probably less important" }).click();
  await expect(files).toHaveCount(4);
  expect(
    await files
      .evaluateAll((rows) => rows.map((r) => r.getAttribute("title"))),
  ).toEqual(["src/list.js", "src/trails.js", "src/trails.test.js", "notes.md"]);

  const phone = await isPhone(page);
  if (phone) {
    // The list fills the screen until a file is opened.
    await expect(page.locator(".diff-file-bar")).toBeHidden();
    await row(page, "src/list.js").click();
    await expect(page.locator(".diff-files")).toBeHidden();
  }
  await expect(code(page)).toHaveCount(1);
  await expect(code(page).getByText("TWO in list")).toBeVisible();

  await page.getByRole("button", { name: "Next file" }).click();
  await expect(code(page).getByText("BETA in trails")).toBeVisible();
  await expect(code(page).getByText("TWO in list")).toHaveCount(0);

  // The next file starts at its top, also after scrolling down in this one.
  await scrollDiff(page, 900);
  if (phone) await choose(page, "Previous file");
  else await page.keyboard.press("k");
  await expect(code(page).getByText("TWO in list")).toBeInViewport();

  if (phone) {
    await page.getByRole("button", { name: "Back to the list" }).click();
    await expect(page.locator(".diff-file-bar")).toBeHidden();
  }
  await expect(page.locator(".diff-files-progress")).toHaveText("1 of 4 seen");

  // Still seen after a reload, which opens the next file.
  await page.reload();
  await expect(page.locator(".diff-files-progress")).toHaveText("1 of 4 seen", {
    timeout: 15000,
  });
  await expect(row(page, "src/trails.js")).toHaveAttribute(
    "aria-current",
    "true",
  );
});

test("the back gesture on a phone goes to the list, then closes", async ({
  page,
  sessionsDir,
}, testInfo) => {
  await openDiff(page, sessionsDir, testInfo);
  test.skip(!(await isPhone(page)), "only phones show the list by itself");
  await row(page, "src/trails.js").click();
  await expect(code(page).getByText("BETA in trails")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".diff-files")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".diff-sheet-panel")).toBeHidden();
});

test("a turned phone shows the file beside the list", async ({
  page,
  sessionsDir,
}, testInfo) => {
  await openDiff(page, sessionsDir, testInfo);
  test.skip(!(await isPhone(page)), "only phones hide the file");
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator(".diff-files")).toBeVisible();
  await expect(code(page).getByText("TWO in list")).toBeVisible();
});

test("a comment names the file from the repository root", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { repo } = await openDiff(page, sessionsDir, testInfo);
  test.skip(
    testInfo.project.name !== "Desktop Chrome",
    "the comment button is shown by a mouse; same code on every project",
  );
  await openNotes(page);
  await code(page).getByText("outside the session folder").hover();
  await code(page)
    .locator("button[data-utility-button]")
    .first()
    .click({ force: true });
  await code(page).locator("textarea").fill("not finished");

  // What was typed is still there after a look at another file.
  await row(page, "src/list.js").click();
  await expect(code(page).getByText("TWO in list")).toBeVisible();
  await row(page, "notes.md").click();
  await expect(code(page).locator("textarea")).toHaveValue("not finished");
  await code(page).getByRole("button", { name: "Save" }).click();
  await expect(row(page, "notes.md").locator(".diff-files-comments")).toHaveText(
    "1",
  );

  await page.locator(".diff-submit").click();
  const message = page.locator("#pi-chat-message");
  await expect(message).toHaveValue(/### notes\.md\n- Line 1: not finished/);
  await expect(message).toHaveValue(
    new RegExp(`repository root, .*${repo.split("/").pop()}`),
  );
});

test.describe("failed comment save", () => {
  // On WebKit the service worker can hide the POST from page.route().
  test.use({ serviceWorkers: "block" });

  test("a comment written by touch survives a look at another file", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { name } = await openDiff(page, sessionsDir, testInfo);
    test.skip(!(await isMobileLayout(page)), "the comment box over the page");
    const phone = await isPhone(page);
    const openFile = async (path: string) => {
      if (phone && (await page.locator(".diff-file-bar").isVisible())) {
        await page.getByRole("button", { name: "Back to the list" }).click();
      }
      await row(page, path).click();
    };
    await openFile("src/trails.js");
    await expect(code(page).getByText("BETA in trails")).toBeVisible();
    await code(page).locator('[data-column-number="2"]').last().tap();
    await code(page).locator("button[data-utility-button]").first().tap();
    const box = page.getByPlaceholder("Leave a comment…");
    await box.fill("written on a phone");

    const reviewsURL = `/api/diff/reviews?session=${encodeURIComponent(name)}`;
    await page.route(`**${reviewsURL}`, (route) =>
      route.request().method() === "POST"
        ? route.fulfill({ status: 503, json: { error: "unavailable" } })
        : route.fallback(),
    );
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Failed to save comment")).toBeVisible();
    await expect(box).toHaveValue("written on a phone");
    await page.unroute(`**${reviewsURL}`);

    // The list says where the draft is, and nothing can be sent before it is saved.
    if (phone) await page.getByRole("button", { name: "Back to the list" }).click();
    await expect(row(page, "src/trails.js")).toContainText("Draft");
    await expect(page.locator(".diff-finish-draft")).toBeVisible();
    await expect(page.locator(".diff-submit")).toHaveCount(0);
    await openFile("src/list.js");
    await expect(code(page).getByText("TWO in list")).toBeVisible();
    await expect(box).toBeHidden();
    await openFile("src/trails.js");
    await expect(box).toHaveValue("written on a phone");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(code(page).getByText("written on a phone")).toBeVisible();
    const reviews = await page.request.get(reviewsURL);
    expect((await reviews.json()).comments).toMatchObject([
      { file: "src/trails.js", startLine: 2, body: "written on a phone" },
    ]);
  });
});

test("all files are still available in one long page", async ({
  page,
  sessionsDir,
}, testInfo) => {
  await openDiff(page, sessionsDir, testInfo);
  const phone = await isPhone(page);
  await row(page, "src/trails.js").click();
  await expect(code(page).getByText("BETA in trails")).toBeVisible();
  await choose(page, "All files in one page");
  // The list stays beside the page and scrolls it to a file.
  await expect(page.locator(".diff-files")).toBeVisible({ visible: !phone });
  // The page opens at the file that was shown, with its whole header.
  const pane = (await page.locator(".diff-codeview").boundingBox())!;
  await expect
    .poll(async () => {
      const header = code(page).filter({ hasText: "src/trails.js" }).locator("[data-diffs-header]");
      return Math.round((await header.boundingBox())!.y - pane.y);
    })
    .toBe(0);
  // Fold the long file so all four headers fit even on a phone, then open a
  // different file without leaving this page. No scroll during a view switch.
  await choose(page, "Collapse all");
  for (const path of ["src/list.js", "src/trails.js", "notes.md", "src/trails.test.js"]) {
    await expect(code(page).getByText(path, { exact: true })).toBeVisible();
  }
  const testFile = code(page).filter({ hasText: "src/trails.test.js" });
  await testFile.getByRole("button", { name: "Expand file" }).click();
  await expect(testFile.getByText("a test", { exact: true })).toBeVisible();
  await choose(page, "All files in one page");
  // Folded in the long page, but not when it is shown by itself.
  await expect(code(page)).toHaveCount(1);
  await expect(code(page).getByText("BETA in trails")).toBeVisible();
});

test("the keys go from change to change and file to file, but not while typing", async ({
  page,
  sessionsDir,
}, testInfo) => {
  await openDiff(page, sessionsDir, testInfo);
  test.skip(testInfo.project.name !== "Desktop Chrome", "a keyboard; same code on every project");
  await row(page, "src/trails.js").click();
  await expect(code(page).getByText("BETA in trails")).toBeVisible();
  const position = page.locator(".diff-position");
  await expect(position).toHaveText("Change 1 of 2");
  await expect(code(page).locator("[data-current-change]").first()).toBeVisible();

  await page.keyboard.press("n");
  await expect(position).toHaveText("Change 2 of 2");
  await expect(code(page).getByText("more", { exact: true }).first()).toBeInViewport();
  await page.keyboard.press("p");
  await expect(position).toHaveText("Change 1 of 2");

  // Right after scrolling the renderer ignores the mouse until it moves again.
  await expect(async () => {
    await page.mouse.move(5, 5);
    await code(page).getByText("BETA in trails").hover();
    await code(page).locator("button[data-utility-button]").first().click({ force: true, timeout: 500 });
    await expect(code(page).locator("textarea")).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(code(page).locator("textarea")).toBeFocused();
  await page.keyboard.type("njks");
  await expect(code(page).locator("textarea")).toHaveValue("njks");
  await expect(position).toHaveText("Change 1 of 2");
  await expect(page.locator(".diff-files-progress")).toHaveText("0 of 4 seen");
  await expect(page.locator(".diff-finish-draft")).toBeVisible();
  await code(page).getByRole("button", { name: "Cancel" }).click();

  await page.keyboard.press("k");
  await expect(code(page).getByText("TWO in list")).toBeVisible();
});

test("nothing is cut off, and every button is big enough for a finger", async ({
  page,
  sessionsDir,
}, testInfo) => {
  await openDiff(page, sessionsDir, testInfo);
  if (await isPhone(page)) {
    await page.setViewportSize({ width: 320, height: 640 });
    await expect(row(page, "src/trails.js")).toBeVisible();
  }
  const measure = () =>
    page.locator(".diff-frame").evaluate((frame) => ({
      isTooWide: document.documentElement.scrollWidth > innerWidth,
      small: [...frame.querySelectorAll("button")]
        .map((button) => ({ name: button.ariaLabel || button.textContent!.trim(), box: button.getBoundingClientRect() }))
        .filter(({ box }) => box.width && (box.height < 43.5 || box.width < 43.5 || box.right > innerWidth + 0.5))
        .map(({ name }) => name),
    }));
  const isTouch = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
  const check = async () => {
    // Polled, because the window opens a little smaller and grows.
    await expect
      .poll(async () => {
        const { isTooWide, small } = await measure();
        return { isTooWide, small: isTouch ? small : [] };
      })
      .toEqual({ isTooWide: false, small: [] });
  };
  await check();
  await row(page, "src/trails.js").click();
  await expect(code(page).getByText("BETA in trails")).toBeVisible();
  await check();
});

test("a finger gets the size of each change in the list, and no key letters in the menu", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { repo, name } = await openDiff(page, sessionsDir, testInfo);
  const long = "src/ATrailLengthFilterWithAVeryLongNameThatDoesNotFit.svelte";
  writeFileSync(join(repo, long), "line\n".repeat(1200));
  await page.request.post(`/api/diff/reviews?session=${encodeURIComponent(name)}`, {
    data: { file: long, startLine: 1, endLine: 1, side: "new", body: "a comment" },
  });
  await page.reload();
  await expect(row(page, long)).toBeVisible({ timeout: 15000 });
  if (await isPhone(page)) await page.setViewportSize({ width: 320, height: 640 });

  const isTouch = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
  const size = row(page, long).locator(".diff-files-size");
  await expect(size).toHaveText("+1200");
  await expect(size).toBeVisible({ visible: isTouch });
  if (isTouch) {
    // Name, comments, size and letter, one after the other, and the sizes in line.
    // Measured at once, because the window grows while it opens.
    const { edges, otherSize } = await page.locator(".diff-files").evaluate((list, path) => {
      const rowOf = (title: string) =>
        list.querySelector(`.diff-files-open[title="${title}"]`)!.parentElement!;
      const edgesOf = (element: Element) => {
        const { left, right } = element.getBoundingClientRect();
        return { left, right };
      };
      return {
        edges: [".diff-files-name", ".diff-files-comments", ".diff-files-size", ".diff-files-seen"].map(
          (part) => edgesOf(rowOf(path).querySelector(part)!),
        ),
        otherSize: edgesOf(rowOf("src/trails.js").querySelector(".diff-files-size")!),
      };
    }, long);
    for (let i = 1; i < edges.length; i++) {
      expect(edges[i].left).toBeGreaterThanOrEqual(edges[i - 1].right);
    }
    expect(edges[0].right - edges[0].left).toBeGreaterThan(60);
    expect(Math.abs(otherSize.right - edges[2].right)).toBeLessThan(1);
  }

  await row(page, "src/trails.js").click();
  await page.getByRole("button", { name: "More", exact: true }).click();
  await expect(page.locator(".diff-menu kbd").first()).toBeVisible({ visible: !isTouch });
});

test("comments can still be read, deleted and sent after everything was committed", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { repo, name } = await openDiff(page, sessionsDir, testInfo);
  for (const [line, body] of [[1, "first thought"], [2, "second thought"]]) {
    await page.request.post(`/api/diff/reviews?session=${encodeURIComponent(name)}`, {
      data: { file: "src/trails.js", startLine: line, endLine: line, side: "new", body },
    });
  }
  execFileSync("git", ["add", "."], { cwd: repo });
  execFileSync("git", ["commit", "-q", "-m", "all"], { cwd: repo });
  await page.reload();
  await expect(page.getByText("No uncommitted changes")).toBeVisible({ timeout: 15000 });
  await expect(page.getByText("second thought")).toBeVisible();
  await page.getByRole("button", { name: "Delete", exact: true }).first().click();
  await expect(page.getByText("first thought")).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("kept-comments.png") });
  await page.getByRole("button", { name: "Send 1 comment" }).click();
  await expect(page.locator("#pi-chat-message")).toHaveValue(/second thought/);
});

test("a comment box that is scrolled away and back keeps the focus", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { repo } = await openDiff(page, sessionsDir, testInfo);
  test.skip(await isMobileLayout(page), "there the box does not scroll");
  const text = Array.from({ length: 160 }, (_, i) => `line ${i + 1}`);
  writeFileSync(join(repo, "src/long.js"), text.join("\n") + "\n");
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 600 });
  await page.reload();
  await row(page, "src/long.js").click();
  await code(page).getByText("line 5", { exact: true }).hover();
  await code(page).locator("button[data-utility-button]").first().click({ force: true });
  const box = page.getByPlaceholder("Leave a comment…");
  await box.fill("half a thought");
  const progress = page.locator(".diff-files-progress");
  const before = await progress.innerText();

  // Away from the box the letters are no shortcuts: S marks as seen, J goes to the next file.
  await scrollDiff(page, 1500);
  await expect(code(page).getByText("line 80", { exact: true })).toBeVisible();
  await page.keyboard.type("sj");
  await expect(progress).toHaveText(before);
  await expect(row(page, "src/long.js")).toHaveAttribute("aria-current", "true");

  await scrollDiff(page, 0);
  await expect(box).toBeInViewport();
  await expect(box).toBeFocused();
  await page.keyboard.type(" sjn");
  // Safari adds the letters typed out of view only now, and after these.
  await expect(box).toHaveValue(/^half a thought.* sjn/);
  await expect(progress).toHaveText(before);

  // Once the user leaves the box, the keys work again.
  await box.evaluate((el) => (el as HTMLElement).blur());
  await page.keyboard.press("s");
  await expect(progress).not.toHaveText(before);
});

test("unchanged lines can be unfolded, commented on, and used by keyboard", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { repo, name } = await openDiff(page, sessionsDir, testInfo);
  const text = Array.from({ length: 60 }, (_, i) => `line ${i + 1}`);
  const path = "src/long.js";
  writeFileSync(join(repo, path), text.join("\n") + "\n");
  writeFileSync(join(repo, "src/.env"), text.join("\n") + "\n");
  execFileSync("git", ["add", "."], { cwd: repo });
  execFileSync("git", ["commit", "-q", "-m", "long"], { cwd: repo });
  text[9] = "TENTH line";
  text[39] = "FORTIETH line";
  writeFileSync(join(repo, path), text.join("\n") + "\n");
  writeFileSync(join(repo, "src/.env"), text.join("\n") + "\n");
  await page.request.post(`/api/diff/reviews?session=${encodeURIComponent(name)}`, {
    data: { file: path, startLine: 25, endLine: 25, side: "new", body: "between the changes" },
  });
  await page.reload();
  await row(page, path).click();

  const fold = (label: string) => code(page).getByRole("button", { name: label });
  const line = (n: number) => code(page).getByText(`line ${n}`, { exact: true });
  // Before the first change, between them, and after the last one.
  await expect(fold("6 unchanged lines")).toBeVisible();
  await expect(fold("23 unchanged lines")).toBeVisible();
  await expect(fold("17 unchanged lines")).toBeVisible();
  await expect(line(25)).toHaveCount(0);
  // The text is not cut off at the end of the line numbers.
  const isCut = await fold("23 unchanged lines")
    .locator("[data-unmodified-lines]")
    .evaluate((el) => {
      const right = el.closest("[data-separator-wrapper]")!.getBoundingClientRect().right;
      return el.scrollWidth > el.clientWidth || el.getBoundingClientRect().right > right;
    });
  expect(isCut).toBe(false);
  if (await page.evaluate(() => matchMedia("(pointer: coarse)").matches)) {
    expect((await fold("6 unchanged lines").boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  }

  await fold("23 unchanged lines").click();
  await expect(line(25).first()).toBeVisible();
  await expect(code(page).getByText("between the changes")).toBeVisible();
  await expect(fold("23 unchanged lines")).toHaveCount(0);
  await expect(fold("6 unchanged lines")).toBeVisible();

  await fold("6 unchanged lines").focus();
  await page.keyboard.press("Enter");
  await expect(line(1).first()).toBeVisible();
  await expect(page.locator(".diff-codeview")).toBeFocused();

  // The rest of a file that usually holds secrets stays hidden.
  if (await isPhone(page)) await page.getByRole("button", { name: "Back to the list" }).click();
  await row(page, "src/.env").click();
  await fold("23 unchanged lines").click();
  await expect(page.getByText("The other lines of this file cannot be shown.")).toBeVisible();
  await expect(line(25)).toHaveCount(0);
});

test.describe("without service worker", () => {
  // It would answer before page.route() sees the request.
  test.use({ serviceWorkers: "block" });

  test("a file that was edited meanwhile does not unfold", async ({ page, sessionsDir }, testInfo) => {
    const { repo } = await openDiff(page, sessionsDir, testInfo);
    const text = Array.from({ length: 60 }, (_, i) => `line ${i + 1}`);
    const path = "src/long.js";
    const save = () => writeFileSync(join(repo, path), text.join("\n") + "\n");
    save();
    execFileSync("git", ["add", "."], { cwd: repo });
    execFileSync("git", ["commit", "-q", "-m", "long"], { cwd: repo });
    text[9] = "TENTH line";
    text[39] = "FORTIETH line";
    save();
    // The edit comes after the diff of the window and before that of the whole file.
    await page.route(
      (url) => url.pathname === "/api/git/diff" && url.searchParams.has("file"),
      async (route) => {
        text[24] = "EDITED LATER";
        save();
        await route.continue();
      },
    );
    await page.reload();
    await row(page, path).click();
    const fold = code(page).getByRole("button", { name: "23 unchanged lines" });
    await fold.click();
    await expect(page.getByText("This file has changed meanwhile.")).toBeVisible();
    await expect(fold).toBeVisible();
    await expect(code(page).getByText("EDITED LATER")).toHaveCount(0);
  });
});

/** Scrolls through the whole file in small steps, as a finger or a wheel does. */
async function scrollThrough(page: Page, direction: 1 | -1) {
  await page.locator(".diff-codeview").evaluate(async (el, step) => {
    el.dispatchEvent(new PointerEvent("pointerdown"));
    for (let i = 0; i < 200; i++) {
      const before = el.scrollTop;
      el.scrollTop += step * 90;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (el.scrollTop === before) return;
    }
  }, direction);
}

test("the last fold is still there after scrolling", async ({ page, sessionsDir }, testInfo) => {
  const { repo } = await openDiff(page, sessionsDir, testInfo);
  const text = Array.from({ length: 60 }, (_, i) => `line ${i + 1}`);
  const path = "src/long.js";
  writeFileSync(join(repo, path), text.join("\n") + "\n");
  execFileSync("git", ["add", "."], { cwd: repo });
  execFileSync("git", ["commit", "-q", "-m", "long"], { cwd: repo });
  text[9] = "TENTH line";
  text[39] = "FORTIETH line";
  writeFileSync(join(repo, path), text.join("\n") + "\n");
  // Low enough to scroll on every device.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 600 });
  await page.reload();
  await row(page, path).click();
  const fold = (label: string) => code(page).getByRole("button", { name: label });
  await fold("23 unchanged lines").click();
  await expect(fold("23 unchanged lines")).toHaveCount(0);
  await scrollThrough(page, 1);
  await expect(fold("17 unchanged lines")).toBeInViewport();
  await scrollThrough(page, -1);
  await scrollThrough(page, 1);
  await fold("17 unchanged lines").click();
  await expect(fold("17 unchanged lines")).toHaveCount(0);
  await scrollThrough(page, 1);
  await expect(code(page).getByText("line 60", { exact: true }).first()).toBeInViewport();
});

test("a fold takes a press that begins while the view still scrolls", async ({ page, sessionsDir }, testInfo) => {
  const { repo } = await openDiff(page, sessionsDir, testInfo);
  const text = Array.from({ length: 130 }, (_, i) => `line ${i + 1}`);
  writeFileSync(join(repo, "src/long.js"), text.join("\n") + "\n");
  execFileSync("git", ["add", "."], { cwd: repo });
  execFileSync("git", ["commit", "-q", "-m", "long"], { cwd: repo });
  text[64] = "changed";
  writeFileSync(join(repo, "src/long.js"), text.join("\n") + "\n");
  await page.reload();
  await row(page, "src/long.js").click();
  const fold = code(page).getByRole("button", { name: "61 unchanged lines" });
  // The fold after the last change comes with all lines of the file, which draws the others anew.
  await expect(code(page).getByRole("button", { name: "62 unchanged lines" })).toBeVisible();
  await fold.hover();
  await page.mouse.down();
  // The browser tells of the last bit of a scroll after the press.
  await page.locator(".diff-codeview").evaluate(async (el) => {
    el.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await page.mouse.up();
  await expect(fold).toHaveCount(0);
});

test("a comment is still there after scrolling", async ({ page, sessionsDir }, testInfo) => {
  const { repo, name } = await openDiff(page, sessionsDir, testInfo);
  const text = Array.from({ length: 130 }, (_, i) => `line ${i + 1}`);
  writeFileSync(join(repo, "src/long.js"), text.join("\n") + "\n");
  for (const line of [70, 130]) {
    await page.request.post(`/api/diff/reviews?session=${encodeURIComponent(name)}`, {
      data: { file: "src/long.js", startLine: line, endLine: line, side: "new", body: `about ${line}` },
    });
  }
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 600 });
  await page.reload();
  await row(page, "src/long.js").click();
  await expect(code(page).getByText("line 1", { exact: true })).toBeVisible();
  await scrollDiff(page, 99999);
  await expect(code(page).getByText("about 130")).toBeInViewport();
  // Line by line up, from where line 70 is at the bottom until it is no longer drawn.
  // On the way it is once the last line that is kept.
  await scrollDiff(page, 70 * 21 - 500);
  await expect(code(page).getByText("about 70")).toHaveCount(1);
  const lost = await page.locator(".diff-codeview").evaluate(async (el) => {
    const root = el.querySelector("diffs-container")!.shadowRoot!;
    const isDrawn = () => !!root.querySelector('[data-column-number="70"]');
    let lost = 0;
    while (isDrawn() && el.scrollTop > 0) {
      if (!root.querySelector("[data-line-annotation]")) lost++;
      el.scrollTop -= 21;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    return { lost, isDrawn: isDrawn() };
  });
  expect(lost).toEqual({ lost: 0, isDrawn: false });
});
