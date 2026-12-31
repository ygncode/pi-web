<script>
  import { pageUrl } from '../shared/machine.js';
  import { handleNavClick } from '../shared/navigation.js';
  import { t } from '../shared/i18n.js';
  import { viewMachine } from '../shared/view-machine.svelte.js';
  import { icon, Plus } from '../shared/icons.js';
  import { lacksMachine } from '../components/machines/machine-entries.js';
  import SchedulesPanel from '../components/schedules/SchedulesPanel.svelte';

  let panel = $state();
  const homeUrl = pageUrl('/', viewMachine());

  // /schedules is opened from a session's menu, so the back button follows the
  // origin recorded in history state (see backState) and falls back to the index
  // for direct deep links.
  const backHref =
    typeof window !== 'undefined' && typeof window.history.state?.back === 'string'
      ? window.history.state.back
      : homeUrl;
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->

<div class="session-header-bar">
  <div class="session-header-left">
    <a href={backHref} class="session-header-back" onclick={(e) => handleNavClick(e, backHref)}
      ><span>←</span> {backHref === homeUrl ? t('session.back') : t('common.back')}</a
    >
  </div>
  <span class="session-header-title">{t('schedules.title')}</span>
  <div class="session-header-right">
    {#if !lacksMachine()}<button
        type="button"
        class="session-header-new schedules-header-new"
        data-testid="schedule-new"
        title={t('schedules.new')}
        aria-label={t('schedules.new')}
        onclick={() => panel.openCreate()}
        >{@html icon(Plus, { size: 14 })}<span class="session-header-new-label"
          >{t('schedules.new')}</span
        ></button
      >{/if}
  </div>
</div>

<div class="schedules-page">
  <SchedulesPanel bind:this={panel} showNew={false} />
</div>

{#if !lacksMachine()}<button
    type="button"
    class="new-session-btn new-session-btn-mobile sched-fab"
    data-testid="schedule-new-fab"
    aria-label={t('schedules.new')}
    title={t('schedules.new')}
    onclick={() => panel.openCreate()}>{@html icon(Plus, { size: 26 })}</button
  >{/if}
