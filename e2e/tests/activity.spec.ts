import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page, TestInfo } from "@playwright/test";
import { lowDensityInWebKit, REAL_DENSITY } from "../lib/density";
import {
  activitySession,
  bash,
  call,
  expectClosed,
  expectOpen,
  lines,
  openSteps,
  panel,
  steps,
  summaries,
  text,
  thought,
  toggle,
} from "../lib/activity";
import { clickStop, releaseRun } from "../lib/chat";
import { hold } from "../lib/hold";
import { fakeVisualViewport, setVisualViewport } from "../lib/keyboard";
import { startRun } from "../lib/machines";
import { launchServer, reservePort, startServer, stopServerAndWait } from "../lib/server";
import { realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, expect, isMobileLayout, openSessionOutline, test } from "../lib/test";

// The activity view: each run of thoughts and tool calls is one line in the chat,
// and its steps are in the Steps panel. Expected texts are the English wording.

type Session = ReturnType<typeof activitySession>;
const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const FILLER = Array.from({ length: 40 }, (_, i) => `Filler paragraph ${i}.`).join("\n\n");

const write = (sessionsDir: string, testInfo: TestInfo, session: Session) =>
  writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "activity"), session.entries);

async function open(page: Page, id: string, query = "") {
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}${query}`);
  await expect(page.locator("#messages")).toContainText("Initial prompt.");
}

/** One finished run of a thought and two commands, with a text after it. */
function shortRun(cwd?: string) {
  const session = activitySession(cwd);
  const [first, second] = [bash("npm test"), bash("npm run lint")];
  const thinking = session.assistant([thought("Run the checks."), first]);
  const firstResult = session.result(first, "12 tests passed");
  session.assistant([second]);
  session.result(second, "no problems");
  const answer = session.assistant([text("All checks pass.")]);
  return { session, thinking, firstResult, answer };
}

test.describe("the line in the chat", () => {
  test.use(lowDensityInWebKit);
  test("sums up a run, with singular and plural", async ({ page, sessionsDir }, testInfo) => {
    const session = activitySession();
    const many = [
      bash("npm test"),
      call("read", { path: "src/a.ts" }),
      bash("npm run lint"),
      call("read", { path: "src/b.ts" }),
      call("read", { path: "src/a.ts" }),
    ];
    for (const each of many) {
      session.assistant([thought("Next."), each]);
      session.result(each);
    }
    session.assistant([text("First answer.")]);
    const one = bash("ls");
    session.assistant([one]);
    session.result(one);
    session.assistant([text("Second answer.")]);
    await open(page, write(sessionsDir, testInfo, session));

    await expect(summaries(page)).toHaveText([
      "Ran 2 commands, read 2 files · 10 steps",
      "Ran 1 command · 1 step",
    ]);
    // The steps themselves are not in the chat.
    await expect(page.locator("#messages .tool-execution, #messages .thinking-block")).toHaveCount(0);
  });

  test("text between calls ends a run, and keeps its entry", async ({ page, sessionsDir }, testInfo) => {
    const session = activitySession();
    const [first, second] = [bash("npm test"), bash("npm run build")];
    const onlySteps = session.assistant([first]);
    session.result(first);
    const withText = session.assistant([text("Now the build."), second]);
    session.result(second);
    await open(page, write(sessionsDir, testInfo, session));

    await expect(summaries(page)).toHaveText(["Ran 1 command · 1 step", "Ran 1 command · 1 step"]);
    await expect(page.locator(`#entry-${withText}`)).toHaveText(/Now the build\./);
    await expect(page.locator(`#entry-${onlySteps}`)).toHaveCount(0);
    const tops = await page.evaluate((id) => {
      const top = (el: Element) => el.getBoundingClientRect().top;
      const [before, after] = [...document.querySelectorAll("#messages .activity-line")].map(top);
      return [before, top(document.getElementById(`entry-${id}`)!), after];
    }, withText);
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
  });

  test("tells failed, cancelled and interrupted calls apart", async ({ page, sessionsDir }, testInfo) => {
    const session = activitySession();
    const [failed, cancelled, lost] = [bash("npm test"), bash("sleep 60"), bash("npm start")];
    session.assistant([failed]);
    session.result(failed, "1 test failed\n\nCommand exited with code 2", { isError: true });
    session.assistant([cancelled]);
    session.result(cancelled, "Command aborted", { isError: true });
    session.assistant([lost]);
    session.user("Are you still there?");
    await open(page, write(sessionsDir, testInfo, session));

    await expect(summaries(page)).toHaveText("Ran 3 commands · 3 steps · 2 failed");
    await expect(page.locator(".activity-failed")).toHaveText("2 failed");
    await openSteps(page);
    for (const [index, status, label] of [
      [0, "failed", "exit 2"],
      [1, "cancelled", "cancelled"],
      [2, "interrupted", "interrupted"],
    ] as const) {
      await expect(steps(page).nth(index)).toHaveAttribute("data-status", status);
      await expect(steps(page).nth(index).locator(".step-failure")).toHaveText(label);
    }
  });

  test("names thoughts alone, and tools it does not know", async ({ page, sessionsDir }, testInfo) => {
    const session = activitySession();
    session.assistant([thought("Only a thought."), text("An answer.")]);
    for (let i = 0; i < 3; i++) {
      const fetched = call("web_fetch", { url: `https://example.com/${i}` });
      session.assistant([fetched]);
      session.result(fetched, `page ${i}`);
    }
    await open(page, write(sessionsDir, testInfo, session));

    await expect(summaries(page)).toHaveText(["Thought", "Used web_fetch 3 times · 3 steps"]);
    await openSteps(page, lines(page).nth(1));
    await toggle(steps(page).first()).click();
    await expect(steps(page).first().locator(".step-body")).toContainText("https://example.com/0");
    await expect(steps(page).first().locator(".step-body")).toContainText("page 0");
  });

  test("a question stays in the chat and ends the run", async ({ page, sessionsDir }, testInfo) => {
    const session = activitySession();
    const [before, after] = [bash("ls"), bash("pwd")];
    const question = call("ask_user_question", {
      questions: [{ question: "Which colour?", options: [{ label: "Red" }, { label: "Blue" }] }],
    });
    session.assistant([before]);
    session.result(before);
    session.assistant([question]);
    session.result(question, "Blue");
    session.assistant([after]);
    session.result(after);
    await open(page, write(sessionsDir, testInfo, session));

    await expect(page.locator("#messages .ask-question-tool")).toBeVisible();
    await expect(page.locator("#messages .ask-question-tool")).toContainText("Which colour?");
    await expect(summaries(page)).toHaveText(["Ran 1 command · 1 step", "Ran 1 command · 1 step"]);
  });
});

