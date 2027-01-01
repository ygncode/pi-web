<script>
  import { onMount, untrack } from 'svelte';
  import AboutSettings from '../components/settings/AboutSettings.svelte';
  import AccountSettings from '../components/settings/AccountSettings.svelte';
  import AppearanceSettings from '../components/settings/AppearanceSettings.svelte';
  import ArtifactSettings from '../components/settings/ArtifactSettings.svelte';
  import CatGatekeeperSettings from '../components/settings/CatGatekeeperSettings.svelte';
  import LanguageSettings from '../components/settings/LanguageSettings.svelte';
  import WebsiteNotices from '../components/machines/WebsiteNotices.svelte';
  import MachineNeeded from '../components/machines/MachineNeeded.svelte';
  import MachinesSettings from '../components/machines/MachinesSettings.svelte';
  import ServiceMachines from '../components/machines/ServiceMachines.svelte';
  import { isServiceMode } from '../shared/line-events.js';
  import MachineChooser from '../components/settings/MachineChooser.svelte';
  import MachineSection from '../components/settings/MachineSection.svelte';
  import NotificationSettings from '../components/settings/NotificationSettings.svelte';
  import PreviewSettings from '../components/settings/PreviewSettings.svelte';
  import SessionDisplayDefaultsSettings from '../components/settings/SessionDisplayDefaultsSettings.svelte';
  import SessionsListSettings from '../components/settings/SessionsListSettings.svelte';
  import ShortcutsSettings from '../components/settings/ShortcutsSettings.svelte';
  import TelegramSettings from '../components/settings/TelegramSettings.svelte';
  import TerminalSettings from '../components/settings/TerminalSettings.svelte';
  import ThisPiWebSettings from '../components/settings/ThisPiWebSettings.svelte';
  import WorkspaceSettings from '../components/settings/WorkspaceSettings.svelte';
  import SchedulesPanel from '../components/schedules/SchedulesPanel.svelte';
  import {
    hasSeveralMachines,
    lacksMachine,
    machineEntries,
    machineStartUrl,
    viewedMachineName,
  } from '../components/machines/machine-entries.js';
  import { claimTitle, withAppName } from '../shared/document-title.js';
  import { t } from '../shared/i18n.js';
  import { SHORTCUTS_KEY } from '../shared/keybindings.js';
  import { navigate } from '../shared/navigation.js';
  import { pageUrl, routePath } from '../shared/machine.js';
  import { viewMachine } from '../shared/view-machine.svelte.js';
  import { machinesStore, refreshMachines } from '../shared/machines-store.svelte.js';
  import { createConfirmedValues } from '../settings/confirmed-values.svelte.js';
  import {
    loadSettings,
    persistSetting,
    saveMachineSetting,
  } from '../settings/settings-support.js';
  import { createAppEvents } from '../shared/app-events.js';
  import { applyRemoteSettings, showSettings } from '../shared/settings-live.js';
  import { applySettingsFromServer, readStoredSettings } from '../shared/settings-store.js';
  import { readRouteCache, writeRouteCache } from '../shared/route-cache.js';

  // The router builds this page again for another machine.
  const ownId = viewMachine();
  const cacheKey = `settings:${ownId}`;

  // Seed from the last server reply (it also holds keys localStorage never
  // mirrors) so a revisit shows real values, not defaults that then jump.
  // localStorage wins: other pages write through it, so it is never older.
  let settings = $state({
    ...readRouteCache(cacheKey),
    ...readStoredSettings({ machineId: ownId }),
  });
  // One setting holds all shortcuts, so changing one before the others are known would
  // delete them.
  let shortcutsLoad = $state('loading');
  let savedVisible = $state(false);
  let savedTimer = null;
  let saving = $state(false);

  const sharedSections = [
    { id: 'appearance', labelKey: 'settings.appearance' },
    { id: 'language', labelKey: 'settings.language' },
    { id: 'sessionsList', labelKey: 'settings.sessionsList' },
    { id: 'sessionDisplay', labelKey: 'settings.sessionDisplay' },
    { id: 'shortcuts', labelKey: 'shortcuts.title' },
    { id: 'artifacts', labelKey: 'settings.artifacts' },
    { id: 'previews', labelKey: 'previews.title' },
    { id: 'terminal', labelKey: 'terminal.title' },
    { id: 'notifications', labelKey: 'settings.notifications' },
    { id: 'telegram', labelKey: 'telegram.title' },
    { id: 'catGatekeeper', labelKey: 'settings.catGatekeeper' },
    { id: 'workspace', labelKey: 'workspace.title' },
    { id: 'machines', labelKey: 'machines.title' },
    { id: 'account', labelKey: isServiceMode() ? 'account.title' : 'thisPiWeb.title' },
    { id: 'about', labelKey: 'settings.about' },
    // On the website there are no previews, terminal or Telegram bot; their sections
    // would only ask again and again for what is not there.
  ].filter(
    (section) => !isServiceMode() || !['previews', 'terminal', 'telegram'].includes(section.id),
  );
  const machineSections = [
    { id: 'defaultModel', labelKey: 'settings.defaultModel' },
    { id: 'mcpServers', labelKey: 'settings.mcpServers' },
    { id: 'schedules', labelKey: 'schedules.title' },
    { id: 'sessionTitles', labelKey: 'settings.sessionTitles' },
    { id: 'diffReview', labelKey: 'settings.diffReview' },
    { id: 'swarm', labelKey: 'swarm.title' },
    { id: 'machineOptions', labelKey: 'settings.machineOptions' },
  ];
  const sections = [...sharedSections, ...machineSections];
  const groups = [
    { id: 'shared', labelKey: 'settings.groupShared', sections: sharedSections },
    { id: 'machine', labelKey: 'settings.groupPerMachine', sections: machineSections },
  ];
  const sectionIds = new Set(sections.map((s) => s.id));

  let activeSection = $state('appearance');
  // The machine the per-machine sections show. '' is the hub, and on the website
  // that none is chosen yet.
  let machineId = $state(new URLSearchParams(window.location.search).get('machine') ?? ownId);
  const machines = $derived(machineEntries());
  const isWebsiteItself = isServiceMode() && !ownId;
  // Undefined while the list that may hold the chosen machine is loading, and on the
  // website until the user has chosen one: the website has no such settings.
  const machine = $derived(
    machines.find(({ id }) => id === machineId) ||
      (!isWebsiteItself && (machinesStore.loaded || machinesStore.error)
        ? machines.find(({ current }) => current) || {
            id: ownId,
            name: ownId,
            status: '',
            current: true,
          }
        : undefined),
  );
  // Kept once taken: a machine that is added or removed later never changes what is edited.
  $effect(() => {
    const showsMachine = machineSections.some(({ id }) => id === activeSection);
    if (isWebsiteItself && showsMachine && !machineId && machines.length === 1) {
      machineId = machines[0].id;
    }
  });
  let isMobile = $state(false);
  let mobileShowingPane = $state(false);
  let cameFromApp = $state(false);

  const activeLabel = $derived(
    t(sections.find((s) => s.id === activeSection)?.labelKey || 'settings.title'),
  );

  function sectionFromUrl(win) {
    try {
      const id = new URLSearchParams(win.location.search).get('section');
      return id && sectionIds.has(id) ? id : null;
    } catch {
      return null;
    }
  }

  function syncUrl() {
    const machineQuery = machineId === ownId ? '' : `&machine=${encodeURIComponent(machineId)}`;
    try {
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}?section=${activeSection}${machineQuery}`,
      );
    } catch {}
  }

  // Statuses may be old by the time another machine or section is opened.
  function refreshStatuses() {
    if (hasSeveralMachines() && machineSections.some(({ id }) => id === activeSection)) {
      refreshMachines();
    }
  }

  function selectMachine(id) {
    machineId = id;
    syncUrl();
    refreshStatuses();
  }

  function selectSection(id) {
    activeSection = id;
    if (isMobile) mobileShowingPane = true;
    syncUrl();
    refreshStatuses();
  }

  function backToList() {
    mobileShowingPane = false;
  }

  function onHomeBack(e) {
    if (e.defaultPrevented) return;
    if (typeof e.button === 'number' && e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (cameFromApp && window.history && window.history.length > 1) {
      window.history.back();
    } else {
      navigate(machineStartUrl(ownId));
    }
  }

  function flashSaved() {
    savedVisible = true;
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => {
      savedVisible = false;
    }, 1200);
  }

  async function loadFromServer() {
    shortcutsLoad = 'loading';
    const loaded = await loadSettings({ windowImpl: window, machineId: ownId }).catch(() => ({}));
    showSettings(loaded, { documentImpl: document, windowImpl: window });
    settings = { ...settings, ...loaded };
    ownValues.load(settings);
    shortcutsLoad = SHORTCUTS_KEY in loaded ? 'done' : 'failed';
  }

  // What the page's own machine owns.
  const ownValues = createConfirmedValues((key, value) => saveMachineSetting(key, value, ownId), {
    machineName: () => viewedMachineName(ownId),
    onSaved: flashSaved,
    onConfirmed(key, value) {
      settings = { ...settings, [key]: value };
      applySettingsFromServer({ [key]: value }, { storage: localStorage, machineId: ownId });
    },
  });
  ownValues.load(untrack(() => settings));

  function showSaving(isSaving) {
    saving = isSaving;
    // An earlier "Saved" must not come back after a failure.
    if (isSaving) savedVisible = false;
  }

  function saveSetting(key, value) {
    settings = { ...settings, [key]: value };
    persistSetting(key, value, { storage: localStorage, machineId: ownId });
    flashSaved();
  }

  onMount(() => {
    const pageTitle = claimTitle(withAppName(t('settings.title')));

    try {
      const ref = document.referrer;
      cameFromApp =
        !!ref &&
        new URL(ref).origin === window.location.origin &&
        routePath(new URL(ref).pathname) !== '/settings';
    } catch {
      cameFromApp = false;
    }

    const mq = window.matchMedia?.('(max-width: 760px)');
    const updateMobile = () => {
      isMobile = !!mq?.matches;
      if (!isMobile) mobileShowingPane = false;
    };
    updateMobile();
    mq?.addEventListener('change', updateMobile);

    const initialSection = sectionFromUrl(window);
    if (initialSection) {
      activeSection = initialSection;
      if (isMobile) mobileShowingPane = true;
    }

    // The Machines section loads the list itself.
    if (activeSection !== 'machines') refreshMachines();

    loadFromServer();
    const settingsEvents = createAppEvents({
      event: 'settings',
      machineId: ownId,
      onEvent: (payload) => {
        const next = applyRemoteSettings(payload, {
          storage: localStorage,
          machineId: ownId,
          documentImpl: document,
          windowImpl: window,
        });
        if (!next) return;
        settings = { ...settings, ...next };
        ownValues.load(settings);
      },
    });
    try {
      settingsEvents.connect();
    } catch {}
    return () => {
      writeRouteCache(cacheKey, $state.snapshot(settings));
      pageTitle.release();
      clearTimeout(savedTimer);
      mq?.removeEventListener('change', updateMobile);
      settingsEvents.cleanup?.();
    };
  });
</script>

<div class="session-header-bar">
  <div class="session-header-left">
    {#if isMobile && mobileShowingPane}
      <button type="button" class="session-header-back" onclick={backToList}>
        <span>←</span>
        {t('settings.title')}
      </button>
    {:else}
      <a class="session-header-back" href={pageUrl('/', ownId)} onclick={onHomeBack}>
        <span>←</span>
        {cameFromApp ? t('common.back') : t('session.back')}
      </a>
    {/if}
  </div>
  <span class="session-header-title">
    {isMobile && mobileShowingPane ? activeLabel : t('settings.title')}
  </span>
  <div class="session-header-right"></div>
</div>

<div
  class="settings-page"
  class:settings-page-mobile-list={isMobile && !mobileShowingPane}
  class:settings-page-mobile-pane={isMobile && mobileShowingPane}
>
  <nav class="settings-sidebar" aria-label={t('settings.title')}>
    {#each groups as group (group.id)}
      {#if hasSeveralMachines()}
        <h2 class="settings-sidebar-heading" data-settings-group={group.id}>{t(group.labelKey)}</h2>
      {/if}
      {#each group.sections as section (section.id)}
        <button
          type="button"
          class="settings-sidebar-item"
          class:active={activeSection === section.id}
          data-settings-nav={section.id}
          aria-current={activeSection === section.id ? 'page' : undefined}
          onclick={() => selectSection(section.id)}
        >
          <span>{t(section.labelKey)}</span>
          <span class="settings-sidebar-chev" aria-hidden="true">›</span>
        </button>
      {/each}
    {/each}
  </nav>
  {#if isServiceMode()}
    <div class="website-notices"><WebsiteNotices /></div>
  {/if}

  <div class="settings-pane">
    {#if activeSection === 'appearance'}
      <AppearanceSettings {settings} onSave={saveSetting} onSaved={flashSaved} />
    {:else if activeSection === 'language'}
      <LanguageSettings {settings} />
    {:else if activeSection === 'sessionsList'}
      <SessionsListSettings {settings} onSave={saveSetting} />
    {:else if activeSection === 'sessionDisplay'}
      <SessionDisplayDefaultsSettings {settings} onSave={saveSetting} />
    {:else if activeSection === 'shortcuts'}
      <ShortcutsSettings load={shortcutsLoad} onRetry={loadFromServer} onSave={saveSetting} />
    {:else if activeSection === 'artifacts'}
      <ArtifactSettings {settings} onSave={saveSetting} />
    {:else if activeSection === 'previews'}
      <PreviewSettings onSaved={flashSaved} />
    {:else if activeSection === 'terminal'}
      <TerminalSettings {settings} onSave={saveSetting} />
    {:else if activeSection === 'notifications'}
      <NotificationSettings {settings} onSave={saveSetting} onSaved={flashSaved} />
    {:else if activeSection === 'telegram'}
      <TelegramSettings onSaved={flashSaved} />
    {:else if activeSection === 'catGatekeeper'}
      <CatGatekeeperSettings {settings} onSave={saveSetting} />
    {:else if activeSection === 'workspace'}
      <WorkspaceSettings onSaved={flashSaved} />
    {:else if activeSection === 'machines'}
      {#if isServiceMode()}
        <ServiceMachines onSaved={flashSaved} />
      {:else}
        <MachinesSettings onSaved={flashSaved} />
      {/if}
    {:else if activeSection === 'account'}
      {#if isServiceMode()}
        <AccountSettings />
      {:else}
        <ThisPiWebSettings />
      {/if}
    {:else if activeSection === 'about'}
      <AboutSettings />
    {:else if activeSection === 'schedules'}
      <SchedulesPanel onAddMachine={() => selectSection('machines')} />
    {:else if lacksMachine()}
      <MachineNeeded onAdd={() => selectSection('machines')} />
    {:else}
      {#if hasSeveralMachines() || (isWebsiteItself && !machine)}
        <MachineChooser {machines} value={machine?.id ?? machineId} onChange={selectMachine} />
      {/if}
      {#if machine}
        {#key `${activeSection} ${machine.id}`}
          <MachineSection
            section={activeSection}
            {machine}
            {ownValues}
            onSaving={showSaving}
            onSaved={flashSaved}
          />
        {/key}
      {:else}
        <p class="settings-machine-loading" role="status">
          {t(isWebsiteItself ? 'service.chooseMachine' : 'machines.checking')}
        </p>
      {/if}
    {/if}
  </div>

  {#if saving}
    <div class="settings-saved-hint visible" role="status" data-settings-saving>
      {t('schedules.saving')}
    </div>
  {:else}
    <div class="settings-saved-hint" class:visible={savedVisible} data-settings-saved>
      {t('common.saved')}
    </div>
  {/if}
</div>
