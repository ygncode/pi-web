import { answerRename } from "../lib/rename";
import { randomUUID } from "node:crypto";
import type { Locator, Page, Request } from "@playwright/test";
import { releaseRun } from "../lib/chat";
import { lowDensityInWebKit, REAL_DENSITY } from "../lib/density";
import { hold } from "../lib/hold";
import {
  test,
  expect,
  openCommandMenu,
  collapseScratchpad,
  isMobileLayout,
} from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  openStreams,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeTwoMachines,
  seedSession,
  sendMessage,
  sessionFiles,
  machineOption,
  openMachineMenu,
  openSidebar,
  showOneMachine,
  signIn,
  startRun,
  startTwoMachines,
  streamPeak,
  switcher,
  switchMachine,
  unavailable,
  watchReloads,
  watchStreams,
  type TwoMachines,
} from "../lib/machines";
import { launchServer, stopServerAndWait } from "../lib/server";
import { assistantTextEntry, buildSession, realWorkingDir } from "../lib/sessions";

// Moving between machines changes the view in place. Without a reload to clean
// up, a reply, timer or dialog of the machine being left could act on the one
// being opened, so both hold the same session: same id, project path and entry
// ids. Whatever is sent to the wrong machine works there, and is noticed.

type Machine = "hub" | "remote";

const MACHINES = ["hub", "remote"] as const;
const DIRECTIONS = [
  { from: "hub", to: "remote" },
  { from: "remote", to: "hub" },
] as const;
const ID = { hub: "", remote: REMOTE_ID };
const TOKEN = { hub: HUB_TOKEN, remote: REMOTE_TOKEN };
const PREFIX = { hub: "", remote: `/m/${REMOTE_ID}` };
// The most recent session of both machines, so choosing a machine opens it.
const TWIN_TITLE = { hub: "Hub twin", remote: "Remote twin" };
const OTHER = { hub: "on-hub.jsonl", remote: "on-remote.jsonl" };
const OTHER_TITLE = { hub: "Written on the hub", remote: "Written on the remote" };
const MODEL = { hub: "hub-model", remote: "remote-model" };
const AUTO_TITLE = "pi-web:v1:auto-title:enabled";
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

// On WebKit the service worker hides requests from page.route(), which hold() needs.
test.use({ serviceWorkers: "block", ...lowDensityInWebKit });

