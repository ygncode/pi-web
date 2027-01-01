import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Locator, Page, Request } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { hold } from "../lib/hold";
import { watchForSaved } from "../lib/saved-hint";
import { test, expect } from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  openStreams,
  REMOTE_ENV,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeServer,
  removeTwoMachines,
  signIn,
  startQuietServer,
  startTwoMachines,
  watchStreams,
  type TwoMachines,
} from "../lib/machines";
import { launchServer, stopServerAndWait, type StartedServer } from "../lib/server";

// The hub's Settings and Schedules pages manage every machine. Two real servers
// again: each test changes one machine and compares everything the other stores.

// On WebKit the service worker hides requests from page.route(), which hold() needs.
test.use({ serviceWorkers: "block", ...lowDensityInWebKit });

type Machine = "hub" | "remote";

const HUB_MODEL = "hub-model";
const REMOTE_MODEL = "remote-model";
const AUTO_TITLE = "pi-web:v1:auto-title:enabled";
// Shared by all machines, so the hub keeps it.
const ACTIVITY = "pi-web:v1:toggle:activity";
const TERMINAL_LIVE = "pi-web:v1:terminal-live:enabled";
const PER_MACHINE_SECTIONS = ["defaultModel", "mcpServers", "sessionTitles", "machineOptions"];

const pane = (page: Page) => page.locator(".settings-pane");
const chooser = (page: Page) => pane(page).getByRole("group", { name: "Machine", exact: true });
const machineRadio = (page: Page, id: string) =>
  chooser(page).locator(`[data-settings-machine="${id}"]`);
const modelSelect = (page: Page) =>
  pane(page).getByRole("combobox", { name: "Default model", exact: true });
const thinkingSelect = (page: Page) =>
  pane(page).getByRole("combobox", { name: "Default thinking level", exact: true });
const toggle = (page: Page, key: string) => pane(page).locator(`[data-setting="${key}"]`);
const card = (scope: Page | Locator, name: string) =>
  scope.getByTestId("schedule-card").filter({ hasText: name });

function readJson(server: StartedServer, file: string) {
  const path = join(server.agentDir, file);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
}

async function schedulesOf(server: StartedServer, token: string) {
  const { schedules } = await (await api(server, token, "/api/schedules")).json();
  return (schedules ?? []) as { id: string; name: string; enabled: boolean }[];
}

/** Everything the per-machine sections can change on a machine. */
async function machineData(server: StartedServer, token: string) {
  return {
    settingsFile: readJson(server, "settings.json"),
    mcpFile: readJson(server, "mcp.json"),
    settings: (await (await api(server, token, "/api/settings")).json()).settings,
    schedules: await schedulesOf(server, token),
  };
}

async function createSchedule(server: StartedServer, token: string, name: string) {
  const saved = await api(server, token, "/api/schedules", {
    body: { name, instructions: "Say hello", cronExpr: "", enabled: true },
  });
  expect(saved.ok, await saved.text()).toBe(true);
}