test.describe("the Steps panel", () => {
  test.use(lowDensityInWebKit);
  test("opens and closes with the mouse, where the layout has it", async ({ page, sessionsDir }, testInfo) => {
    const { session } = shortRun();
    await open(page, write(sessionsDir, testInfo, session));
    await expectClosed(page);
    await openSteps(page);
    await expect(steps(page)).toHaveCount(3);

    if (await isMobileLayout(page)) {
      await expect(page.locator("#right-tab-steps")).toHaveCount(0);
      await page.locator(".steps-sheet-panel .pi-sheet-close-x").click();
    } else {
      await expect(page.locator(".steps-sheet-panel")).toHaveCount(0);
      await expect(page.locator("#right-tab-steps")).toHaveAttribute("aria-selected", "true");
      await lines(page).first().click();
    }
    await expectClosed(page);
  });

  test("works with the keyboard", async ({ page, sessionsDir }, testInfo) => {
    const { session } = shortRun();
    await open(page, write(sessionsDir, testInfo, session));
    const line = lines(page).first();
    await line.focus();
    await page.keyboard.press("Enter");
    await expectOpen(page, line);

    const step = toggle(steps(page).first());
    await step.focus();
    await page.keyboard.press("Space");
    await expect(step).toHaveAttribute("aria-expanded", "true");
    await expect(steps(page).first().locator(".step-body")).toContainText("Run the checks.");
    await page.keyboard.press("Enter");
    await expect(step).toHaveAttribute("aria-expanded", "false");
    await expect(steps(page).first().locator(".step-body")).toHaveCount(0);

    if (await isMobileLayout(page)) {
      await page.keyboard.press("Escape");
      await expectClosed(page);
      await expect(line).toBeFocused();
    } else {
      await line.focus();
      await page.keyboard.press("Space");
      await expectClosed(page);
    }
  });

  test("shows long output on demand, and copies all of it", async ({ page, sessionsDir }, testInfo) => {
    const output = Array.from({ length: 300 }, (_, i) => `output line ${i}`).join("\n");
    const session = activitySession();
    const long = bash("npm run report");
    session.assistant([long]);
    session.result(long, output);
    await page.addInitScript(() => {
      const copied: string[] = [];
      Object.assign(window, { copied });
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (value: string) => void copied.push(value) },
      });
    });
    await open(page, write(sessionsDir, testInfo, session));
    await openSteps(page);
    await toggle(steps(page).first()).click();

    const body = steps(page).first().locator(".step-body");
    const code = body.locator(".step-code").last();
    const height = () => code.evaluate((el) => el.getBoundingClientRect().height);
    const clipped = await height();
    await expect(body.locator(".step-show-all")).toHaveText("Show all 300 lines");
    await body.locator(".step-show-all").click();
    await expect.poll(height).toBeGreaterThan(clipped * 3);
    await expect(code).toContainText("output line 299");

    await body.locator(".step-copy").last().click();
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { copied: string[] }).copied))
      .toEqual([output]);
  });

  test("shows HTML in the output as text", async ({ page, sessionsDir }, testInfo) => {
    const html = `<img src="/nope" onerror="window.pwned = true"><b class="injected">bold</b>`;
    const session = activitySession();
    const calls = [bash(html), call("web_fetch", { url: html })];
    for (const each of calls) {
      session.assistant([thought(html), each]);
      session.result(each, html);
    }
    await open(page, write(sessionsDir, testInfo, session));
    await openSteps(page);
    for (let i = 0; i < 4; i++) {
      await toggle(steps(page).nth(i)).click();
      await expect(steps(page).nth(i).locator(".step-body")).toContainText('<b class="injected">');
    }
    await expect(page.locator(".injected, img[src='/nope']")).toHaveCount(0);
    expect(await page.evaluate(() => "pwned" in window)).toBe(false);
  });

  test("shows a diff and an image", { tag: REAL_DENSITY }, async ({ page, sessionsDir }, testInfo) => {
    const session = activitySession();
    const edit = call("edit", { path: "src/a.ts", edits: [{ oldText: "old", newText: "new" }] });
    const read = call("read", { path: "docs/dot.png" });
    session.assistant([edit]);
    session.result(edit, "Replaced 1 block.", { details: { diff: "-1 old\n+1 new\n 2 same" } });
    session.assistant([read]);
    session.result(read, [text("Read image file"), { type: "image", data: PNG, mimeType: "image/png" }]);
    await open(page, write(sessionsDir, testInfo, session));
    await openSteps(page);

    await toggle(steps(page).nth(0)).click();
    await expect(steps(page).nth(0).locator(".diff-added")).toHaveText(/\+1 new/);
    await expect(steps(page).nth(0).locator(".diff-removed")).toHaveText(/-1 old/);
    await toggle(steps(page).nth(1)).click();
    const image = steps(page).nth(1).locator(".step-image");
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1);
  });

  test("a line and its steps show that they have images", { tag: REAL_DENSITY }, async ({ page, sessionsDir }, testInfo) => {
    const image = { type: "image", data: PNG, mimeType: "image/png" };
    const session = activitySession();
    const [first, plain, second] = [
      call("read", { path: "docs/a-screenshot-with-a-rather-long-name-of-the-settings-page.png" }),
      bash("npm test"),
      call("read", { path: "docs/two.png" }),
    ];
    session.assistant([thought("Look at the pictures."), first, plain, second]);
    session.result(first, [text("Read image file"), image], { durationMs: 1200 });
    session.result(plain, "Command exited with code 2", { isError: true });
    session.result(second, [image, image]);
    session.assistant([text("Looked at them.")]);
    const other = bash("npm run lint");
    session.assistant([other]);
    session.result(other);
    await open(page, write(sessionsDir, testInfo, session));

    const line = lines(page).first();
    await expect(line.getByRole("img", { name: "3 images", exact: true })).toBeVisible();
    await expect(line).toHaveAccessibleName(/^Read 2 files, ran 1 command\s· 4 steps\s+3 images\s*· 1 failed/);
    await expect(lines(page).nth(1).locator(".activity-images")).toHaveCount(0);

    await openSteps(page);
    await expect(panel(page).locator(".step-images")).toHaveCount(2);
    await expect(toggle(steps(page).nth(1)).getByRole("img", { name: "1 image", exact: true })).toBeVisible();
    await expect(toggle(steps(page).nth(3)).getByRole("img", { name: "2 images", exact: true })).toBeVisible();
    // The long name gives way to the icon.
    const isInside = await steps(page).nth(1).locator(".step-toggle").evaluate((el) => {
      const [outer, icon, title] = [el, el.querySelector(".step-images")!, el.querySelector(".step-title")!].map(
        (each) => each.getBoundingClientRect(),
      );
      return title.right <= icon.left && icon.right <= outer.right && el.scrollWidth <= el.clientWidth;
    });
    expect(isInside).toBe(true);
    await toggle(steps(page).nth(3)).click();
    await expect(steps(page).nth(3).locator(".step-image")).toHaveCount(2);
  });

  test("Escape closes a zoomed image, not the panel", { tag: REAL_DENSITY }, async ({ page, sessionsDir }, testInfo) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="teal"/></svg>';
    const session = activitySession();
    const read = call("read", { path: "docs/box.svg" });
    session.assistant([read]);
    session.result(read, [{ type: "image", data: Buffer.from(svg).toString("base64"), mimeType: "image/svg+xml" }]);
    await open(page, write(sessionsDir, testInfo, session));
    await openSteps(page);
    await toggle(steps(page).first()).click();
    await steps(page).first().locator(".step-image").click();
    const zoomed = page.locator("#image-modal");
    await expect(zoomed).toHaveClass(/open/);
    // Above the sheet, not behind it.
    await expect
      .poll(() =>
        page.evaluate(() =>
          Boolean(document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("#image-modal")),
        ),
      )
      .toBe(true);
    await page.keyboard.press("Escape");
    await expect(zoomed).not.toHaveClass(/open/);
    // Longer than the sheet's closing animation.
    await page.waitForTimeout(500);
    await expectOpen(page, lines(page).first());
    await expect(steps(page).first().locator(".step-body")).toBeVisible();
  });

  test("has label, fork and copy-link buttons in a step", async ({ page, sessionsDir }, testInfo) => {
    const { session, thinking } = shortRun(realWorkingDir());
    await page.addInitScript(() => {
      const copied: string[] = [];
      Object.assign(window, { copied });
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (value: string) => void copied.push(value) },
      });
    });
    const id = write(sessionsDir, testInfo, session);
    await open(page, id);
    await openSteps(page);
    await toggle(steps(page).first()).click();
    const actions = steps(page).first().locator(".step-actions");

    await actions.locator(".copy-link-btn").click();
    const copied = () => page.evaluate(() => (window as unknown as { copied: string[] }).copied);
    await expect.poll(copied).toHaveLength(1);
    const link = new URL((await copied())[0]);
    expect(link.searchParams.get("id")).toBe(id);
    expect(link.searchParams.get("targetId")).toBe(thinking);

    const labelled = page.waitForRequest((request) => request.url().includes("/api/label-session"));
    await actions.locator(".label-btn").click();
    await page.locator("#label-modal-input").fill("Checks");
    await page.locator(".label-modal-save").click();
    expect((await labelled).postDataJSON()).toEqual({ entryId: thinking, label: "Checks" });

    const forked = page.waitForRequest((request) => request.url().includes("/api/fork-session"));
    await actions.locator(".fork-btn").click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Fork", exact: true }).click();
    expect((await forked).postDataJSON()).toEqual({ entryId: thinking });
    await expect(page).not.toHaveURL(new RegExp(encodeURIComponent(id)));
  });
});

