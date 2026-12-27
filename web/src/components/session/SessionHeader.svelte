<script>
  import { onDestroy, onMount } from 'svelte';
  import {
    icon,
    CalendarClock,
    FolderGit2,
    PanelLeft,
    Plus,
    SquarePen,
    MoreHorizontal,
  } from '../../shared/icons.js';
  import { claimTitle } from '../../shared/document-title.js';
  import { t } from '../../shared/i18n.js';
  import { navigate, handleNavClick, backState } from '../../shared/navigation.js';
  import { apiUrl, pageUrl } from '../../shared/machine.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { sessionModals, toggleProjects } from '../../session/session-modals.svelte.js';
  import { syncTreeToggle, toggleSidebar } from '../../session/ui/sidebar.js';
  import { showToast } from '../../shared/toast.js';
  import { copyToClipboard } from '../../shared/clipboard.js';
  import MachineSwitcher from '../machines/MachineSwitcher.svelte';
  import { addressNamesSession } from '../../session/session-address.js';
  import { sessionTitle, setSessionTitle } from '../../session/session-title.svelte.js';
  let { title = 'Session', cwd = '', sessionId = '', sessionUUID = '' } = $props();
  const machineId = viewMachine();

  // The title prop seeds the shared store (and re-seeds it on session switch);
  // renames/auto-titling update the store, which this component renders and
  // mirrors into document.title.
  $effect(() => setSessionTitle(title, sessionId, machineId));
  const pageTitle = claimTitle();
  $effect(() => pageTitle.set(sessionTitle.name));
  onDestroy(pageTitle.release);

  // Resume ("Terminal") + New Session behavior, absorbed from the former
  // live/resume-button.js and live/new-session-button.js (Svelte migration
  // Phase 3). These are hidden command-relay buttons that the command menu and
  // header buttons .click() by id; live-only (export omits this header).

  async function copyText(text, onCopied) {
    if (await copyToClipboard(text)) onCopied();
  }

  // Passive "Copied" toast — does NOT mutate the resume button's own text.
  function showResumeCopiedNotice(command) {
    showToast(t('common.copied'), { id: 'resume-copy-notice', duration: 1200, title: command });
  }

  const newSessionToast = (text) => showToast(text, { id: 'new-session-toast', duration: 2500 });

  onMount(() => {
    const resumeBtn = document.getElementById('resume-btn');
    const newBtn = document.getElementById('new-btn');
    let unmounted = false;

    const onResume = () => {
      const resumeSessionArg = sessionUUID || sessionId;
      if (!resumeSessionArg) return;
      const command = 'pi --session ' + resumeSessionArg;
      copyText(command, () => showResumeCopiedNotice(command));
    };

    const onNew = async () => {
      if (!cwd) {
        newSessionToast('No working directory available for this session');
        return;
      }
      const originalHTML = newBtn.innerHTML;
      newBtn.innerHTML = '<span class="working-dots"></span>';
      newBtn.disabled = true;
      try {
        const response = await fetch(apiUrl('/api/new-session', machineId), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: cwd, sourceSessionId: sessionId }),
        });
        const data = await response.json();
        if (data.error) {
          newSessionToast(data.error || 'Failed to create session');
        } else if (data.id) {
          if (!unmounted && addressNamesSession({ sessionId, machineId })) {
            navigate(pageUrl('/session?id=' + encodeURIComponent(data.id), machineId));
            return;
          }
        } else {
          newSessionToast('Failed to create session');
        }
      } catch (err) {
        newSessionToast(err.message || 'Network error');
      }
      newBtn.innerHTML = originalHTML;
      newBtn.disabled = false;
    };

    // The sidebar outlives this header; reflect its current collapsed state.
    syncTreeToggle();

    resumeBtn?.addEventListener('click', onResume);
    newBtn?.addEventListener('click', onNew);
    return () => {
      unmounted = true;
      resumeBtn?.removeEventListener('click', onResume);
      newBtn?.removeEventListener('click', onNew);
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<div style="display:none">
  <button id="theme-toggle" title="Toggle light/dark theme">Theme</button>
  <button id="notify-toggle" title="Notify when response is ready" aria-pressed="false"
    >Notify</button
  >
  <button id="resume-btn" title="Copy pi --session command to clipboard">Terminal</button>
  <button id="new-btn" title="New Session">Session</button>
</div>

<div class="session-header-bar">
  <div class="session-header-left">
    <button
      id="tree-toggle"
      class="session-header-actions session-header-tree-toggle"
      title={t('session.toggleTree')}
      aria-label={t('session.toggleTree')}
      aria-pressed="true"
      onclick={() => toggleSidebar()}>{@html icon(PanelLeft, { size: 14 })}</button
    >
    <button
      type="button"
      class="session-header-projects"
      data-manage-projects-btn
      title={t('index.manageProjectsTitle')}
      aria-label={t('index.manageProjectsTitle')}
      aria-expanded={sessionModals.projects}
      onclick={toggleProjects}
      ><span class="session-header-projects-icon" aria-hidden="true"
        >{@html icon(FolderGit2, { size: 14 })}</span
      ><span class="session-header-projects-label">{t('index.manageProjects')}</span></button
    >
    <MachineSwitcher />
  </div>
  <span class="session-header-title" id="session-header-title">{sessionTitle.name || title}</span>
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
      id="new-session-header-btn"
      class="session-header-new"
      title={`${t('index.newSession')} (⌘T)`}
      aria-label={t('session.newSession')}
      >{@html icon(Plus, { size: 14 })}<span class="session-header-new-label"
        >{t('session.new')}</span
      ></button
    >
    <button
      id="shortcuts-help-btn"
      class="session-header-shortcuts-help"
      title={`${t('session.shortcuts')} (⌘/)`}>⌘/</button
    >
    <button
      id="toggle-right-sidebar-btn"
      class="session-header-actions"
      title={`${t('session.toggleScratchpad')} (⌘⇧N)`}
      aria-label={t('session.toggleScratchpad')}>{@html icon(SquarePen, { size: 14 })}</button
    >
    <button
      id="command-menu-btn"
      class="session-header-actions"
      aria-label={t('session.actions')}
      aria-haspopup="menu"
      aria-expanded="false"
      aria-controls="command-menu-popover">{@html icon(MoreHorizontal, { size: 16 })}</button
    >
  </div>
</div>
