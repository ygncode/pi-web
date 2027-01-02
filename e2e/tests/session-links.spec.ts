import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { Page } from "@playwright/test";
import { lowDensityInWebKit, REAL_DENSITY } from "../lib/density";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_ID,
  removeTwoMachines,
  seedSession,
  startTwoMachines,
  unavailable,
  watchReloads,
  type TwoMachines,
} from "../lib/machines";
import { stopServerAndWait } from "../lib/server";
import { assistantTextEntry, buildSession, realWorkingDir } from "../lib/sessions";
import { test, expect, collapseScratchpad } from "../lib/test";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

test.use(lowDensityInWebKit);

// Agents write links with the address pi-web has on their own computer. The page
// is opened as "localhost" here, so that http://127.0.0.1 is another origin, as it
// is on a phone that uses the Tailscale address.

const SOURCE = "source.jsonl";
const TARGET = "target.jsonl";
const LONG = "long.jsonl";
// More than PI_WEB_LARGE_SESSION_THRESHOLD, so the first entries are not loaded.
const ENTRY_COUNT = 120;

test.describe("links to sessions in messages", () => {
  test.describe.configure({ timeout: 90_000 });

  let machines: TwoMachines;
  let cwd: string;
  let hubPort: string;
  let origin: string;
  let otherService: Server;
  let otherServiceURL: string;
  let longIds: string[];

  test.beforeEach(async ({ page }, testInfo) => {
    cwd = realWorkingDir();
    const long = buildSession({ cwd });
    longIds = [];
    let parentId = long.lastId;
    for (let i = 0; i < ENTRY_COUNT; i++) {
      const link = i === ENTRY_COUNT - 1 ? `[same session](/session?id=${LONG}&targetId=${longIds[5]})` : "";
      const text = `Line ${i} ${link}\n\n${"text ".repeat(80)}`;
      const { id, entry } = assistantTextEntry(parentId, text);
      long.entries.push(entry as never);
      longIds.push(id);
      parentId = id;
    }
    machines = await startTwoMachines(`links-${testInfo.workerIndex}`, {
      hub: (dir) => {
        seedSession(dir, TARGET, cwd, "Target on the hub");
        seedSession(dir, LONG, cwd, "Long on the hub", long.entries);
      },
      remote: (dir) => void seedSession(dir, TARGET, cwd, "Target on the remote"),
    });
    await addRemote(machines);
    hubPort = new URL(machines.hub.baseURL).port;
    origin = `http://localhost:${hubPort}`;

    otherService = createServer((_request, response) => {
      response.setHeader("Content-Type", "text/html");
      response.end("<h1>Another service</h1>");
    });
    await new Promise<void>((resolve) => otherService.listen(0, "127.0.0.1", resolve));
    otherServiceURL = `http://127.0.0.1:${(otherService.address() as AddressInfo).port}`;

    await page.context().addCookies([{ name: "pi_token", value: HUB_TOKEN, url: origin }]);
    await collapseScratchpad(page);
  });

  test.afterEach(async () => {
    otherService?.closeAllConnections();
    otherService?.close();
    await removeTwoMachines(machines);
  });

  const link = (page: Page, name: string) =>
    page.locator("#messages").getByRole("link", { name, exact: true });

  /** Opens a session on `machine` whose last message has these links. */
  async function openLinks(page: Page, machine: "hub" | "remote", links: Record<string, string>) {
    const { entries, lastId } = buildSession({ cwd });
    const text = Object.entries(links).map(([name, url]) => `[${name}](${url})`);
    entries.push(assistantTextEntry(lastId, text.join("\n\n")).entry as never);
    seedSession(machines[machine].sessionsDir, SOURCE, cwd, "Has links", entries);
    const prefix = machine === "hub" ? "" : `/m/${REMOTE_ID}`;
    await page.goto(`${origin}${prefix}/session?id=${SOURCE}`);
    await expect(link(page, Object.keys(links)[0])).toBeVisible();
  }

  async function expectSwitch(page: Page, name: string, path: string, text: string) {
    await link(page, name).click();
    await expect(page).toHaveURL(origin + path);
    await expect(page.locator("#messages")).toContainText(text);
  }

  test("switch in place, whatever address they were written with", async ({ page }) => {
    const { hub, remote } = machines;
    const onRemote = `/m/${REMOTE_ID}/session?id=${TARGET}`;
    const onHub = `/session?id=${TARGET}`;
    const cases: Record<string, [string, string, string]> = {
      loopback: [`${hub.baseURL}${onHub}`, onHub, "Target on the hub"],
      "own address": [`${origin}${onHub}`, onHub, "Target on the hub"],
      relative: [onHub, onHub, "Target on the hub"],
      "loopback machine": [`${hub.baseURL}${onRemote}`, onRemote, "Target on the remote"],
      "own address machine": [`${origin}${onRemote}`, onRemote, "Target on the remote"],
      "address of the machine": [`${remote.baseURL}${onHub}`, onRemote, "Target on the remote"],
    };
    await openLinks(
      page,
      "hub",
      Object.fromEntries(Object.entries(cases).map(([name, [url]]) => [name, url])),
    );
    const expectNoReload = await watchReloads(page);
    for (const [name, [, path, text]] of Object.entries(cases)) {
      // The address itself is corrected, for opening in a new tab and copying.
      await link(page, name).dispatchEvent("pointerdown");
      await expect(link(page, name)).toHaveJSProperty("href", origin + path);
      await expectSwitch(page, name, path, text);
      await page.goBack();
      await expect(link(page, name)).toBeVisible();
    }
    await expectNoReload();
  });

  test("on another machine, loopback and relative links mean that machine", async ({ page }) => {
    const onRemote = `/m/${REMOTE_ID}/session?id=${TARGET}`;
    await openLinks(page, "remote", {
      loopback: `${machines.remote.baseURL}/session?id=${TARGET}`,
      relative: `/session?id=${TARGET}`,
      hub: `${origin}/session?id=${TARGET}`,
    });
    const expectNoReload = await watchReloads(page);
    for (const name of ["loopback", "relative"]) {
      await expectSwitch(page, name, onRemote, "Target on the remote");
      await page.goBack();
      await expect(link(page, name)).toBeVisible();
    }
    await expectSwitch(page, "hub", `/session?id=${TARGET}`, "Target on the hub");
    await expectNoReload();
  });

  test("open an entry, also of the session that is open", { tag: REAL_DENSITY }, async ({ page }) => {
    const toLine60 = `/session?id=${LONG}&leafId=${longIds.at(-1)}&targetId=${longIds[60]}`;
    await openLinks(page, "hub", { entry: machines.hub.baseURL + toLine60 });
    const expectNoReload = await watchReloads(page);
    await link(page, "entry").click();
    await expect(page).toHaveURL(origin + toLine60);
    await expect(page.locator(`#entry-${longIds[60]}`)).toBeInViewport();
    await expectNoReload();

    // Opened without an entry, only the end of the session is loaded.
    await page.goto(`${origin}/session?id=${LONG}`);
    const expectStillNoReload = await watchReloads(page);
    await expect(link(page, "same session")).toBeVisible();
    await expect(page.locator(`#entry-${longIds[5]}`)).toHaveCount(0);
    await link(page, "same session").click();
    await expect(page.locator(`#entry-${longIds[5]}`)).toBeInViewport();
    await expectStillNoReload();
  });

  test("open in a new tab at an address that works there", async ({ page }) => {
    await openLinks(page, "hub", {
      loopback: `${machines.hub.baseURL}/session?id=${TARGET}`,
    });
    const opened = page.context().waitForEvent("page");
    await link(page, "loopback").click({ modifiers: ["ControlOrMeta"] });
    const tab = await opened;
    await expect(tab).toHaveURL(`${origin}/session?id=${TARGET}`);
    await expect(tab.locator("#messages")).toContainText("Target on the hub");
    await expect(page).toHaveURL(`${origin}/session?id=${SOURCE}`);
  });

  test("leave other links alone", async ({ page }) => {
    const urls = {
      "other port": `${otherServiceURL}/session?id=${TARGET}`,
      "other site": `https://example.com/session?id=${TARGET}`,
      "other page": `${machines.hub.baseURL}/settings`,
      api: `${machines.hub.baseURL}/api/session?id=${TARGET}`,
      disguised: `http://127.0.0.1:${hubPort}@example.com/session?id=${TARGET}`,
    };
    await openLinks(page, "hub", urls);
    for (const [name, url] of Object.entries(urls)) {
      await link(page, name).dispatchEvent("pointerdown");
      await expect(link(page, name)).toHaveAttribute("href", url);
    }
    await link(page, "other port").click();
    await expect(page.getByRole("heading", { name: "Another service" })).toBeVisible();
    await expect(page).toHaveURL(urls["other port"]);
  });

  test("show the usual message for a session that cannot be opened", async ({ page }) => {
    await openLinks(page, "hub", {
      gone: `${machines.hub.baseURL}/session?id=gone.jsonl`,
      archived: `${machines.hub.baseURL}/session?id=${TARGET}`,
      offline: `${machines.remote.baseURL}/session?id=${TARGET}`,
    });
    const expectNoReload = await watchReloads(page);
    const archived = await api(machines.hub, HUB_TOKEN, "/api/archive", {
      body: { action: "archive", id: TARGET },
    });
    expect(archived.ok, await archived.text()).toBe(true);
    for (const name of ["gone", "archived"]) {
      await link(page, name).click();
      await expect(page.locator(".session-loading--error")).toBeVisible();
      await page.goBack();
      await expect(link(page, name)).toBeVisible();
    }
    await stopServerAndWait(machines.remote);
    await link(page, "offline").click();
    await expect(unavailable(page, "machine_offline")).toBeVisible();
    await expectNoReload();
  });
});