test.describe("ways to a hidden step", () => {
  test.use(lowDensityInWebKit);
  function longSession() {
    const run = shortRun();
    run.session.assistant([text(FILLER)]);
    return run;
  }
  const expectAtStep = async (page: Page, index: number) => {
    const line = lines(page).first();
    await expectOpen(page, line);
    await expect(toggle(steps(page).nth(index))).toHaveAttribute("aria-expanded", "true");
    await expect(steps(page).nth(index)).toBeInViewport();
    // On a phone the sheet covers the chat, but the line is scrolled to behind it.
    await expect(line).toBeInViewport();
  };

  test("a link to it opens the panel there", async ({ page, sessionsDir }, testInfo) => {
    const { session, firstResult } = longSession();
    const id = write(sessionsDir, testInfo, session);
    await open(page, id, `&leafId=${session.lastId()}&targetId=${firstResult}`);
    await expectAtStep(page, 1);
    await expect(steps(page).nth(1).locator(".step-body")).toContainText("12 tests passed");
  });

  test("a copied link to the second call of a message opens that step", async ({ page, sessionsDir }, testInfo) => {
    const session = activitySession();
    const [first, second] = [bash("npm test"), bash("npm run lint")];
    session.assistant([thought("Both at once."), first, second]);
    session.result(first, "12 tests passed");
    session.result(second, "no problems");
    session.assistant([text(FILLER)]);
    await page.addInitScript(() => {
      const copied: string[] = [];
      Object.assign(window, { copied });
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (value: string) => void copied.push(value) },
      });
    });
    await open(page, write(sessionsDir, testInfo, session));
    await openSteps(page);
    await toggle(steps(page).nth(2)).click();
    await steps(page).nth(2).locator(".step-actions .copy-link-btn").click();
    const copied = () => page.evaluate(() => (window as unknown as { copied: string[] }).copied);
    await expect.poll(copied).toHaveLength(1);

    await page.goto((await copied())[0]);
    await expectAtStep(page, 2);
    await expect(steps(page).nth(2).locator(".step-body")).toContainText("no problems");
    await expect(panel(page).locator('.step-toggle[aria-expanded="true"]')).toHaveCount(1);
  });

  test("a click in the outline opens the panel there", async ({ page, sessionsDir }, testInfo) => {
    const { session, firstResult } = longSession();
    await open(page, write(sessionsDir, testInfo, session));
    await expectClosed(page);
    if (await isMobileLayout(page)) {
      await page.locator("#tree-toggle").dispatchEvent("click");
      await expect(page.locator("#sidebar")).toHaveClass(/open/);
    }
    await openSessionOutline(page);
    await page.locator(`#tree-container .tree-node[data-id="${firstResult}"]`).click();
    await expectAtStep(page, 1);
  });

  test("a note on it opens the panel there", async ({ page, sessionsDir }, testInfo) => {
    const { session, firstResult } = longSession();
    const id = write(sessionsDir, testInfo, session);
    const saved = await page.request.post(`/api/annotations?session=${encodeURIComponent(id)}`, {
      data: {
        anchorId: `entry-${firstResult}`,
        startOffset: 0,
        endOffset: 15,
        kind: "comment",
        text: "check this",
        original: "12 tests passed",
      },
    });
    expect(saved.ok(), await saved.text()).toBe(true);
    await open(page, id);
    await expect(page.locator("#annotation-tab-count")).toHaveText("1");
    await page.locator("#toggle-right-sidebar-btn").click();
    await page.locator("#right-tab-notes").click();
    await page.locator(".annotation-item .annotation-note").click();
    await expectAtStep(page, 1);
  });
});

