import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { lowDensityInWebKit, REAL_DENSITY } from "../lib/density";
import { releaseRun } from "../lib/chat";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  machineOption,
  openMachineMenu,
  openSidebar,
  openStreams,
  REMOTE_ENV,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeTwoMachines,
  seedSession,
  sendMessage,
  sessionFiles,
  signIn,
  startRun,
  startTwoMachines,
  switcher,
  watchStreams,
  type TwoMachines,
} from "../lib/machines";
import { answerRename } from "../lib/rename";
import { launchServer, stopServerAndWait } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

test.use(lowDensityInWebKit);

// "All machines", on by default once a machine is added: one page lists the
// projects and sessions of every machine. machines.spec.ts covers the rest.

const HUB_SESSION = "on-hub.jsonl";
const REMOTE_SESSION = "on-remote.jsonl";
// The same id and project path on both machines, yet two different sessions.
// Unique, because releaseRun() finds a held run by its session id alone.
const TWIN = `twin-${randomUUID()}.jsonl`;
const ALL = "All machines";

test.describe("all machines", () => {
  let machines: TwoMachines;
  let cwd: string;
  let hubName: string;

  test.describe.configure({ timeout: 120_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    cwd = realWorkingDir();
    machines = await startTwoMachines(`all-${testInfo.workerIndex}`, {
      hub: (dir) => {
        seedSession(dir, HUB_SESSION, cwd, "Written on the hub");
        seedSession(dir, TWIN, cwd, "Hub twin");
      },
      remote: (dir) => {
        seedSession(dir, REMOTE_SESSION, cwd, "Written on the remote");
        seedSession(dir, TWIN, cwd, "Remote twin");
      },
    });
    await addRemote(machines);
    hubName = (await (await api(machines.hub, HUB_TOKEN, "/api/machines")).json()).self.name;
    await signIn(page, machines.hub);
    await collapseScratchpad(page);
    // Only where nothing is stored yet, so a test can change tab and reload.
    await page.addInitScript(() => {
      if (!localStorage.getItem("pi-web:v1:left-sidebar-tab")) {
        localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects");
      }
    });
  });

  test.afterEach(async () => {
    await removeTwoMachines(machines);
  });

  const sessionPath = (machine: string, id: string) =>
    `${machine && `/m/${machine}`}/session?id=${id}`;
  const sessionUrl = (machine: string, id: string) =>
    machines.hub.baseURL + sessionPath(machine, id);
  const group = (page: Page, machine: string) =>
    page.locator(`.sidebar-projects-list [data-machine-group="${machine}"]`);
  const groupHeading = (page: Page, machine: string) =>
    group(page, machine).locator(".sidebar-machine-heading");
  const project = (page: Page, machine: string, path = cwd) =>
    group(page, machine).locator(`.sidebar-project-heading[title="${path}"]`);
  const row = (page: Page, machine: string, id: string) =>
    group(page, machine).locator(`a[href="${sessionPath(machine, id)}"]`);
  const allMachinesOption = (page: Page) => page.locator("[data-machine-all]");
  // Only results from another machine carry a machine label.
  const paletteResults = (page: Page) => page.locator("[data-palette-results] .palette-result");
  const paletteLabel = (page: Page) => page.locator("[data-palette-session-machine]");

  async function openHub(page: Page) {
    await page.goto(sessionUrl("", HUB_SESSION));
    await expect(page.locator("#messages")).toContainText("Written on the hub");
  }

  async function openRemote(page: Page) {
    await page.goto(sessionUrl(REMOTE_ID, REMOTE_SESSION));
    await expect(page.locator("#messages")).toContainText("Written on the remote");
  }

  // The project of the open session is already expanded; others are not.
  async function expandProject(page: Page, machine: string) {
    const heading = project(page, machine);
    await expect(heading).toBeVisible();
    if ((await heading.getAttribute("aria-expanded")) === "false") await heading.click();
    await expect(heading).toHaveAttribute("aria-expanded", "true");
  }

  async function chooseFromRowMenu(target: ReturnType<Page["locator"]>, item: string) {
    await target.hover();
    await target.locator("xpath=..").locator(".row-menu-button").click();
    await target.page().getByRole("menuitem", { name: item, exact: true }).click();
  }

  async function openPalette(page: Page, query: string) {
    await page.evaluate(() =>
      (window as unknown as { __piOpenSessionPalette: () => void }).__piOpenSessionPalette(),
    );
    await page.locator("#session-palette-search").fill(query);
  }

  // A value that a full page load would lose.
  const markPage = (page: Page) =>
    page.evaluate(() => void Object.assign(window, { e2eSamePage: true }));
  const isSamePage = (page: Page) => page.evaluate(() => "e2eSamePage" in window);

  async function projectPrefs(server: "hub" | "remote") {
    const token = server === "hub" ? HUB_TOKEN : REMOTE_TOKEN;
    const { projects, filterEnabled } = await (
      await api(machines[server], token, "/api/projects")
    ).json();
    const enabled = Object.fromEntries(
      projects.map(({ path, enabled }: { path: string; enabled: boolean }) => [path, enabled]),
    );
    return { filterEnabled, enabled };
  }

  test("is on by default and lists the same path once per machine", async ({ page }) => {
    const onlyOnHub = realWorkingDir();
    const onlyOnRemote = realWorkingDir();
    await api(machines.hub, HUB_TOKEN, "/api/projects", {
      body: { path: onlyOnHub, action: "register" },
    });
    await api(machines.remote, REMOTE_TOKEN, "/api/projects", {
      body: { path: onlyOnRemote, action: "register" },
    });

    for (const { open, order } of [
      { open: openHub, order: ["", REMOTE_ID] },
      { open: openRemote, order: [REMOTE_ID, ""] },
    ]) {
      await open(page);
      await expect(switcher(page)).toContainText(ALL);
      await openMachineMenu(page);
      await expect(allMachinesOption(page)).toHaveAttribute("aria-checked", "true");
      await expect(page.locator('.machine-menu [aria-checked="true"]')).toHaveCount(1);
      await page.keyboard.press("Escape");

      await openSidebar(page);
      // The page's own machine comes first.
      await expect
        .poll(() =>
          page
            .locator(".sidebar-projects-list [data-machine-group]")
            .evaluateAll((groups) => groups.map((el) => el.getAttribute("data-machine-group"))),
        )
        .toEqual(order);
      await expect(groupHeading(page, "")).toContainText(hubName);
      await expect(groupHeading(page, REMOTE_ID)).toContainText(REMOTE_ID);
      for (const id of order) await expect(project(page, id)).toHaveCount(1);
      await expect(project(page, "", onlyOnHub)).toHaveCount(1);
      await expect(project(page, "", onlyOnRemote)).toHaveCount(0);
      await expect(project(page, REMOTE_ID, onlyOnRemote)).toHaveCount(1);
      await expect(project(page, REMOTE_ID, onlyOnHub)).toHaveCount(0);
    }
  });

  test("a collapsed machine stays collapsed after a reload", async ({ page }) => {
    await openHub(page);
    await openSidebar(page);
    await expect(project(page, REMOTE_ID)).toBeVisible();
    const toggle = groupHeading(page, REMOTE_ID);
    await toggle.click();
    await expect(project(page, REMOTE_ID)).toBeHidden();
    await page.reload();
    await openSidebar(page);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(project(page, REMOTE_ID)).toBeHidden();
    await expect(project(page, "")).toBeVisible();
  });

  test("opens a session of the other machine from the sidebar, and back", async ({ page }) => {
    await openHub(page);
    await markPage(page);
    await openSidebar(page);
    await expandProject(page, REMOTE_ID);
    // Both twins have the same id, so each must be prefetched from its own machine.
    const prefetches: string[] = [];
    page.on("request", (request) => {
      const { pathname, searchParams } = new URL(request.url());
      if (pathname.endsWith("/api/session") && searchParams.get("id") === TWIN) {
        prefetches.push(pathname);
      }
    });
    await row(page, REMOTE_ID, TWIN).hover();
    await expect.poll(() => prefetches).toEqual([`/m/${REMOTE_ID}/api/session`]);
    await row(page, "", TWIN).hover();
    await expect.poll(() => prefetches).toEqual([`/m/${REMOTE_ID}/api/session`, "/api/session"]);

    await row(page, REMOTE_ID, TWIN).click();
    await expect(page).toHaveURL(sessionUrl(REMOTE_ID, TWIN));
    await expect(page.locator("#messages")).toContainText("Remote twin");
    await expect(switcher(page)).toContainText(ALL);
    // The view covers every machine, but a prompt goes to this one.
    await expect(page.locator("[data-composer-machine]")).toContainText(REMOTE_ID);

    await openSidebar(page);
    await expandProject(page, "");
    await row(page, "", TWIN).click();
    await expect(page).toHaveURL(sessionUrl("", TWIN));
    await expect(page.locator("#messages")).toContainText("Hub twin");
    await expect(page.locator("[data-composer-machine]")).toContainText(hubName);

    await page.goBack();
    await expect(page).toHaveURL(sessionUrl(REMOTE_ID, TWIN));
    await expect(page.locator("#messages")).toContainText("Remote twin");
    expect(await isSamePage(page)).toBe(true);
  });

  for (const { from, on } of [
    { from: "hub", on: "remote" },
    { from: "remote", on: "hub" },
  ] as const) {
    test(`new session and delete on the ${on}, from a page of the ${from}`, async ({ page }) => {
      const machine = on === "remote" ? REMOTE_ID : "";
      const fromBefore = sessionFiles(machines[from]);
      const onBefore = sessionFiles(machines[on]);
      const twinFile = Object.keys(onBefore).find((file) => file.endsWith(TWIN))!;
      const { [twinFile]: _twin, ...onWithoutTwin } = onBefore;

      const open = from === "hub" ? openHub : openRemote;
      await open(page);
      test.skip(await isMobileLayout(page), "desktop sidebar; same components in the mobile drawer");
      await markPage(page);
      const pageUrl = page.url();
      await expandProject(page, machine);
      await chooseFromRowMenu(row(page, machine, TWIN), "Delete…");
      const dialog = page.getByRole("alertdialog");
      await expect(dialog).toContainText(machine || hubName);
      await dialog.getByRole("button", { name: "Delete" }).click();
      await expect.poll(() => sessionFiles(machines[on])).toEqual(onWithoutTwin);
      await expect(row(page, machine, TWIN)).toHaveCount(0);
      // The session with the same id on the page's own machine is untouched.
      await expect(row(page, machine ? "" : REMOTE_ID, TWIN)).toBeVisible();
      expect(page.url()).toBe(pageUrl);
      expect(await isSamePage(page)).toBe(true);

      await chooseFromRowMenu(project(page, machine), "New");
      await expect.poll(() => Object.keys(sessionFiles(machines[on])).length).toBe(2);
      const newFile = Object.keys(sessionFiles(machines[on])).find((file) => !(file in onBefore))!;
      const firstLine = () => sessionFiles(machines[on])[newFile].split("\n")[0];
      // The file is there a moment before its first line.
      await expect.poll(firstLine).toMatch(/\}$/);
      expect(JSON.parse(firstLine()).cwd).toBe(cwd);
      const newId = newFile.split("/").at(-1)!;
      await expect
        .poll(() => {
          const url = new URL(page.url());
          return { path: url.pathname, id: url.searchParams.get("id") };
        })
        .toEqual({ path: `${machine && `/m/${machine}`}/session`, id: newId });
      expect(sessionFiles(machines[from])).toEqual(fromBefore);
    });
  }

  test("archives on the other machine only", async ({ page }) => {
    const hubBefore = sessionFiles(machines.hub);
    await openHub(page);
    test.skip(await isMobileLayout(page), "desktop sidebar; same components in the mobile drawer");
    await expandProject(page, REMOTE_ID);
    await chooseFromRowMenu(row(page, REMOTE_ID, TWIN), "Archive");
    await expect.poll(() => Object.keys(sessionFiles(machines.remote)).length).toBe(1);
    expect(sessionFiles(machines.hub)).toEqual(hubBefore);

    await page.locator(".sidebar-archive-heading").click();
    const archived = (machine: string) =>
      page.locator(`.sidebar-archive [data-machine-group="${machine}"] .sidebar-project-heading[title="${cwd}"]`);
    await expect(archived(REMOTE_ID)).toHaveCount(1);
    await expect(archived("")).toHaveCount(0);
  });

  test("the Sessions tab shows a project of the other machine", async ({ page }) => {
    await openHub(page);
    await openSidebar(page);
    await page.getByRole("tab", { name: "Sessions" }).click();
    const panel = page.locator("#sidebar-sessions-panel");
    await expect(panel.getByText("Hub twin")).toBeVisible();
    await panel.locator(".sidebar-project").click();
    const option = (machine: string) =>
      panel.locator(`[data-machine-projects="${machine}"] .sidebar-project-option[title="${cwd}"]`);
    await expect(option("")).toHaveCount(1);
    await option(REMOTE_ID).click();
    await expect(panel.getByText("Remote twin")).toBeVisible();
    await expect(panel.getByText("Hub twin")).toHaveCount(0);
    await panel.locator(`a[href="${sessionPath(REMOTE_ID, TWIN)}"]`).click();
    await expect(page).toHaveURL(sessionUrl(REMOTE_ID, TWIN));
  });

  test("a run and a rename on the other machine show without a reload", async ({ page }) => {
    await openHub(page);
    await markPage(page);
    await openSidebar(page);
    await expandProject(page, REMOTE_ID);
    await expandProject(page, "");
    const spinner = (machine: string) =>
      row(page, machine, TWIN).locator("[data-running-spinner]");
    await expect(row(page, REMOTE_ID, TWIN)).toBeVisible();
    await expect(spinner(REMOTE_ID)).toHaveCount(0);

    // Not [[slow:…]]: it writes nothing until it ends, and only a write makes
    // the server announce a run.
    await startRun(machines.remote, REMOTE_TOKEN, TWIN, "work [[steps:1:held]]");
    await expect(spinner(REMOTE_ID)).toBeVisible();
    await expect(
      group(page, REMOTE_ID).locator("[data-project-running-spinner]").first(),
    ).toBeVisible();
    await expect(spinner("")).toHaveCount(0);
    releaseRun(TWIN);
    await expect(spinner(REMOTE_ID)).toHaveCount(0, { timeout: 20_000 });

    await api(machines.remote, REMOTE_TOKEN, `/api/rename-session?id=${TWIN}`, {
      body: { name: "Renamed on the remote" },
    });
    await expect(row(page, REMOTE_ID, TWIN)).toContainText("Renamed on the remote");
    await expect(row(page, "", TWIN)).toContainText("Hub twin");
    expect(await isSamePage(page)).toBe(true);
  });

  test("renaming a session of the other machine changes only that one", async ({ page }) => {
    await openHub(page);
    await openSidebar(page);
    await expandProject(page, REMOTE_ID);
    await expandProject(page, "");
    const hubBefore = sessionFiles(machines.hub);
    const dialog = page.getByRole("dialog", { name: "Rename session" });
    await chooseFromRowMenu(row(page, REMOTE_ID, TWIN), "Rename");
    await expect(dialog.getByRole("textbox")).toHaveValue("Remote twin");

    const port = Number(new URL(machines.remote.baseURL).port);
    await stopServerAndWait(machines.remote);
    await answerRename(page, "Renamed over there");
    await expect(dialog.getByRole("alert")).toContainText("Rename failed: ");
    await expect(dialog.getByRole("textbox")).toHaveValue("Renamed over there");

    machines.remote = await launchServer(machines.remote.agentDir, port, {
      token: REMOTE_TOKEN,
      env: REMOTE_ENV,
    });
    await dialog.getByRole("button", { name: "Rename", exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(row(page, REMOTE_ID, TWIN)).toContainText("Renamed over there");
    await expect(row(page, "", TWIN)).toContainText("Hub twin");
    expect(sessionFiles(machines.hub)).toEqual(hubBefore);
  });

  test("Manage Projects changes only the chosen machine", async ({ page }) => {
    const added = realWorkingDir();
    const hubBefore = await projectPrefs("hub");
    await openHub(page);
    await page.locator("[data-manage-projects-btn]").click();
    const sheet = page.locator("#projectsModalOverlay");
    const chooser = sheet.locator("#projectsMachine");
    const projectRow = sheet.locator(`.project-row[data-path="${cwd}"]`);
    await expect(chooser).toHaveValue("");
    await expect(projectRow).toBeVisible();
    await sheet.locator("#projectsSearch").fill("no such project");
    await expect(projectRow).toHaveCount(0);

    await chooser.selectOption(REMOTE_ID);
    await expect(sheet.locator("#projectsSearch")).toHaveValue("");
    await expect(projectRow).toBeVisible();
    await sheet.locator("#projectsAddPath").fill(added);
    await sheet.locator("#projectsAddBtn").click();
    await expect(sheet.locator(`.project-row[data-path="${added}"]`)).toBeVisible();
    await sheet.locator("#projectsFilterToggle").dispatchEvent("click");
    await expect.poll(async () => (await projectPrefs("remote")).filterEnabled).toBe(true);
    await expect(projectRow.locator("input")).toBeEnabled();
    await projectRow.locator("input").click();
    await expect
      .poll(() => projectPrefs("remote"))
      .toEqual({ filterEnabled: true, enabled: { [cwd]: false, [added]: true } });
    expect(await projectPrefs("hub")).toEqual(hubBefore);

    await chooser.selectOption("");
    await expect(projectRow.locator("input")).toBeChecked();
    await expect(sheet.locator(`.project-row[data-path="${added}"]`)).toHaveCount(0);
    await page.keyboard.press("Escape");
    await openSidebar(page);
    await expect(project(page, REMOTE_ID, added)).toBeVisible();
    await expect(project(page, REMOTE_ID)).toHaveCount(0);
    await expect(project(page, "")).toBeVisible();
  });

  test("Cmd+K finds a session on the other machine", async ({ page }) => {
    await openHub(page);
    // Without a query it stays with the open project, on this machine.
    await openPalette(page, "");
    await expect(paletteResults(page)).toHaveCount(2);
    await expect(paletteLabel(page)).toHaveCount(0);

    await page.locator("#session-palette-search").fill("twin");
    await expect(paletteResults(page)).toHaveCount(2);
    const hubTwin = paletteResults(page).filter({ hasText: "Hub twin" });
    const remoteTwin = paletteResults(page).filter({ hasText: "Remote twin" });
    await expect(hubTwin.locator("[data-palette-session-machine]")).toHaveCount(0);
    await expect(remoteTwin.locator("[data-palette-session-machine]")).toHaveText(REMOTE_ID);

    await page.locator("#session-palette-search").fill("written on the remote");
    await expect(paletteResults(page)).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(sessionUrl(REMOTE_ID, REMOTE_SESSION));
    await expect(page.locator("#messages")).toContainText("Written on the remote");
  });

  test("a machine goes offline and returns while the other keeps working", async ({ page }) => {
    await openHub(page);
    await markPage(page);
    await openSidebar(page);
    await expect(project(page, REMOTE_ID)).toBeVisible();
    const heading = groupHeading(page, REMOTE_ID);
    await expect(heading).not.toContainText("Offline");

    const port = Number(new URL(machines.remote.baseURL).port);
    await stopServerAndWait(machines.remote);
    await expect(heading).toContainText("Offline", { timeout: 30_000 });
    await expect(heading).toContainText(REMOTE_ID);
    await expect(row(page, "", TWIN)).toBeVisible();
    if (await isMobileLayout(page)) await page.locator("#sidebar-close").click();
    await sendMessage(page, "still here");
    await expect(page.locator("#messages")).toContainText("Stub reply: still here", {
      timeout: 20_000,
    });

    await page.locator("[data-manage-projects-btn]").click();
    const sheet = page.locator("#projectsModalOverlay");
    await sheet.locator("#projectsMachine").selectOption(REMOTE_ID);
    await expect(sheet.locator("[data-projects-machine-status]")).toContainText("Offline");
    await sheet.locator("#projectsMachine").selectOption("");
    await expect(sheet.locator(`.project-row[data-path="${cwd}"]`)).toBeVisible();
    await page.keyboard.press("Escape");

    // Changes made while it was away must show too, not only new ones.
    seedSession(machines.remote.sessionsDir, "while-away.jsonl", cwd, "Added while away");
    machines.remote = await launchServer(machines.remote.agentDir, port, {
      token: REMOTE_TOKEN,
      env: REMOTE_ENV,
    });
    await openSidebar(page);
    await expect(heading).not.toContainText("Offline", { timeout: 60_000 });
    await expandProject(page, REMOTE_ID);
    await expect(row(page, REMOTE_ID, "while-away.jsonl")).toBeVisible({ timeout: 20_000 });
    expect(await isSamePage(page)).toBe(true);
  });

  test("turning it off shows one machine, also after a reload", async ({ page }) => {
    await watchStreams(page);
    await openHub(page);
    await openMachineMenu(page);
    await machineOption(page, "").click();
    await expect(switcher(page)).toContainText(hubName);
    await expect(switcher(page)).not.toContainText(ALL);

    const otherMachineRequests: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      // The palette lists the machines, with their CPU and memory, in either view.
      if (pathname === `/m/${REMOTE_ID}/api/system-usage`) return;
      if (pathname.startsWith("/m/") || pathname === "/api/machines/events") {
        otherMachineRequests.push(pathname);
      }
    });
    await openHub(page);
    await expect(switcher(page)).toContainText(hubName);
    await openSidebar(page);
    const headings = page.locator(`#sidebar .sidebar-project-heading[title="${cwd}"]`);
    await expect(headings).toHaveCount(1);
    await expect(page.locator("#sidebar").getByText("Hub twin").first()).toBeVisible();
    await expect(page.locator(".sidebar-machine-heading")).toHaveCount(0);
    if (await isMobileLayout(page)) await page.locator("#sidebar-close").click();
    await openPalette(page, "twin");
    await expect(paletteResults(page)).toHaveCount(1);
    await expect(paletteLabel(page)).toHaveCount(0);
    await page.keyboard.press("Escape");
    await page.locator("[data-manage-projects-btn]").click();
    await expect(page.locator(`.project-row[data-path="${cwd}"]`)).toBeVisible();
    await expect(page.locator("#projectsMachine")).toHaveCount(0);
    await page.keyboard.press("Escape");
    expect(otherMachineRequests).toEqual([]);
    await expect
      .poll(() => openStreams(page))
      .toEqual(["/events?id=__all__", `/events?id=${HUB_SESSION}`]);

    // Turning it on again keeps the page and what is typed in it.
    await markPage(page);
    await page.locator("#pi-chat-message").fill("unsent draft");
    await openMachineMenu(page);
    await allMachinesOption(page).click();
    await expect(switcher(page)).toContainText(ALL);
    await openSidebar(page);
    await expect(project(page, REMOTE_ID)).toBeVisible();
    await expect(page).toHaveURL(sessionUrl("", HUB_SESSION));
    expect(await isSamePage(page)).toBe(true);
    await expect(page.locator("#pi-chat-message")).toHaveValue("unsent draft");
  });

  // The merged stream replaces the page's own __all__ stream. A third stream
  // would leave two tabs no connection for requests; see machines.spec.ts.
  test("a page still holds two event streams", async ({ page }) => {
    await watchStreams(page);
    for (const { open, own, id } of [
      { open: openHub, own: "", id: HUB_SESSION },
      { open: openRemote, own: `/m/${REMOTE_ID}`, id: REMOTE_SESSION },
    ]) {
      await open(page);
      await openSidebar(page);
      await expect(page.locator(".sidebar-projects-list .sidebar-machine-heading")).toHaveCount(2);
      await expect
        .poll(async () => (await openStreams(page)).map((url) => url.replace(/\?page=.*/, "")))
        .toEqual(["/api/machines/events", `${own}/events?id=${id}`]);
    }
  });

  test("two hub tabs both load and send", async ({ page, context }) => {
    await openHub(page);
    const second = await context.newPage();
    await openHub(second);
    await expect(switcher(second)).toContainText(ALL);
    await sendMessage(second, "from the second tab");
    await expect(second.locator("#messages")).toContainText("Stub reply: from the second tab");
    await sendMessage(page, "from the first tab");
    await expect(page.locator("#messages")).toContainText("Stub reply: from the first tab");
  });

  for (const width of [320, 390]) {
    test(`fits a ${width}px phone`, { tag: REAL_DENSITY }, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await openHub(page);
      const expectToFit = async (locator: ReturnType<Page["locator"]>) => {
        await expect(locator).toBeVisible();
        // Polled, because the drawer and the sheet slide in.
        await expect
          .poll(async () => {
            const box = (await locator.boundingBox())!;
            return box.x >= 0 && box.x + box.width <= width;
          })
          .toBe(true);
      };
      const button = (await page.locator("[data-manage-projects-btn]").boundingBox())!;
      const title = (await page.locator(".session-header-title").boundingBox())!;
      expect(title.x).toBeGreaterThanOrEqual(button.x + button.width);
      await openSidebar(page);
      await expect(switcher(page)).toContainText(ALL);
      await expectToFit(switcher(page));
      await openMachineMenu(page);
      await expectToFit(page.locator(".machine-menu"));
      await page.keyboard.press("Escape");
      await page.locator("#sidebar-close").click();

      await page.locator("[data-manage-projects-btn]").click();
      await expectToFit(page.locator("#projectsMachine"));
      await page.keyboard.press("Escape");

      await openSidebar(page);
      await expectToFit(groupHeading(page, REMOTE_ID));
      await expandProject(page, REMOTE_ID);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      await row(page, REMOTE_ID, TWIN).click();
      await expect(page).toHaveURL(sessionUrl(REMOTE_ID, TWIN));
      await expect(page.locator("#messages")).toContainText("Remote twin");
    });
  }
});
