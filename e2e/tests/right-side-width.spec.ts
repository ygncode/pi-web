import { expect, isMobileLayout, openFixtureSession, test } from "../lib/test";

test("the right side keeps the width it was dragged to", async ({ page }) => {
  await openFixtureSession(page, "demo");
  test.skip(await isMobileLayout(page), "a drawer without an edge to drag on mobile layouts");
  const sidebar = page.locator("#right-sidebar");
  const width = async () => Math.round((await sidebar.boundingBox())!.width);
  await expect.poll(width).toBe(320);

  const edge = (await page.locator("#right-sidebar-resizer").boundingBox())!;
  const x = edge.x + edge.width / 2;
  const y = edge.y + edge.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 50, y, { steps: 5 });
  await page.mouse.up();
  await expect.poll(width).toBe(370);
  expect(await page.evaluate(() => localStorage.getItem("pi-web:v1:right-sidebar-width"))).toBe(
    "370",
  );

  await page.reload();
  await expect.poll(width).toBe(370);
});
