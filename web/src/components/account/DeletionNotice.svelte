<script>
  // On every page of the piremotecontrol website while somebody asked to start over with
  // this account: the one warning that whoever reads the mailbox cannot remove. It gets
  // smaller but does not close. What can stop it is decided by the website.
  import { t } from '../../shared/i18n.js';
  import { machinesStore, refreshMachines } from '../../shared/machines-store.svelte.js';

  let { fetchImpl = (...args) => fetch(...args) } = $props();

  const deletion = $derived(machinesStore.deletion);
  const title = $derived(
    deletion &&
      t('deletion.title', {
        date: new Date(deletion.at).toLocaleDateString(document.documentElement.lang || undefined, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      }),
  );

  // Once read it stays small in this browser, until another day is set.
  const READ_KEY = 'pi-web:v1:deletion-read';
  function wasRead() {
    try {
      return localStorage.getItem(READ_KEY) === String(deletion?.at);
    } catch {
      return false;
    }
  }
  let toggled = $state(null);
  const isOpen = $derived(toggled ?? !wasRead());
  function toggle() {
    toggled = !isOpen;
    try {
      if (!toggled) localStorage.setItem(READ_KEY, String(deletion.at));
    } catch {
      // It opens again with the next page.
    }
  }
  let height = $state(0);
  $effect(() => {
    if (!deletion) return;
    const root = document.documentElement;
    root.style.setProperty('--deletion-space', `${height + 8}px`);
    return () => root.style.removeProperty('--deletion-space');
  });

  let busy = $state(false);
  let failed = $state(false);

  async function stop() {
    busy = true;
    failed = false;
    try {
      const path = deletion.mine ? '/auth/start-over/withdraw' : '/api/account/keep';
      const res = await fetchImpl(path, { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await refreshMachines();
    } catch {
      failed = true;
    } finally {
      busy = false;
    }
  }
</script>

{#if deletion}
  <section
    class="deletion-notice"
    aria-labelledby="deletion-title"
    data-deletion
    bind:offsetHeight={height}
  >
    <div class="deletion-notice-line">
      <strong id="deletion-title">{title}</strong>
      <button
        type="button"
        class="deletion-notice-toggle"
        aria-expanded={isOpen}
        data-deletion-toggle
        onclick={toggle}>{isOpen ? t('deletion.less') : t('deletion.details')}</button
      >
    </div>
    {#if isOpen}
      {#if deletion.mine}
        <p>{t('deletion.mine')}</p>
      {:else}
        <p>{t('deletion.why')}</p>
        {#if deletion.firm}<p>{t('deletion.firm')}</p>{/if}
        <p>{t('deletion.notYou')}</p>
      {/if}
      {#if failed}<p role="alert">{t('deletion.failed')}</p>{/if}
      {#if deletion.mine || !deletion.firm}
        <div class="deletion-notice-actions">
          <button
            type="button"
            class="btn-primary"
            data-deletion-stop
            disabled={busy}
            onclick={stop}>{deletion.mine ? t('deletion.withdraw') : t('deletion.keep')}</button
          >
        </div>
      {/if}
    {/if}
  </section>
{/if}
