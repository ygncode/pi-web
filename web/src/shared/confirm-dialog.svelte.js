// In-app replacement for window.confirm. `confirmDialog()` resolves true when
// the user confirms and false when they cancel; <ConfirmDialog> (mounted once
// in App.svelte) renders `confirmRequest.current` and settles it.

export const confirmRequest = $state({ current: null });

let resolveCurrent = null;

export function confirmDialog({ title, message = '', confirmLabel, danger = false }) {
  settleConfirm(false);
  return new Promise((resolve) => {
    resolveCurrent = resolve;
    confirmRequest.current = { title, message, confirmLabel, danger };
  });
}

export function settleConfirm(confirmed) {
  const resolve = resolveCurrent;
  resolveCurrent = null;
  confirmRequest.current = null;
  resolve?.(confirmed);
}
