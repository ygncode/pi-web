<script>
  // Says once that a pi-web updated itself, or that this failed. The computer remembers
  // that somebody has read it, so no other browser says it again.
  import { t } from '../../shared/i18n.js';
  import { releaseUrl } from '../../shared/links.js';
  import { describeAutoUpdate, markAutoUpdateRead } from './auto-update.js';

  // `update` is what the pi-web `machineId` says about its last automatic update.
  // `name` is that computer, for a page that is not its own.
  let { update = null, machineId = '', name = '' } = $props();

  let closedAt = $state('');
  const about = $derived(
    update && update.at !== closedAt ? describeAutoUpdate(update, name) : null,
  );

  function close() {
    closedAt = update.at;
    markAutoUpdateRead(machineId, update.at).catch(() => {}); // Then it is said again.
  }
</script>

{#if about}
  <section
    class="terminal-new"
    role="region"
    aria-labelledby="auto-update-notice-title"
    data-auto-update-notice={update.result}
  >
    <h2 id="auto-update-notice-title">{about.title}</h2>
    {#each about.lines as line, i (i)}<p>{line}</p>{/each}
    <div class="auto-update-actions">
      {#if !about.failed && (update.version || update.to)}
        <a href={releaseUrl(update.version || update.to)} target="_blank" rel="noreferrer"
          >{t('autoUpdate.whatIsNew')}</a
        >
      {/if}
      <button type="button" class="btn-primary" data-auto-update-close onclick={close}
        >{t('autoUpdate.ok')}</button
      >
    </div>
  </section>
{/if}
