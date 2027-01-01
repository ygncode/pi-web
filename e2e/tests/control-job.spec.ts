import { test, expect } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// The card for work that another computer asks for. The server's side is tested in Go.
test.use({ serviceWorkers: "block" }); // or WebKit asks past page.route

const job = {
  id: "a",
  computer: "setkyar-win",
  fromSession: "Release 2.4",
  kind: "start",
  project: "/home/me/a-folder-with-a-rather-long-name/and-another-one/app",
  newFolder: true,
  name: "Run the tests",
  model: "anthropic/claude",
  thinking: "high",
  message: Array.from({ length: 80 }, (_, line) => `Line ${line}: run the tests and say what failed`).join("\n"),
};

test("the whole text has to be read before the yes", async ({ page, sessionsDir }, info) => {
  const answers: unknown[] = [];
  await page.route("**/api/control/jobs", async (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { jobs: [job] } });
    answers.push(route.request().postDataJSON());
    return route.fulfill({ json: { number: "1", state: "started" } });
  });
  // The server says it only where the user switched this on.
  await page.addInitScript(() => {
    const Real = window.EventSource;
    window.EventSource = class extends Real {
      constructor(url: string | URL, init?: EventSourceInit) {
        super(url, init);
        this.addEventListener("status-snapshot", () =>
          this.dispatchEvent(new MessageEvent("control-jobs", { data: '{"count":1}' })),
        );
      }
    };
  });
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(info, "control"), entries);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);

  const card = page.locator(".control-job");
  await expect(card).toBeVisible();
  const view = page.viewportSize()!;
  const shown = (await card.boundingBox())!;
  expect(shown.x).toBeGreaterThanOrEqual(0);
  expect(shown.x + shown.width).toBeLessThanOrEqual(view.width);
  expect(shown.y).toBeGreaterThanOrEqual(0);
  expect(shown.y + shown.height).toBeLessThanOrEqual(view.height);

  const yes = card.getByRole("button", { name: "Yes, start it" });
  await card.getByRole("button", { name: "No", exact: true }).click({ trial: true });
  await page.waitForTimeout(1000); // longer than the moment in which nothing can be pressed
  await expect(yes).toBeDisabled();
  await card.locator("pre").evaluate((text) => text.scrollTo(0, text.scrollHeight));
  await yes.click();
  await expect(card).toHaveCount(0);
  expect(answers).toEqual([{ id: "a", yes: true }]);
});
