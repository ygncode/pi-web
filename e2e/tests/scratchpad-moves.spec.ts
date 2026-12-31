import type { Page } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { collapseScratchpad, editNotes, expect, test } from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeTwoMachines,
  seedSession,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { realWorkingDir } from "../lib/sessions";

// Notes belong to a project and are saved a second after typing. Whoever types
// and opens another session of that project sooner leaves a save behind, whose
// live event reaches the next page while that one still loads the notes.

type Machine = "hub" | "remote";

const TOKEN = { hub: HUB_TOKEN, remote: REMOTE_TOKEN };
const PREFIX = { hub: "", remote: `/m/${REMOTE_ID}` };
const START = { hub: "hub notes", remote: "remote notes" };

// On WebKit the service worker hides requests from page.route().
test.use({ serviceWorkers: "block", ...lowDensityInWebKit });

test.describe("notes while moving between sessions of one project", () => {
  test.describe.configure({ timeout: 90_000 });

  let machines: TwoMachines;
  // The same path on both machines, so notes on the wrong one would show there.
  let cwd: string;

  test.beforeEach(async ({ page }, testInfo) => {
    cwd = realWorkingDir();
    const seed = (machine: Machine) => (dir: string) => {
      for (const id of ["one", "two"]) seedSession(dir, `${machine}-${id}.jsonl`, cwd, id);
    };
    machines = await startTwoMachines(`notes-${testInfo.workerIndex}`, {
      hub: seed("hub"),
      remote: seed("remote"),
    });
    await addRemote(machines);
    for (const machine of ["hub", "remote"] as const) {
      const saved = await api(machines[machine], TOKEN[machine], "/api/scratchpad", {
        body: { project: cwd, content: START[machine] },
      });
      expect(saved.ok).toBe(true);
    }
    await signIn(page, machines.hub);
    await collapseScratchpad(page);
    // The reply comes after the live event of the previous page's save.
    await page.route("**/api/scratchpad?*", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 250));
      await route.continue();
    });
  });

  test.afterEach(async () => {
    await removeTwoMachines(machines);
  });

  const textarea = (page: Page) => page.locator("#scratchpad-textarea");
  const path = (machine: Machine, id: string) =>
    `${PREFIX[machine]}/session?id=${machine}-${id}.jsonl`;
  const stored = async (machine: Machine): Promise<string> => {
    const query = `project=${encodeURIComponent(cwd)}`;
    const reply = await api(machines[machine], TOKEN[machine], `/api/scratchpad?${query}`);
    return (await reply.json()).content;
  };

  async function start(page: Page) {
    await page.goto(machines.hub.baseURL + path("hub", "one"));
    await page.locator("#toggle-right-sidebar-btn").click();
    await expect(textarea(page)).toHaveValue(START.hub);
  }

  async function moveTo(page: Page, machine: Machine, id: string) {
    await page.evaluate((target) => history.pushState({}, "", target), path(machine, id));
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute(
      "data-session-id",
      `${machine}-${id}.jsonl`,
    );
  }

  async function type(page: Page, text: string) {
    await editNotes(page);
    await page.keyboard.press("ControlOrMeta+End");
    await page.keyboard.insertText(text);
  }

  test("each addition is there once, session after session", async ({ page }) => {
    await start(page);
    let expected = START.hub;
    for (const [step, id] of ["two", "one", "two", "one", "two"].entries()) {
      await type(page, ` +${step}`);
      expected += ` +${step}`;
      await moveTo(page, "hub", id);
      await expect(textarea(page)).toHaveValue(expected);
    }
    // Longer than the save delay: nothing may be added afterwards.
    await page.waitForTimeout(1_500);
    expect(await stored("hub")).toBe(expected);
    await expect(textarea(page)).toHaveValue(expected);
    expect(await stored("remote")).toBe(START.remote);
  });

  test("each machine keeps its own additions, once", async ({ page }) => {
    await start(page);
    const expected = { ...START };
    let machine: Machine = "hub";
    for (const step of [0, 1, 2, 3, 4, 5]) {
      await type(page, ` +${step}`);
      expected[machine] += ` +${step}`;
      machine = machine === "hub" ? "remote" : "hub";
      await moveTo(page, machine, step % 4 < 2 ? "one" : "two");
      await expect(textarea(page)).toHaveValue(expected[machine]);
    }
    await page.waitForTimeout(1_500);
    expect(await stored("hub")).toBe(expected.hub);
    expect(await stored("remote")).toBe(expected.remote);
  });

  test("typing before the notes have loaded, and leaving again", async ({ page }) => {
    await start(page);
    const words: Record<Machine, string[]> = { hub: [START.hub], remote: [START.remote] };
    const moves: [Machine, string][] = [
      ["hub", "two"],
      ["remote", "one"],
      ["remote", "two"],
      ["hub", "one"],
      ["hub", "two"],
      ["hub", "one"],
    ];
    let machine: Machine = "hub";
    for (const [step, [next, id]] of moves.entries()) {
      await type(page, ` word${step}`);
      words[machine].push(`word${step}`);
      await moveTo(page, next, id);
      machine = next;
    }
    for (const each of ["hub", "remote"] as const) {
      const timesFound = async () => {
        const notes = await stored(each);
        return words[each].map((word) => `${word}: ${notes.split(word).length - 1}`);
      };
      const once = words[each].map((word) => `${word}: 1`);
      await expect.poll(timesFound).toEqual(once);
      await page.waitForTimeout(1_500);
      expect(await timesFound()).toEqual(once);
    }
    await expect(textarea(page)).toHaveValue(await stored("hub"));
  });
});
