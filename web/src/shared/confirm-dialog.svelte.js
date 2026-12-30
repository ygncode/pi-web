// In-app replacement for window.confirm and window.prompt. `confirmDialog()`
// resolves true when the user confirms and false when they cancel;
// <ConfirmDialog> (mounted once in App.svelte) renders `confirmRequest.current`
// and settles it.
//
// With `save` it asks for a text, starting from `input`. The dialog stays open
// until `save(text)` is done, and shows its error if it fails, so that what was
// typed can be sent again.
//
// `command` is shown under the message with a Copy button, and `commandHint` says
// what it is for.
//
// With `choices`, [{ value, label }], the first is chosen at first, and the dialog
// resolves with the value of the chosen one instead of true.
import { showToast } from './toast.js';

export const confirmRequest = $state({ current: null });

let resolveCurrent = null;

export function confirmDialog({
  title,
  message = '',
  confirmLabel,
  danger = false,
  input = '',
  save = null,
  command = '',
  commandHint = '',
  choices = null,
}) {
  settleConfirm(false);
  return new Promise((resolve) => {
    resolveCurrent = resolve;
    confirmRequest.current = {
      title,
      message,
      confirmLabel,
      danger,
      input,
      save,
      command,
      commandHint,
      choices,
      chosen: choices?.[0].value,
      saving: false,
      error: '',
    };
  });
}

export function settleConfirm(confirmed) {
  const resolve = resolveCurrent;
  resolveCurrent = null;
  confirmRequest.current = null;
  resolve?.(confirmed);
}

export async function saveConfirmInput(text) {
  const request = confirmRequest.current;
  if (request.saving) return;
  request.saving = true;
  request.error = '';
  const isOpen = () => confirmRequest.current === request;
  try {
    await request.save(text);
    if (isOpen()) settleConfirm(true);
  } catch (err) {
    if (isOpen()) request.error = err.message;
    else showToast(err.message, { duration: 5000 });
  } finally {
    request.saving = false;
  }
}
