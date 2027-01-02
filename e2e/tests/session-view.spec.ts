import { assistantTextEntry, buildSession, uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, test, expect, openFixtureSession, openSessionOutline } from "../lib/test";

async function openDemoSession(page: import("@playwright/test").Page) {
  await openFixtureSession(page, "demo");
}

test.describe("session viewer", () => {
  test("renders the conversation tree", async ({ page }) => {
    await openDemoSession(page);
    await openSessionOutline(page);

    const nodes = page.locator("#tree-container .tree-node");
    await expect(nodes.first()).toBeVisible();
    expect(await nodes.count()).toBeGreaterThan(5);

    await expect(page.locator("#tree-status")).toContainText(/entries/);
  });

  test("shows the user prompt in the message pane", async ({ page }) => {
    await openDemoSession(page);

    await expect(page.locator("#messages")).toContainText(
      "add deepseek-v4-pro to opencode-go-work-02 in pi model.",
    );
  });

  test("renders assistant + tool entries from fixture", async ({ page }) => {
    await openDemoSession(page);
    await openSessionOutline(page);

    // Tree node display tags roles; assistant entries must be present.
    await expect(
      page.locator("#tree-container .tree-role-assistant").first(),
    ).toBeVisible();
  });

  test("a table cuts no word, and one that is too wide scrolls by itself", async ({ page, sessionsDir }, testInfo) => {
    const { entries, lastId } = buildSession();
    const words = "several words that take the room of the others";
    const table = [
      "| Name | Value | Note | Another column | Yet another | Last |",
      "|---|---|---|---|---|---|",
      `| cache | pending | ${words} | ${words} | ${words} | finished |`,
    ].join("\n");
    const address = `https://example.com/${"long".repeat(60)}`;
    const file = `\`internal/server/${"long_".repeat(20)}test.go\``;
    const withAddress = `| Link | Why |\n|---|---|\n| ${address} | It is long |\n| ${file} | So is this |`;
    entries.push(assistantTextEntry(lastId, `${table}\n\n${withAddress}`).entry);
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "table"), entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);

    const shown = page.locator("#messages table").first();
    await expect(shown).toBeVisible();
    const cutWords = await shown.evaluate((element) => {
      const cut: string[] = [];
      for (const cell of element.querySelectorAll("th, td")) {
        const text = cell.firstChild!;
        for (const { 0: word, index } of text.textContent!.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(text, index);
          range.setEnd(text, index + word.length);
          const tops = [...range.getClientRects()].map(({ top }) => Math.round(top));
          if (new Set(tops).size > 1) cut.push(word);
        }
      }
      return cut;
    });
    expect(cutWords).toEqual([]);
    const sizes = await shown.evaluate((element) => ({
      isWiderThanMessage: element.getBoundingClientRect().right > element.parentElement!.getBoundingClientRect().right + 1,
      canPageScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));
    expect(sizes).toEqual({ isWiderThanMessage: false, canPageScroll: false });

    // The address and the file name break, so that what stands beside it is in sight.
    const second = page.locator("#messages table").last();
    expect(await second.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
  });
});
