import { activitySession, text } from "../lib/activity";
import { uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, expect, test } from "../lib/test";

// A rule like ".message:has(> button:focus-visible) > button" made Chrome restyle the
// buttons of every message with each word of an answer. In a chat of 1,100 messages that
// blocked the page for half of the time.
test("a new word in an answer does not restyle the other messages", async ({ page, browser, sessionsDir }, testInfo) => {
  test.skip(testInfo.project.name !== "Desktop Chrome", "only Chrome tells how much it restyled");
  const session = activitySession();
  for (let i = 0; i < 60; i++) {
    session.user(`Question ${i}`);
    session.assistant([text(`Answer ${i}`)]);
  }
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "restyle"), session.entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#messages")).toContainText("Answer 59");
  // Chrome does it only once messages were put in front of the others.
  await page.locator(".load-earlier-button").click();
  await expect(page.locator("#messages")).toContainText("Question 0");

  await page.evaluate(() => {
    const answer = document.createElement("div");
    answer.id = "e2e-answer";
    answer.className = "markdown-content";
    document.getElementById("messages")!.append(answer);
    document.body.getBoundingClientRect();
  });
  await browser.startTracing(page, { categories: ["devtools.timeline"] });
  await page.evaluate(() => {
    const answer = document.getElementById("e2e-answer")!;
    for (let i = 0; i < 10; i++) {
      answer.innerHTML = `<p>word ${i}</p>`;
      answer.getBoundingClientRect();
    }
  });
  const { traceEvents } = JSON.parse((await browser.stopTracing()).toString());
  const restyled = traceEvents
    .filter((event) => event.name === "UpdateLayoutTree")
    .map((event) => event.args.elementCount)
    .filter((count) => count !== undefined)
    .sort((a, b) => a - b);
  expect(restyled.length).toBeGreaterThanOrEqual(10);
  // The middle one: something else on the page may change meanwhile.
  expect(restyled[Math.floor(restyled.length / 2)]).toBeLessThan(40);
});
