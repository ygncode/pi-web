<script>
  import { closeFlow, isFlowOpen } from '../../session/swarm-flow.svelte.js';
  import ChatComposer from './ChatComposer.svelte';
  import LiveCommandList from './LiveCommands.svelte';
  import LiveReload from './LiveReload.svelte';
  import CommandMenu from './CommandMenu.svelte';
  import RightSidebar from './RightSidebar.svelte';
  import SessionHeader from './SessionHeader.svelte';
  import SessionInfoHeader from './SessionInfoHeader.svelte';
  import SessionContent from './SessionContent.svelte';
  import ImageModal from './ImageModal.svelte';
  import ShortcutsModal from './ShortcutsModal.svelte';
  import ModelUsageModal from './ModelUsageModal.svelte';
  import ForkModal from './ForkModal.svelte';
  import CatGatekeeperSettings from './CatGatekeeperSettings.svelte';
  import CatGatekeeper from './CatGatekeeper.svelte';
  import BtwPopup from './BtwPopup.svelte';
  import LabelModal from './LabelModal.svelte';
  import DiffModal from './DiffModal.svelte';
  import LoadEarlier from './LoadEarlier.svelte';
  import {
    sessionModals,
    hasDiffUrlParam,
    syncDiffUrlParam,
  } from '../../session/session-modals.svelte.js';
  import { getSessionRuntime } from '../../session/session-runtime-context.js';
  import { createAnnotationApi } from '../../session/annotations/annotation-api.js';
  import { addressNamesSession } from '../../session/session-address.js';
  import { openEntry } from '../../session/navigation/open-entry.js';
  import { watchSessionLinks } from '../../session/session-links.js';
  import { machinesStore } from '../../shared/machines-store.svelte.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { flushSync, onDestroy, onMount, untrack } from 'svelte';
  import { LiveCommands } from '../../session/live/live-commands.svelte.js';
  import { ActivityView } from '../../session/activity/activity-view.svelte.js';
  import { loadToggleState, toggleSessionKey } from '../../session/ui/toggle-state.js';
  import { t } from '../../shared/i18n.js';
  import FullScreenSheet from './FullScreenSheet.svelte';
  import PreviewBar from './PreviewBar.svelte';
  import PreviewPanel from './PreviewPanel.svelte';
  import StepsPanel from './StepsPanel.svelte';
  import TerminalPanel from './TerminalPanel.svelte';
  import {
    terminalAvailable,
    terminalPanel,
  } from '../../session/terminal/terminal-panel.svelte.js';
  import {
    choosePreview,
    previewAvailable,
    previewPanel,
    refreshPreviews,
    showApp,
  } from '../../session/preview/preview-panel.svelte.js';
  import { watchAppLinks } from '../../session/preview/local-links.js';
  import { createAppEvents } from '../../shared/app-events.js';

  let {
    sessionModel,
    contentRuntime,
    sessionId = '',
    sessionUUID = '',
    title = 'Session',
    scratchpad = '',
    cwd = '',
    chatAvailable = true,
    chatDisabledReason = '',
    modelLabel = '',
    thinkingLevel = '',
    // Owned by the persistent <SessionLayout> (one status SSE per route visit).
    runningSessionIds = null,
    offline = false,
    onRetry = () => {},
    dataEl = $bindable(null),
  } = $props();

  const machineId = viewMachine();
  const runtime = getSessionRuntime();
  const showsFlow = $derived(isFlowOpen(machineId, sessionId));
  terminalPanel.hasFolder = untrack(() => Boolean(cwd));

  // Before the children mount: a link to an entry may open its step at once.
  const activity = untrack(
    () =>
      new ActivityView(sessionModel, {
        enabled: loadToggleState({ sessionId: toggleSessionKey(machineId, sessionId) })
          .activityView,
      }),
  );
  sessionRuntime.activity = activity;
  onDestroy(() => activity.dispose());

  const commands = untrack(() => new LiveCommands(sessionModel));
  sessionRuntime.commands = commands;

  // Annotation config, supplied as props to <AnnotationLayer> (via <RightSidebar>)
  // instead of the former imperative init() up-call. The DOM anchors are resolved
  // after mount; the callbacks route through the shared session runtime.
  let annotationScopes = $state([]);
  let annotationComposer = $state(null);
  let annotationCountEl = $state(null);

  const annotationApi = $derived(
    sessionId
      ? createAnnotationApi({ sessionId, machineId, fetchImpl: window.fetch.bind(window) })
      : null,
  );

  // At once: what comes next scrolls or writes in it.
  const showChat = () => flushSync(() => closeFlow(machineId, sessionId));

  const annotationConfig = $derived({
    api: annotationApi,
    scopes: [...annotationScopes, activity.panelElement],
    composerEl: annotationComposer,
    countEl: annotationCountEl,
    onSelectArtifact: (artifactId) => {
      sessionRuntime.rightSidebar?.activateTab('artifacts');
      sessionRuntime.artifacts?.selectArtifact(artifactId);
    },
    onCreate: () => {
      // The sheet shows the marked text itself.
      if (activity.isNarrow && activity.isOpen) return;
      sessionRuntime.rightSidebar?.open();
      sessionRuntime.rightSidebar?.activateTab('notes');
    },
    onShow: showChat,
    onSend: () => {
      showChat();
      if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.rightSidebar?.collapse();
    },
    onAddToChat: (attachment) => {
      showChat();
      window.dispatchEvent(new CustomEvent('pi-chat-attach-text', { detail: attachment }));
      if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.rightSidebar?.collapse();
    },
    resolveArtifact: (artifactId) => sessionRuntime.artifacts?.getArtifact(artifactId) || null,
  });

  onMount(() => {
    annotationScopes = [
      document.getElementById('messages'),
      document.getElementById('artifact-panel-host'),
    ].filter(Boolean);
    annotationComposer = document.getElementById('pi-chat-message');
    annotationCountEl = document.getElementById('annotation-tab-count');

    const onReload = () => sessionRuntime.annotations?.reapply();
    window.addEventListener('pi-session-reload', onReload);
    return () => window.removeEventListener('pi-session-reload', onReload);
  });

  onMount(() =>
    watchSessionLinks({
      machineId,
      getMachines: () => machinesStore.machines || [],
      // The router keeps this page for a link to its own session.
      openHere: (target) => {
        if (target.machineId !== machineId || target.id !== sessionId) return false;
        if (!addressNamesSession({ sessionId, machineId })) return false;
        openEntry({
          model: sessionModel,
          sessionId,
          machineId,
          leafId: target.leafId,
          targetId: target.targetId,
          navigateTo: runtime.navigateTo,
        });
        return true;
      },
    }),
  );

  function showPreview() {
    if (activity.isNarrow) {
      previewPanel.sheetOpen = true;
      return;
    }
    sessionRuntime.rightSidebar?.open();
    sessionRuntime.rightSidebar?.activateTab('preview');
  }

  // Only writes the text: the user sends it.
  function askPi(text) {
    previewPanel.sheetOpen = false;
    const composer = document.getElementById('pi-chat-message');
    if (!composer) return;
    showChat();
    composer.value = composer.value.trim() ? `${composer.value.trimEnd()}\n${text}` : text;
    composer.dispatchEvent(new Event('input', { bubbles: true }));
    composer.focus();
  }

  onMount(() => {
    sessionRuntime.showArtifact = (...paths) => {
      sessionRuntime.rightSidebar?.open();
      sessionRuntime.rightSidebar?.activateTab('artifacts');
      return sessionRuntime.artifacts?.openFile(...paths);
    };
    return () => (sessionRuntime.showArtifact = null);
  });

  onMount(() => {
    if (machineId) return undefined;
    // Another session's choice does not count here.
    choosePreview(null);
    refreshPreviews();
    const show = ({ appPort, path }, { byUser = true } = {}) => {
      showPreview();
      showApp(appPort, { sessionId, path, byUser });
    };
    sessionRuntime.showPreview = (app) => show(app);
    const events = [
      createAppEvents({ event: 'previews', machineId, onEvent: refreshPreviews }),
      // Comes each time the stream opens: a change before that was not heard.
      createAppEvents({ event: 'status-snapshot', machineId, onEvent: refreshPreviews }),
      createAppEvents({
        event: 'show-preview',
        machineId,
        // On a phone it would cover the chat, so there it is only the button.
        onEvent: (shown) => {
          if (shown?.sessionId === sessionId && !activity.isNarrow) show(shown, { byUser: false });
        },
      }),
    ];
    for (const event of events) {
      try {
        event.connect();
      } catch {}
    }
    const unwatch = watchAppLinks({
      isOn: () => previewAvailable(machineId),
      show: (app) => show(app),
    });
    return () => {
      previewPanel.sheetOpen = false;
      sessionRuntime.showPreview = null;
      for (const event of events) event.cleanup();
      unwatch();
    };
  });

  // Restore the diff sheet from `?diff=open` on first load. Must seed
  // sessionModals.diff before the sync $effect runs, or that effect would see
  // open=false on first tick and strip the param before we read it. sessionId
  // is a $state prop in <SessionPage> set inside its own onMount, so we wait
  // for it (and only restore once).
  let diffRestored = false;
  $effect(() => {
    if (diffRestored || !sessionId) return;
    diffRestored = true;
    if (addressNamesSession({ sessionId, machineId }) && hasDiffUrlParam()) {
      sessionModals.diff.sessionId = sessionId;
      sessionModals.diff.open = true;
    }
  });

  // Mirror the modal's open state into the URL so a refresh restores the
  // sheet. Covers every close path (Escape, backdrop, mobile back-button,
  // Submit review), since they all flip sessionModals.diff.open.
  $effect(() => {
    if (!diffRestored) return;
    const { open } = sessionModals.diff;
    if (addressNamesSession({ sessionId, machineId })) syncDiffUrlParam(open);
  });
