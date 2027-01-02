<script module>
  import { getSessionRuntime } from '../../session/session-runtime-context.js';
  import { pageUrl } from '../../shared/machine.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';

  function sessionTitle(session) {
    return session.title || session.Name || session.name || session.ID || session.id || 'Session';
  }

  function sessionId(session) {
    return session.id || session.ID || '';
  }

  function sessionHref(session) {
    return (
      session.href ||
      (sessionId(session)
        ? pageUrl(
            '/session?id=' + encodeURIComponent(sessionId(session)),
            session.machineId ?? pageMachineId(),
          )
        : '')
    );
  }

  function sessionMeta(session) {
    if (session.meta) return session.meta;
    const model = [session.ModelProvider || session.modelProvider, session.Model || session.model]
      .filter(Boolean)
      .join('/');
    return model || session.Project || session.project || '';
  }

  export function normalizePaletteSession(session) {
    const title = sessionTitle(session);
    const id = sessionId(session);
    const meta = sessionMeta(session);
    return {
      ...session,
      id,
      title,
      meta,
      href: sessionHref(session),
    };
  }

  // A shortcut closes the palette, and choosing a machine even removes it, while the
  // key may still be held. Its repeats would then reach the browser, where ⌘1 is the
  // first tab.
  function ignoreRepeatsOfHeldKey() {
    const onKeydown = (event) => {
      if (!event.repeat) {
        window.removeEventListener('keydown', onKeydown, true);
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener('keydown', onKeydown, true);
  }

  export function defaultSessionPaletteCwd() {
    try {
      const preload = getSessionRuntime().model;
      const data = preload && typeof preload.header === 'object' ? preload.header : {};
      return data.cwd || '';
    } catch {
      return '';
    }
  }
</script>

<script>
  import { onMount, tick } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import {
    getSessionPaletteApi,
    setSessionPaletteApi,
  } from '../../shared/command-palette-runtime.js';
  import { icon, X } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import {
    ariaShortcut,
    commandDigit,
    isMac,
    matchesAction,
    shortcutLabel,
  } from '../../shared/keybindings.js';
  import { handleNavClick, navigate as spaNavigate } from '../../shared/navigation.js';
  import { createStatusEvents } from '../../shared/status-events.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import { matchesSessionQuery } from '../../index/session-index.svelte.js';
  import { sessionModelLabel } from '../../index/sessions.js';
  import { otherMachines, showsAllMachines } from '../../index/other-machines.svelte.js';
  import { toggleFlow } from '../../session/swarm-flow.svelte.js';
  import { getSpinnerConfig } from '../../session/live/chat-preview.js';
  import { addMachineSheet, refreshMachines } from '../../shared/machines-store.svelte.js';
  import {
    hasSeveralMachines,
    machineEntries,
    machineStartUrl,
    machineStatusLabel,
    prepareMachine,
    showsMachineUsage,
  } from '../machines/machine-entries.js';
  import MachineUsage from '../machines/MachineUsage.svelte';

  const HINT_DELAY_MS = 400;
  const COMMAND_KEY = isMac ? 'Meta' : 'Control';

  let {
    limit = 8,
    index: givenIndex = null,
    getCwd = () => defaultSessionPaletteCwd(),
    onOpen = null,
    onClose = null,
    onQueryChange = null,
    onNewSession = null,
    runningSessionIds = null,
    openSessionId = '',
    clearOnClose = false,
    navigate = spaNavigate,
  } = $props();

  const index = $derived(givenIndex || machineSessions(pageMachineId()).index);

  let overlayEl;
  let inputEl;
  let resultButtons = [];
  let open = $state(false);
  let query = $state('');
  let cwd = $state('');
  // By key, so a live update never moves the selection to another result.
  let selectedKey = $state('');
  let commandKeyHeld = $state(false);
  let showsKeys = $state(false);
  let spinnerChar = $state('');
  let spinnerStyle = $state('');
  let spinnerTimer = null;
  const observedRunningSessionIds = new SvelteSet();
  const machinesWithoutUsage = new SvelteSet();
  let usageReadings = new Map();

  // Only the empty query stays in the open project.
  const searchesAll = $derived(!cwd || query.trim() !== '');
  const searchedMachines = $derived(
    searchesAll && showsAllMachines() ? otherMachines.machines : [],
  );
  function metaWithProject(session) {
    const project = session.project !== cwd && session.project.split(/[\\/]/).findLast(Boolean);
    return [project, sessionModelLabel(session)].filter(Boolean).join(' · ') || session.project;
  }
  const visibleSessions = $derived.by(() => {
    if (!open) return [];
    const rowsOf = (sessions, machineId, runningIds, machineLabel = '') =>
      sessions
        .filter((session) => matchesSessionQuery(session, query))
        .map((session) => ({
          ...session,
          meta: metaWithProject(session),
          key: `session:${machineId}:${session.id}`,
          machineId,
          machineLabel,
          runningIds,
        }));
    let own = index.allSessions();
    if (cwd && !searchesAll) own = index.sessionsIn(cwd);
    // The open project is searched even when the projects filter hides it.
    else if (cwd) own = index.projects(cwd).flatMap(({ path }) => index.sessionsIn(path));
    const rows = rowsOf(own, pageMachineId(), effectiveRunningSessionIds);
    if (searchesAll) {
      for (const { id, name, status, index: sessions, running } of searchedMachines) {
        const label = status === 'ready' ? name : `${name} · ${machineStatusLabel(status)}`;
        rows.push(...rowsOf(sessions.allSessions(), id, running, label));
      }
      rows.sort((a, b) => b.activityMs - a.activityMs || 0);
    }
    return rows.slice(0, limit).map(normalizePaletteSession);
  });
  const visibleMachines = $derived(
    open
      ? machineEntries().filter(
          ({ name, current }) =>
            !current && name.toLowerCase().includes(query.trim().toLowerCase()),
        )
      : [],
  );
  const resultKeys = $derived([
    ...visibleSessions.map(({ key }) => key),
    ...visibleMachines.map(machineKey),
  ]);
  const selectedIndex = $derived(resultKeys.indexOf(selectedKey));
  const effectiveRunningSessionIds = $derived(runningSessionIds || observedRunningSessionIds);

  $effect(() => {
    if (!open || !commandKeyHeld) return;
    const timer = setTimeout(() => (showsKeys = true), HINT_DELAY_MS);
    return () => {
      clearTimeout(timer);
      showsKeys = false;
    };
  });

  function machineKey({ id }) {
    return `machine:${id}`;
  }

  // Why a machine's sessions are missing from the results.
  function missingReason({ status, index }) {
    if (status !== 'ready') return machineStatusLabel(status);
    return t(index.error ? 'palette.failedLoadSessions' : 'index.loadingSessions');
  }

  function startSpinner() {
    if (spinnerTimer) return;
    const config = getSpinnerConfig(window);
    let frame = 0;
    spinnerStyle = `font-family:${config.fontFamily};width:${config.width}`;
    spinnerChar = config.frames[0] || '';
    spinnerTimer = window.setInterval(() => {
      frame = (frame + 1) % config.frames.length;
      spinnerChar = config.frames[frame] || '';
    }, config.interval);
  }

  function stopSpinner() {
    if (spinnerTimer) window.clearInterval(spinnerTimer);
    spinnerTimer = null;
  }

  function close() {
    if (!open) return;
    open = false;
    stopSpinner();
    selectedKey = '';
    if (clearOnClose) query = '';
    document.body?.classList.remove('pi-palette-open');
    onClose?.();
  }

  function startNewSession() {
    close();
    if (onNewSession) {
      onNewSession();
      return;
    }
    document.getElementById('new-btn')?.click?.();
    document.getElementById('newSessionBtn')?.click?.();
  }

  function addMachine() {
    close();
    addMachineSheet.open = true;
  }

  function toggleSwarmFlow() {
    close();
    toggleFlow(pageMachineId(), openSessionId);
  }

  async function openPalette() {
    if (open) return;
    onOpen?.();
    cwd = getCwd?.() || '';
    machinesWithoutUsage.clear();
    usageReadings = new Map();
    open = true;
    if (hasSeveralMachines()) refreshMachines();
    startSpinner();
    document.body?.classList.add('pi-palette-open');
    await tick();
    inputEl?.focus();
  }

  function refresh() {
    return index.refresh();
  }

  function handleInput() {
    onQueryChange?.(query);
    selectedKey = '';
  }

  function select(position) {
    selectedKey = resultKeys[position] || '';
    resultButtons[position]?.scrollIntoView?.({ block: 'nearest' });
  }

  function selectVisible(index) {
    const session = visibleSessions[index];
    if (!session) return;
    close();
    navigate(session.href);
  }

  function handleKeydown(e) {
    // Alt too: AltGr arrives as Ctrl+Alt on Windows.
    commandKeyHeld =
      !e.altKey && (e.key === COMMAND_KEY || (commandKeyHeld && (e.metaKey || e.ctrlKey)));
    if (!open) return;
    const machine = visibleMachines[commandDigit(e) - 1];
    if (machine) {
      e.preventDefault();
      ignoreRepeatsOfHeldKey();
      resultButtons[resultKeys.indexOf(machineKey(machine))].click();
      return;
    }
    if (hasSeveralMachines() && matchesAction('add-machine', e)) {
      e.preventDefault();
      ignoreRepeatsOfHeldKey();
      addMachine();
      return;
    }
    // The page switches the picture itself, see session-globals.js.
    if (index.leadsSwarm(openSessionId) && matchesAction('toggle-swarm-flow', e)) {
      close();
      return;
    }
    const active = document.activeElement;
    const shouldHandle =
      !active ||
      active === inputEl ||
      active === document.body ||
      active === document.documentElement ||
      !overlayEl?.contains(active);
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (!shouldHandle) return;
    const last = resultKeys.length - 1;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      select(Math.min(selectedIndex + 1, last));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (selectedIndex === 0) {
        selectedKey = '';
        inputEl?.focus();
      } else select(selectedIndex === -1 ? last : selectedIndex - 1);
      return;
    }
    if (e.key === 'Enter') {
      const index = selectedIndex >= 0 ? selectedIndex : 0;
      if (visibleSessions[index]) {
        e.preventDefault();
        selectVisible(index);
      } else if (resultKeys[index]) {
        e.preventDefault();
        resultButtons[index].click();
      }
    }
  }

  onMount(() => {
    const statusEvents = runningSessionIds
      ? null
      : createStatusEvents({
          onSnapshot: ({ ids }) => {
            observedRunningSessionIds.clear();
            for (const id of ids) observedRunningSessionIds.add(id);
          },
          onDelta: ({ id, running }) => {
            if (running) observedRunningSessionIds.add(id);
            else observedRunningSessionIds.delete(id);
          },
        });
    statusEvents?.connect();

    const api = { open: openPalette, close, refresh };
    const previousApi = getSessionPaletteApi();
    setSessionPaletteApi(api);
    const previousOpenBridge = window.__piOpenSessionPalette;
    const openBridge = () => api.open();
    // Compatibility shims for existing external/browser entry points. In-app
    // code should import command-palette-runtime helpers instead.
    window.__piSessionPalette = api;
    if (typeof previousOpenBridge !== 'function') window.__piOpenSessionPalette = openBridge;
    const keydown = (e) => handleKeydown(e);
    const keyup = (e) => {
      if (e.key === COMMAND_KEY) commandKeyHeld = false;
    };
    const blur = () => (commandKeyHeld = false);
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('blur', blur);
    return () => {
      stopSpinner();
      statusEvents?.cleanup();
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', blur);
      if (getSessionPaletteApi() === api) setSessionPaletteApi(previousApi);
      if (window.__piSessionPalette === api) delete window.__piSessionPalette;
      if (window.__piOpenSessionPalette === openBridge) delete window.__piOpenSessionPalette;
      else if (previousOpenBridge && window.__piOpenSessionPalette == null)
        window.__piOpenSessionPalette = previousOpenBridge;
      document.body?.classList.remove('pi-palette-open');
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<div
  class="command-palette-overlay"
  id="sessionPalette"
  class:open
  aria-hidden={open ? 'false' : 'true'}
  bind:this={overlayEl}
  role="presentation"
  onclick={(e) => {
    if (e.target === overlayEl) close();
  }}
>
  <div
    class="command-palette"
    role="dialog"
    aria-modal="true"
    aria-label={t('palette.listSessions')}
  >
    <div class="palette-search-wrap">
      <input
        type="text"
        id="session-palette-search"
        placeholder={t('index.searchSessions')}
        autocomplete="off"
        bind:this={inputEl}
        bind:value={query}
        oninput={handleInput}
      />
      <button
        class="palette-search-close"
        type="button"
        data-palette-close
        aria-label={t('palette.closeSearch')}
        onclick={close}>{@html icon(X, { size: 15 })}</button
      >
    </div>
    <div class="palette-results" data-palette-results>
      {#if !index.loaded}
        <div class="palette-empty">
          {index.error ? t('palette.failedLoadSessions') : t('index.loadingSessions')}
        </div>
      {:else if visibleSessions.length === 0}
        <div class="palette-empty">{t('palette.noSessionsFound')}</div>
      {/if}
      {#each visibleSessions as session, i (session.key)}
        <button
          type="button"
          class="palette-result"
          class:palette-result--selected={i === selectedIndex}
          bind:this={resultButtons[i]}
          onclick={() => selectVisible(i)}
        >
          <span class="palette-result-heading">
            <span class="palette-result-title">{session.title}</span>
            {#if session.runningIds.has(session.id)}
              <span
                class="palette-running-spinner"
                data-running-spinner
                aria-label={t('index.active')}
                style={spinnerStyle}>{spinnerChar}</span
              >
            {/if}
            {#if session.machineLabel}
              <span class="palette-result-machine" data-palette-session-machine
                >{session.machineLabel}</span
              >
            {/if}
          </span>
          <span class="palette-result-meta">{session.meta}</span>
        </button>
      {/each}
      {#each searchedMachines.filter((machine) => !machine.index.loaded) as machine (machine.id)}
        <div class="palette-missing-machine" data-palette-missing-machine={machine.id}>
          <span class="machine-dot" data-status={machine.status}></span>
          <span class="palette-missing-machine-name">{machine.name}</span>
          <span>{missingReason(machine)}</span>
        </div>
      {/each}
    </div>
    {#if visibleMachines.length > 0}
      <div class="palette-section-title">{t('machines.switch')}</div>
      <div class="palette-machines" class:palette-machines--keys={showsKeys}>
        {#each visibleMachines as machine, i (machine.id)}
          {@const position = visibleSessions.length + i}
          {@const showsUsage = showsMachineUsage(machine)}
          <a
            class="palette-result palette-machine"
            class:palette-result--selected={position === selectedIndex}
            href={pageUrl('/?newest', machine.id)}
            data-palette-machine={machine.id}
            aria-keyshortcuts={i < 9 ? `${COMMAND_KEY}+${i + 1}` : undefined}
            aria-describedby={showsUsage ? `palette-usage-${machine.id}` : undefined}
            bind:this={resultButtons[position]}
            onclick={(event) => {
              close();
              handleNavClick(event, machineStartUrl(machine.id));
            }}
            onpointerenter={() => prepareMachine(machine)}
            onpointerdown={() => prepareMachine(machine)}
          >
            <span class="machine-dot" data-status={machine.status}></span>
            <span class="palette-result-title">{machine.name}</span>
            <span class="machine-status-slot">
              {#if i < 9}
                <kbd class="shortcuts-kbd palette-key" aria-hidden="true"
                  >{isMac ? '⌘' : 'Ctrl+'}{i + 1}</kbd
                >
              {/if}
              {#if showsUsage}
                <MachineUsage
                  {machine}
                  descriptionId={`palette-usage-${machine.id}`}
                  unanswered={machinesWithoutUsage}
                  readings={usageReadings}
                />
              {/if}
              <span class="machine-menu-status">{machineStatusLabel(machine.status)}</span>
            </span>
          </a>
        {/each}
      </div>
    {/if}
    <div class="palette-section-title">{t('palette.actions')}</div>
    <button class="palette-action" type="button" data-new-session-btn onclick={startNewSession}
      >{t('palette.newSession')}</button
    >
    {#if index.leadsSwarm(openSessionId)}
      <button
        class="palette-action"
        type="button"
        data-palette-swarm-flow
        aria-keyshortcuts={ariaShortcut('toggle-swarm-flow')}
        onclick={toggleSwarmFlow}
      >
        <span>{t('shortcuts.toggleSwarmFlow')}</span>
        <kbd class="shortcuts-kbd palette-key" aria-hidden="true"
          >{shortcutLabel('toggle-swarm-flow')}</kbd
        >
      </button>
    {/if}
    {#if hasSeveralMachines()}
      <button
        class="palette-action"
        type="button"
        data-palette-add-machine
        aria-keyshortcuts={ariaShortcut('add-machine')}
        onclick={addMachine}
      >
        <span>{t('machines.add')}…</span>
        <kbd class="shortcuts-kbd palette-key" aria-hidden="true"
          >{shortcutLabel('add-machine')}</kbd
        >
      </button>
    {/if}
  </div>
</div>
