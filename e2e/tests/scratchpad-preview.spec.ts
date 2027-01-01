import type { Page } from "@playwright/test";
import { lowDensityInWebKit, REAL_DENSITY } from "../lib/density";
import { collapseScratchpad, expect, isMobileLayout, test } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// The notes are shown rendered. The text itself is one tap away, and stays what counts.

test.use({ ...lowDensityInWebKit });

const textarea = (page: Page) => page.locator("#scratchpad-textarea");
const preview = (page: Page) => page.locator("#scratchpad-preview");
const mode = (page: Page) => page.locator("#scratchpad-mode");

let cwd: string;
let path: string;

const stored = async (page: Page): Promise<string> =>
  (await (await page.request.get(`/api/scratchpad?project=${encodeURIComponent(cwd)}`)).json())
    .content;
const write = async (page: Page, content: string, how: "replace" | "append" = "replace") => {
  const saved = await page.request.post("/api/scratchpad", {
    data: { project: cwd, content, mode: how },
  });
  expect(saved.ok()).toBe(true);
};
async function open(page: Page) {
  await page.goto(path);
  await page.locator("#toggle-right-sidebar-btn").click();
  await expect(page.locator("#scratchpad-status")).toHaveText("Saved");
}

test.beforeEach(async ({ page, sessionsDir }, testInfo) => {
  cwd = realWorkingDir();
  const id = writeIdleSession(
    sessionsDir,
    uniqueSessionName(testInfo, "preview"),
    buildSession({ cwd }).entries,
  );
  path = `/session?id=${encodeURIComponent(id)}`;
  await collapseScratchpad(page);
});

test("notes open rendered, can be edited, and show the change", async ({ page }) => {
  await write(page, "# Plan\n\n- [ ] milk\n- [x] bread\n\n**soon** <b>raw</b>");
  await open(page);
  await expect(preview(page).getByRole("heading", { name: "Plan" })).toBeVisible();
  await expect(preview(page).getByRole("checkbox")).toHaveCount(2);
  await expect(preview(page).locator("strong")).toHaveText("soon");
  await expect(preview(page)).toContainText("<b>raw</b>");
  await expect(textarea(page)).toBeHidden();

  await mode(page).click();
  await expect(preview(page)).toBeHidden();
  await expect(textarea(page)).toBeFocused();
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.type("\n\n*later*");
  await expect.poll(() => stored(page)).toContain("*later*");

  // With the keys: the button comes after the text. Safari skips buttons with Tab.
  await mode(page).focus();
  await page.keyboard.press("Enter");
  await expect(preview(page).locator("em")).toHaveText("later");
  await expect(mode(page)).toBeFocused();
});

test("Escape shows the preview, and i edits again at the cursor", async ({ page }) => {
  await write(page, "one\ntwo");
  await open(page);
  const key = mode(page).locator("kbd");
  await mode(page).click();
  await page.keyboard.press("ControlOrMeta+Home");
  await page.keyboard.press("End");
  await page.keyboard.type(" i");
  if (await isMobileLayout(page)) await expect(key).toBeHidden();
  else await expect(key).toHaveText("Esc");
  await page.keyboard.press("Escape");
  await expect(preview(page)).toBeFocused();
  await page.keyboard.press("i");
  await expect(textarea(page)).toBeFocused();
  await page.keyboard.type("!");
  await expect(textarea(page)).toHaveValue("one i!\ntwo");
  await expect.poll(() => stored(page)).toBe("one i!\ntwo");

  // Also after the button, which Safari does not focus.
  await mode(page).click();
  await expect(preview(page)).toBeVisible();
  await page.keyboard.press("i");
  await expect(textarea(page)).toBeFocused();

  // In the chat box it is a letter.
  await page.keyboard.press("Escape");
  await expect(preview(page)).toBeFocused();
  if (await isMobileLayout(page)) return;
  await page.locator("#pi-chat-message").click();
  await expect(key).toBeHidden();
  await page.keyboard.type("hi");
  await expect(page.locator("#pi-chat-message")).toHaveValue("hi");
  await expect(preview(page)).toBeVisible();
});

