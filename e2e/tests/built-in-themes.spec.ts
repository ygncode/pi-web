import type { Page } from "@playwright/test";
import { assistantTextEntry, buildSession, writeSession } from "../lib/sessions";
import { testWithOwnServer as test, expect } from "../lib/test";

const FOUR = ["dark", "light", "nord", "dracula"];

const firstFont = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => getComputedStyle(element).fontFamily.split(",")[0].replace(/["']/g, ""));

test.describe("the built-in themes", () => {
  test("load their fonts from this pi-web and from nowhere else", async ({ page, ownServer }) => {
    const asked: string[] = [];
    page.on("request", (request) => asked.push(request.url()));
    await page.goto(`${ownServer.baseURL}/settings?section=appearance`);
    await expect(page.locator("[data-font-select=ui]")).toHaveValue("theme");
    for (const theme of FOUR) {
      await page.evaluate((name) => (document.documentElement.dataset.theme = name), theme);
      expect(await firstFont(page, "body")).toBe("pi-web IBM Plex Sans");
      expect(await firstFont(page, "button")).toBe("pi-web Chakra Petch");
    }
    await page.evaluate(() => document.fonts.ready);
    const fonts = asked.filter((url) => url.endsWith(".woff2"));
    expect(fonts.length).toBeGreaterThan(0);
    // English text needs the Latin files only.
    expect(fonts.filter((url) => !/-latin-\w+\.woff2$/.test(url))).toEqual([]);
    expect(
      asked.filter((url) => !/^(data|blob):/.test(url) && !url.startsWith(ownServer.baseURL)),
    ).toEqual([]);
  });

  test("give way to the fonts the user picked, until the user wants those of the theme again", async ({
    page,
    ownServer,
  }) => {
    await page.goto(`${ownServer.baseURL}/settings?section=appearance`);
    const select = page.locator("[data-font-select=ui]");
    const pick = async (value: string) => {
      const saved = page.waitForResponse(
        (response) =>
          response.url().endsWith("/api/settings") && response.request().method() === "POST",
      );
      await select.selectOption(value);
      await saved;
    };
    await pick("serif");
    for (const reload of [false, true]) {
      if (reload) await page.reload();
      await expect(select).toHaveValue("serif");
      for (const selector of ["body", "button", "h1, h2, h3"]) {
        if (await page.locator(selector).count()) {
          expect(await firstFont(page, selector), selector).toBe("Georgia");
        }
      }
    }
    // The page that the server sent has Georgia in it now.
    await pick("theme");
    for (const reload of [false, true]) {
      if (reload) await page.reload();
      await expect(select).toHaveValue("theme");
      expect(await firstFont(page, "body")).toBe("pi-web IBM Plex Sans");
      expect(await firstFont(page, "button")).toBe("pi-web Chakra Petch");
    }
  });

  test("leave the user's own themes as they were", async ({ page, ownServer }) => {
    const saved = await page.request.post(`${ownServer.baseURL}/api/themes`, {
      data: {
        action: "save",
        name: "mine",
        css: '[data-theme="mine"] { --text: #ffeedd; }',
        create: true,
      },
    });
    expect(saved.ok()).toBe(true);
    await page.goto(`${ownServer.baseURL}/settings?section=appearance`);
    await page.locator("[data-setting-theme]").selectOption("mine");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "mine");
    const token = (name: string) =>
      page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);
    await expect.poll(() => token("--text")).toBe("#ffeedd");
    expect(await token("--body-bg")).toBe("#111116");
    expect(await token("--accent")).toBe("#9cc7c0");
    expect(await firstFont(page, "body")).toBe("ui-monospace");
    expect(await firstFont(page, "button")).not.toContain("pi-web");
  });
});

test("a session opens at its last message also when the fonts are slow", async ({
  page,
  ownServer,
}) => {
  const { entries, lastId } = buildSession({ cwd: ownServer.agentDir });
  let parentId = lastId;
  const answers = [];
  for (let i = 0; i < 40; i++) {
    const answer = assistantTextEntry(parentId, `${i} ${"Words that fill several lines. ".repeat(12)}`);
    answers.push(answer.entry);
    parentId = answer.id;
  }
  writeSession(ownServer.sessionsDir, "slow-fonts.jsonl", [...entries, ...answers]);
  // What shows until then is much narrower, so that the text wraps differently.
  await page.addInitScript(() => {
    const narrow = new FontFace(
      "ui-monospace",
      'local("DejaVu Sans Mono"), local("Liberation Mono"), local("Menlo"), local("Courier New")',
      { sizeAdjust: "60%" } as FontFaceDescriptors,
    );
    document.fonts.add(narrow);
    void narrow.load();
  });
  await page.route("**/fonts/*.woff2", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });
  await page.goto(`${ownServer.baseURL}/session?id=slow-fonts.jsonl`);
  await expect(page.locator("#start-logo")).toHaveCount(0);
  await page.waitForTimeout(1500);
  const fromBottom = await page
    .locator("#content")
    .evaluate((element) => element.scrollHeight - element.scrollTop - element.clientHeight);
  expect(fromBottom).toBeLessThan(5);
});