test("loading earlier messages does not open the panel", async ({ page, sessionsDir }, testInfo) => {
  // The server sends the last 50 entries of more than 100 (lib/server.ts).
  const session = activitySession();
  for (let i = 0; i < 80; i++) {
    const each = bash(`echo ${i}`);
    session.assistant([each]);
    session.result(each, `${i}`);
  }
  session.assistant([text("Done with all of them.")]);
  const id = write(sessionsDir, testInfo, session);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#messages")).toContainText("Done with all of them.");
  await expect(summaries(page)).not.toHaveText("Ran 80 commands · 80 steps");

  await page.locator("#load-earlier-banner .load-earlier-button").click();
  await expect(summaries(page)).toHaveText("Ran 80 commands · 80 steps", { timeout: 15000 });
  await expect(page.locator("#load-earlier-banner")).toHaveCount(0);
  await expectClosed(page);
});

test("a line shows images of earlier steps once those are loaded", async ({ page, sessionsDir }, testInfo) => {
  const session = activitySession();
  const read = call("read", { path: "docs/dot.png" });
  session.assistant([read]);
  session.result(read, [{ type: "image", data: PNG, mimeType: "image/png" }]);
  for (let i = 0; i < 80; i++) {
    const each = bash(`echo ${i}`);
    session.assistant([each]);
    session.result(each, `${i}`);
  }
  session.assistant([text("Done with all of them.")]);
  const id = write(sessionsDir, testInfo, session);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#messages")).toContainText("Done with all of them.");
  await expect(page.locator(".activity-images")).toHaveCount(0);

  await page.locator("#load-earlier-banner .load-earlier-button").click();
  await expect(lines(page).getByRole("img", { name: "1 image", exact: true })).toBeVisible({ timeout: 15000 });
});

