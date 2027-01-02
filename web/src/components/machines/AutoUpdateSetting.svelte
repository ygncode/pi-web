<script>
  // The switch for updates that one computer makes by itself. `machineId` is '' for the
  // pi-web of this page.
  import { t } from '../../shared/i18n.js';
  import {
    AUTO_UPDATE_SWITCHED,
    autoUpdateProblem,
    describeAutoUpdate,
    formatWhen,
    loadAutoUpdate,
    switchAutoUpdate,
  } from './auto-update.js';

  let { machineId = '', name, onSaved = () => {} } = $props();

  const CHANGED_FROM = { here: 'Here', website: 'Website', hub: 'Hub' };
  const ASK_AGAIN_MS = 5000;
  const ASK_AGAIN_TIMES = 12;

  let status = $state.raw(null);
  let busy = $state(false);
  let error = $state('');

  // Derived, so that reading the list of machines again does not ask the computer again.
  const id = $derived(machineId);
  $effect(() => {
    let isCurrent = true;
    let timer;
    // An answer can be lost, for example just after that pi-web has restarted. Without one
    // the switch is not shown: this page cannot say whether it is on.
    const ask = (triesLeft) =>
      loadAutoUpdate(id).then(
        (loaded) => isCurrent && (status = loaded),
        () => {
          if (isCurrent && triesLeft) timer = setTimeout(ask, ASK_AGAIN_MS, triesLeft - 1);
        },
      );
    ask(ASK_AGAIN_TIMES);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  });

  // The notice has a button for it too.
  $effect(() => {
    const onSwitched = ({ detail }) => {
      if (detail.machineId === machineId) status = detail.status;
    };
    window.addEventListener(AUTO_UPDATE_SWITCHED, onSwitched);
    return () => window.removeEventListener(AUTO_UPDATE_SWITCHED, onSwitched);
  });

  const last = $derived(status?.last && describeAutoUpdate(status.last));

  async function change(event) {
    const wanted = event.currentTarget.checked;
    // Shown as it is until the computer has saved it.
    event.currentTarget.checked = status.on;
    busy = true;
    error = '';
    try {
      await switchAutoUpdate(machineId, wanted);
      onSaved();
    } catch (err) {
      error = t('autoUpdate.saveFailed', { error: err.message });
    } finally {
      busy = false;
    }
  }
</script>

{#if status}
  <div class="settings-row auto-update" data-auto-update={machineId}>
    <div class="settings-row-label">
      <span class="name">{t('autoUpdate.title')}</span>
      {#if status.problem}
        <span class="hint" id="auto-update-hint-{machineId}" data-auto-update-problem
          >{autoUpdateProblem(status.problem)}</span
        >
      {:else}
        <span class="hint" id="auto-update-hint-{machineId}"
          >{t('autoUpdate.hint', {
            from: status.from,
            until: status.until,
            minutes: status.idleMinutes,
            hours: status.releaseHours,
          })}</span
        >
      {/if}
      {#if status.byDefault}
        <span class="hint" data-auto-update-by-default
          >{t('autoUpdate.byDefault')}
          {#if status.toldAt}{t(
              status.toldBy === 'website' ? 'autoUpdate.toldOnWebsite' : 'autoUpdate.toldHere',
              { when: formatWhen(status.toldAt) },
            )}{/if}</span
        >
      {:else if status.changedAt}
        <span class="hint" data-auto-update-changed
          >{t(`autoUpdate.${status.on ? 'on' : 'off'}From${CHANGED_FROM[status.changedBy]}`, {
            when: formatWhen(status.changedAt),
          })}</span
        >
      {/if}
      {#if last}
        <div class="auto-update-last" data-auto-update-last>
          <span class="machine-update-result" class:is-error={last.failed}>{last.title}</span>
          {#each [...last.lines, status.last.error].filter(Boolean) as line, i (i)}
            <span class="hint">{line}</span>
          {/each}
        </div>
      {/if}
      {#if error}
        <span class="settings-mcp-status is-error" role="alert">{error}</span>
      {/if}
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-auto-update-switch
          aria-label={t('autoUpdate.titleOn', { name })}
          aria-describedby="auto-update-hint-{machineId}"
          checked={status.on}
          disabled={busy || (!!status.problem && !status.on)}
          onchange={change}
        /><span class="slider"></span></label
      >
    </div>
  </div>
{/if}
