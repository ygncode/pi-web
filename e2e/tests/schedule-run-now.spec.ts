import type { Page } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { test, expect } from "../lib/test";
import { releaseStart } from "../lib/chat";
import { hold } from "../lib/hold";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_ENV,
  REMOTE_TOKEN,
  removeTwoMachines,
  sessionFiles,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { realWorkingDir } from "../lib/sessions";

// "Run now" while pi takes long to start: the stub starts only when a test says so.

test.use({ serviceWorkers: "block", ...lowDensityInWebKit });
test.describe.configure({ timeout: 60_000 });

let machines: TwoMachines;

test.beforeEach(async ({ page }, testInfo) => {
  const env = { STUB_PI_START: "held" };
  machines = await startTwoMachines(
    `run-now-${testInfo.workerIndex}`,
    {},
    { hub: env, remote: { ...REMOTE_ENV, ...env } },
  );
  await addRemote(machines);
  await signIn(page, machines.hub);
});

test.afterEach(() => removeTwoMachines(machines));

const tokenOf = (machine: "hub" | "remote") => (machine === "hub" ? HUB_TOKEN : REMOTE_TOKEN);

async function createSchedule(machine: "hub" | "remote", extra: object = {}): Promise<string> {
  const saved = await api(machines[machine], tokenOf(machine), "/api/schedules", {
    body: {
      name: `Job on ${machine}`,
      instructions: "Say hello",
      projectPath: realWorkingDir(),
      cronExpr: "",
      enabled: true,
      ...extra,
    },
  });
  expect(saved.ok, await saved.clone().text()).toBe(true);
  return (await saved.json()).schedule.id;
}

async function openCard(page: Page, machine: "hub" | "remote") {
  await page.goto(`${machines.hub.baseURL}/schedules`);
  const card = page.getByTestId("schedule-card").filter({ hasText: `Job on ${machine}` });
  await expect(card).toBeVisible();
  return card;
}

const sessionCount = (machine: "hub" | "remote") =>
  Object.keys(sessionFiles(machines[machine])).length;
const status = (page: Page) => page.locator("#pi-chat-status");
const startError = (page: Page) => page.getByRole("alert").filter({ hasText: "did not start" });

async function openedSession(page: Page): Promise<string> {
  await expect(page).toHaveURL(/\/session\?id=/);
  return new URL(page.url()).searchParams.get("id")!;
}

for (const machine of ["hub", "remote"] as const) {
  test(`opens the session on the ${machine} while pi is still starting`, async ({ page }) => {
    await createSchedule(machine);
    const card = await openCard(page, machine);
    // Three clicks in one go, before the page can react to the first.
    await card.getByTestId("schedule-run").evaluate((button: HTMLElement) => {
      for (let i = 0; i < 3; i++) button.click();
    });

    const id = await openedSession(page);
    await expect(status(page)).toHaveClass(/running/);
    await expect(page.locator("#chat-preview-stream")).toBeVisible();
    expect(sessionCount(machine)).toBe(1);

    releaseStart(id);
    await expect(page.locator("#messages")).toContainText("Stub reply: Say hello");
    await expect(status(page)).not.toHaveClass(/running/);
    await expect(startError(page)).toHaveCount(0);
  });

  test(`shows on the ${machine} why a run did not start`, async ({ page }) => {
    const scheduleId = await createSchedule(machine, {
      modelProvider: "anthropic",
      modelId: "missing-model",
    });
    const card = await openCard(page, machine);
    await card.getByTestId("schedule-run").click();
    const id = await openedSession(page);
    await expect(status(page)).toHaveClass(/running/);
    releaseStart(id);

    const message = "Model not found: anthropic/missing-model";
    await expect(startError(page)).toContainText(message);
    await expect(status(page)).not.toHaveClass(/running/);
    const { runs } = await (
      await api(machines[machine], tokenOf(machine), `/api/schedule/runs?id=${scheduleId}`)
    ).json();
    expect(runs).toMatchObject([{ sessionId: id, status: "error", error: message }]);

    // It is there later too, until the session is used.
    await page.reload();
    await expect(startError(page)).toContainText(message);
    await page.locator("#pi-chat-message").fill("Hello yourself");
    await page.locator("#pi-chat-send").click();
    await expect(page.locator("#messages")).toContainText("Stub reply: Hello yourself");
    await expect(startError(page)).toHaveCount(0);
  });
}

test("a machine that answers late gets one run and the button says so", async ({ page }) => {
  await createSchedule("remote");
  const card = await openCard(page, "remote");
  // An older version answers only when pi has started.
  const late = await hold(page, (request) => request.url().includes("/api/schedule/run?"));
  const button = card.getByTestId("schedule-run");
  await button.click();
  await expect(button).toHaveText("Starting…");
  await late.arrived;
  await button.click({ force: true });
  await expect(page).toHaveURL(/\/schedules$/);
  await late.release();
  await openedSession(page);
  expect(sessionCount("remote")).toBe(1);
});

test("stopping while pi starts keeps the instructions from it", async ({ page }) => {
  await createSchedule("hub");
  const card = await openCard(page, "hub");
  await card.getByTestId("schedule-run").click();
  const id = await openedSession(page);
  await expect(status(page)).toHaveClass(/running/);
  await page.locator("#pi-chat-cancel").click();
  await expect(startError(page)).toContainText("it was stopped");

  releaseStart(id);
  await page.locator("#pi-chat-message").fill("Only this");
  await page.locator("#pi-chat-send").click();
  await expect(page.locator("#messages")).toContainText("Stub reply: Only this");
  await expect(page.locator("#messages")).not.toContainText("Say hello");
});
