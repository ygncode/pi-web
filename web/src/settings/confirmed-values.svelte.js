import { onDestroy } from 'svelte';

/**
 * Form values that count as saved only once `send(key, value)` resolves. A
 * failed save goes back to the last confirmed value. Saves run one at a time,
 * so an older one can never overwrite a newer one. Call it while a component
 * initialises: replies that arrive after it is destroyed are ignored.
 */
export function createConfirmedValues(send, { onSaved = () => {} } = {}) {
  let shown = $state.raw({});
  let error = $state('');
  let confirmed = {};
  let queue = Promise.resolve();
  let active = true;
  const latestSave = {};
  onDestroy(() => (active = false));

  return {
    get values() {
      return shown;
    },
    get error() {
      return error;
    },
    load(values) {
      confirmed = { ...values };
      shown = { ...values };
    },
    save(key, value) {
      const id = (latestSave[key] || 0) + 1;
      latestSave[key] = id;
      shown = { ...shown, [key]: value };
      error = '';
      queue = queue.then(async () => {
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
        if (failure) error = failure;
        shown = { ...shown, [key]: confirmed[key] };
      });
      return queue;
    },
  };
}
