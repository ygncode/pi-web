import { lowDensityInWebKit, REAL_DENSITY } from "../lib/density";
import { answerRename } from "../lib/rename";
import { randomUUID } from "node:crypto";
import { basename } from "node:path";
import type { Page } from "@playwright/test";
import { releaseRun } from "../lib/chat";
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
  machineOption,
  openMachineMenu,
  openSidebar,
  openStreams,
  REMOTE_ENV,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeTwoMachines,
  seedHostileSession,
  seedSession,
  sendMessage,
  sessionFiles,
  showOneMachine,
  signIn,
  startTwoMachines,
  switcher,
  switchMachine,
  unavailable,
  watchStreams,
  type TwoMachines,
} from "../lib/machines";
import { launchServer, stopServerAndWait } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

test.use(lowDensityInWebKit);

// Two real pi-web servers: the browser only ever talks to the hub, which
// proxies /m/<id>/… to the remote. Every test starts its own pair because the
// tests stop servers and compare every session file. The view of all machines at
// once has its own spec, all-machines.spec.ts.

const HUB_SESSION = "on-hub.jsonl";
// Unique, because releaseRun() finds a held run by its session id alone.
const REMOTE_SESSION = `on-remote-${randomUUID()}.jsonl`;

test.describe("two machines", () => {
  let machines: TwoMachines;
  // The same path on both machines, as with a repo cloned to the same place.
  let cwd: string;

  // Two servers and several page loads take 15-20 seconds on an idle computer.
  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    cwd = realWorkingDir();
    machines = await startTwoMachines(`two-${testInfo.workerIndex}`, {
      hub: (dir) => seedSession(dir, HUB_SESSION, cwd, "Written on the hub"),
      remote: (dir) => seedSession(dir, REMOTE_SESSION, cwd, "Written on the remote"),
    });
    await signIn(page, machines.hub);
    await collapseScratchpad(page);
  });

  test.afterEach(async () => {
    await removeTwoMachines(machines);
  });

  const hubUrl = (path: string) => machines.hub.baseURL + path;
  const remoteUrl = (path: string) => hubUrl(`/m/${REMOTE_ID}${path}`);

  async function openRemoteSession(page: Page) {
    await page.goto(remoteUrl(`/session?id=${REMOTE_SESSION}`));
    await expect(page.locator("#messages")).toContainText("Written on the remote");
  }

  test("a remote session cannot run script on the hub's page", async ({ page }) => {
    await addRemote(machines);
    seedHostileSession(machines.remote.sessionsDir, "hostile.jsonl", cwd);

    // A full page load, as after switching machine: the first paint counts too.
    await page.goto(remoteUrl("/session?id=hostile.jsonl"));
    await expect(page.locator("#messages")).toContainText("End of hostile text");
    if (await isMobileLayout(page)) await page.locator("#tree-toggle").click();
    await page.getByRole("tab", { name: "Outline" }).click();
    await expect(page.locator("#tree-container")).toContainText("Hostile session");
    // Every image on the page, then one more with the same URL, had time to fail.
    await page.evaluate(async () => {
      const failed = (image: HTMLImageElement) =>
        new Promise((resolve) => image.addEventListener("error", resolve));
      await Promise.all([...document.images].filter((image) => !image.complete).map(failed));
      const last = new Image();
      const lastFailed = failed(last);
      last.src = "/nope";
      await lastFailed;
    });

    const pwned = await page.evaluate(() => (window as unknown as { pwned?: string[] }).pwned);
    expect(pwned ?? []).toEqual([]);
    const schemes = await page
      .locator("#messages a")
      .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).protocol));
    expect(schemes).not.toContain("javascript:");
  });

  test("add a machine, switch to it, chat with streaming, switch back", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));

    await page.goto(hubUrl("/settings?section=machines"));
    const settings = page.locator("[data-machines-settings]");
    await settings.getByRole("button", { name: "Add machine" }).click();
    await settings.getByLabel("Tailscale URL").fill(machines.remote.baseURL);
    await settings.getByLabel("Token").fill(REMOTE_TOKEN);
    await settings.getByLabel("Name").fill(REMOTE_ID);
    await settings.getByRole("button", { name: "Test connection" }).click();
    await expect(settings.locator("[data-machine-test-result]")).toContainText("Ready");
    await settings.getByRole("button", { name: "Save" }).click();
    await expect(settings.locator(`[data-machine-row="${REMOTE_ID}"]`)).toContainText("Ready");

    await page.goto(hubUrl(`/session?id=${HUB_SESSION}`));
    await switchMachine(page, REMOTE_ID);
    await expect(page).toHaveURL(remoteUrl(`/session?id=${REMOTE_SESSION}`));
    await expect(switcher(page)).toContainText(REMOTE_ID);
    // The address and the switcher change first; the hub's composer stays a moment.
    await expect(page.locator("#messages")).toContainText("Written on the remote");

    // The preview must arrive while the run is still open: a proxy that buffers
    // the event stream would only show the final entry.
    await sendMessage(page, "hello remote [[textend:held]]");
    await expect(page.locator("#pi-chat-status")).toHaveText("running");
    releaseRun(REMOTE_SESSION);
    await expect(page.locator("#chat-preview-stream")).toContainText("Stub reply: hello remote");
    expect(sessionFiles(machines.remote)[remoteFile()]).not.toContain("Stub reply");
    releaseRun(REMOTE_SESSION);
    await expect.poll(() => sessionFiles(machines.remote)[remoteFile()]).toContain("Stub reply");
    releaseRun(REMOTE_SESSION);
    await expect(page.locator("#chat-preview-stream")).toHaveCount(0, { timeout: 20_000 });
    await expect(page.locator("#messages")).toContainText("Stub reply: hello remote");

    await switchMachine(page, "");
    await expect(page).toHaveURL(hubUrl(`/session?id=${HUB_SESSION}`));
    await expect(page.locator("#messages")).not.toContainText("hello remote");

    const hubOrigin = new URL(machines.hub.baseURL).origin;
    const elsewhere = requests.filter((url) => /^http/.test(url) && !url.startsWith(hubOrigin));
    expect(elsewhere).toEqual([]);
    expect(requests.filter((url) => url.includes(REMOTE_TOKEN))).toEqual([]);
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(stored).not.toContain(REMOTE_TOKEN);
    const list = await (await api(machines.hub, HUB_TOKEN, "/api/machines")).text();
    expect(list).toContain(machines.remote.baseURL);
    expect(list).not.toContain(REMOTE_TOKEN);
  });

  test("Add machine opens a sheet over the open session", async ({ page }) => {
    await addRemote(machines);
    await openRemoteSession(page);
    const url = page.url();
    await page.locator("#pi-chat-message").fill("unsent draft");
    await openMachineMenu(page);
    await page.locator("[data-machine-add]").click();
    const sheet = page.getByRole("dialog", { name: "Add machine" });
    await expect(sheet.getByLabel("Tailscale URL")).toBeInViewport();
    await expect(sheet.getByRole("button", { name: "Save" })).toBeInViewport();

    // A second name for the same server is refused, and the form stays.
    await sheet.getByLabel("Tailscale URL").fill(machines.remote.baseURL);
    await sheet.getByLabel("Token").fill(REMOTE_TOKEN);
    await sheet.getByRole("button", { name: "Test connection" }).click();
    await expect(sheet.locator("[data-machine-test-result]")).toContainText("Ready");
    await sheet.getByRole("button", { name: "Save" }).click();
    await expect(sheet.locator("[data-machine-error]")).toContainText("already in the list");

    await sheet.getByLabel("Tailscale URL").fill("http://127.0.0.1:9");
    await sheet.getByLabel("Name").fill("work");
    await sheet.getByRole("button", { name: "Save" }).click();
    await expect(sheet).toHaveCount(0);
    expect(page.url()).toBe(url);
    await expect(page.locator("#pi-chat-message")).toHaveValue("unsent draft");
    await openMachineMenu(page);
    await expect(machineOption(page, "work")).toContainText("Offline");
  });

  function remoteFile(): string {
    const file = Object.keys(sessionFiles(machines.remote)).find((f) => f.endsWith(REMOTE_SESSION));
    return file!;
  }

  test("the same project path on both machines stays separate", async ({ page }) => {
    await addRemote(machines);
    await showOneMachine(page); // all machines at once lists both on purpose
    await api(machines.hub, HUB_TOKEN, "/api/scratchpad", {
      body: { project: cwd, content: "hub notes" },
    });
    await api(machines.remote, REMOTE_TOKEN, "/api/scratchpad", {
      body: { project: cwd, content: "remote notes" },
    });

    // The project list is only rendered on its own tab.
    await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects"));
    const visits = [
      { url: hubUrl(`/session?id=${HUB_SESSION}`), own: "hub", other: "remote" },
      { url: remoteUrl(`/session?id=${REMOTE_SESSION}`), own: "remote", other: "hub" },
    ];
    for (const { url, own, other } of visits) {
      await page.goto(url);
      await expect(page.locator("#messages")).toContainText(`Written on the ${own}`);
      await expect(page.locator("#scratchpad-textarea")).toHaveValue(`${own} notes`);
      const sidebar = page.locator("#sidebar");
      await expect(sidebar.locator(".sidebar-project-heading", { hasText: basename(cwd) })).toHaveCount(1);
      await expect(sidebar.getByText(`Written on the ${own}`).first()).toBeAttached();
      await expect(sidebar.getByText(`Written on the ${other}`)).toHaveCount(0);
    }
  });

  test("actions on the remote write nothing to the hub's sessions", async ({ page }) => {
    await addRemote(machines);
    const hubBefore = sessionFiles(machines.hub);
    const hubSettings = async () =>
      (await (await api(machines.hub, HUB_TOKEN, "/api/settings")).json()).settings;
    const settingsBefore = await hubSettings();

    // A machine-owned write that reaches the hub's own API is the bug this
    // feature must never have, even when it happens to fail there.
    const hubWrites: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (request.method() !== "GET" && !pathname.startsWith(`/m/${REMOTE_ID}/`)) {
        hubWrites.push(`${request.method()} ${pathname}`);
      }
    });

    await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "sessions"));
    await openRemoteSession(page);
    test.skip(await isMobileLayout(page), "desktop sidebar; same components in the mobile drawer");
    await sendMessage(page, "only for the remote");
    await expect(page.locator("#messages")).toContainText("Stub reply: only for the remote", {
      timeout: 20_000,
    });

    const rowMenu = async (id: string, item: string) => {
      const row = page.locator(`#sidebar a[href="/m/${REMOTE_ID}/session?id=${id}"]`);
      await row.hover();
      await row.locator("xpath=..").locator(".row-menu-button").click();
      await page.getByRole("menuitem", { name: item }).click();
    };
    await rowMenu(REMOTE_SESSION, "Rename");
    await answerRename(page, "Renamed on the remote");
    await expect
      .poll(() => sessionFiles(machines.remote)[remoteFile()])
      .toContain("Renamed on the remote");

    await page.locator("#new-session-header-btn").click();
    await expect(page).not.toHaveURL(new RegExp(REMOTE_SESSION));
    await expect(page).toHaveURL(new RegExp(`/m/${REMOTE_ID}/session\\?id=`));
    await expect.poll(() => Object.keys(sessionFiles(machines.remote)).length).toBe(2);

    // Deleting names the machine, because the same project may exist on both.
    // A session counts as running for a moment after a write, and is then kept.
    await expect
      .poll(async () => {
        const path = `/api/worker-status?id=${REMOTE_SESSION}`;
        return (await (await api(machines.remote, REMOTE_TOKEN, path)).json()).state;
      })
      .toBe("idle");
    await rowMenu(REMOTE_SESSION, "Delete…");
    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toContainText(REMOTE_ID);
    await dialog.getByRole("button", { name: "Delete" }).click();
    await expect.poll(() => Object.keys(sessionFiles(machines.remote)).length).toBe(1);

    expect(sessionFiles(machines.hub)).toEqual(hubBefore);
    expect(await hubSettings()).toEqual(settingsBefore);
    expect(hubWrites).toEqual([]);
  });

  test("links and in-app navigation stay on the machine", async ({ page }) => {
    await addRemote(machines);
    await openRemoteSession(page);

    await openCommandMenu(page, `a[href="/m/${REMOTE_ID}/schedules"]`);
    await expect(page).toHaveURL(remoteUrl("/schedules"));
    await page.goBack();
    await expect(page).toHaveURL(remoteUrl(`/session?id=${REMOTE_SESSION}`));

    await page.goto(remoteUrl("/no-such-page"));
    await page.locator(".not-found-home").click();
    await expect(page).toHaveURL(remoteUrl(`/session?id=${REMOTE_SESSION}`));
  });

  test("the remote goes offline and comes back", async ({ page }) => {
    await page.clock.install();
    await addRemote(machines);
    await openRemoteSession(page);
    const port = Number(new URL(machines.remote.baseURL).port);
    await stopServerAndWait(machines.remote);

    await page.goto(remoteUrl(`/session?id=${REMOTE_SESSION}`));
    await expect(unavailable(page, "machine_offline")).toBeVisible();

    // The sidebar is on this screen too, so an offline machine is not a trap.
    await switchMachine(page, "");
    await expect(page.locator("#messages")).toContainText("Written on the hub");
    await openMachineMenu(page);
    await expect(machineOption(page, REMOTE_ID)).toContainText("Offline");
    await machineOption(page, REMOTE_ID).click();
    await expect(unavailable(page, "machine_offline")).toBeVisible();

    machines.remote = await launchServer(machines.remote.agentDir, port, {
      token: REMOTE_TOKEN,
      env: REMOTE_ENV,
    });
    // The page notices by itself within 5 seconds; no click on Try again.
    await page.clock.runFor(5000);
    await expect(page.locator("#messages")).toContainText("Written on the remote");
    await expect(unavailable(page, "machine_offline")).toHaveCount(0);
  });

  test("an outage in the middle of a session keeps the chat and the draft", async ({ page }) => {
    await addRemote(machines);
    await openRemoteSession(page);
    const draft = page.locator("#pi-chat-message");
    await draft.fill("not sent yet");
    const port = Number(new URL(machines.remote.baseURL).port);
    await stopServerAndWait(machines.remote);
    await expect(unavailable(page, "machine_offline")).toBeVisible({ timeout: 15_000 });
    // The chat stays readable, and nothing is sent.
    await expect(page.locator("#messages")).toContainText("Written on the remote");
    // The notice does not cover the end of the chat.
    await expect(page.locator("#messages").getByText("Written on the remote").last()).toBeInViewport({ ratio: 1 });
    await page.locator("#pi-chat-send").click();
    await expect(page.getByText(/^Not sent: .* is offline/)).toBeVisible();
    await expect(draft).toHaveValue("not sent yet");
    await draft.focus();

    machines.remote = await launchServer(machines.remote.agentDir, port, {
      token: REMOTE_TOKEN,
      env: REMOTE_ENV,
    });
    await expect(unavailable(page, "machine_offline")).toHaveCount(0, { timeout: 20_000 });
    await expect(draft).toHaveValue("not sent yet");
    await expect(draft).toBeFocused();
    await page.locator("#pi-chat-send").click();
    await expect(page.locator("#messages")).toContainText("Stub reply: not sent yet", {
      timeout: 20_000,
    });
  });

  for (const leave of ["Escape", "a click into the chat"]) {
    test(`after an outage the box does not take the focus back after ${leave}`, async ({ page }) => {
      await addRemote(machines);
      await openRemoteSession(page);
      const draft = page.locator("#pi-chat-message");
      await draft.focus();
      const port = Number(new URL(machines.remote.baseURL).port);
      await stopServerAndWait(machines.remote);
      await expect(unavailable(page, "machine_offline")).toBeVisible({ timeout: 15_000 });
      if (leave === "Escape") await page.keyboard.press("Escape");
      else await page.locator("#messages").click({ position: { x: 5, y: 5 } });
      machines.remote = await launchServer(machines.remote.agentDir, port, {
        token: REMOTE_TOKEN,
        env: REMOTE_ENV,
      });
      await expect(unavailable(page, "machine_offline")).toHaveCount(0, { timeout: 20_000 });
      await page.waitForTimeout(300);
      await page.keyboard.press("j");
      await expect(draft).toHaveValue("");
    });
  }

  test("after an outage the focus stays where the user has put it", async ({ page }) => {
    await addRemote(machines);
    await openRemoteSession(page);
    await page.locator("#pi-chat-message").focus();
    const port = Number(new URL(machines.remote.baseURL).port);
    await stopServerAndWait(machines.remote);
    await expect(unavailable(page, "machine_offline")).toBeVisible({ timeout: 15_000 });
    await openSidebar(page);
    const search = page.locator("#sidebar input[type=search]").first();
    await search.focus();
    machines.remote = await launchServer(machines.remote.agentDir, port, {
      token: REMOTE_TOKEN,
      env: REMOTE_ENV,
    });
    await expect(unavailable(page, "machine_offline")).toHaveCount(0, { timeout: 20_000 });
    await expect(search).toBeFocused();
  });

  test("hub and machine settings stay on their own server", async ({ page }) => {
    await addRemote(machines);
    const read = async (server: "hub" | "remote") => {
      const token = server === "hub" ? HUB_TOKEN : REMOTE_TOKEN;
      const { settings } = await (await api(machines[server], token, "/api/settings")).json();
      return { theme: settings["pi-web-theme"], titles: settings["pi-web:v1:auto-title:enabled"] };
    };
    expect(await read("hub")).toEqual({ theme: "dark", titles: "false" });
    expect(await read("remote")).toEqual({ theme: "dark", titles: "false" });

    await page.goto(remoteUrl("/settings?section=appearance"));
    await page.locator("[data-setting-theme]").selectOption("nord");
    await expect.poll(() => read("hub")).toEqual({ theme: "nord", titles: "false" });
    await page.goto(remoteUrl("/settings?section=sessionTitles"));
    const titles = page.locator('[data-setting="pi-web:v1:auto-title:enabled"]');
    await expect(titles).not.toBeChecked();
    await titles.dispatchEvent("click");
    await expect.poll(() => read("remote")).toEqual({ theme: "dark", titles: "true" });
    expect(await read("hub")).toEqual({ theme: "nord", titles: "false" });

    // The other way round: the hub's page shows and changes only the hub's.
    await page.goto(hubUrl("/settings?section=sessionTitles"));
    await expect(page.locator("html")).toHaveAttribute("data-theme", "nord");
    await expect(titles).not.toBeChecked();
    await titles.dispatchEvent("click");
    await expect.poll(() => read("hub")).toEqual({ theme: "nord", titles: "true" });
    await titles.dispatchEvent("click");
    await expect.poll(() => read("hub")).toEqual({ theme: "nord", titles: "false" });
    expect(await read("remote")).toEqual({ theme: "dark", titles: "true" });
    await page.goto(remoteUrl("/settings?section=sessionTitles"));
    await expect(titles).toBeChecked();
  });

  // Browsers allow six HTTP/1.1 connections per host, shared by all tabs, and
  // each open event stream holds one: two per tab leaves room for requests.
  test("two tabs on the remote both load and send", async ({ page, context }) => {
    await addRemote(machines);
    await openRemoteSession(page);
    const second = await context.newPage();
    await openRemoteSession(second);
    await sendMessage(second, "from the second tab");
    await expect(second.locator("#messages")).toContainText("Stub reply: from the second tab");
    await sendMessage(page, "from the first tab");
    await expect(page.locator("#messages")).toContainText("Stub reply: from the first tab");
  });

  test("a page holds two event streams", async ({ page }) => {
    await addRemote(machines);
    await showOneMachine(page);
    await watchStreams(page);
    await openRemoteSession(page);
    const remoteStreams = ["__all__", REMOTE_SESSION].map((id) => `/m/${REMOTE_ID}/events?id=${id}`);
    await expect.poll(() => openStreams(page)).toEqual(remoteStreams);
    await page.goto(hubUrl(`/session?id=${HUB_SESSION}`));
    await expect(page.locator("#messages")).toContainText("Written on the hub");
    const hubStreams = ["__all__", HUB_SESSION].map((id) => `/events?id=${id}`);
    await expect.poll(() => openStreams(page)).toEqual(hubStreams);
  });

  for (const width of [320, 390]) {
    test(`the switcher fits a ${width}px phone`, { tag: REAL_DENSITY }, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await addRemote(machines);
      await showOneMachine(page); // the button then names the machine
      await openRemoteSession(page);
      await openSidebar(page);
      await expect(switcher(page)).toContainText(REMOTE_ID);
      const button = (await switcher(page).boundingBox())!;
      expect(button.x).toBeGreaterThanOrEqual(0);
      expect(button.x + button.width).toBeLessThanOrEqual(width);
      await openMachineMenu(page);
      const menu = (await page.locator(".machine-menu").boundingBox())!;
      expect(menu.x).toBeGreaterThanOrEqual(0);
      expect(menu.x + menu.width).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await machineOption(page, "").click();
      await expect(page.locator("#messages")).toContainText("Written on the hub");
    });
  }

  test("a rejected token is not mistaken for a hub login", async ({ page }) => {
    const id = await addRemote(machines, "wrong-token");
    await page.goto(remoteUrl(`/session?id=${REMOTE_SESSION}`));
    await expect(unavailable(page, "machine_unauthorized")).toBeVisible();
    // Still signed in to the hub, and the status says what is wrong.
    await page.goto(hubUrl("/settings?section=machines"));
    const row = page.locator(`[data-machine-row="${id}"]`);
    await expect(row).toContainText("Token rejected");

    await row.getByRole("button", { name: `Edit ${REMOTE_ID}` }).click();
    const settings = page.locator("[data-machines-settings]");
    await settings.getByLabel("Token").fill(REMOTE_TOKEN);
    await settings.getByRole("button", { name: "Save" }).click();
    await expect(row).toContainText("Ready");
    await openRemoteSession(page);
  });

  test("a machine whose pi has no model says so", async ({ page }) => {
    await addRemote(machines);
    const port = Number(new URL(machines.remote.baseURL).port);
    await stopServerAndWait(machines.remote);
    machines.remote = await launchServer(machines.remote.agentDir, port, {
      token: REMOTE_TOKEN,
    });
    await page.goto(hubUrl("/settings?section=machines"));
    await expect(page.locator(`[data-machine-row="${REMOTE_ID}"]`)).toContainText(
      "pi has no usable model",
    );
  });

  test("a machine that is not in the list is reported as unknown", async ({ page }) => {
    await page.goto(hubUrl("/m/nowhere/"));
    await expect(unavailable(page, "machine_unknown")).toBeVisible();
  });

  test("the hub refuses paths that must stay on each machine", async () => {
    await addRemote(machines);
    for (const [method, path] of [
      ["POST", "/api/machines"],
      ["DELETE", "/api/machines?id=x"],
      ["POST", "/api/machines/test"],
      ["POST", "/api/machines/update"],
      ["POST", "/api/update"],
      ["GET", "/api/restart"],
      ["GET", "/api/push/vapid"],
      ["GET", "/api/debug/pprof/"],
      ["GET", `/m/${REMOTE_ID}/api/sessions`],
      ["GET", "/api%2Fsessions"],
    ]) {
      const response = await api(machines.hub, HUB_TOKEN, `/m/${REMOTE_ID}${path}`, { method });
      expect(response.status, `${method} ${path}`).toBe(403);
      expect((await response.json()).code, `${method} ${path}`).toBe("machine_path_forbidden");
    }
    const signedOut = await api(machines.hub, "", `/m/${REMOTE_ID}/api/sessions`);
    expect(signedOut.status).toBe(401);
  });
});
