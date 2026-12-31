import { openSidebar } from "../lib/machines";
import { expect, isMobileLayout, openFixtureSession, test } from "../lib/test";

test("the left side starts narrow, keeps a dragged width, and a double-click resets it", async ({
  page,
}) => {
  await openFixtureSession(page, "demo");
  test.skip(await isMobileLayout(page), "a drawer without an edge to drag on mobile layouts");
  const sidebar = page.locator("#sidebar");
  const width = async () => Math.round((await sidebar.boundingBox())!.width);
  await expect.poll(width).toBe(280);

  const edge = (await page.locator("#sidebar-resizer").boundingBox())!;
  const x = edge.x + edge.width / 2;
  const y = edge.y + edge.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 120, y, { steps: 5 });
  await page.mouse.up();
  await expect.poll(width).toBe(400);
  await page.reload();
  await expect.poll(width).toBe(400);

  await page.locator("#sidebar-resizer").dblclick();
  await expect.poll(width).toBe(280);
  await page.reload();
  await expect.poll(width).toBe(280);
});

test("the drawer has its own width, whatever was dragged, also after turning an iPad", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("pi-share:v1:sidebar-width", "280"));
  await openFixtureSession(page, "demo");
  test.skip(!(await isMobileLayout(page)), "only mobile layouts have a drawer");
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: 1080, height: 810 });
  await expect.poll(async () => (await page.locator("#sidebar").boundingBox())!.width).toBe(280);
  await page.setViewportSize({ width, height });
  await openSidebar(page);
  await expect
    .poll(async () => (await page.locator("#sidebar").boundingBox())!.width)
    .toBe(Math.min(400, width));
});
