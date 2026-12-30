import type {
  PlaywrightTestArgs,
  PlaywrightTestOptions,
  PlaywrightWorkerArgs,
  TestInfo,
} from "@playwright/test";

/** Tag of a test that keeps the real density in a spec that uses lowDensityInWebKit. */
export const REAL_DENSITY = "@real-density";

/**
 * For `test.use()` in specs that are not about how something looks. WebKit draws without a
 * graphics card here, so the 4 to 9 times as many pixels of a Retina screen take much of a
 * test's time. Sizes in CSS pixels stay the same, and Mobile Chrome keeps its high density.
 * docs/dev/e2e-testing.md lists the specs that use it.
 */
export const lowDensityInWebKit = {
  deviceScaleFactor: async (
    { browserName, deviceScaleFactor }: PlaywrightTestArgs & PlaywrightTestOptions & PlaywrightWorkerArgs,
    use: (value: number | undefined) => Promise<void>,
    { tags }: TestInfo,
  ) => use(browserName === "webkit" && !tags.includes(REAL_DENSITY) ? 1 : deviceScaleFactor),
};
