<script>
  // Modal confirmation for destructive actions, driven by confirmDialog() in
  // shared/confirm-dialog.svelte.js. Cancel takes focus on open so a stray
  // Enter never confirms; Escape and a backdrop click cancel.
  import { t } from '../../shared/i18n.js';
  import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';

  const request = $derived(confirmRequest.current);
  let dialogEl = $state(null);
  let cancelEl = $state(null);

  $effect(() => {
    if (!request) return;
    const previouslyFocused = document.activeElement;
    cancelEl?.focus();
    const onKeydown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        settleConfirm(false);
      } else if (e.key === 'Tab') {
        const buttons = [...dialogEl.querySelectorAll('button')];
        const next = buttons[(buttons.indexOf(document.activeElement) + 1) % buttons.length];
        e.preventDefault();
        next.focus();
      }
    };
    window.addEventListener('keydown', onKeydown, true);
    return () => {
      window.removeEventListener('keydown', onKeydown, true);
      previouslyFocused?.focus?.();
    };
  });
</script>

{#if request}
  <div
    class="confirm-dialog-overlay"
    role="presentation"
    onclick={(e) => {
      if (e.currentTarget === e.target) settleConfirm(false);
    }}
  >
    <div
      class="confirm-dialog"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby={request.message ? 'confirm-dialog-message' : undefined}
      bind:this={dialogEl}
    >
      <h2 id="confirm-dialog-title" class="confirm-dialog-title">{request.title}</h2>
      {#if request.message}
        <p id="confirm-dialog-message" class="confirm-dialog-message">{request.message}</p>
      {/if}
      <div class="confirm-dialog-actions">
        <button
          type="button"
          class="confirm-dialog-btn cancel"
          bind:this={cancelEl}
          onclick={() => settleConfirm(false)}>{t('common.cancel')}</button
        >
        <button
          type="button"
          class="confirm-dialog-btn confirm"
          class:danger={request.danger}
          onclick={() => settleConfirm(true)}>{request.confirmLabel}</button
        >
      </div>
    </div>
  </div>
{/if}