test.describe("settings of several machines", () => {
  let machines: TwoMachines;
  let hubName: string;

  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    machines = await startTwoMachines(
      `settings-${testInfo.workerIndex}`,
      {},
      { hub: { STUB_PI_MODELS: HUB_MODEL }, remote: { STUB_PI_MODELS: REMOTE_MODEL } },
    );
    await addRemote(machines);
    hubName = (await (await api(machines.hub, HUB_TOKEN, "/api/machines")).json()).self.name;
    for (const machine of ["hub", "remote"] as const) {
      // `theme` stands for everything in pi's file that pi-web must leave alone.
      writeFileSync(
        join(machines[machine].agentDir, "settings.json"),
        JSON.stringify({ theme: `${machine}-theme`, defaultThinkingLevel: "low" }),
      );
      writeFileSync(
        join(machines[machine].agentDir, "mcp.json"),
        JSON.stringify({ mcpServers: { [`${machine}-server`]: { command: `${machine}-command` } } }),
      );
    }
    await signIn(page, machines.hub);
  });

  test.afterEach(async () => {
    await removeTwoMachines(machines);
  });

  const hubUrl = (path: string) => machines.hub.baseURL + path;
  const remoteUrl = (path: string) => hubUrl(`/m/${REMOTE_ID}${path}`);
  const tokenOf = (machine: Machine) => (machine === "hub" ? HUB_TOKEN : REMOTE_TOKEN);
  const dataOf = (machine: Machine) => machineData(machines[machine], tokenOf(machine));
  const schedulesOn = (machine: Machine) => schedulesOf(machines[machine], tokenOf(machine));

  async function stopRemote() {
    await stopServerAndWait(machines.remote);
  }

  async function openSection(page: Page, section: string, machine: Machine = "hub") {
    await page.goto(hubUrl(`/settings?section=${section}`));
    await expect(machineRadio(page, "")).toBeChecked();
    if (machine === "remote") await machineRadio(page, REMOTE_ID).check();
  }

  /** Runs `change` for each machine in turn; the other must stay exactly as it was. */
  async function changeEachMachine(change: (machine: Machine) => Promise<void>) {
    for (const machine of ["remote", "hub"] as const) {
      const other = machine === "hub" ? "remote" : "hub";
      const before = await dataOf(other);
      await change(machine);
      expect(await dataOf(other), `${other} after changing ${machine}`).toEqual(before);
    }
  }

  const isSave = (request: Request) =>
    request.method() === "POST" && request.url().endsWith("/api/settings");

  for (const machine of ["hub", "remote"] as const) {
    test(`the last of two quick changes wins, on a page of the ${machine}`, async ({ page }) => {
      const pageUrl = machine === "hub" ? hubUrl : remoteUrl;
      await page.goto(pageUrl("/settings?section=sessionDisplay"));
      const saved = async () => (await dataOf("hub")).settings[ACTIVITY];
      const box = toggle(page, ACTIVITY);
      await expect(box).toBeAttached();
      await expect(box).toBeChecked({ checked: (await saved()) === "true" });
      const before = await saved();
      const first = await hold(page, isSave, "request");
      const second = page.waitForResponse((response) => isSave(response.request()));
      await box.evaluate((input: HTMLInputElement) => {
        input.click();
        input.click();
      });
      await first.arrived;
      await second;
      await first.release();
      expect(await saved()).toBe(before);
      await expect(box).toBeChecked({ checked: before === "true" });
    });

    test(`"Saved" waits for the ${machine} on its own page, and the last change wins`, async ({
      page,
    }) => {
      const pageUrl = machine === "hub" ? hubUrl : remoteUrl;
      await page.goto(pageUrl("/settings?section=sessionTitles"));
      const saved = async () => (await dataOf(machine)).settings[AUTO_TITLE];
      const box = toggle(page, AUTO_TITLE);
      await expect(box).toBeAttached();
      await expect(box).toBeChecked({ checked: (await saved()) === "true" });
      const before = await saved();
      let saves = 0;
      page.on("request", (request) => {
        if (isSave(request)) saves += 1;
      });
      const first = await hold(page, isSave, "request");
      await box.dispatchEvent("click");
      await first.arrived;
      await expect(box).toBeChecked({ checked: before !== "true" });
      await box.dispatchEvent("click");
      // The switch shows the last choice at once, but nothing is called saved yet.
      await expect(box).toBeChecked({ checked: before === "true" });
      await expect(page.locator("[data-settings-saving]")).toBeVisible();
      await expect(page.locator("[data-settings-saved]")).toHaveCount(0);
      const wasSaved = await watchForSaved(page);
      await first.release();
      await wasSaved();
      expect(saves).toBe(2);
      expect(await saved()).toBe(before);
      await expect(box).toBeChecked({ checked: before === "true" });
    });
  }

  test("the default model is saved in the chosen machine's settings.json", async ({ page }) => {
    await changeEachMachine(async (machine) => {
      const model = machine === "hub" ? HUB_MODEL : REMOTE_MODEL;
      const otherModel = machine === "hub" ? REMOTE_MODEL : HUB_MODEL;
      const settingsFile = () => readJson(machines[machine], "settings.json");

      await openSection(page, "defaultModel", machine);
      await expect(modelSelect(page).locator("option", { hasText: model })).toHaveCount(1);
      await expect(modelSelect(page).locator("option", { hasText: otherModel })).toHaveCount(0);
      await expect(thinkingSelect(page)).toHaveValue("low");

      await modelSelect(page).selectOption({ label: model });
      await expect
        .poll(settingsFile)
        .toEqual({
          theme: `${machine}-theme`,
          defaultProvider: "anthropic",
          defaultModel: model,
          defaultThinkingLevel: "low",
        });
      await thinkingSelect(page).selectOption("high");
      await expect.poll(() => settingsFile().defaultThinkingLevel).toBe("high");

      // Back to pi's own default: the keys go, the rest of the file stays.
      await modelSelect(page).selectOption({ label: "pi's own default" });
      await expect
        .poll(settingsFile)
        .toEqual({ theme: `${machine}-theme`, defaultThinkingLevel: "high" });
    });
  });

  test("MCP servers are added and removed on the chosen machine", async ({ page }) => {
    await changeEachMachine(async (machine) => {
      const servers = () => readJson(machines[machine], "mcp.json").mcpServers;
      const other = machine === "hub" ? "remote" : "hub";
      await openSection(page, "mcpServers", machine);
      await expect(page.locator(`[data-mcp-server="${machine}-server"]`)).toBeVisible();
      await expect(page.locator(`[data-mcp-server="${other}-server"]`)).toHaveCount(0);

      await page.getByRole("button", { name: "Add server" }).click();
      const form = page.locator("[data-mcp-form]");
      await form.locator('[data-mcp-field="name"]').fill("added");
      await form.locator('[data-mcp-field="command"]').fill("npx");
      await form.getByRole("button", { name: "Save" }).click();
      await expect(page.locator('[data-mcp-server="added"]')).toBeVisible();
      expect(servers()).toEqual({
        [`${machine}-server`]: { command: `${machine}-command` },
        added: { command: "npx" },
      });

      await page.getByRole("button", { name: "Remove added" }).click();
      await page.getByRole("alertdialog").getByRole("button", { name: "Remove" }).click();
      await expect(page.locator('[data-mcp-server="added"]')).toHaveCount(0);
      expect(servers()).toEqual({ [`${machine}-server`]: { command: `${machine}-command` } });
    });
  });

  for (const { section, key, initial } of [
    { section: "sessionTitles", key: AUTO_TITLE, initial: false },
    { section: "machineOptions", key: TERMINAL_LIVE, initial: true },
  ]) {
    test(`${section} are saved on the chosen machine`, async ({ page }) => {
      await changeEachMachine(async (machine) => {
        await openSection(page, section, machine);
        await expect(toggle(page, key)).toBeChecked({ checked: initial });
        await toggle(page, key).dispatchEvent("click");
        await expect
          .poll(async () => (await dataOf(machine)).settings[key])
          .toBe(String(!initial));
        await expect(toggle(page, key)).toBeChecked({ checked: !initial });
      });
      // Both were changed, so each must show its own value after a fresh load too.
      await openSection(page, section, "remote");
      await expect(toggle(page, key)).toBeChecked({ checked: !initial });
    });
  }

  test("an unsaved MCP form is not carried over to another machine", async ({ page }) => {
    const before = { hub: await dataOf("hub"), remote: await dataOf("remote") };
    await openSection(page, "mcpServers");
    await page.getByRole("button", { name: "Add server" }).click();
    await page.locator('[data-mcp-field="name"]').fill("only-for-the-hub");
    await machineRadio(page, REMOTE_ID).check();
    await expect(page.locator('[data-mcp-server="remote-server"]')).toBeVisible();
    await expect(page.locator("[data-mcp-form]")).toHaveCount(0);
    expect(await dataOf("hub")).toEqual(before.hub);
    expect(await dataOf("remote")).toEqual(before.remote);
  });

  test("a reply that arrives after switching machine is ignored", async ({ page }) => {
    let answerHub = () => {};
    const held = new Promise<void>((resolve) => (answerHub = resolve));
    await page.route(hubUrl("/api/mcp-servers"), async (route) => {
      const response = await route.fetch();
      await held;
      await route.fulfill({ response });
    });
    await openSection(page, "mcpServers", "remote");
    await expect(page.locator('[data-mcp-server="remote-server"]')).toBeVisible();
    const lateReply = page.waitForResponse(hubUrl("/api/mcp-servers"));
    answerHub();
    await (await lateReply).finished();
    await page.waitForTimeout(300); // nothing may change, so there is nothing to wait for
    await expect(page.locator('[data-mcp-server="remote-server"]')).toBeVisible();
    await expect(page.locator('[data-mcp-server="hub-server"]')).toHaveCount(0);
  });

  test("the chooser starts on the page's machine and survives a reload", async ({ page }) => {
    for (const section of PER_MACHINE_SECTIONS) {
      await page.goto(hubUrl(`/settings?section=${section}`));
      await expect(chooser(page).getByRole("radio"), section).toHaveCount(2);
      await expect(chooser(page).getByRole("radio", { name: hubName }), section).toBeChecked();
      await page.goto(remoteUrl(`/settings?section=${section}`));
      await expect(machineRadio(page, REMOTE_ID), section).toBeChecked();
    }

    await openSection(page, "mcpServers", "remote");
    await expect(page.locator('[data-mcp-server="remote-server"]')).toBeVisible();
    await page.reload();
    await expect(machineRadio(page, REMOTE_ID)).toBeChecked();
    await expect(page.locator('[data-mcp-server="remote-server"]')).toBeVisible();
    await expect(page.locator('[data-mcp-server="hub-server"]')).toHaveCount(0);
  });

  test("shared settings have no chooser and stay on the hub", async ({ page }) => {
    const remoteBefore = await dataOf("remote");
    for (const section of ["appearance", "language", "sessionDisplay", "notifications"]) {
      await page.goto(remoteUrl(`/settings?section=${section}`));
      await expect(pane(page).locator(".settings-section").first()).toBeVisible();
      await expect(chooser(page), section).toHaveCount(0);
    }
    await page.goto(remoteUrl("/settings?section=appearance"));
    await page.locator("[data-setting-theme]").selectOption("nord");
    await expect.poll(async () => (await dataOf("hub")).settings["pi-web-theme"]).toBe("nord");
    expect(await dataOf("remote")).toEqual(remoteBefore);
  });

  test("an offline machine says so and the other stays editable", async ({ page }) => {
    const port = Number(new URL(machines.remote.baseURL).port);
    const remoteFile = readJson(machines.remote, "settings.json");
    await stopRemote();
    for (const section of PER_MACHINE_SECTIONS) {
      await openSection(page, section, "remote");
      await expect(
        pane(page).getByText("Can't change these settings now: Offline."),
        section,
      ).toBeVisible();
      // Nothing is left to edit: only the chooser and Try again.
      await expect(
        pane(page).locator("input:not([type=radio]), select, textarea"),
        section,
      ).toHaveCount(0);
      await expect(pane(page).getByRole("button"), section).toHaveText(["Try again"]);
    }

    await openSection(page, "defaultModel", "remote");
    await machineRadio(page, "").check();
    await modelSelect(page).selectOption({ label: HUB_MODEL });
    await expect
      .poll(() => readJson(machines.hub, "settings.json").defaultModel)
      .toBe(HUB_MODEL);
    expect(readJson(machines.remote, "settings.json")).toEqual(remoteFile);

    machines.remote = await launchServer(machines.remote.agentDir, port, {
      token: REMOTE_TOKEN,
      env: { ...REMOTE_ENV, STUB_PI_MODELS: REMOTE_MODEL },
    });
    await openSection(page, "defaultModel", "remote");
    await expect(thinkingSelect(page)).toBeEnabled({ timeout: 20_000 });
    await expect(thinkingSelect(page)).toHaveValue("low");
  });

  for (const path of ["/schedules", "/settings?section=schedules"]) {
    test.describe(`schedules on ${path}`, () => {
      const openPanel = async (page: Page) => {
        await page.goto(hubUrl(path));
        await expect(card(page, "Hub job")).toBeVisible();
      };

      test.beforeEach(async () => {
        await createSchedule(machines.hub, HUB_TOKEN, "Hub job");
      });

      test("both machines are listed, changed and deleted on their own", async ({ page }) => {
        await createSchedule(machines.remote, REMOTE_TOKEN, "Remote job");
        await openPanel(page);
        await expect(card(page, "Remote job")).toBeVisible();
        for (const name of [hubName, REMOTE_ID]) {
          await expect(page.getByRole("heading", { name })).toBeVisible();
        }

        await changeEachMachine(async (machine) => {
          const name = machine === "hub" ? "Hub job" : "Remote job";
          const enabled = async () => (await schedulesOn(machine)).map((s) => s.enabled);
          await card(page, name).getByRole("button", { name: "Pause" }).click();
          await expect.poll(enabled).toEqual([false]);
          await expect(card(page, name)).toContainText("Paused");
          await card(page, name).getByRole("button", { name: "Delete" }).click();
          await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
          await expect.poll(enabled).toEqual([]);
          await expect(card(page, name)).toHaveCount(0);
        });
      });

      test("a new schedule goes to the machine chosen in its editor", async ({ page }) => {
        await openPanel(page);
        await changeEachMachine(async (machine) => {
          const name = `Created on ${machine}`;
          await page
            .getByRole("button", { name: "New schedule" })
            .filter({ visible: true })
            .first()
            .click();
          const editor = page.getByRole("dialog", { name: "New schedule" });
          await editor
            .getByRole("combobox", { name: "Machine", exact: true })
            .selectOption(machine === "hub" ? "" : REMOTE_ID);
          await editor.getByTestId("schedule-name").fill(name);
          await editor.getByTestId("schedule-instructions").fill("Say hello");
          await editor.getByTestId("schedule-frequency").selectOption("manual");
          await editor.getByRole("button", { name: "Save" }).click();
          await expect(card(page, name)).toBeVisible();
          expect((await schedulesOn(machine)).map((s) => s.name)).toContain(name);
        });
      });

      test("an offline machine says so and does not block the other", async ({ page }) => {
        await stopRemote();
        await openPanel(page);
        await expect(page.getByText("Offline").first()).toBeVisible();
        await card(page, "Hub job").getByRole("button", { name: "Pause" }).click();
        await expect.poll(async () => (await schedulesOn("hub"))[0].enabled).toBe(false);
      });
    });
  }

  test("Settings and Schedules open no stream per machine", async ({ page }) => {
    await watchStreams(page);
    await page.clock.install();
    for (const { path, remote } of [
      { path: "/schedules", remote: page.getByRole("heading", { name: REMOTE_ID }) },
      { path: "/settings?section=schedules", remote: page.getByRole("heading", { name: REMOTE_ID }) },
      { path: "/settings?section=defaultModel", remote: machineRadio(page, REMOTE_ID) },
    ]) {
      await page.goto(hubUrl(path));
      await expect.poll(() => openStreams(page)).toContain("/events?id=__all__");
      // A stream too many could open once the machines are listed, or on a timer.
      await expect(remote).toBeVisible();
      await page.clock.runFor(30_000);
      expect((await openStreams(page)).length, path).toBeLessThanOrEqual(2);
    }
  });
});

