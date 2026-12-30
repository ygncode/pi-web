// Who announces on this device that a run is done: the session's page, with a
// sound, or the notification of a push, which has a sound of its own. Not both.
// Before the service worker (sw.js) shows a notification it asks every page.
import { pageUrl } from '../shared/machine.js';

// How long a page nobody looks at waits for the push before it announces the run
// itself. None comes from a machine with an older pi-web, for example.
export const PUSH_WAIT_MS = 5000;

export function isInFront(documentImpl) {
  return documentImpl.visibilityState === 'visible' && documentImpl.hasFocus();
}

// Answers the service worker's questions about one session. `describe()` returns
// { shown, looking, announced }; `onPush` gets whether a notification is shown.
export function answerServiceWorker({
  windowImpl,
  machineId,
  getSessionId,
  describe,
  onPush = () => {},
}) {
  const worker = windowImpl.navigator.serviceWorker;
  if (!worker) return () => {};
  function onMessage({ data, ports }) {
    if (!data?.sessionId || data.sessionId !== getSessionId() || data.machineId !== machineId)
      return;
    const answer = describe();
    ports[0].postMessage(answer);
    if (data.type !== 'pi-session-done') return;
    const isTooLate = Date.now() > data.answerBy;
    onPush(data.alwaysShown || isTooLate || !answer.looking);
  }
  worker.addEventListener('message', onMessage);
  return () => worker.removeEventListener('message', onMessage);
}

async function receivesPushes(windowImpl) {
  try {
    const registration = await windowImpl.navigator.serviceWorker?.getRegistration();
    return !!(await registration?.pushManager?.getSubscription());
  } catch {
    return false;
  }
}

// `announce()` resolves to whether the user could notice it.
export function setupDoneCue({ windowImpl, documentImpl, sessionId, machineId, announce }) {
  // Whether a push showed a notification for the current run, and when this page
  // announced a run.
  let notified = false;
  let announcedAt = 0;
  // When this page kept quiet because a notification had been shown.
  let quietAt = 0;
  let waiting = null;
  let disposed = false;

  const isRecent = (time) => Date.now() - time < PUSH_WAIT_MS;

  // While the user moves on, the address changes before this page is gone.
  function isShown() {
    const { pathname, search } = windowImpl.location;
    return (
      pathname === pageUrl('/session', machineId) &&
      new URLSearchParams(search).get('id') === sessionId &&
      !documentImpl.querySelector('.machine-unavailable')
    );
  }
  const isLookedAt = () => isInFront(documentImpl) && isShown();

  function stopWaiting() {
    windowImpl.clearTimeout(waiting);
    waiting = null;
  }

  async function announceNow() {
    stopWaiting();
    quietAt = 0;
    if (await announce()) announcedAt = Date.now();
  }

  const stopAnswering = answerServiceWorker({
    windowImpl,
    machineId,
    getSessionId: () => sessionId,
    describe: () => ({
      shown: isShown(),
      looking: isLookedAt(),
      announced: isRecent(announcedAt),
    }),
    onPush(isNotificationShown) {
      notified = isNotificationShown;
      if (isNotificationShown) stopWaiting();
      // Quiet for the notification of an earlier run: this is the push for the last.
      else if (waiting || isRecent(quietAt)) announceNow();
    },
  });

  // The notification need not count this session any more.
  function tellSeen() {
    if (!isLookedAt()) return;
    const worker = windowImpl.navigator.serviceWorker?.controller;
    worker?.postMessage({ type: 'pi-session-seen', machineId, sessionId });
  }
  documentImpl.addEventListener('visibilitychange', tellSeen);
  windowImpl.addEventListener('focus', tellSeen);
  tellSeen();

  return {
    runStarted() {
      stopWaiting();
      notified = false;
    },
    async runDone() {
      if (notified) {
        quietAt = Date.now();
        return;
      }
      if (!isLookedAt() && (await receivesPushes(windowImpl))) {
        if (disposed || notified) return;
        stopWaiting();
        waiting = windowImpl.setTimeout(announceNow, PUSH_WAIT_MS);
        return;
      }
      if (!disposed) announceNow();
    },
    dispose() {
      disposed = true;
      stopWaiting();
      stopAnswering();
      documentImpl.removeEventListener('visibilitychange', tellSeen);
      windowImpl.removeEventListener('focus', tellSeen);
    },
  };
}
