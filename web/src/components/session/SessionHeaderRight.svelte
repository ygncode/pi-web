<script>
  // The right part of a session's header. SessionPlaceholder shows it too, with
  // the buttons that need the session `disabled`, so that nothing in the header
  // moves or vanishes while a session loads.
  import { icon, Network, Plus, SquarePen, MoreHorizontal, Terminal } from '../../shared/icons.js';
  import { shortcutLabel } from '../../shared/keybindings.js';
  import { t } from '../../shared/i18n.js';

  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import { isFlowOpen, toggleFlow } from '../../session/swarm-flow.svelte.js';
  import {
    terminalAvailable,
    terminalPanel,
    toggleTerminalPanel,
  } from '../../session/terminal/terminal-panel.svelte.js';

  // SessionPlaceholder names its machine: it belongs to no view of one yet.
  let { disabled = false, machineId = viewMachine(), sessionId = '' } = $props();

  const index = $derived(machineSessions(machineId).index);
  const leadsSwarm = $derived(
    !!sessionId && (!!index.session(sessionId)?.lead || index.startedFrom(sessionId).length > 0),
  );
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->

<div class="session-header-right">
  <button
    {disabled}
    id="new-session-header-btn"
    class="session-header-new"
    title={`${t('index.newSession')} (${shortcutLabel('new-session')})`}
    aria-label={t('session.newSession')}
    >{@html icon(Plus, { size: 14 })}<span class="session-header-new-label">{t('session.new')}</span
    ></button
  >
  {#if leadsSwarm}
    <button
      {disabled}
      id="toggle-swarm-flow-btn"
      class="session-header-actions"
      title={t('swarm.showFlow')}
      aria-label={t('swarm.showFlow')}
      aria-pressed={isFlowOpen(machineId, sessionId)}
      onclick={() => toggleFlow(machineId, sessionId)}>{@html icon(Network, { size: 16 })}</button
    >
  {/if}
  {#if terminalAvailable(machineId)}
    <button
      {disabled}
      id="toggle-terminal-btn"
      class="session-header-actions"
      title={`${t('terminal.title')} (${shortcutLabel('toggle-terminal')})`}
      aria-label={t('terminal.title')}
      aria-expanded={terminalPanel.open}
      onclick={toggleTerminalPanel}>{@html icon(Terminal, { size: 16 })}</button
    >
  {/if}
  <!-- RightSidebar keeps its aria-expanded up to date. -->
  <button
    {disabled}
    id="toggle-right-sidebar-btn"
    class="session-header-actions"
    title={`${t('session.toggleScratchpad')} (${shortcutLabel('toggle-scratchpad')})`}
    aria-label={t('session.toggleScratchpad')}
    aria-expanded={!document.body.classList.contains('right-sidebar-collapsed')}
    >{@html icon(SquarePen, { size: 14 })}</button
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
