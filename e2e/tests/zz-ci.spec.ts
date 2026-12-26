import { test, expect } from "../lib/test";
test("passes only on retry", async ({}, testInfo) => {
  expect(testInfo.retry).toBe(1);
});