test("empty notes open for writing, and show what pi writes", async ({ page }) => {
  await open(page);
  await expect(textarea(page)).toBeVisible();
  await expect(mode(page)).toBeHidden();
  await write(page, "- [ ] from pi");
  await expect(preview(page).getByRole("checkbox", { name: "from pi" })).toBeVisible();

  // Not while the user types.
  await mode(page).click();
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.type(" and me");
  await write(page, "\n- [ ] more", "append");
  await expect(textarea(page)).toHaveValue(/from pi and me[^]*more/);
  await expect(textarea(page)).toBeFocused();
  await mode(page).click();
  await expect(preview(page).getByRole("checkbox")).toHaveCount(2);
});

test("a task ticked in the preview is saved, next to what pi writes", async ({ page }) => {
  const rest = Array.from({ length: 60 }, (_, index) => `- [ ] task ${index}`).join("\n");
  await write(page, `- [ ] milk\n${rest}`);
  await open(page);
  const last = preview(page).getByRole("checkbox", { name: "task 59" });
  await last.scrollIntoViewIfNeeded();
  const position = await preview(page).evaluate((el) => el.scrollTop);
  expect(position).toBeGreaterThan(100);
  // Pi adds something before the tick is saved.
  await last.click();
  await write(page, "\n- [ ] from pi", "append");
  await expect(last).toBeChecked();
  await expect(preview(page).getByRole("checkbox", { name: "from pi" })).toBeAttached();
  await expect
    .poll(() => stored(page))
    .toBe(`- [ ] milk\n${rest.replace("[ ] task 59", "[x] task 59")}\n- [ ] from pi`);
  expect(await preview(page).evaluate((el) => el.scrollTop)).toBeCloseTo(position, -1);
});

// The renderer puts the box in a different place for each of these.
for (const [how, tasks] of [
  ["one below the other", "- [ ] one\n- [x] two\n  - [ ] three"],
  ["with a blank line between them", "- [ ] one\n\n- [x] two\n\n  - [ ] three"],
  ["with a blank line in one of them", "- [ ] one\n- [x] two\n\n  more\n  - [ ] three"],
]) {
  test(`the boxes of tasks ${how} are beside their text`, async ({ page }) => {
    await write(page, tasks);
    await open(page);
    for (const name of ["one", "two", "three"]) {
      const box = preview(page).getByRole("checkbox", { name: new RegExp(`^${name}`) });
      const wasTicked = await box.isChecked();
      // Fails if something else is at that place, or if it is outside the panel.
      await box.click();
      await expect(box).toBeChecked({ checked: !wasTicked });
      const gap = await box.evaluate((el) => {
        const text = document.createRange();
        text.selectNodeContents(el.closest("li")!);
        text.setStartAfter(el);
        const { left, top, height } = [...text.getClientRects()].find(({ width }) => width > 5)!;
        const own = el.getBoundingClientRect();
        const middle = own.top + own.height / 2;
        return { beside: left - own.right, below: middle - (top + height / 2) };
      });
      expect(gap.beside).toBeGreaterThan(0);
      expect(gap.beside).toBeLessThan(16);
      expect(Math.abs(gap.below)).toBeLessThan(4);
    }
    const bullets = await preview(page)
      .locator("li")
      .evaluateAll((items) => items.map((item) => getComputedStyle(item).listStyleType));
    expect(bullets).toEqual(["none", "none", "none"]);
    await expect
      .poll(() => stored(page))
      .toBe(
        tasks.replace(/\[(.)\]/g, (_, mark) => (mark === "x" ? "[ ]" : "[x]")),
      );
  });
}

test("the button is large enough for a finger", { tag: REAL_DENSITY }, async ({ page }) => {
  await write(page, "text");
  await open(page);
  test.skip(!(await isMobileLayout(page)), "phones only");
  const footer = page.locator(".right-sidebar-footer");
  expect((await footer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  // Near the upper edge. A click waits until the panel has stopped sliding in.
  await footer.click({ position: { x: 30, y: 5 } });
  await expect(textarea(page)).toBeVisible();
});
