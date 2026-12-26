import { test, expect } from "../lib/test";
test("passes only on retry", async ({}, testInfo) => {
  expect(testInfo.retry).toBe(1);
});
test("fails on purpose", async ({ page }) => {
  await page.goto("/");
  expect(1).toBe(2);
});
