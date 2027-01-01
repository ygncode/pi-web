<script>
  // Modal question, driven by confirmDialog() in shared/confirm-dialog.svelte.js:
  // a confirmation, or a text to enter. Cancel takes focus on open so a stray
  // Enter never confirms; a text field takes it instead, with its text selected.
  // Escape and a backdrop click cancel.
  import { t } from '../../shared/i18n.js';
  import { Copy, icon } from '../../shared/icons.js';
  import {
    confirmRequest,
    saveConfirmInput,
    settleConfirm,
  } from '../../shared/confirm-dialog.svelte.js';

  const request = $derived(confirmRequest.current);
  let dialogEl = $state(null);
  let cancelEl = $state(null);
  let inputEl = $state(null);
  let pressedInDialog = false;
  let copied = $state('');

  $effect(() => {
    if (!request) return;
    copied = '';
    const previouslyFocused = document.activeElement;
    (inputEl || cancelEl)?.focus();
    inputEl?.select();
    const onKeydown = (e) => {
      // The page's shortcuts are not for someone answering a question.
      e.stopPropagation();
      // These keys belong to the input method. Safari ends the composition before
      // it sends the Enter that did so, which only the key code still tells.
      if (e.isComposing || e.keyCode === 229) {
        if (e.key === 'Enter') e.preventDefault();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        settleConfirm(false);
      } else if (e.key === 'Tab') {
        const fields = [...dialogEl.querySelectorAll('input, button')];
        const step = e.shiftKey ? -1 : 1;
        const next = fields.indexOf(document.activeElement) + step;
        e.preventDefault();
        fields.at(next % fields.length).focus();
      } else if (e.key === 'Enter' && e.repeat) {
        // Still held down from choosing the menu item that opened this.
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKeydown, true);
    return () => {
      window.removeEventListener('keydown', onKeydown, true);
      previouslyFocused?.focus?.();
    };
  });

  async function copyCommand(command) {
    try {
      await navigator.clipboard.writeText(command);
      copied = command;
    } catch {
      copied = '';
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    if (request.save) saveConfirmInput(inputEl.value);
    else settleConfirm(request.choices ? request.chosen : true);
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
{#key request}
  {#if request}
    <div
      class="confirm-dialog-overlay"
      role="presentation"
      onpointerdown={(e) => {
        pressedInDialog = e.currentTarget !== e.target;
      }}
      onclick={(e) => {
        // Selecting text may end outside the dialog, which clicks the backdrop.
        if (e.currentTarget === e.target && !pressedInDialog) settleConfirm(false);
      }}
    >
      <div
        class="confirm-dialog"
        role={request.save ? 'dialog' : 'alertdialog'}
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby={request.message ? 'confirm-dialog-message' : undefined}
        bind:this={dialogEl}
      >
        <h2 id="confirm-dialog-title" class="confirm-dialog-title">{request.title}</h2>
        {#if request.message}
          <p id="confirm-dialog-message" class="confirm-dialog-message">{request.message}</p>
        {/if}
        {#each request.commands as { hint, command } (command)}
          <p class="confirm-dialog-hint">{hint}</p>
          <div class="service-command">
            <code data-confirm-command>{command}</code>
            <button
              type="button"
              class="settings-link"
              onclick={() => copyCommand(command)}
              data-confirm-copy
              >{@html icon(Copy, { size: 14 })}<span
                >{copied === command ? t('service.copied') : t('service.copy')}</span
              ></button
            >
          </div>
        {/each}
        <form onsubmit={onSubmit}>
          {#if request.choices}
            <div
              class="confirm-dialog-choices"
              role="radiogroup"
              aria-labelledby="confirm-dialog-title"
            >
              {#each request.choices as { value, label } (value)}
                <label>
                  <input type="radio" name="confirm-choice" {value} bind:group={request.chosen} />
                  <span>{label}</span>
                </label>
              {/each}
            </div>
          {/if}
          {#if request.save}
            <input
              type="text"
              class="confirm-dialog-input"
              autocomplete="off"
              enterkeyhint="done"
              aria-labelledby="confirm-dialog-title"
              aria-describedby={request.error ? 'confirm-dialog-error' : undefined}
              value={request.input}
              readonly={request.saving}
              bind:this={inputEl}
            />
          {/if}
          {#if request.error}
            <p id="confirm-dialog-error" class="confirm-dialog-error" role="alert">
              {request.error}
            </p>
          {/if}
          <div class="confirm-dialog-actions">
            <button
              type="button"
              class="confirm-dialog-btn cancel"
              bind:this={cancelEl}
              onclick={() => settleConfirm(false)}>{t('common.cancel')}</button
            >
            <button
              type="submit"
              class="confirm-dialog-btn confirm"
              class:danger={request.danger}
              aria-disabled={request.saving}>{request.confirmLabel}</button
            >
          </div>
        </form>
      </div>
    </div>
  {/if}
{/key}
