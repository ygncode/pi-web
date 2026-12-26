<script>
  // Full-page state for a machine that cannot be used. `code` is the proxy's
  // error code: machine_unknown, machine_offline or machine_unauthorized.
  import { t } from '../../shared/i18n.js';
  import { pageUrl } from '../../shared/machine.js';
  import MachineSwitcher from './MachineSwitcher.svelte';
  import { viewedMachineName } from './machine-entries.js';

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
    const previousTitle = document.title;
    document.title = `${title} — Pi Web`;
    return () => (document.title = previousTitle);
  });
</script>

<div class="session-header-bar">
  <div class="session-header-left"><MachineSwitcher /></div>
</div>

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
        rel="external"
        data-machine-settings>{t('machines.openSettings')}</a
      >
      <a class={buttonClass('back')} href={pageUrl('/', '')} rel="external" data-machine-back
        >{t('machines.backToThis')}</a
      >
    </div>
  </div>
</main>
