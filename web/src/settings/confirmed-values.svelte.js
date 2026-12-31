import { onDestroy } from 'svelte';

/**
 * Form values that count as saved only once `send(key, value)` resolves. A
 * failed save goes back to the last confirmed value. Saves run one at a time,
 * so an older one can never overwrite a newer one; what still waits when the page is
 * closed is sent then. Call it while a component initialises: replies that arrive after
 * it is destroyed are ignored.
 */
export function createConfirmedValues(send, { onSaved = () => {} } = {}) {
  let shown = $state.raw({});
  let error = $state('');
  // The keys whose latest value has no answer yet.
  let unanswered = $state.raw([]);
  let confirmed = {};
  let queue = Promise.resolve();
  let active = true;
  const latestSave = {};
  // Key → the save that waits for the ones before it.
  const waiting = {};
  const sendWaiting = () => {
    for (const [key, value] of Object.entries(waiting)) {
      delete waiting[key];
      unanswered = unanswered.filter((other) => other !== key);
      send(key, value).catch(() => {});
    }
  };
  // Not tied to the component: a save may still wait when it is destroyed.
  const onPageHide = () => sendWaiting();
  window.addEventListener('pagehide', onPageHide);
  onDestroy(() => {
    active = false;
    void queue.finally(() => window.removeEventListener('pagehide', onPageHide));
  });

  return {
    get values() {
      return shown;
    },
    get error() {
      return error;
    },
    get saving() {
      return unanswered.length > 0;
    },
    // Also while something is being saved: what the user just chose stays.
    load(values) {
      confirmed = { ...values };
      const chosen = unanswered.map((key) => [key, shown[key]]);
      shown = { ...values, ...Object.fromEntries(chosen) };
    },
    save(key, value) {
      const id = (latestSave[key] || 0) + 1;
      latestSave[key] = id;
      shown = { ...shown, [key]: value };
      error = '';
      if (!unanswered.includes(key)) unanswered = [...unanswered, key];
      waiting[key] = value;
      queue = queue.then(async () => {
        // Changed again meanwhile, or sent when the page was closed.
        if (latestSave[key] !== id || !(key in waiting)) return;
        delete waiting[key];
        let failure = '';
        try {
          await send(key, value);
          confirmed[key] = value;
        } catch (err) {
          failure = err?.message || String(err);
        }
        if (!active) return;
        if (!failure) onSaved();
        // A newer value for the same key decides the outcome.
        if (latestSave[key] !== id) return;
        unanswered = unanswered.filter((other) => other !== key);
        if (failure) error = failure;
        shown = { ...shown, [key]: confirmed[key] };
      });
      return queue;
    },
  };
}
