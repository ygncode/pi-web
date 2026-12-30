import { test, expect, collapseScratchpad } from "../lib/test";
import { uniqueSessionName, writeSession } from "../lib/sessions";

// One unbroken conversation, longer than any browser's call stack is deep.
const MESSAGE_COUNT = 20_000;

function buildVeryLongSession(): unknown[] {
  const base = Date.parse("2026-05-06T00:00:00.000Z");
  const ts = (i: number) => new Date(base + i * 1000).toISOString();
  return [
    { type: "session", version: 3, id: "019e0000-0000-7000-8000-0000000b0001", timestamp: ts(0), cwd: "/home/user/demo-project" },
    ...Array.from({ length: MESSAGE_COUNT }, (_, i) => ({
      type: "message",
      id: `v${i}`,
      parentId: i ? `v${i - 1}` : null,
      timestamp: ts(i + 1),
      message: { role: i % 2 ? "assistant" : "user", content: [{ type: "text", text: `long body ${i}` }] },
    })),
  ];
}

test("a session with 20,000 messages opens at its newest message", async ({
  page,
  sessionsDir,
}, testInfo) => {
  test.slow();
  await collapseScratchpad(page);
  const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "very-long"), buildVeryLongSession());
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator(`#entry-v${MESSAGE_COUNT - 1}`)).toBeVisible({ timeout: 60_000 });
  // The outline comes after the chat, and is long too.
  await expect(page.locator("#tree-status")).toContainText(`/ ${MESSAGE_COUNT + 1} entries`, {
    timeout: 60_000,
  });
});
