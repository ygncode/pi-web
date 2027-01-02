import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, expect, openCommandMenu, test } from "../lib/test";

// After an update the server no longer has the files of the old page. The service worker
// would hide these requests from page.route() on WebKit.
test.use({ serviceWorkers: "block" });

test("a tab that was open during an update offers a reload, once", async ({ page, sessionsDir }, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "update"), entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
  await page.locator("#pi-chat-message").fill("not sent yet");

  await page.route(/\/static\/assets\//, (route) => route.fulfill({ status: 404, body: "404 page not found" }));
  const openDiff = () => openCommandMenu(page, '[data-action="diff"]');
  await openDiff();
  await expect(page.locator(".diff-status-error")).toContainText("The diff view could not be loaded");
  await expect(page.locator(".diff-status-error")).not.toContainText("dynamically");
  const notice = page.locator("#app-updated");
  await expect(notice).toContainText("pi-web was updated");
  const reload = notice.getByRole("button", { name: "Reload" });
  await expect(reload).toBeInViewport({ ratio: 0.99 });

  await page.unroute(/\/static\/assets\//);
  await Promise.all([page.waitForEvent("load"), reload.click()]);
  await expect(page.locator("#pi-chat-message")).toHaveValue("not sent yet");
  await expect(notice).toHaveCount(0);
});

test("without a connection nothing is said about an update", async ({ page, sessionsDir }, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "no-update"), entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");

  let asked = 0;
  await page.route(/\/static\/assets\//, (route) => {
    asked += 1;
    return route.abort("internetdisconnected");
  });
  await openCommandMenu(page, '[data-action="diff"]');
  await expect(page.locator(".diff-status-error")).toContainText("The diff view could not be loaded");
  await expect.poll(() => asked).toBeGreaterThan(1); // it also looked for the page's own program
  await expect(page.locator("#app-updated")).toHaveCount(0);
});
