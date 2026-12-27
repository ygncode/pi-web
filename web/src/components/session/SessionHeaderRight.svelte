<script>
  // The right part of a session's header. SessionPlaceholder shows it too, with
  // the buttons that need the session `disabled`, so that nothing in the header
  // moves or vanishes while a session loads.
  import { icon, CalendarClock, Plus, SquarePen, MoreHorizontal } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { handleNavClick, backState } from '../../shared/navigation.js';
  import { pageUrl } from '../../shared/machine.js';

  let { machineId, disabled = false } = $props();
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->

<div class="session-header-right">
  <a
    href={pageUrl('/schedules', machineId)}
    class="session-header-schedules"
    data-schedules-btn
    title={t('schedules.navTitle')}
    aria-label={t('schedules.navTitle')}
    onclick={(event) =>
      handleNavClick(event, pageUrl('/schedules', machineId), { state: backState() })}
    ><span class="session-header-schedules-icon" aria-hidden="true"
      >{@html icon(CalendarClock, { size: 14 })}</span
    ><span class="session-header-schedules-label">{t('schedules.navTitle')}</span></a
  >
  <button
    {disabled}
    id="new-session-header-btn"
    class="session-header-new"
    title={`${t('index.newSession')} (⌘T)`}
    aria-label={t('session.newSession')}
    >{@html icon(Plus, { size: 14 })}<span class="session-header-new-label">{t('session.new')}</span
    ></button
  >
  <button
    {disabled}
    id="shortcuts-help-btn"
    class="session-header-shortcuts-help"
    title={`${t('session.shortcuts')} (⌘/)`}>⌘/</button
  >
  <button
    {disabled}
    id="toggle-right-sidebar-btn"
    class="session-header-actions"
    title={`${t('session.toggleScratchpad')} (⌘⇧N)`}
    aria-label={t('session.toggleScratchpad')}>{@html icon(SquarePen, { size: 14 })}</button
  >
  <button
    {disabled}
    id="command-menu-btn"
    class="session-header-actions"
    aria-label={t('session.actions')}
    aria-haspopup="menu"
    aria-expanded="false"
    aria-controls="command-menu-popover">{@html icon(MoreHorizontal, { size: 16 })}</button
  >
</div>