test.describe("settings of one machine", () => {
  let server: StartedServer;

  test.beforeAll(async ({}, testInfo) => {
    server = await startQuietServer(`agent-settings-one-${testInfo.workerIndex}`, {
      env: REMOTE_ENV,
    });
    await createSchedule(server, "", "Only job");
  });

  test.afterAll(() => removeServer(server));

  test("no chooser, heading or machine label", async ({ page }) => {
    const { self } = await (await api(server, "", "/api/machines")).json();
    // Labels could only appear once the page has the list of machines.
    const openWithMachines = async (path: string) => {
      const listed = page.waitForResponse(`${server.baseURL}/api/machines`);
      await page.goto(server.baseURL + path);
      await (await listed).finished();
    };
    for (const section of [...PER_MACHINE_SECTIONS, "schedules", "appearance"]) {
      await openWithMachines(`/settings?section=${section}`);
      await expect(
        pane(page).locator(".settings-section, [data-schedules-panel]").first(),
      ).toBeVisible();
      await expect(chooser(page), section).toHaveCount(0);
      for (const text of [self.name, "This machine", "All machines", "Per machine"]) {
        await expect(page.getByText(text, { exact: true }), `${section}: ${text}`).toHaveCount(0);
      }
    }

    await openWithMachines("/schedules");
    await expect(card(page, "Only job")).toBeVisible();
    await expect(page.getByText(self.name, { exact: true })).toHaveCount(0);
    await card(page, "Only job").getByRole("button", { name: "Edit" }).click();
    const editor = page.getByRole("dialog", { name: "Edit schedule" });
    await expect(editor.getByTestId("schedule-name")).toHaveValue("Only job");
    await expect(editor.getByRole("combobox", { name: "Machine", exact: true })).toHaveCount(0);
  });

  test("the default model is saved", async ({ page }) => {
    await page.goto(`${server.baseURL}/settings?section=defaultModel`);
    await modelSelect(page).selectOption({ label: "Opus" });
    await expect
      .poll(() => readJson(server, "settings.json"))
      .toEqual({ defaultProvider: "anthropic", defaultModel: "claude-opus-4-7" });
  });
});
