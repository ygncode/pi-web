// Send and Stop take turns in one place, so the second tap of a double tap hits the
// other one: it would stop what the first has just sent, or send again what the first
// has just stopped.

// Chrome counts two taps up to somewhere between 368 and 407 ms as one double tap.
export const DOUBLE_TAP_MS = 400;

/**
 * Ask `isSecondTap(event, action)` on every click. Keyboard clicks have no `detail` and
 * always count. Call `forget()` when the user types or clicks something else: what
 * follows is no double tap.
 */
export function createDoubleTapCheck() {
  let last = null;
  return {
    isSecondTap: ({ detail, timeStamp }, action) => {
      if (!detail) return false;
      if (last && last.action !== action && timeStamp - last.timeStamp < DOUBLE_TAP_MS) return true;
      last = { action, timeStamp };
      return false;
    },
    forget: () => (last = null),
  };
}
