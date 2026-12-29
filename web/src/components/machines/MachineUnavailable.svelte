<script>
  // In place of the content of a machine that cannot be used. `code` is the proxy's
  // error code: machine_unknown, machine_offline or machine_unauthorized.
  import { claimTitle } from '../../shared/document-title.js';
  import { t } from '../../shared/i18n.js';
  import { pageUrl } from '../../shared/machine.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { machineStartUrl, viewedMachineName } from './machine-entries.js';

  let { code, onRetry } = $props();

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
  const buttonClass = (action) => (action === message.primary ? 'btn-primary' : 'btn-secondary');

  $effect(() => {
    const pageTitle = claimTitle(`${title} — Pi Web`, { covers: true });
    return pageTitle.release;
  });
</script>

<main class="not-found" data-machine-unavailable={code}>
  <div class="not-found-inner">
    <h1 class="not-found-heading">{title}</h1>
    <p class="not-found-message">{t(`machines.${message.key}Message`)}</p>
    <div class="machine-unavailable-actions">
      <button
        type="button"
        class={buttonClass('retry')}
        data-machine-retry
        aria-busy={retrying}
        onclick={retry}>{t(retrying ? 'machines.checking' : 'machines.retry')}</button
      >
      <a
        class={buttonClass('settings')}
        href={pageUrl('/settings?section=machines', '')}
        data-machine-settings>{t('machines.openSettings')}</a
      >
      <a
        class={buttonClass('back')}
        href={pageUrl('/?newest', '')}
        data-machine-back
        onclick={(event) => handleNavClick(event, machineStartUrl(''))}
        >{t('machines.backToThis')}</a
      >
    </div>
  </div>
</main>