</script>

<SessionHeader {title} {cwd} {sessionId} {sessionUUID} />

<CommandMenu {sessionId} {runningSessionIds} onOpenPreview={showPreview} />

<!-- Live reload (SSE) mounts before <ChatComposer> so its optimistic
     "message sent" listener is attached before the user can send. -->
<LiveReload {sessionId} />

<!-- Rendered inside <SessionLayout>'s #app, after the persistent sidebar: the
     content column and right sidebar are flex children; everything else here is
     fixed-position chrome or a modal. -->
<div id="content-container" class="content-container" class:shows-swarm={showsFlow}>
  <main id="content" aria-labelledby="session-header-title" inert={showsFlow}>
    <div id="header-container"><SessionInfoHeader model={sessionModel} /></div>
    <LoadEarlier model={sessionModel} {sessionId} navigateTo={runtime.navigateTo} />
    <div id="messages">
      <SessionContent
        model={sessionModel}
        {activity}
        afterRender={contentRuntime.afterRender}
        live
        {sessionId}
      />
    </div>
    <LiveCommandList {commands} {sessionId} />
  </main>
  <ChatComposer
    {sessionId}
    {chatAvailable}
    {chatDisabledReason}
    {cwd}
    {modelLabel}
    {thinkingLevel}
    {offline}
    {onRetry}
  />
  {#if showsFlow}
    {#await import('./SwarmFlow.svelte') then { default: SwarmFlow }}
      <SwarmFlow {sessionId} {machineId} />
    {/await}
  {/if}
  {#if terminalAvailable(machineId)}<TerminalPanel {sessionId} {cwd} {machineId} />{/if}
</div>
<RightSidebar
  {sessionId}
  {scratchpad}
  projectPath={cwd}
  {annotationConfig}
  {activity}
  onAskPi={askPi}
/>
<FullScreenSheet
  bind:open={
    () => activity.isNarrow && activity.isOpen,
    (open) => {
      if (!open) activity.close();
    }
  }
  title={t('activity.stepsTitle')}
  panelClass="steps-sheet-panel"
>
  <StepsPanel {activity} />
</FullScreenSheet>
{#snippet previewActions()}<PreviewBar {sessionId} canClose={false} />{/snippet}
<FullScreenSheet
  bind:open={
    () => activity.isNarrow && previewPanel.sheetOpen, (open) => (previewPanel.sheetOpen = open)
  }
  title={t('previews.title')}
  panelClass="preview-sheet-panel"
  headerExtra={previewActions}
>
  <!-- While the sheet slides away, the chat can be typed into again. -->
  <PreviewPanel {sessionId} alone={previewPanel.sheetOpen} showBar={false} onAsk={askPi} />
</FullScreenSheet>
<ImageModal />

<ShortcutsModal bind:open={sessionModals.shortcuts} />
<ModelUsageModal bind:open={sessionModals.modelUsage} />
<ForkModal
  bind:open={sessionModals.fork.open}
  entries={sessionModals.fork.entries}
  onSelect={sessionModals.fork.onSelect}
/>
<CatGatekeeperSettings
  bind:open={sessionModals.catSettings.open}
  controller={sessionModals.catSettings.controller}
  onChange={sessionModals.catSettings.onChange}
/>
<LabelModal
  bind:open={sessionModals.label.open}
  entryId={sessionModals.label.entryId}
  currentLabel={sessionModals.label.currentLabel}
  onSave={sessionModals.label.onSave}
/>
<DiffModal bind:open={sessionModals.diff.open} sessionId={sessionModals.diff.sessionId} />

<CatGatekeeper />
<BtwPopup {cwd} parentId={sessionId} />
<svelte:element this={"script"} id="session-data" type="application/json" bind:this={dataEl}
></svelte:element>