test.describe("a live run", () => {
  test.use(lowDensityInWebKit);
  async function start(page: Page, sessionsDir: string, testInfo: TestInfo, prompt: string) {
    const id = write(sessionsDir, testInfo, activitySession(realWorkingDir()));
    await open(page, id);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
    await page.locator("#pi-chat-message").fill(prompt);
    await page.locator("#pi-chat-send").click();
    return id;
  }
  const live = (page: Page) => page.locator("#messages .activity[data-live]");

  test("shows the current step and a timer, then the summary", async ({ page, sessionsDir }, testInfo) => {
    const id = await start(page, sessionsDir, testInfo, "Do it [[tools:2:held]]");
    await expect(live(page).locator(".activity-summary")).toHaveText("Running npm run step-1", { timeout: 15000 });
    await expect(live(page).locator(".activity-thought")).toHaveText("Thought 1 about Do it");
    const time = live(page).locator(".activity-time");
    await expect(time).toHaveText(/^\d+s$/);
    const shown = await time.textContent();
    await expect(time).not.toHaveText(shown!, { timeout: 5000 });

    releaseRun(id);
    await expect(live(page).locator(".activity-summary")).toHaveText("Reading part-2.js", { timeout: 15000 });
    await expect(live(page).locator(".activity-thought")).toHaveText("Thought 2 about Do it");
    releaseRun(id);
    await expect(summaries(page)).toHaveText("Ran 1 command, read 1 file · 4 steps", { timeout: 15000 });
    await expect(live(page)).toHaveCount(0);
    await expect(page.locator(".activity-thought")).toHaveCount(0);
    await expect(page.locator("#messages")).toContainText("Stub reply: Do it");
  });

  test("the open panel grows with it", async ({ page, sessionsDir }, testInfo) => {
    const id = await start(page, sessionsDir, testInfo, "Do it [[tools:3:held]]");
    await expect(live(page)).toBeVisible({ timeout: 15000 });
    await openSteps(page);
    await expect(steps(page)).toHaveCount(2);
    await expect(steps(page).nth(1)).toHaveAttribute("data-status", "running");
    await toggle(steps(page).nth(1)).click();

    releaseRun(id);
    await expect(steps(page)).toHaveCount(4, { timeout: 15000 });
    await expect(steps(page).nth(1)).toHaveAttribute("data-status", "done");
    // Still expanded, and now with its output.
    await expect(steps(page).nth(1).locator(".step-body")).toContainText("Output of step 1");
    releaseRun(id);
    await expect(steps(page)).toHaveCount(6, { timeout: 15000 });
    releaseRun(id);
    await expect(live(page)).toHaveCount(0, { timeout: 15000 });
    await expectOpen(page, lines(page).first());
    await expect(panel(page).locator('.step:not([data-status="done"])')).toHaveCount(0);
  });

  test("shows an image as soon as it arrives", { tag: REAL_DENSITY }, async ({ page, sessionsDir }, testInfo) => {
    const id = await start(page, sessionsDir, testInfo, "Do it [[tools:3:held:image]]");
    await expect(live(page).locator(".activity-summary")).toHaveText("Running npm run step-1", { timeout: 15000 });
    releaseRun(id);
    await expect(live(page).locator(".activity-summary")).toHaveText("Reading part-2.js", { timeout: 15000 });
    await expect(page.locator(".activity-images")).toHaveCount(0);
    releaseRun(id);
    await expect(live(page).locator(".activity-summary")).toHaveText("Editing part-3.js", { timeout: 15000 });
    await expect(live(page).getByRole("img", { name: "1 image", exact: true })).toBeVisible();
    releaseRun(id);
    await expect(live(page)).toHaveCount(0, { timeout: 15000 });
    await expect(lines(page).getByRole("img", { name: "1 image", exact: true })).toBeVisible();
  });

  test("cancelling it leaves nothing running", async ({ page, sessionsDir }, testInfo) => {
    await start(page, sessionsDir, testInfo, "Do it [[tools:2:held]]");
    await expect(live(page)).toBeVisible({ timeout: 15000 });
    await clickStop(page);
    await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 15000 });
    await expect(live(page)).toHaveCount(0);
    await openSteps(page);
    await expect(steps(page)).toHaveCount(2);
    await expect(panel(page).locator('[data-status="running"], [data-status="waiting"]')).toHaveCount(0);
  });

  test("a steered message leaves it live, and the steps after it get their own line", async ({ page, sessionsDir }, testInfo) => {
    const id = await start(page, sessionsDir, testInfo, "Do it [[tools:2:held]]");
    const summary = live(page).locator(".activity-summary");
    await expect(summary).toHaveText("Running npm run step-1", { timeout: 15000 });

    const accepted = page.waitForResponse(
      (response) => new URL(response.url()).pathname === "/api/chat" && response.request().method() === "POST",
    );
    await page.locator("#pi-chat-message").fill("Also check the docs");
    await page.locator("#pi-chat-message").press("Control+Enter");
    expect((await accepted).ok()).toBe(true);
    await expect(page.locator("#messages")).toContainText("Also check the docs");
    // Longer than the page waits before it calls an ended run over.
    await page.waitForTimeout(2000);
    await expect(live(page)).toHaveCount(1);
    await expect(summary).toHaveText("Running npm run step-1");

    releaseRun(id);
    await expect(summaries(page)).toHaveText(["Ran 1 command · 2 steps", "Reading part-2.js"], { timeout: 15000 });
    await expect(live(page)).toHaveCount(1);
    await expect(summary).toHaveText("Reading part-2.js");
    releaseRun(id);
    await expect(summaries(page)).toHaveText(["Ran 1 command · 2 steps", "Read 1 file · 2 steps"], { timeout: 15000 });
    await expect(live(page)).toHaveCount(0);
  });

  test("the panel follows new steps at its end, and stays put when scrolled up", { tag: REAL_DENSITY }, async ({ page, sessionsDir }, testInfo) => {
    // Low enough that a few steps fill the panel.
    await page.setViewportSize({ width: page.viewportSize()!.width, height: 500 });
    const id = await start(page, sessionsDir, testInfo, "Do it [[tools:12:held]]");
    await expect(live(page)).toBeVisible({ timeout: 15000 });
    await openSteps(page);
    const finishCall = async (n: number) => {
      releaseRun(id);
      await expect(steps(page)).toHaveCount(2 * n + 2, { timeout: 15000 });
    };
    for (let n = 1; n <= 9; n++) await finishCall(n);
    expect(await panel(page).evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(150);
    await expect(steps(page).last()).toBeInViewport();

    const place = () =>
      panel(page).evaluate((el) => ({
        scrollTop: el.scrollTop,
        fourth: Math.round(el.querySelectorAll(".step")[3].getBoundingClientRect().top),
      }));
    await panel(page).evaluate(async (el) => {
      el.scrollTop = 60;
      for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    const reading = await place();
    expect(reading.scrollTop).toBe(60);
    await finishCall(10);
    expect(await place()).toEqual(reading);
    await finishCall(11);
    expect(await place()).toEqual(reading);
    releaseRun(id);
    await expect(live(page)).toHaveCount(0, { timeout: 15000 });
    expect(await place()).toEqual(reading);
  });

  test.describe("with a slow or lost connection", () => {
    // On WebKit the service worker hides requests from page.route().
    test.use({ serviceWorkers: "block" });

    test("never shows a call as failed while its result is on the way", async ({ page, sessionsDir }, testInfo) => {
      const id = await start(page, sessionsDir, testInfo, "Do it [[tools:1:held]]");
      await expect(live(page).locator(".activity-summary")).toHaveText("Running npm run step-1", { timeout: 15000 });
      await page.evaluate(() => {
        const shown: string[] = [];
        Object.assign(window, { shownLines: shown });
        const messages = document.getElementById("messages")!;
        const note = () => {
          const text = messages.querySelector(".activity-summary")?.textContent ?? "(no line)";
          const line = text.replace(/\s+/g, " ").trim();
          if (shown.at(-1) !== line) shown.push(line);
        };
        note();
        new MutationObserver(note).observe(messages, { childList: true, subtree: true, characterData: true });
      });
      const reload = await hold(page, (request) => new URL(request.url()).pathname === "/api/session");
      releaseRun(id);
      await reload.arrived;
      await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 15000 });
      // Several status polls later the result has still not come.
      await page.waitForTimeout(4000);
      await expect(summaries(page)).toHaveText("Running npm run step-1");
      await reload.release();
      await expect(summaries(page)).toHaveText("Ran 1 command · 2 steps", { timeout: 15000 });
      const shown = await page.evaluate(() => (window as unknown as { shownLines: string[] }).shownLines);
      expect(shown).toEqual(["Running npm run step-1", "Ran 1 command · 2 steps"]);
    });

    test("claims nothing is running, and catches up afterwards", async ({ page, sessionsDir }, testInfo) => {
      await page.addInitScript(() => {
        const streams: EventSource[] = [];
        window.EventSource = class extends EventSource {
          constructor(url: string | URL, init?: EventSourceInit) {
            super(url, init);
            streams.push(this);
          }
        };
        Object.assign(window, { dropStreams: () => streams.forEach((stream) => stream.close()) });
      });
      const id = await start(page, sessionsDir, testInfo, "Do it [[tools:2:held]]");
      await expect(live(page).locator(".activity-summary")).toHaveText("Running npm run step-1", { timeout: 15000 });
      await openSteps(page);
      await expect(steps(page).nth(1)).toHaveAttribute("data-status", "running");

      const isApi = (url: URL) => url.pathname.startsWith("/api/");
      await page.route(isApi, (route) => route.abort());
      await page.evaluate(() => (window as unknown as { dropStreams: () => void }).dropStreams());
      await expect(live(page)).toHaveCount(0, { timeout: 15000 });
      await expect(steps(page).nth(1)).toHaveAttribute("data-status", "waiting");

      // The run goes on meanwhile, and ends.
      const file = join(sessionsDir, "--home-user-demo-project--", id);
      releaseRun(id);
      await expect.poll(() => readFileSync(file, "utf8")).toContain("Output of step 1");
      releaseRun(id);
      await expect.poll(() => readFileSync(file, "utf8")).toContain("Stub reply: Do it");
      await expect(steps(page)).toHaveCount(2);

      await page.unroute(isApi);
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      await expect(steps(page)).toHaveCount(4, { timeout: 15000 });
      await expect(summaries(page)).toHaveText("Ran 1 command, read 1 file · 4 steps");
      await expect(panel(page).locator('.step:not([data-status="done"])')).toHaveCount(0);
      await expect(live(page)).toHaveCount(0);
      await expect(page.locator("#messages")).toContainText("Stub reply: Do it");
    });
  });

  test("shows no moving indicator with reduced motion", async ({ page, sessionsDir }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await start(page, sessionsDir, testInfo, "Do it [[tools:1:held]]");
    await expect(live(page)).toBeVisible({ timeout: 15000 });
    const changes = await live(page).evaluate(async (el) => {
      const time = el.querySelector(".activity-time")!;
      let count = 0;
      const observer = new MutationObserver((records) => {
        count += records.filter(({ target }) => !time.contains(target)).length;
      });
      observer.observe(el, { childList: true, subtree: true, characterData: true, attributes: true });
      await new Promise((resolve) => setTimeout(resolve, 1000));
      observer.disconnect();
      const moving = el.getAnimations({ subtree: true }).filter((a) => a.playState === "running");
      return count + moving.length;
    });
    expect(changes).toBe(0);
  });
});