test.describe("switching machine in place", () => {
  let machines: TwoMachines;
  let cwd: string;
  let name: Record<Machine, string>;
  // Unique, because releaseRun() finds a held run by its session id alone.
  let twin: string;
  /** Every request of the page that can change something, as "POST /path". */
  let writes: string[];

  test.describe.configure({ timeout: 120_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    cwd = realWorkingDir();
    twin = `twin-${randomUUID()}.jsonl`;
    const older = buildSession({ cwd }).entries.map((entry) => ({
      ...entry,
      timestamp: new Date(Date.now() - 3_600_000).toISOString(),
    }));
    const twinEntries = buildSession({ cwd }).entries;
    const seed = (machine: Machine) => (dir: string) => {
      seedSession(dir, OTHER[machine], cwd, OTHER_TITLE[machine], older);
      seedSession(dir, twin, cwd, TWIN_TITLE[machine], twinEntries);
    };
    machines = await startTwoMachines(
      `switch-${testInfo.workerIndex}`,
      { hub: seed("hub"), remote: seed("remote") },
      { hub: { STUB_PI_MODELS: MODEL.hub }, remote: { STUB_PI_MODELS: MODEL.remote } },
    );
    const { self } = await (await api(machines.hub, HUB_TOKEN, "/api/machines")).json();
    name = { hub: self.name, remote: REMOTE_ID };

    await signIn(page, machines.hub);
    await collapseScratchpad(page);
    await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects"));
    writes = [];
    page.on("request", (request) => {
      if (request.method() === "GET") return;
      writes.push(`${request.method()} ${new URL(request.url()).pathname}`);
    });
  });

  test.afterEach(async () => {
    await removeTwoMachines(machines);
  });

  // ── Page ─────────────────────────────────────────────────────────────────

  const sessionPath = (machine: Machine, id = twin) => `${PREFIX[machine]}/session?id=${id}`;
  const url = (path: string) => machines.hub.baseURL + path;
  const messages = (page: Page) => page.locator("#messages");
  const draft = (page: Page) => page.locator("#pi-chat-message");
  const queueRows = (page: Page) => page.locator(".pi-queue-item:not(.pi-queue-item--steer)");
  const sidebarLink = (page: Page, machine: Machine, id = twin) =>
    // The tab that is not shown lists it too.
    page.locator(`#sidebar a[href="${sessionPath(machine, id)}"]`).filter({ visible: true });

  async function expectOpen(page: Page, machine: Machine, id = twin) {
    await expect(page).toHaveURL(url(sessionPath(machine, id)));
    const title = id === twin ? TWIN_TITLE[machine] : OTHER_TITLE[machine];
    await expect(messages(page)).toContainText(title);
    await expect(page.locator("#session-header-title")).toHaveText(title);
    await expect(page).toHaveTitle(title);
    await expect(page.locator("[data-composer-machine]")).toContainText(name[machine]);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-session-id", id);
  }

  async function open(page: Page, machine: Machine, id = twin) {
    await page.goto(url(sessionPath(machine, id)));
    await expectOpen(page, machine, id);
  }

  async function switchTo(page: Page, machine: Machine) {
    await switchMachine(page, ID[machine]);
    await expectOpen(page, machine);
  }

  /** Opens `to`, then `from`, so that Back leaves `from` even under a dialog. */
  async function openWithBackTo(page: Page, from: Machine, to: Machine) {
    await open(page, to);
    await switchTo(page, from);
  }

  async function expandProject(page: Page, machine: Machine) {
    const heading = page.locator(
      `.sidebar-projects-list [data-machine-group="${ID[machine]}"] .sidebar-project-heading[title="${cwd}"]`,
    );
    await expect(heading).toBeVisible();
    if ((await heading.getAttribute("aria-expanded")) === "false") await heading.click();
    await expect(heading).toHaveAttribute("aria-expanded", "true");
    return heading;
  }

  async function openFromSidebar(page: Page, machine: Machine, id = twin) {
    await openSidebar(page);
    await expandProject(page, machine);
    await sidebarLink(page, machine, id).click();
  }

  async function chooseFromRowMenu(row: Locator, item: string) {
    await row.hover();
    await row.locator("xpath=..").locator(".row-menu-button").click();
    await row.page().getByRole("menuitem", { name: item, exact: true }).click();
  }

  async function openPalette(page: Page, query: string) {
    await page.evaluate(() =>
      (window as unknown as { __piOpenSessionPalette: () => void }).__piOpenSessionPalette(),
    );
    await page.locator("#session-palette-search").fill(query);
  }

  /** The app's own way to navigate, for changes no control offers in one step. */
  const push = (page: Page, path: string) =>
    page.evaluate((target) => history.pushState({}, "", target), path);

  const skipMobileRowMenu = async (page: Page) =>
    test.skip(await isMobileLayout(page), "desktop sidebar; same components in the mobile drawer");

  // ── Servers ──────────────────────────────────────────────────────────────

  const read = async (machine: Machine, path: string) =>
    (await api(machines[machine], TOKEN[machine], path)).json();
  const post = async (machine: Machine, path: string, body: unknown, method = "POST") => {
    const response = await api(machines[machine], TOKEN[machine], path, { method, body });
    expect(response.ok, await response.text()).toBe(true);
  };
  const notes = async (machine: Machine) =>
    (await read(machine, `/api/scratchpad?project=${encodeURIComponent(cwd)}`)).content;
  const worker = (machine: Machine, id = twin) => read(machine, `/api/worker-status?id=${id}`);
  const twinFile = (machine: Machine) =>
    Object.entries(sessionFiles(machines[machine])).find(([file]) => file.endsWith(twin))?.[1] ??
    "";
  const queuedOn = async (machine: Machine): Promise<string[]> =>
    ((await read(machine, `/api/chat/queue?id=${twin}`)).items ?? []).map(
      ({ message }: { message: string }) => message,
    );

  /** Everything an action on the twin could change on a machine. */
  async function stateOf(machine: Machine) {
    const { model, thinkingLevel, state } = await worker(machine);
    return {
      files: sessionFiles(machines[machine]),
      settings: (await read(machine, "/api/settings")).settings,
      queue: await read(machine, `/api/chat/queue?id=${twin}`),
      notes: await notes(machine),
      btw: await read(machine, `/api/btw?parent=${twin}`),
      archive: await read(machine, "/api/archive"),
      // Opening a session may start its worker, which then reports pi's defaults.
      worker: { state, model: model || MODEL[machine], thinkingLevel: thinkingLevel || "medium" },
    };
  }

  /** Call the result at the end: nothing on `machine` changed, or was even tried. */
  async function guard(machine: Machine) {
    const before = await stateOf(machine);
    writes.length = 0;
    return async () => {
      const own = writes.filter((write) => write.includes(` ${PREFIX.remote}/`) === (machine === "remote"));
      expect(own, `writes sent to the ${machine}`).toEqual([]);
      expect(await stateOf(machine), `the ${machine}`).toEqual(before);
    };
  }

  const request = (method: string, machine: Machine, path: string, query = "") => {
    const matches = (candidate: Request) => {
      const { pathname, search } = new URL(candidate.url());
      return (
        candidate.method() === method &&
        pathname === PREFIX[machine] + path &&
        search.startsWith(query)
      );
    };
    // What hold() prints when nothing matches.
    matches.toString = () => `${method} ${PREFIX[machine]}${path}${query}`;
    return matches;
  };

  // ── 1. No reload ─────────────────────────────────────────────────────────

  test.describe("no reload", () => {
    test.beforeEach(() => addRemote(machines));

    for (const view of ["all machines", "one machine"]) {
      test(`machine menu, showing ${view}`, async ({ page }) => {
        if (view === "one machine") await showOneMachine(page);
        await open(page, "hub");
        const expectNoReload = await watchReloads(page);
        for (const machine of ["remote", "hub"] as const) {
          await switchTo(page, machine);
          await expect(switcher(page)).toContainText(name[machine]);
          if (view === "one machine") continue;
          // Choosing a machine turned the view off.
          await openMachineMenu(page);
          await page.locator("[data-machine-all]").click();
          await expect(switcher(page)).toContainText("All machines");
        }
        await expectNoReload();
      });
    }

    test("the menu returns to the session last open on a machine", async ({ page }) => {
      await open(page, "hub", OTHER.hub);
      const expectNoReload = await watchReloads(page);
      await switchTo(page, "remote");
      await switchMachine(page, "");
      await expectOpen(page, "hub", OTHER.hub);
      await expectNoReload();
    });

    test("Outline in the session menu", async ({ page }) => {
      await open(page, "hub");
      for (const machine of ["remote", "hub"] as const) {
        await push(page, sessionPath(machine));
        await expectOpen(page, machine);
        await openCommandMenu(page, '[data-action="outline"]');
        await expect(page.locator("#tree-container")).toContainText(TWIN_TITLE[machine]);
        await expect(page.locator("#tree-container")).toBeInViewport();
        if (await isMobileLayout(page)) await page.locator("#sidebar-close").click();
      }
    });

    test("Projects tab", async ({ page }) => {
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      await openFromSidebar(page, "remote", OTHER.remote);
      await expectOpen(page, "remote", OTHER.remote);
      await openFromSidebar(page, "hub", OTHER.hub);
      await expectOpen(page, "hub", OTHER.hub);
      await expectNoReload();
    });

    test("Sessions tab", async ({ page }) => {
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      const panel = page.locator("#sidebar-sessions-panel");
      for (const machine of ["remote", "hub"] as const) {
        await openSidebar(page);
        await page.getByRole("tab", { name: "Sessions" }).click();
        await panel.locator(".sidebar-project").click();
        await panel
          .locator(`[data-machine-projects="${ID[machine]}"] .sidebar-project-option[title="${cwd}"]`)
          .click();
        await panel.locator(`a[href="${sessionPath(machine)}"]`).click();
        await expectOpen(page, machine);
      }
      await expectNoReload();
    });

    test("Cmd+K, a session and a machine", async ({ page }) => {
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      await openPalette(page, OTHER_TITLE.remote);
      await expect(page.locator("[data-palette-results] .palette-result")).toHaveCount(1);
      await page.keyboard.press("Enter");
      await expectOpen(page, "remote", OTHER.remote);
      await openPalette(page, name.hub);
      await page.locator('[data-palette-machine=""]').click();
      await expectOpen(page, "hub");
      await expectNoReload();
    });

    test("Cmd+K, a machine by its number", async ({ page }) => {
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      const { command, touch } = await page.evaluate(() => ({
        command: /mac/i.test(navigator.platform) ? "Meta" : "Control",
        touch: matchMedia("(hover: none)").matches,
      }));
      await openPalette(page, "");
      const row = page.locator(`[data-palette-machine="${REMOTE_ID}"]`);
      const before = await row.boundingBox();
      await expect(row.locator("kbd")).toBeHidden();
      await page.keyboard.down(command);
      await expect(row.locator("kbd")).toBeVisible({ visible: !touch });
      expect(await row.boundingBox()).toEqual(before);
      for (let i = 0; i < 5; i++) await page.keyboard.down("1");
      await page.keyboard.up("1");
      await page.keyboard.up(command);
      await expectOpen(page, "remote");

      await openPalette(page, "");
      await page.keyboard.press(`${command}+Shift+K`);
      await expect(page.locator(".add-machine-sheet")).toBeVisible();
      await expect(page.locator("#sessionPalette")).toBeHidden();
      await expectNoReload();
    });

    test("Cmd+K, where a highlighted row stays in line with the others", async ({ page }) => {
      await open(page, "hub");
      await openPalette(page, name.remote);
      const row = page.locator(`[data-palette-machine="${REMOTE_ID}"]`);
      const left = () =>
        row.evaluate((link) => {
          // Only the row's own: a spinner elsewhere never ends, and finish() throws for it.
          for (const change of link.getAnimations({ subtree: true })) change.finish();
          return link.querySelector(".palette-result-title")!.getBoundingClientRect().x;
        });
      const before = await left();
      await page.keyboard.press("ArrowUp");
      await expect(row).toHaveClass(/palette-result--selected/);
      expect(await left()).toBe(before);
    });

    for (const { from, to } of DIRECTIONS) {
      test(`a new session on the ${to}, from the ${from}`, async ({ page }) => {
        await open(page, from);
        await skipMobileRowMenu(page);
        const expectNoReload = await watchReloads(page);
        const expectUntouched = await guard(from);
        const before = Object.keys(sessionFiles(machines[to]));
        await chooseFromRowMenu(await expandProject(page, to), "New");
        await expect.poll(() => Object.keys(sessionFiles(machines[to])).length).toBe(3);
        const created = Object.keys(sessionFiles(machines[to])).find((file) => !before.includes(file))!;
        const id = created.split("/").at(-1)!;
        await expect(page).toHaveURL(url(sessionPath(to, id)));
        // The address changes first; the previous composer stays a moment.
        await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-session-id", id);
        await sendMessage(page, "first words");
        await expect(messages(page)).toContainText("Stub reply: first words", { timeout: 20_000 });
        await expectNoReload();
        await expectUntouched();
      });
    }

    test("Back and Forward", async ({ page }) => {
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      const historyState = () => page.evaluate(() => history.state);
      const visits: { machine: Machine; id: string; state?: unknown }[] = [
        { machine: "hub", id: twin },
        { machine: "remote", id: twin },
        { machine: "remote", id: OTHER.remote },
        { machine: "hub", id: OTHER.hub },
      ];
      for (const [index, visit] of visits.entries()) {
        if (index > 0) await openFromSidebar(page, visit.machine, visit.id);
        await expectOpen(page, visit.machine, visit.id);
        visit.state = await historyState();
      }
      for (const visit of visits.slice(0, -1).reverse()) {
        await page.evaluate(() => history.back());
        await expectOpen(page, visit.machine, visit.id);
        expect(await historyState()).toEqual(visit.state);
      }
      for (const visit of visits.slice(1)) {
        await page.evaluate(() => history.forward());
        await expectOpen(page, visit.machine, visit.id);
        expect(await historyState()).toEqual(visit.state);
      }
      await expectNoReload();
    });

    test("Settings and Schedules of each machine", async ({ page }) => {
      await post("remote", "/api/settings", { settings: { [AUTO_TITLE]: "true" } });
      for (const machine of MACHINES) {
        await post(machine, "/api/schedules", {
          name: `${machine} job`,
          instructions: "Say hello",
          cronExpr: "",
          enabled: true,
        });
      }
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      const chosen = (machine: Machine) =>
        page.locator(`[data-settings-machine="${ID[machine]}"]`);
      const titles = page.locator(`[data-setting="${AUTO_TITLE}"]`);

      for (const machine of MACHINES) {
        if (machine === "remote") await switchTo(page, machine);
        await openCommandMenu(page, `a[href="${PREFIX[machine]}/settings"]`);
        await expect(page).toHaveURL(url(`${PREFIX[machine]}/settings`));
        await page.locator('[data-settings-nav="sessionTitles"]').click();
        await expect(chosen(machine)).toBeChecked();
        await expect(titles).toBeChecked({ checked: machine === "remote" });
        await page.evaluate(() => history.back());
        await expectOpen(page, machine);

        await openCommandMenu(page, `a[href="${PREFIX[machine]}/schedules"]`);
        await expect(page).toHaveURL(url(`${PREFIX[machine]}/schedules`));
        // The page's own machine comes first.
        await expect(page.getByTestId("schedule-card-name")).toHaveText(
          machine === "hub" ? ["hub job", "remote job"] : ["remote job", "hub job"],
        );
        await page.locator(".session-header-back").click();
        await expectOpen(page, machine);
      }
      await expectNoReload();
    });
  });

  // ── 2. Nothing crosses ───────────────────────────────────────────────────

  for (const { from, to } of DIRECTIONS) {
    test.describe(`leaving the ${from} for the ${to}`, () => {
      test.beforeEach(async () => {
        await addRemote(machines);
        for (const machine of MACHINES) {
          await post(machine, "/api/scratchpad", { project: cwd, content: `${machine} notes` });
          await post(machine, `/api/chat/queue?id=${twin}`, { paused: true }, "PATCH");
        }
        // The same position in the other queue: taking from it would be seen.
        await post(to, `/api/chat/queue?id=${twin}`, {
          message: `waiting on the ${to}`,
          displayText: `waiting on the ${to}`,
        });
      });

      test("a prompt sent just before the switch", async ({ page }) => {
        await open(page, from);
        const expectNoReload = await watchReloads(page);
        const expectUntouched = await guard(to);
        const chat = await hold(page, request("POST", from, "/api/chat"), "request");
        await sendMessage(page, "sent and left");
        await chat.arrived;
        await switchTo(page, to);
        await chat.release();
        await expect.poll(() => twinFile(from)).toContain("Stub reply: sent and left");
        await expectOpen(page, to);
        await expect(messages(page)).not.toContainText("sent and left");
        await expect(draft(page)).toHaveValue("");
        await expectUntouched();
        await switchTo(page, from);
        await expect(messages(page)).toContainText("Stub reply: sent and left");
        await expectNoReload();
      });

      test("a shell command sent just before the switch", async ({ page }) => {
        await open(page, from);
        const expectUntouched = await guard(to);
        const command = await hold(page, request("POST", from, "/api/bash"), "reply");
        await sendMessage(page, "!echo ran and left");
        await command.arrived;
        await switchTo(page, to);
        await command.release();
        await expect.poll(() => twinFile(from)).toContain('"output":"ran and left\\n"');
        await expectOpen(page, to);
        await expect(page.locator(".user-command")).toHaveCount(0);
        await expect(draft(page)).toHaveValue("");
        await expectUntouched();
        await switchTo(page, from);
        await expect(messages(page)).toContainText("ran and left");
      });

      test("a prompt sent while the old page is still on screen", async ({ page }) => {
        await open(page, from);
        const expectUntouched = await guard(to);
        await draft(page).fill("sent during the switch");
        // One task, so the address has changed and the page has not.
        await page.evaluate((path) => {
          history.pushState({}, "", path);
          document.getElementById("pi-chat-send")!.click();
        }, sessionPath(to));
        await expectOpen(page, to);
        await expect.poll(() => twinFile(from)).toContain("Stub reply: sent during the switch");
        await expectUntouched();
      });

      test("queue a message, send it now, and leave", async ({ page }) => {
        await open(page, from);
        const expectNoReload = await watchReloads(page);
        const expectUntouched = await guard(to);
        await sendMessage(page, "long work [[slow:held]]");
        await expect(page.locator("#pi-chat-cancel")).toBeVisible();
        await draft(page).fill("queued on this machine");
        await page.locator("#pi-chat-send").click();
        await expect(queueRows(page)).toHaveText(/queued on this machine/);

        const take = await hold(page, request("POST", from, "/api/chat/queue/take"));
        await queueRows(page).locator(".pi-queue-item-send").click();
        await take.arrived;
        await switchTo(page, to);
        await expect(queueRows(page)).toHaveText(new RegExp(`waiting on the ${to}`));
        await take.release();
        await expect.poll(() => twinFile(from)).toContain("Stub reply: queued on this machine");
        expect(await queuedOn(from)).toEqual([]);
        await expect(page.locator(".pi-queue-item--steer")).toHaveCount(0);
        releaseRun(twin);
        await expect.poll(() => twinFile(from)).toContain("Stub reply: long work");
        await expectUntouched();
        await expectNoReload();
      });

      test("a queued message taken back for editing is not lost", async ({ page }) => {
        await post(from, `/api/chat/queue?id=${twin}`, {
          message: "still thinking about this",
          displayText: "still thinking about this",
        });
        await open(page, from);
        const expectUntouched = await guard(to);
        await expect(queueRows(page)).toHaveCount(1);
        const take = await hold(page, request("POST", from, "/api/chat/queue/take"));
        // A new panel has its first row selected, and E edits it.
        await page.locator(".pi-queue-item--focused").waitFor();
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        await page.keyboard.press("e");
        await take.arrived;
        await draft(page).fill("typed meanwhile");
        await switchTo(page, to);
        await take.release();
        await expect(draft(page)).toHaveValue("");
        await expectUntouched();
        await switchTo(page, from);
        await expect(draft(page)).toHaveValue("still thinking about this\n\ntyped meanwhile");
        expect(await queuedOn(from)).toEqual([]);
      });

      test("a slow rename", async ({ page }) => {
        await open(page, from);
        const expectUntouched = await guard(to);
        const rename = await hold(page, request("POST", from, "/api/rename-session"));
        await openCommandMenu(page, '[data-action="rename"]');
        await answerRename(page, "Renamed and left");
        await rename.arrived;
        // The dialog waits for the answer; closing it does not stop the rename.
        const dialog = page.getByRole("dialog", { name: "Rename session" });
        await expect(dialog).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);
        await switchTo(page, to);
        await rename.release();
        expect(twinFile(from)).toContain("Renamed and left");
        await expectOpen(page, to);
        await expectUntouched();
      });

      for (const { what, title } of [
        { what: "delete", title: "Delete" },
        { what: "fork", title: "Fork" },
        { what: "rename", title: "Rename" },
      ]) {
        test(`an open ${what} confirmation closes with its page`, async ({ page }) => {
          await openWithBackTo(page, from, to);
          if (what === "delete") await skipMobileRowMenu(page);
          const expectFromUntouched = await guard(from);
          const expectToUntouched = await guard(to);
          if (what === "delete") {
            await expandProject(page, from);
            await chooseFromRowMenu(sidebarLink(page, from), "Delete…");
          } else if (what === "rename") {
            await openCommandMenu(page, '[data-action="rename"]');
          } else {
            await messages(page).locator(".user-message .fork-btn").first().dispatchEvent("click");
          }
          const dialog = page.locator(".confirm-dialog");
          await expect(dialog.getByRole("button", { name: title })).toBeVisible();
          await page.evaluate(() => history.back());
          await expectOpen(page, to);
          await expect(dialog).toHaveCount(0);
          await expectFromUntouched();
          await expectToUntouched();
        });
      }

      for (const action of ["Delete…", "Archive"]) {
        test(`a slow ${action.replace("…", "").toLowerCase()} of the open session`, async ({ page }) => {
          await open(page, from);
          await skipMobileRowMenu(page);
          const expectUntouched = await guard(to);
          await expandProject(page, from);
          const archive = await hold(page, request("POST", from, "/api/archive"));
          await chooseFromRowMenu(sidebarLink(page, from), action);
          if (action === "Delete…") {
            await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
          }
          await archive.arrived;
          await switchTo(page, to);
          await archive.release();
          expect(twinFile(from)).toBe("");
          // Its own page would now leave for another session; this one must not.
          await expectOpen(page, to);
          await expectUntouched();
        });
      }

      test("a slow fork", async ({ page }) => {
        await open(page, from);
        const expectUntouched = await guard(to);
        const alerts: string[] = [];
        page.on("dialog", (dialog) => {
          alerts.push(dialog.message());
          return dialog.dismiss();
        });
        const fork = await hold(page, request("POST", from, "/api/fork-session"));
        await messages(page).locator(".user-message .fork-btn").first().dispatchEvent("click");
        await page.getByRole("alertdialog").getByRole("button", { name: "Fork" }).click();
        await fork.arrived;
        await switchTo(page, to);
        await fork.release();
        expect(Object.keys(sessionFiles(machines[from]))).toHaveLength(3);
        await expectOpen(page, to);
        expect(alerts).toEqual([]);
        await expectUntouched();
      });

      test("a slow list of messages to fork from", async ({ page }) => {
        await open(page, from);
        const expectUntouched = await guard(to);
        // Not the check for missed messages, which asks for a count.
        const isList = request("GET", from, "/api/session", `?id=${twin}`);
        const list = await hold(page, (each) => isList(each) && !each.url().includes("count="));
        await openCommandMenu(page, '[data-action="fork"]');
        await list.arrived;
        await switchTo(page, to);
        await list.release();
        await expect(page.locator(".fork-palette")).toHaveCount(0);
        await expectOpen(page, to);
        await expectUntouched();
      });

      test("notes typed just before the switch", async ({ page }) => {
        await page.clock.install();
        await open(page, from);
        const expectUntouched = await guard(to);
        await page.locator("#toggle-right-sidebar-btn").click();
        const textarea = page.locator("#scratchpad-textarea");
        await expect(textarea).toHaveValue(`${from} notes`);
        await page.locator("#scratchpad-mode").click();
        await textarea.fill(`${from} notes, and more`);
        await push(page, sessionPath(to));
        await expectOpen(page, to);
        // The notes are saved a second after typing.
        await page.clock.runFor(2_000);
        await expect.poll(() => notes(from)).toBe(`${from} notes, and more`);
        await expect(textarea).toHaveValue(`${to} notes`);
        await expectUntouched();
      });

      test("the thinking level, chosen twice", async ({ page }) => {
        await open(page, from);
        const expectUntouched = await guard(to);
        const label = page.locator("#pi-chat-thinking-label");
        const choose = async (level: string) => {
          await label.click();
          await page.locator(`#pi-chat-thinking-list [data-level="${level}"]`).click();
        };
        const first = await hold(page, request("POST", from, "/api/set-thinking-level"));
        await choose("high");
        await first.arrived;
        // Waits for the first one, so it is sent after the switch.
        await choose("low");
        await switchTo(page, to);
        await expect(label).toHaveText("medium");
        await first.release();
        await expect.poll(async () => (await worker(from)).thinkingLevel).toBe("low");
        await expect(label).toHaveText("medium");
        await expectUntouched();
      });

      test("the model", async ({ page }) => {
        await open(page, from);
        const expectUntouched = await guard(to);
        const label = page.locator("#pi-chat-model-label");
        const setModel = await hold(page, request("POST", from, "/api/set-model"));
        await label.click();
        await page.locator(`#pi-chat-model-list [data-model-id="${MODEL[from]}"]`).click();
        await setModel.arrived;
        await switchTo(page, to);
        await setModel.release();
        expect((await worker(from)).model).toBe(MODEL[from]);
        await expect(label).not.toContainText(MODEL[from]);
        await label.click();
        await expect(page.locator("#pi-chat-model-list .model-item")).toHaveText([MODEL[to]]);
        await expectUntouched();
      });

      test("a btw message whose chat is still being created", async ({ page }) => {
        await watchStreams(page);
        await open(page, from);
        test.skip(await isMobileLayout(page), "the btw window is desktop-oriented");
        const expectUntouched = await guard(to);
        await page.locator("#pi-btw-button").click();
        const created = await hold(page, request("POST", from, "/api/btw/new"));
        await page.locator("#pi-btw-input").fill("a side question");
        await page.locator("#pi-btw-send").click();
        await created.arrived;
        await switchTo(page, to);
        await created.release();
        await expect
          .poll(() => Object.values(sessionFiles(machines[from])).join())
          .toContain("Stub reply: a side question");
        await expect(page.locator(".pi-btw-window")).toHaveCount(1);
        await expect(page.locator(".pi-btw-window")).not.toContainText("a side question");
        const { sessionId: btwId } = await read(from, `/api/btw?parent=${twin}`);
        expect((await openStreams(page)).filter((stream) => stream.includes(btwId))).toEqual([]);
        await expectUntouched();
      });

      // ── 4. Slow session ────────────────────────────────────────────────

      test("a session that loads slowly", async ({ page }) => {
        await open(page, from, OTHER[from]);
        const expectNoReload = await watchReloads(page);
        const load = await hold(page, request("GET", from, "/api/session", `?id=${twin}`));
        await openFromSidebar(page, from);
        await load.arrived;
        // The header works while the session loads.
        await expect(page.locator(".session-loading")).toBeVisible();
        await switchTo(page, to);
        const shown = await messages(page).innerText();
        await load.release();
        await expectOpen(page, to);
        expect(await messages(page).innerText()).toBe(shown);
        // Nor was it kept as the other one's.
        await switchTo(page, from);
        await expect(messages(page)).not.toContainText(TWIN_TITLE[to]);
        await expectNoReload();
      });

      // ── 5. Drafts ──────────────────────────────────────────────────────

      const attached = (page: Page) => page.locator(".pi-chat-attachment img");
      const writeDraft = async (page: Page, text: string) => {
        await draft(page).fill(text);
        await page
          .locator("#pi-chat-images")
          .setInputFiles({ name: "dot.png", mimeType: "image/png", buffer: PNG });
        await expect(attached(page)).toHaveCount(1);
      };

      test("a draft with an image waits for the return", async ({ page }) => {
        await open(page, from);
        const expectNoReload = await watchReloads(page);
        const expectUntouched = await guard(to);
        await writeDraft(page, "half a thought");
        await switchTo(page, to);
        await expect(draft(page)).toHaveValue("");
        await expect(attached(page)).toHaveCount(0);
        await expectUntouched();
        await switchTo(page, from);
        await expect(draft(page)).toHaveValue("half a thought");
        await expect(attached(page)).toHaveCount(1);
        await page.locator("#pi-chat-send").click();
        await expect
          .poll(() => twinFile(from))
          .toContain(`Stub reply: half a thought (images: image/png/${PNG.length})`);
        await expectNoReload();
      });

      test("a draft comes back when sending it fails after the switch", async ({ page }) => {
        await open(page, from);
        const expectUntouched = await guard(to);
        await writeDraft(page, "never arrived");
        const chat = await hold(page, request("POST", from, "/api/chat"), "failure");
        await page.locator("#pi-chat-send").click();
        await chat.arrived;
        await switchTo(page, to);
        await chat.release();
        await expect(draft(page)).toHaveValue("");
        await expect(attached(page)).toHaveCount(0);
        await expectUntouched();
        await switchTo(page, from);
        await expect(draft(page)).toHaveValue("never arrived");
        await expect(attached(page)).toHaveCount(1);
        expect(twinFile(from)).not.toContain("never arrived");
      });
    });
  }

  test("a setting is saved on the machine of the page", async ({ page }) => {
    await addRemote(machines);
    await post("remote", "/api/settings", { settings: { [AUTO_TITLE]: "true" } });
    const titles = page.locator(`[data-setting="${AUTO_TITLE}"]`);
    const saved = async (machine: Machine) =>
      (await read(machine, "/api/settings")).settings[AUTO_TITLE];
    await page.goto(url("/settings?section=sessionTitles"));
    await expect(titles).not.toBeChecked();
    const expectNoReload = await watchReloads(page);

    // From one settings page straight to the other, as with Back and Forward.
    await push(page, `${PREFIX.remote}/settings?section=sessionTitles`);
    await expect(titles).toBeChecked();
    await titles.dispatchEvent("click");
    await expect.poll(() => saved("remote")).toBe("false");
    expect(await saved("hub")).toBe("false");
    await titles.dispatchEvent("click");
    await expect.poll(() => saved("remote")).toBe("true");
    expect(await saved("hub")).toBe("false");

    await page.evaluate(() => history.back());
    await expect(titles).not.toBeChecked();
    await titles.dispatchEvent("click");
    await titles.dispatchEvent("click");
    await expect.poll(() => saved("hub")).toBe("false");
    expect(await saved("remote")).toBe("true");
    await expectNoReload();
  });

  test("a new schedule starts with the machine of the page", async ({ page }) => {
    await addRemote(machines);
    await page.goto(url("/schedules"));
    const expectNoReload = await watchReloads(page);
    const editor = page.getByRole("dialog", { name: "New schedule" });
    for (const machine of ["remote", "hub"] as const) {
      await push(page, `${PREFIX[machine]}/schedules`);
      await page
        .getByRole("button", { name: "New schedule" })
        .filter({ visible: true })
        .first()
        .click();
      await expect(editor.getByRole("combobox", { name: "Machine", exact: true })).toHaveValue(
        ID[machine],
      );
      await editor.getByTestId("schedule-name").fill(`From the ${machine}`);
      await editor.getByTestId("schedule-instructions").fill("Say hello");
      await editor.getByTestId("schedule-frequency").selectOption("manual");
      await editor.getByRole("button", { name: "Save" }).click();
      await expect(editor).toHaveCount(0);
    }
    for (const machine of MACHINES) {
      const { schedules } = await read(machine, "/api/schedules");
      expect(schedules.map((schedule: { name: string }) => schedule.name)).toEqual([
        `From the ${machine}`,
      ]);
    }
    await expectNoReload();
  });

  // ── 3. The same id ───────────────────────────────────────────────────────

  test("the same session id shows each machine's own session", async ({ page }) => {
    await addRemote(machines);
    await open(page, "hub");
    const expectNoReload = await watchReloads(page);
    // What the messages and the composer say, in every frame.
    await page.evaluate(() => {
      const seen = new Set<string>();
      Object.assign(window, { e2eViews: seen });
      const look = () => {
        const text = document.querySelector("#messages")?.textContent ?? "";
        const composer = document.querySelector("[data-composer-machine]")?.textContent;
        for (const title of ["Hub twin", "Remote twin"]) {
          if (composer && text.includes(title)) seen.add(`${title}: ${composer}`);
        }
        requestAnimationFrame(look);
      };
      look();
    });
    for (const machine of ["remote", "hub", "remote"] as const) {
      await openFromSidebar(page, machine);
      await expectOpen(page, machine);
      const other = machine === "hub" ? "remote" : "hub";
      await expect(messages(page)).not.toContainText(TWIN_TITLE[other]);
      await sendMessage(page, `hello ${machine}`);
      await expect(messages(page)).toContainText(`Stub reply: hello ${machine}`, { timeout: 20_000 });
      await expect(messages(page)).not.toContainText(`hello ${other}`);
      expect(twinFile(other)).not.toContain(`hello ${machine}`);
    }
    const views = await page.evaluate(() => [
      ...(window as unknown as { e2eViews: Set<string> }).e2eViews,
    ]);
    expect(views.sort()).toEqual([`Hub twin: Running on ${name.hub}`, `Remote twin: Running on ${name.remote}`]);
    await expectNoReload();
  });

  /** Records what every frame shows from now on; the result returns the different ones. */
  async function recordFrames(page: Page) {
    await page.evaluate(() => {
      const frames = new Set<string>();
      Object.assign(window, { e2eFrames: frames });
      const box = (selector: string) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect();
        return rect ? [rect.x, rect.y, rect.width, rect.height].map(Math.round).join() : "gone";
      };
      const look = () => {
        const parts = {
          header: box(".session-header-bar"),
          sidebar: box("#sidebar"),
          content: box("#content-container"),
          composer: box("#pi-chat-composer"),
          messages: document.querySelector("#messages")?.textContent?.trim() ? "shown" : "blank",
          list: document.querySelector(".sidebar-projects-list a") ? "shown" : "blank",
        };
        frames.add(JSON.stringify(parts));
        requestAnimationFrame(look);
      };
      look();
    });
    return () =>
      page.evaluate(() => [...(window as unknown as { e2eFrames: Set<string> }).e2eFrames]);
  }

  // ── Steady frames ────────────────────────────────────────────────────────

  for (const view of ["all machines", "one machine"]) {
    test(`no blank or moving frame, showing ${view}`, async ({ page }) => {
      await addRemote(machines);
      if (view === "one machine") await showOneMachine(page);
      await open(page, "hub");
      const goTo = async (machine: Machine) => {
        await push(page, sessionPath(machine));
        await expectOpen(page, machine);
        // The first visit loads the list; after that it must be there at once.
        await expect(
          page.locator(`.sidebar-projects-list [data-machine-group="${ID[machine]}"] a`),
        ).toHaveCount(2);
      };
      await goTo("remote");
      const recorded = await recordFrames(page);
      for (const machine of ["hub", "remote", "hub"] as const) await goTo(machine);
      const frames = await recorded();
      expect(frames).toHaveLength(1);
      expect(frames[0]).not.toMatch(/blank|gone/);
    });
  }

  test("a machine's list is there on the first visit through the menu", async ({ page }) => {
    await addRemote(machines);
    await showOneMachine(page);
    await open(page, "hub");
    const listed = page.waitForResponse(url(`${PREFIX.remote}/api/session-index`));
    await openMachineMenu(page);
    await (await listed).finished();
    const recorded = await recordFrames(page);
    await machineOption(page, REMOTE_ID).click();
    await expectOpen(page, "remote");
    await openSidebar(page);
    await expect(sidebarLink(page, "remote")).toBeInViewport();
    expect((await recorded()).filter((frame) => /blank|gone/.test(frame))).toEqual([]);
  });

  // The list belongs to the machine, not to what was on screen when it was asked for.
  for (const how of ["a page loaded on the remote", "a move to the remote"]) {
    test(`a session list that arrives after the session, ${how}`, async ({ page }) => {
      await addRemote(machines);
      await showOneMachine(page);
      if (how === "a move to the remote") await open(page, "hub");
      const list = await hold(page, request("GET", "remote", "/api/session-index"));
      if (how === "a move to the remote") await push(page, sessionPath("remote"));
      else await page.goto(url(sessionPath("remote")));
      await list.arrived;
      await expect(messages(page)).toContainText(TWIN_TITLE.remote);
      await expect(page.locator("#pi-chat-composer")).toBeVisible();
      await list.release();
      await openSidebar(page);
      await expandProject(page, "remote");
      await expect(sidebarLink(page, "remote")).toBeInViewport();
      await expect(sidebarLink(page, "remote", OTHER.remote)).toBeInViewport();
    });
  }

  // ── Scroll positions ─────────────────────────────────────────────────────

  for (const view of ["all machines", "one machine"]) {
    test(`the sidebar keeps its scroll position, showing ${view}`, { tag: REAL_DENSITY }, async ({ page }) => {
      await addRemote(machines);
      for (const machine of MACHINES) {
        for (let i = 0; i < 25; i++) {
          await post(machine, "/api/projects", { path: realWorkingDir(), action: "register" });
        }
      }
      if (view === "one machine") await showOneMachine(page);
      await open(page, "hub");
      const list = page.locator(".sidebar-projects-list");
      const headings = (machine: Machine) =>
        list.locator(`[data-machine-group="${ID[machine]}"] .sidebar-project-heading`);
      const scrollTop = () => list.evaluate((element) => element.scrollTop);
      const scrollTo = (top: number) =>
        list.evaluate((element, value) => {
          const scrolled = new Promise((resolve) =>
            element.addEventListener("scroll", resolve, { once: true }),
          );
          element.scrollTop = value;
          return scrolled.then(() => {});
        }, top);
      await expect(headings("hub")).toHaveCount(26);
      // Less than the shortest viewport can scroll.
      await scrollTo(150);
      await push(page, sessionPath("remote"));
      await expectOpen(page, "remote");
      await expect(headings("remote")).toHaveCount(26);
      if (view === "all machines") {
        expect(await scrollTop()).toBe(150);
      } else {
        // Its own list, so its own position.
        expect(await scrollTop()).toBe(0);
        await scrollTo(90);
      }
      await push(page, sessionPath("hub"));
      await expectOpen(page, "hub");
      await expect.poll(scrollTop).toBe(150);
      await push(page, sessionPath("remote"));
      await expectOpen(page, "remote");
      await expect.poll(scrollTop).toBe(view === "all machines" ? 150 : 90);
    });
  }

  test.describe("the place in a long session", { tag: REAL_DENSITY }, () => {
    const LONG = "long.jsonl";
    let lines: string[];

    test.beforeEach(async ({ page }) => {
      await addRemote(machines);
      // The same entry ids on both machines: only the machine tells them apart.
      const { entries, lastId } = buildSession({ cwd });
      const all: unknown[] = entries;
      lines = [];
      let parentId = lastId;
      for (let i = 0; i < 30; i++) {
        const { id, entry } = assistantTextEntry(parentId, `Line ${i}. ${"More words. ".repeat(40)}`);
        all.push(entry);
        lines.push(id);
        parentId = id;
      }
      for (const machine of MACHINES) {
        seedSession(machines[machine].sessionsDir, LONG, cwd, `Long on the ${machine}`, all);
      }
      await page.goto(url(sessionPath("hub", LONG)));
      await expect(messages(page)).toContainText("Long on the hub");
      await expect.poll(() => fromBottom(page)).toBeLessThan(5);
    });

    const goTo = async (page: Page, machine: Machine, id = LONG, query = "") => {
      await push(page, sessionPath(machine, id) + query);
      if (id === LONG) await expect(messages(page)).toContainText(`Long on the ${machine}`);
      else await expectOpen(page, machine, id);
    };
    const fromBottom = (page: Page) =>
      page.locator("#content").evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight);
    /** How far line `index` is from the top of the content. */
    const lineTop = (page: Page, index: number) =>
      page.evaluate((id) => {
        const top = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect().top;
        return Math.round(top(`#entry-${id}`) - top("#content"));
      }, lines[index]);
    const readAt = async (page: Page, index: number) => {
      const distance = await lineTop(page, index);
      await page.locator("#content").evaluate(async (el, by) => {
        el.scrollTop += by + 20;
        // The page notes the place in the frame after the scroll event.
        for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
      }, distance);
      expect(await lineTop(page, index)).toBe(-20);
    };
    const expectAt = async (page: Page, index: number) => {
      await expect
        .poll(async () => Math.abs((await lineTop(page, index)) + 20))
        .toBeLessThanOrEqual(2);
    };

    test("is kept per machine and session", async ({ page }) => {
      await readAt(page, 5);
      await goTo(page, "remote");
      await expect.poll(() => fromBottom(page)).toBeLessThan(5);
      await readAt(page, 12);
      await goTo(page, "hub");
      await expectAt(page, 5);
      await goTo(page, "remote");
      await expectAt(page, 12);
      // Also between two sessions of one machine.
      await goTo(page, "remote", OTHER.remote);
      await goTo(page, "remote");
      await expectAt(page, 12);
    });

    test("does not move for a run while the user is away, or after", async ({ page }) => {
      await readAt(page, 5);
      await goTo(page, "remote");
      await startRun(machines.hub, HUB_TOKEN, LONG, "written meanwhile");
      await expect
        .poll(() => Object.values(sessionFiles(machines.hub)).join())
        .toContain("Stub reply: written meanwhile");
      await goTo(page, "hub");
      await expect(messages(page)).toContainText("Stub reply: written meanwhile");
      await expectAt(page, 5);
      await startRun(machines.hub, HUB_TOKEN, LONG, "written while reading");
      await expect(messages(page)).toContainText("Stub reply: written while reading");
      await expectAt(page, 5);
    });

    test("is the newest message for a user who was at the bottom", async ({ page }) => {
      await readAt(page, 5);
      await page.locator("#content").evaluate((el) => (el.scrollTop = el.scrollHeight));
      await expect.poll(() => fromBottom(page)).toBeLessThan(5);
      await goTo(page, "remote");
      await startRun(machines.hub, HUB_TOKEN, LONG, "written meanwhile");
      await expect
        .poll(() => Object.values(sessionFiles(machines.hub)).join())
        .toContain("Stub reply: written meanwhile");
      await goTo(page, "hub");
      await expect(messages(page).getByText("Stub reply: written meanwhile")).toBeInViewport();
      await startRun(machines.hub, HUB_TOKEN, LONG, "written while watching");
      await expect(messages(page).getByText("Stub reply: written while watching")).toBeInViewport();
    });

    test("gives way to a link to a message", async ({ page }) => {
      await readAt(page, 5);
      await goTo(page, "remote");
      await goTo(page, "hub", LONG, `&leafId=${lines.at(-1)}&targetId=${lines[20]}`);
      await expect(page.locator(`#entry-${lines[20]}`)).toBeInViewport({ ratio: 0.5 });
      await expect(page.locator(`#entry-${lines[5]}`)).not.toBeInViewport();
    });
  });

  // ── 6. Streams ───────────────────────────────────────────────────────────

  for (const view of ["all machines", "one machine"]) {
    test(`never more than two event streams, showing ${view}`, async ({ page }) => {
      await addRemote(machines);
      await watchStreams(page);
      if (view === "one machine") await showOneMachine(page);
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      const expectOwnStreams = (machine: Machine, id = twin) => {
        const list =
          view === "one machine"
            ? `${PREFIX[machine]}/events?id=__all__`
            : `/api/machines/events?page=${ID[machine]}`;
        return expect
          .poll(() => openStreams(page))
          .toEqual([list, `${PREFIX[machine]}/events?id=${id}`].sort());
      };
      await expectOwnStreams("hub");
      for (const machine of ["remote", "hub"] as const) {
        await push(page, sessionPath(machine));
        await expectOpen(page, machine);
        await expectOwnStreams(machine);
        await push(page, sessionPath(machine, OTHER[machine]));
        await expectOpen(page, machine, OTHER[machine]);
        await expectOwnStreams(machine, OTHER[machine]);
      }
      // There and back before the first one has loaded.
      await push(page, sessionPath("remote"));
      await push(page, sessionPath("hub"));
      await push(page, sessionPath("remote"));
      await expectOpen(page, "remote");
      await expectOwnStreams("remote");
      const peak = await streamPeak(page);
      expect(peak.length, peak.join("\n")).toBeLessThanOrEqual(2);
      await expectNoReload();
    });
  }

  // ── 7. A machine that cannot be used ─────────────────────────────────────

  test.describe("a machine that cannot be used", () => {
    /** The shell around the notice still opens another machine. */
    async function expectUsableShell(page: Page) {
      await expect(switcher(page)).toBeVisible();
      await openFromSidebar(page, "hub", OTHER.hub);
      await expectOpen(page, "hub", OTHER.hub);
      await page.evaluate(() => history.back());
    }

    test("offline", async ({ page }) => {
      await addRemote(machines);
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      const port = Number(new URL(machines.remote.baseURL).port);
      await stopServerAndWait(machines.remote);
      const notice = unavailable(page, "machine_offline");

      await switchMachine(page, REMOTE_ID);
      await expect(notice).toContainText(REMOTE_ID);
      await notice.locator("[data-machine-back]").click();
      await expectOpen(page, "hub");
      await expect(notice).toHaveCount(0);

      await switchMachine(page, REMOTE_ID);
      await notice.locator("[data-machine-settings]").click();
      await expect(page).toHaveURL(url("/settings?section=machines"));
      await expect(page.locator(`[data-machine-row="${REMOTE_ID}"]`)).toContainText("Offline");
      await page.evaluate(() => history.back());
      await expect(notice).toBeVisible();

      await openMachineMenu(page);
      await page.locator("[data-machine-all]").click();
      await expectUsableShell(page);
      await expect(notice).toBeVisible();

      machines.remote = await launchServer(machines.remote.agentDir, port, {
        token: REMOTE_TOKEN,
        env: { STUB_PI_MODELS: MODEL.remote },
      });
      await expect(notice).toHaveCount(0, { timeout: 30_000 });
      await expectOpen(page, "remote");
      await expectNoReload();
    });

    test("going offline keeps the draft and the shell", async ({ page }) => {
      await addRemote(machines);
      await open(page, "remote");
      const expectNoReload = await watchReloads(page);
      await draft(page).fill("typed before the outage");
      const port = Number(new URL(machines.remote.baseURL).port);
      await stopServerAndWait(machines.remote);
      const notice = unavailable(page, "machine_offline");
      await expect(notice).toBeVisible({ timeout: 30_000 });
      await expect(draft(page)).toBeInViewport();
      await expectUsableShell(page);
      await expect(notice).toBeVisible();
      machines.remote = await launchServer(machines.remote.agentDir, port, {
        token: REMOTE_TOKEN,
        env: { STUB_PI_MODELS: MODEL.remote },
      });
      await expect(notice).toHaveCount(0, { timeout: 30_000 });
      await expectOpen(page, "remote");
      await expect(draft(page)).toHaveValue("typed before the outage");
      await expectNoReload();
    });

    test("unauthorized", async ({ page }) => {
      const id = await addRemote(machines, "wrong-token");
      await open(page, "hub");
      const expectNoReload = await watchReloads(page);
      const notice = unavailable(page, "machine_unauthorized");
      await push(page, sessionPath("remote"));
      await expect(notice).toContainText(REMOTE_ID);
      await expectUsableShell(page);
      await expect(notice).toBeVisible();
      await post("hub", "/api/machines", {
        id,
        name: REMOTE_ID,
        url: machines.remote.baseURL,
        token: REMOTE_TOKEN,
      });
      await expect(notice).toHaveCount(0, { timeout: 30_000 });
      await expectOpen(page, "remote");
      await expectNoReload();
    });

    test("a check from before it works again does not bring the notice back", async ({ page }) => {
      const id = await addRemote(machines, "wrong-token");
      await open(page, "hub");
      const notice = unavailable(page, "machine_unauthorized");
      await push(page, sessionPath("remote"));
      await expect(notice).toBeVisible();
      await push(page, sessionPath("hub"));
      await expectOpen(page, "hub");

      const check = await hold(page, request("GET", "remote", "/api/machine-info"));
      await page.evaluate(() => history.back());
      await expect(notice).toBeVisible();
      await check.arrived;
      await post("hub", "/api/machines", {
        id,
        name: REMOTE_ID,
        url: machines.remote.baseURL,
        token: REMOTE_TOKEN,
      });
      await expect(notice).toHaveCount(0);
      await expectOpen(page, "remote");
      await check.release();
      expect(await notice.count()).toBe(0);
      await expectOpen(page, "remote");
      await expect(messages(page)).toBeVisible();
    });

    test("unknown", async ({ page }) => {
      await page.goto(url(sessionPath("remote")));
      const notice = unavailable(page, "machine_unknown");
      await expect(notice).toBeVisible();
      const expectNoReload = await watchReloads(page);
      await switchMachine(page, "");
      await expect(messages(page)).toContainText(TWIN_TITLE.hub);
      await expect(notice).toHaveCount(0);
      await page.evaluate(() => history.back());
      await expect(notice).toBeVisible();
      // Its address starts to work once a machine with that id is added.
      await addRemote(machines);
      await expect(notice).toHaveCount(0, { timeout: 30_000 });
      await expectOpen(page, "remote");
      await expectNoReload();
    });
  });

  // ── 8. Addresses ─────────────────────────────────────────────────────────

  test("a remote session opens from its address, after a reload and in a new tab", async ({
    page,
    context,
  }) => {
    await addRemote(machines);
    await open(page, "remote");
    await openFromSidebar(page, "hub");
    await expectOpen(page, "hub");
    await openFromSidebar(page, "remote", OTHER.remote);
    await expectOpen(page, "remote", OTHER.remote);
    await page.reload();
    await expectOpen(page, "remote", OTHER.remote);
    const expectNoReload = await watchReloads(page);
    await page.evaluate(() => history.back());
    await expectOpen(page, "hub");

    await openSidebar(page);
    await expandProject(page, "remote");
    const tab = context.waitForEvent("page");
    await sidebarLink(page, "remote").click({ modifiers: ["ControlOrMeta"] });
    await expectOpen(await tab, "remote");
    await expectOpen(page, "hub");
    await expectNoReload();
  });
});
