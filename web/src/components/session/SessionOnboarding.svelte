<script>
  // What "/" shows when there is no session to open yet: the session layout's
  // header and content column with a first-session form in place of a
  // conversation. Once a session exists, "/" opens the latest one instead.
  import { onMount, tick } from 'svelte';
  import { icon, CalendarClock, FolderGit2, PanelLeft, Settings } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { navigate, handleNavClick, backState } from '../../shared/navigation.js';
  import { pageUrl } from '../../shared/machine.js';
  import { sessionModals, toggleProjects } from '../../session/session-modals.svelte.js';
  import { syncTreeToggle, toggleSidebar } from '../../session/ui/sidebar.js';
  import MachineSwitcher from '../machines/MachineSwitcher.svelte';
  import { defaultCreateSession, defaultFetchRecent } from '../../index/sessions.js';

  let { fetchRecent = defaultFetchRecent, createSession = defaultCreateSession } = $props();

  let path = $state('');
  let recent = $state([]);
  let creating = $state(false);
  let error = $state('');
  let pathInput = $state(null);

  async function chooseRecent(location) {
    path = location;
    await tick();
    pathInput?.focus();
  }

  async function create() {
    const trimmed = path.trim();
    if (!trimmed) {
      error = t('index.enterPath');
      return;
    }
    creating = true;
    error = '';
    try {
      const response = await createSession(trimmed);
      if (response?.ok && response.id) {
        navigate(pageUrl('/session?id=' + encodeURIComponent(response.id)));
        return;
      }
      error = response?.error || t('index.failedCreateSession');
    } catch (err) {
      error = err?.message || t('index.networkError');
    } finally {
      creating = false;
    }
  }

  onMount(() => {
    const previousTitle = document.title;
    document.title = 'Pi Web';
    syncTreeToggle();
    fetchRecent()
      .then((response) => (recent = (response?.locations || []).slice(0, 10)))
      .catch(() => {});
    pathInput?.focus();
    return () => {
      document.title = previousTitle;
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->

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
  <span class="session-header-title">pi-web</span>
  <div class="session-header-right">
    <a
      href={pageUrl('/schedules')}
      class="session-header-schedules"
      data-schedules-btn
      title={t('schedules.navTitle')}
      aria-label={t('schedules.navTitle')}
      onclick={(event) => handleNavClick(event, pageUrl('/schedules'), { state: backState() })}
      ><span class="session-header-schedules-icon" aria-hidden="true"
        >{@html icon(CalendarClock, { size: 14 })}</span
      ><span class="session-header-schedules-label">{t('schedules.navTitle')}</span></a
    >
    <a
      href={pageUrl('/settings')}
      class="session-header-actions"
      data-settings-link
      title={`${t('common.settings')} (⌘,)`}
      aria-label={t('common.settings')}
      onclick={(event) => handleNavClick(event, pageUrl('/settings'))}
      >{@html icon(Settings, { size: 15 })}</a
    >
  </div>
</div>

<div id="content-container" class="content-container">
  <section class="session-onboarding" data-session-onboarding>
    <div class="session-onboarding-inner">
      <span class="session-onboarding-logo" aria-hidden="true"></span>
      <h1 class="session-onboarding-title">{t('onboarding.title')}</h1>
      <p class="session-onboarding-intro">{t('onboarding.intro')}</p>
      <form
        class="session-onboarding-form"
        onsubmit={(event) => {
          event.preventDefault();
          create();
        }}
      >
        <label class="session-onboarding-label" for="onboardingPath"
          >{t('onboarding.folderLabel')}</label
        >
        <div class="session-onboarding-row">
          <input
            id="onboardingPath"
            type="text"
            autocomplete="off"
            spellcheck="false"
            placeholder={t('index.sessionPathPlaceholder')}
            bind:value={path}
            bind:this={pathInput}
          />
          <button class="btn-primary" type="submit" data-onboarding-create disabled={creating}
            >{t('onboarding.start')}</button
          >
        </div>
        {#if recent.length > 0}
          <div class="session-onboarding-recent">
            <span class="session-onboarding-recent-label">{t('onboarding.recentFolders')}</span>
            <div class="recent-locations">
              {#each recent as location (location)}
                <button type="button" class="recent-chip" onclick={() => chooseRecent(location)}
                  >{location}</button
                >
              {/each}
            </div>
          </div>
        {/if}
        <div class="modal-error" role="alert">{error}</div>
      </form>
      <p class="session-onboarding-hint">{t('onboarding.hint')}</p>
    </div>
  </section>
</div>
