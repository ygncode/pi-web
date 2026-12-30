// A Stop can wait in the browser: over plain HTTP it opens at most six connections per
// host, and the event streams of a few tabs use them up.

const NO_ANSWER_MS = 3000;

/**
 * `showWaiting(true)` is called when a Stop has no answer after 3 s, and
 * `showWaiting(false)` when there is nothing to wait for any more.
 */
export function createWaitingStop({ showWaiting }) {
  let current = null;

  return {
    /** `request(signal)` makes the request. Rejects with `isDropped` after a drop. */
    async send(request) {
      const stop = { controller: new AbortController(), isRunOver: false };
      current = stop;
      const timer = setTimeout(() => showWaiting(true), NO_ANSWER_MS);
      try {
        return await request(stop.controller.signal);
      } catch (error) {
        if (stop.controller.signal.aborted) throw Object.assign(error, { isDropped: true });
        throw error;
      } finally {
        clearTimeout(timer);
        if (current === stop) {
          current = null;
          showWaiting(false);
        }
      }
    },
    /** Tells of each run that starts or ends. A Stop must not reach a newer one. */
    onRun(state) {
      if (!current) return;
      if (state === 'idle') current.isRunOver = true;
      else if (current.isRunOver) current.controller.abort();
    },
  };
}