test.describe("the reading position", () => {
  /** Runs and texts in turn, long enough to scroll. */
  function longSession() {
    const session = activitySession();
    const texts: string[] = [];
    for (let i = 0; i < 20; i++) {
      const each = bash(`echo ${i}`);
      session.assistant([thought(`Thought ${i}. ${"More words. ".repeat(60)}`), each]);
      session.result(each, `${i}`);
      texts.push(session.assistant([text(`Answer ${i}. ${"More words. ".repeat(60)}`)]));
    }
    return { session, texts };
  }
  const topOf = (page: Page, entryId: string) =>
    page.evaluate((id) => {
      const top = (el: Element) => el.getBoundingClientRect().top;
      return Math.round(top(document.getElementById(`entry-${id}`)!) - top(document.getElementById("content")!));
    }, entryId);
  const readAt = async (page: Page, entryId: string) => {
    const distance = await topOf(page, entryId);
    await page.locator("#content").evaluate(async (el, by) => {
      el.scrollTop += by + 20;
      // The page notes the place in the frame after the scroll event.
      for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
    }, distance);
    expect(await topOf(page, entryId)).toBe(-20);
  };
  const expectAt = (page: Page, entryId: string) =>
    expect.poll(async () => Math.abs((await topOf(page, entryId)) + 20)).toBeLessThanOrEqual(2);
  const atBottom = (page: Page) =>
    expect
      .poll(() => page.locator("#content").evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight))
      .toBeLessThan(5);

  test("is kept when another session was shown", async ({ page, sessionsDir }, testInfo) => {
    const { session, texts } = longSession();
    const id = write(sessionsDir, testInfo, session);
    const other = write(sessionsDir, testInfo, shortRun().session);
    await open(page, id);
    await atBottom(page);
    await readAt(page, texts[8]);
    const go = (to: string) =>
      page.evaluate((target) => history.pushState({}, "", target), `/session?id=${encodeURIComponent(to)}`);
    await go(other);
    await expect(page.locator("#messages")).toContainText("All checks pass.");
    await go(id);
    await expect(page.locator(`#entry-${texts[8]}`)).toBeVisible();
    await expectAt(page, texts[8]);
  });

  test("is kept when the view is switched off with the key, and on again", async ({ page, sessionsDir }, testInfo) => {
    const { session, texts } = longSession();
    await open(page, write(sessionsDir, testInfo, session));
    await atBottom(page);
    await readAt(page, texts[8]);
    await page.keyboard.press("a");
    await expect(page.locator("#messages .tool-execution")).toHaveCount(20);
    await expect(lines(page)).toHaveCount(0);
    await expectAt(page, texts[8]);
    await page.keyboard.press("a");
    await expect(lines(page)).toHaveCount(20);
    await expect(page.locator("#messages .tool-execution")).toHaveCount(0);
    await expectAt(page, texts[8]);
  });
});

