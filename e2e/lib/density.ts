import type { PlaywrightTestArgs, PlaywrightTestOptions, PlaywrightWorkerArgs } from "@playwright/test";

/**
 * For `test.use()` in specs that are not about how something looks. WebKit draws without a
 * graphics card here, so the 4 to 9 times as many pixels of a Retina screen take much of a
 * test's time. Sizes in CSS pixels stay the same, and Mobile Chrome keeps its high density.
 */
export const lowDensityInWebKit = {
  deviceScaleFactor: async (
    { browserName, deviceScaleFactor }: PlaywrightTestArgs & PlaywrightTestOptions & PlaywrightWorkerArgs,
    use: (value: number | undefined) => Promise<void>,
  ) => use(browserName === "webkit" ? 1 : deviceScaleFactor),
};
