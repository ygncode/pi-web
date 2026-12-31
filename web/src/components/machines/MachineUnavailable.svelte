<script>
  // In place of the content of a machine that cannot be used. `code` is the proxy's
  // error code: machine_unknown, machine_offline or machine_unauthorized.
  // `compact` is the notice above the message box of a chat that stays readable.
  import { claimTitle } from '../../shared/document-title.js';
  import { CircleAlert, icon } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { pageUrl } from '../../shared/machine.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { machineEntries, machineStartUrl, viewedMachineName } from './machine-entries.js';

  let { code, onRetry, compact = false } = $props();

  let retrying = $state(false);

  async function retry() {
    if (retrying) return;
    retrying = true;
    try {
      await onRetry();
    } finally {
      retrying = false;
    }
  }

  const messages = {
    machine_unknown: { key: 'unknown', primary: 'back' },
    machine_unauthorized: { key: 'unauthorized', primary: 'settings' },
    machine_offline: { key: 'offline', primary: 'retry' },
  };
  const message = $derived(messages[code] || messages.machine_offline);
  const title = $derived(t(`machines.${message.key}Title`, { name: viewedMachineName() }));
  const text = $derived(
    isServiceMode() && message.key !== 'unauthorized'
      ? t(`service.${message.key}Message`)
      : t(`machines.${message.key}Message`),
  );
  // The website has no machine of its own to go back to.
  const wayOut = $derived(
    isServiceMode()
      ? machineEntries().find(({ id, status, current }) => id && !current && status === 'ready')
      : { id: '' },
  );
  const primary = $derived(message.primary === 'back' && !wayOut ? 'settings' : message.primary);
  const buttonClass = (action) => (action === primary ? 'btn-primary' : 'btn-secondary');

  $effect(() => {
    if (compact) return;
    const pageTitle = claimTitle(`${title} — Pi Web`, { covers: true });
    return pageTitle.release;
  });
</script>

{#snippet retryButton(className)}
  <button type="button" class={className} data-machine-retry aria-busy={retrying} onclick={retry}
    >{t(retrying ? 'machines.checking' : 'machines.retry')}</button
  >
{/snippet}

{#if compact}
  <div class="pi-chat-draft-notice pi-chat-offline" role="status" data-machine-unavailable={code}>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- trusted: Lucide icon SVG -->
    <span class="pi-chat-draft-notice-icon">{@html icon(CircleAlert, { size: 16 })}</span>
    <div>
      <p><strong>{title}</strong></p>
      <p>{text} {t('machines.offlineChat')}</p>
    </div>
    {@render retryButton('btn-secondary')}
  </div>
{:else}
  <main class="not-found" data-machine-unavailable={code}>
    <div class="not-found-inner">
      <h1 class="not-found-heading">{title}</h1>
      <p class="not-found-message">{text}</p>
      <div class="machine-unavailable-actions">
        {@render retryButton(buttonClass('retry'))}
        <a
          class={buttonClass('settings')}
          href={pageUrl('/settings?section=machines', '')}
          data-machine-settings>{t('machines.openSettings')}</a
        >
        {#if wayOut}
          <a
            class={buttonClass('back')}
            href={pageUrl('/?newest', wayOut.id)}
            data-machine-back
            onclick={(event) => handleNavClick(event, machineStartUrl(wayOut.id))}
            >{wayOut.id
              ? t('machines.openOther', { name: wayOut.name })
              : t('machines.backToThis')}</a
          >
        {/if}
      </div>
    </div>
  </main>
{/if}