test.describe("beside other things on the page", () => {
  test("the open panel moves between sheet and tab when an iPad is rotated", async ({ page, sessionsDir }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("iPad"), "only an iPad crosses the breakpoint when rotated");
    const { session } = shortRun();
    const id = write(sessionsDir, testInfo, session);
    await open(page, id);
    await openSteps(page);
    await toggle(steps(page).nth(1)).click();
    const rotate = async () => {
      const wasMobile = await isMobileLayout(page);
      const { width, height } = page.viewportSize()!;
      await page.setViewportSize({ width: height, height: width });
      await expect.poll(() => isMobileLayout(page)).toBe(!wasMobile);
    };

    for (let i = 0; i < 3; i++) {
      await rotate();
      // The old place goes: a sheet once its closing animation is over.
      const oldPlace = (await isMobileLayout(page)) ? "#right-pane-steps" : ".steps-sheet-panel";
      await expect(page.locator(oldPlace)).toHaveCount(0);
      await expectOpen(page, lines(page).first());
      await expect(steps(page).nth(1).locator(".step-body")).toContainText("12 tests passed");
      await expect(page).toHaveURL(new RegExp(encodeURIComponent(id)));
      // Text in the panel can still be commented on.
      await steps(page).nth(1).locator(".step-code").last().evaluate((el) => {
        getSelection()!.selectAllChildren(el);
        document.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
      });
      await expect(page.locator(".annotation-popover")).toBeVisible();
      await page.evaluate(() => getSelection()!.removeAllRanges());
      await expect(page.locator(".annotation-popover")).toBeHidden();
    }
    if (await isMobileLayout(page)) await rotate();
    // As a tab, nothing of the sheet may be left over the page.
    await expect(page.locator(".pi-sheet-backdrop")).toHaveCount(0);
    await lines(page).first().click();
    await expectClosed(page);
    await rotate();
    await expectClosed(page);
    await openSteps(page);
  });

  test("the panel stays above the on-screen keyboard", async ({ page, sessionsDir }, testInfo) => {
    test.skip(
      testInfo.project.name === "Desktop Firefox",
      "no Firefox with an overlaying keyboard: iOS browsers are all WebKit",
    );
    const session = activitySession(realWorkingDir());
    for (let i = 0; i < 40; i++) {
      const each = bash(`echo ${i}`);
      session.assistant([each]);
      session.result(each, `${i}`);
    }
    await fakeVisualViewport(page);
    await open(page, write(sessionsDir, testInfo, session));
    await openSteps(page);
    const height = Math.round((await page.evaluate(() => document.documentElement.clientHeight)) * 0.47);
    await setVisualViewport(page, { height });
    // The last step can be scrolled to where the keyboard does not cover it.
    await expect(async () => {
      await panel(page).evaluate((el) => (el.scrollTop = el.scrollHeight));
      const box = (await steps(page).last().boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
    }).toPass({ timeout: 5000 });
  });

  test("the panel and the btw window can be used together", async ({ page, sessionsDir }, testInfo) => {
    const { session } = shortRun(realWorkingDir());
    await open(page, write(sessionsDir, testInfo, session));
    test.skip(await isMobileLayout(page), "btw window is desktop-oriented; the sheet is modal");
    // First the steps: the btw window floats over the chat and can cover the line.
    await openSteps(page);
    await page.locator("#pi-btw-button").click();
    const btw = page.locator(".pi-btw-window");
    await expect(btw).toBeVisible();
    // A click that lands elsewhere fails, so neither covers the other's controls.
    await toggle(steps(page).first()).click();
    await expect(steps(page).first().locator(".step-body")).toBeVisible();
    await btw.locator("#pi-btw-input").click();
    await expect(btw.locator("#pi-btw-input")).toBeFocused();
    await expectOpen(page, lines(page).first());
    await btw.locator(".pi-btw-close").click();
    await expect(btw).toBeHidden();
    await expectOpen(page, lines(page).first());
  });
});

test("a run of another pi-web on the same files is never called failed", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "Desktop Chrome", "about what the server knows, not the browser");
  const name = `activity-shared-${testInfo.workerIndex}`;
  const session = activitySession(realWorkingDir());
  let id = "";
  const runner = await startServer(name, {
    withFixtures: false,
    prepare: (dir) => (id = write(dir, testInfo, session)),
  });
  // Only a development build may share the directory of another server.
  const viewer = await launchServer(runner.agentDir, await reservePort(), { env: { PI_WEB_DEV: "1" } });
  try {
    // At night the cat would cover the page.
    await page.request.post(`${viewer.baseURL}/api/settings`, {
      data: { settings: { "pi-web:v1:cat:enabled": "false" } },
    });
    await collapseScratchpad(page);
    await page.goto(`${viewer.baseURL}/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText("Initial reply.");
    const seen = await page.evaluateHandle(() => {
      const texts: string[] = [];
      const note = () => texts.push(document.querySelector("#messages .activity")?.textContent || "");
      new MutationObserver(note).observe(document.getElementById("messages")!, {
        childList: true,
        subtree: true,
        characterData: true,
      });
      return texts;
    });
    await startRun(runner, "", id, "Do it [[tools:1:held]]");
    await expect(lines(page)).toHaveCount(1, { timeout: 15000 });
    // The viewer saw writes and takes the session for running, then for idle.
    await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 15000 });
    await expect(summaries(page)).toHaveText("Ran 1 command · 2 steps");
    await page.waitForTimeout(3000);
    await expect(summaries(page)).toHaveText("Ran 1 command · 2 steps");
    await openSteps(page);
    await expect(steps(page).nth(1).locator(".step-failure")).toHaveText("no result");
    releaseRun(id);
    await expect(page.locator("#messages")).toContainText("Stub reply: Do it", { timeout: 15000 });
    expect((await seen.jsonValue()).filter((text) => text.includes("failed"))).toEqual([]);
  } finally {
    await stopServerAndWait(viewer);
    await stopServerAndWait(runner);
  }
});

test("the key A works after a click on a line", async ({ page, sessionsDir }, testInfo) => {
  const { session } = shortRun();
  await open(page, write(sessionsDir, testInfo, session));
  test.skip(await isMobileLayout(page), "the sheet is modal");
  await openSteps(page);
  await expect(lines(page).first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expectClosed(page);
  await page.keyboard.press("a");
  await expect(lines(page)).toHaveCount(0);
  await expect(page.locator("#messages .tool-execution").first()).toBeVisible();
});

test.describe("the buttons of a message", () => {
  const LONG = "The redirect went to the wrong place, so I'm checking the gallery link before I give it to you, and then the others.";
  const KINDS: Record<string, string> = {
    "long text": LONG,
    "very short text": "Ok.",
    heading: `## ${LONG}\n\nMore text.`,
    list: `- ${LONG}\n- Second point`,
    "numbered list": `1. ${LONG}\n2. Second point`,
    code: "```js\nconst redirect = 'a long line of code that reaches the right edge of the message and goes on';\n```",
    table: `| Page | Where the link of the page leads to |\n|---|---|\n| gallery | the wrong place, not the right one |`,
    quote: `> ${LONG}`,
    "a long word": `https://example.com/${"gallery".repeat(12)}`,
    "last message": LONG,
  };

  async function checkButtons(page: Page, ids: string[]) {
    for (const [index, kind] of Object.keys(KINDS).entries()) {
      const message = page.locator(`#entry-${ids[index]}`);
      await message.scrollIntoViewIfNeeded();
      const measure = () =>
        message.evaluate((el) => {
          const list = document.getElementById("messages")!;
          const origin = list.getBoundingClientRect();
          const box = ({ left, top, right, bottom }: DOMRect) => ({
            left: left - origin.left,
            top: top - origin.top,
            right: right - origin.left,
            bottom: bottom - origin.top,
          });
          const texts: (ReturnType<typeof box> & { text: string })[] = [];
          const walker = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!node.nodeValue!.trim() || getComputedStyle(node.parentElement!).visibility === "hidden") continue;
            // What a code block or table cuts off at its edge is not on the page.
            const scroller = node.parentElement!.closest("pre, table")?.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const rect of range.getClientRects()) {
              const right = Math.min(rect.right, scroller?.right ?? Infinity);
              const visible = new DOMRect(rect.left, rect.top, right - rect.left, rect.height);
              texts.push({ ...box(visible), text: node.nodeValue!.trim().slice(0, 40) });
            }
          }
          const shown = [...el.querySelectorAll(":scope > button")].filter((b) => getComputedStyle(b).opacity === "1");
          const buttons = shown.map((b) => box(b.getBoundingClientRect()));
          const covered = texts.filter((t) =>
            buttons.some(
              (b) => t.left < b.right - 0.5 && t.right > b.left + 0.5 && t.top < b.bottom - 0.5 && t.bottom > b.top + 0.5,
            ),
          );
          return { count: buttons.length, covered: covered.map(({ text }) => text), height: list.scrollHeight, layout: [...el.children].map((c) => box(c.getBoundingClientRect())) };
        });
      await page.locator("#session-header-title").hover();
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await expect.poll(async () => (await measure()).count, kind).toBe(0);
      const before = await measure();
      const check = async (how: string) => {
        await expect.poll(async () => (await measure()).count, `${kind}, ${how}`).toBe(4);
        const { covered, height, layout } = await measure();
        expect({ kind, how, covered }).toEqual({ kind, how, covered: [] });
        expect({ kind, how, height, layout }).toEqual({ kind, how, height: before.height, layout: before.layout });
      };
      await message.locator(".assistant-text").hover();
      await check("pointer");
      await page.locator("#session-header-title").hover();
      await expect.poll(async () => (await measure()).count, kind).toBe(0);
      // Moved with a key, so that the browser shows the focus.
      await message.locator(".fork-btn").focus();
      await page.keyboard.press("Tab");
      await expect(message.locator(".label-btn")).toBeFocused();
      await check("keyboard");
    }
  }

  test("a tap on the time shows them and presses none", async ({ page, sessionsDir, hasTouch }, testInfo) => {
    test.skip(!hasTouch, "needs a touch screen");
    const session = activitySession();
    const ids = [LONG, "Ok."].map((value) => session.assistant([text(value)]));
    await open(page, write(sessionsDir, testInfo, session));
    for (const id of ids) {
      const message = page.locator(`#entry-${id}`);
      const place = (await message.locator(".assistant-text").boundingBox())!;
      const slot = (await message.locator(".message-timestamp").boundingBox())!;
      // Where the last button is about to be.
      await page.touchscreen.tap(slot.x + slot.width - 8, slot.y + slot.height / 2);
      await expect(message.locator(".copy-link-btn")).toHaveCSS("opacity", "1");
      expect(await message.locator(".assistant-text").boundingBox()).toEqual(place);
      await expect(message.locator(".copied")).toHaveCount(0);
      const button = (await message.locator(".copy-link-btn").boundingBox())!;
      await page.touchscreen.tap(button.x + button.width / 2, button.y + button.height / 2);
      await expect(message.locator(".copy-link-btn")).toHaveClass(/copied/);
    }
  });

  test("cover no text and move nothing", async ({ page, sessionsDir }, testInfo) => {
    test.slow();
    const session = activitySession();
    const ids = Object.values(KINDS).map((value) => session.assistant([text(value)]));
    await open(page, write(sessionsDir, testInfo, session));
    await checkButtons(page, ids);
  });

  test("cover no text between short runs, also beside the panel", async ({ page, sessionsDir }, testInfo) => {
    test.slow();
    const session = activitySession();
    const ids = Object.values(KINDS).map((value, index) => {
      if (index) {
        const each = bash(`npm run part-${index} -- --with=a-long-argument`);
        session.assistant([each]);
        session.result(each);
      } else {
        session.assistant([thought("Fine.")]);
      }
      return session.assistant([text(value)]);
    });
    await open(page, write(sessionsDir, testInfo, session));
    if (!(await isMobileLayout(page))) await openSteps(page);
    await checkButtons(page, ids);
  });
});

