import { onDestroy } from 'svelte';
import { t } from '../shared/i18n.js';
import { showToast } from '../shared/toast.js';

/**
 * Form values that count as saved only once `send(key, value)` resolves. A
 * failed save goes back to the last confirmed value. Saves run one at a time,
 * so an older one can never overwrite a newer one; what still waits when the page is
 * closed is sent then. Call it while a component initialises.
 *
 * The form calls `watch()` while it shows `error`. A save that fails when no form does is
 * said in a toast with `machineName()`. `onSaved` is called once everything is saved and no
 * error is shown, `onConfirmed` for each value the machine has taken.
 */
export function createConfirmedValues(
  send,
  { machineName, onSaved = () => {}, onConfirmed = () => {} },
) {
  let shown = $state.raw({});
  let errors = $state.raw({});
  // The keys whose latest value has no answer yet.
  let unanswered = $state.raw([]);
  let confirmed = {};
  let queue = Promise.resolve();
  let watchers = 0;
  // The save under way: { key, value, announced }.
  let underWay = null;
  const latestSave = {};
  // Key → the save that waits for the ones before it.
  const waiting = {};
  const without = (values, key) =>
    Object.fromEntries(Object.entries(values).filter(([other]) => other !== key));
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
    void queue.finally(() => window.removeEventListener('pagehide', onPageHide));
  });

  function sayFailure(key, error) {
    if (watchers) {
      errors = { ...errors, [key]: error };
      return;
    }
    showToast(t('settings.machineSaveFailed', { name: machineName(), error }), {
      id: 'settings-not-saved',
      duration: 8000,
    }).setAttribute('role', 'alert');
  }

  return {
    get values() {
      return shown;
    },
    get error() {
      return Object.values(errors)[0] || '';
    },
    get saving() {
      return unanswered.length > 0;
    },
    watch() {
      watchers += 1;
      return () => {
        watchers -= 1;
        if (!watchers) errors = {};
      };
    },
    // What the machine has now. Also while something is being saved: what the user just
    // chose stays.
    load(values) {
      // Its answer comes later than this news of it, and may then be older than the news.
      if (underWay && values[underWay.key] === underWay.value) underWay.announced = true;
      confirmed = { ...values };
      const chosen = unanswered.map((key) => [key, shown[key]]);
      shown = { ...values, ...Object.fromEntries(chosen) };
    },
    save(key, value) {
      const id = (latestSave[key] || 0) + 1;
      latestSave[key] = id;
      shown = { ...shown, [key]: value };
      errors = unanswered.length ? without(errors, key) : {};
      if (!unanswered.includes(key)) unanswered = [...unanswered, key];
      waiting[key] = value;
      queue = queue.then(async () => {
        // Changed again meanwhile, or sent when the page was closed.
        if (latestSave[key] !== id || !(key in waiting)) return;
        delete waiting[key];
        let failure = '';
        const sent = { key, value, announced: false };
        underWay = sent;
        try {
          await send(key, value);
          if (!sent.announced) {
            confirmed[key] = value;
            onConfirmed(key, value);
          }
        } catch (err) {
          failure = err?.message || String(err);
        }
        underWay = null;
        // A newer value for the same key decides the outcome.
        if (latestSave[key] !== id) return;
        unanswered = unanswered.filter((other) => other !== key);
        shown = { ...shown, [key]: confirmed[key] };
        if (failure) sayFailure(key, failure);
        if (watchers && !unanswered.length && !Object.keys(errors).length) onSaved();
      });
      return queue;
    },
  };
}
