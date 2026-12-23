import { test, expect, collapseScratchpad } from "../lib/test";
import {
  appendEntry,
  assistantTextEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";

// Reported on a real session: pi-web auto-titles each turn by appending a
// session_info (id + parentId since #152) under the user's message, while pi's
// worker keeps its own leaf, so the worker's reply is the title's sibling. The
// live page parked on the title and never showed the reply until a refresh.

test("a reply that lands beside a mid-run auto-title shows without a refresh", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { entries, lastId } = buildSession({ cwd: realWorkingDir() });
  const name = uniqueSessionName(testInfo, "title-sibling");
  const id = writeSession(sessionsDir, name, entries);

  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  const messages = page.locator("#messages");
  await expect(messages).toContainText("Initial reply.");

  const marker = `TITLE_SIBLING_${testInfo.workerIndex}_${Date.now()}`;
  const userId = `u-${marker}`;
  appendEntry(sessionsDir, name, {
    type: "message",
    id: userId,
    parentId: lastId,
    timestamp: new Date().toISOString(),
    message: { role: "user", content: [{ type: "text", text: `${marker}_QUESTION` }], timestamp: Date.now() },
  });
  appendEntry(sessionsDir, name, {
    type: "session_info",
    id: `t-${marker}`,
    parentId: userId,
    timestamp: new Date().toISOString(),
    name: `${marker} Title`,
    autoTitle: true,
  });
  // Let the page apply the update that brings the title before the reply.
  await expect(page.locator("#session-header-title")).toHaveText(`${marker} Title`);

  appendEntry(sessionsDir, name, assistantTextEntry(userId, `${marker}_ANSWER`).entry);

  await expect(messages).toContainText(`${marker}_ANSWER`, { timeout: 15000 });
  await expect(messages).toContainText(`${marker}_QUESTION`);
});