test("an annotation across terminal colours marks the same text in both views", async ({ page, sessionsDir }, testInfo) => {
  const session = activitySession();
  const each = bash("npm test");
  session.assistant([each]);
  const resultId = session.result(each, "start\n\x1b[32mPASS\x1b[0m one \x1b[31mFAIL\x1b[0m two");
  session.assistant([text("Done.")]);
  const id = write(sessionsDir, testInfo, session);
  // Offsets into the text each view shows for this entry.
  const inOldView = "$ npm teststart\x1b[32mPASS\x1b[0m one \x1b[31mFAIL\x1b[0m two";
  const annotate = (shown: string, original: string) =>
    page.request.post(`/api/annotations?session=${encodeURIComponent(id)}`, {
      data: {
        anchorId: `entry-${resultId}`,
        startOffset: shown.indexOf(original),
        endOffset: shown.indexOf(original) + original.length,
        kind: "comment",
        text: original.includes("PASS") ? "from the old view" : "from the panel",
        original,
      },
    });
  expect((await annotate(inOldView, "PASS\x1b[0m one \x1b[31mFAIL")).ok()).toBe(true);
  expect((await annotate("Commandnpm testOutputstart\nPASS one FAIL two", "FAIL two")).ok()).toBe(true);
  // Without the codes, which have no width of their own to read.
  const marked = (scope: string) =>
    page.locator(scope).evaluate((el) => {
      const texts: Record<string, string> = {};
      for (const mark of el.querySelectorAll<HTMLElement>("mark.pi-annotation"))
        texts[mark.dataset.annotationId!] = (texts[mark.dataset.annotationId!] || "") + mark.textContent;
      return Object.values(texts).map((value) => value.replace(/\x1b\[\d*m/g, "")).sort();
    });

  await open(page, id);
  await openSteps(page);
  await toggle(steps(page).first()).click();
  await expect.poll(() => marked(".steps-panel")).toEqual(["FAIL two", "PASS one FAIL"]);

  if (await isMobileLayout(page)) await page.locator(".steps-sheet-panel .pi-sheet-close-x").click();
  await page.locator('[data-action="toggle-activity"]').click();
  await expect.poll(() => marked("#messages")).toEqual(["FAIL two", "PASS one FAIL"]);
});
