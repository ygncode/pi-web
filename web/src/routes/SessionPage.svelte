<script module>
  import { closeFlow } from '../session/swarm-flow.svelte.js';
  import { marked } from 'marked';
  import { configureSessionMarkdown } from '../session/render/markdown.js';
  import { escapeHtml } from '../session/render/session-format.js';

  // Before any session renders: marked passes raw HTML through until this runs,
  // and a session can hold anything, including from another machine.
  configureSessionMarkdown({ marked, hljs: null, escapeHtml });
</script>

<script>
  import { onMount, tick, untrack } from 'svelte';
  import SessionShell from '../components/session/SessionShell.svelte';
  import { applyLazyHighlighting } from '../session/lazy-highlight.js';
  import { loadSessionPageState } from './session-page-data.js';
  import { SessionDataModel } from '../session/data/session-data.svelte.js';
  import {
    hydrateSessionModel,
    createLiveSessionRuntime,
  } from '../session/page/session-page-model.js';
  import {
    restoreReadingPosition,
    watchReadingPosition,
  } from '../session/page/reading-position.js';
  import { loadResultImages } from '../session/live/load-entries.js';
  import { startSessionPageRuntime } from '../session/page/session-page-runtime.js';
  import { setSessionModel } from '../session/session-context.js';
  import { resetSessionModals } from '../session/session-modals.svelte.js';
  import { resetSessionRuntime } from '../session/session-runtime.js';
  import { resetSessionRuntimeContext } from '../session/session-runtime-context.js';
  import { sessionTitle } from '../session/session-title.svelte.js';
  import { forgetSessionCache, writeSessionCache } from '../shared/route-cache.js';
  import { currentMachineId, pageUrl } from '../shared/machine.js';
  import { machineGeneration } from '../shared/machine-generation.svelte.js';
  import { setViewMachine } from '../shared/view-machine.svelte.js';
  import SessionPlaceholder from '../components/session/SessionPlaceholder.svelte';
  import { t } from '../shared/i18n.js';

  // Rebuilt for every machine and session (keyed inside the persistent
  // <SessionLayout>, which owns the sidebar and page-level setup). Both ids are
  // copied once, because a prop already names the next session while this page is
  // torn down. Everything inside takes its machine from viewMachine().
  // onSessionReady({ machineId, sessionId, cwd, model }) hands the loaded session
  // to the sidebar; onSessionLeave(model) withdraws it on unmount. Until
  // onSessionReady or onSessionFailed it renders nothing: the layout shows the
  // loading state, which may have begun before this page.
  let {
    machineId: machineIdProp = '',
    sessionId: sessionIdProp = '',
    runningSessionIds = null,
    offline = false,
    onRetry = () => {},
    onSessionReady = () => {},
    onSessionLeave = () => {},
    onSessionFailed = () => {},
  } = $props();
  const machineId = untrack(() => machineIdProp);
  const sessionId = untrack(() => sessionIdProp);
  setViewMachine(machineId);
  const generation = untrack(() => machineGeneration(machineId));

  // The reactive session model (docs/dev/svelte-migration-plan.md): created once
  // and provided via context so descendant components read from it. Hydrated
  // from the session payload below; the live runtime (startSessionPageRuntime in
  // onMount) mutates it on reload.
  const sessionModel = setSessionModel(new SessionDataModel());

  // Post-render hook for the message pane: <SessionContent> renders
  // model.activePath as <SessionEntry> components and runs afterRender after each
  // render. wireSessionContentRuntime() (in onMount) assigns it (toggle state +
  // lazy highlight); the $state proxy makes the hook apply reactively.
  const contentRuntime = $state({ afterRender: null });

  let loading = $state(true);
  let error = $state('');
  let sessionUUID = $state('');
  let title = $state('Session');
  let payloadBase64 = $state('');
  let scratchpad = $state('');
  let cwd = $state('');
  let chatAvailable = $state(true);
  let chatDisabledReason = $state('');
  let modelLabel = $state('');
  let thinkingLevel = $state('');
  let dataEl = $state(null);

  onMount(() => {
    let active = true;
    let disposeRuntime = null;
    // The raw /api/session reply this view was built from; on leave it is
    // cached with the live model's newer entries so a revisit opens current.
    let loadedData = null;
    let stopWatchingPosition = () => {};
    // For ?leafId= and ?targetId=. The URL may already name the next session.
    const urlSessionId = new URLSearchParams(window.location.search).get('id') || '';
    const locationSearch =
      urlSessionId === sessionId && currentMachineId() === machineId ? window.location.search : '';

    (async () => {
      try {
        const state = await loadSessionPageState({
          machineId,
          sessionId,
          fetchImpl: window.fetch.bind(window),
        });
        if (!active) return;
        loadedData = state.data;
        sessionUUID = state.sessionUUID;
        title = state.title;
        cwd = state.cwd;
        scratchpad = state.scratchpad;
        payloadBase64 = state.payloadBase64;
        chatAvailable = state.chatAvailable;
        chatDisabledReason = state.chatDisabledReason;
        modelLabel = state.modelLabel;
        thinkingLevel = state.thinkingLevel;
        hydrateSessionModel({
          sessionModel,
          payloadBase64,
          locationSearch,
          windowImpl: window,
        });
        createLiveSessionRuntime({
          onShowEntry: () => closeFlow(machineId, sessionId),
          sessionModel,
          contentRuntime,
          documentImpl: document,
          loadImages: (entryId) =>
            loadResultImages({
              model: sessionModel,
              sessionId,
              machineId,
              entryId,
              fetchImpl: window.fetch.bind(window),
            }),
          // Deleted elsewhere since this tab last showed it.
          onSessionGone: () => {
            if (!active) return;
            loadedData = null;
            onSessionLeave(sessionModel);
            forgetSessionCache(machineId, sessionId);
            error = t('session.notFound');
          },
        });
        onSessionReady({ machineId, sessionId, cwd, model: sessionModel });
        loading = false;
        await tick();
        if (!active) return;
        // Svelte does not interpolate mustache tags inside a <script> raw-text
        // element, so the embedded session payload must be assigned directly.
        if (dataEl) dataEl.textContent = payloadBase64;
        // A link to an entry wins over where the user was reading.
        const linked = sessionModel.urlLeafId || sessionModel.urlTargetId;
        const restored = !linked && restoreReadingPosition({ machineId, sessionId });
        stopWatchingPosition = watchReadingPosition({ machineId, sessionId });
        disposeRuntime = startSessionPageRuntime({
          sessionId,
          machineId,
          keepScroll: restored,
          applyLazyHighlighting,
          windowImpl: window,
          documentImpl: document,
        });
        applyLazyHighlighting(document);
      } catch (err) {
        if (!active) return;
        error = err?.message || 'Failed to load session';
        loading = false;
        onSessionFailed();
      }
    })();

    return () => {
      active = false;
      if (loadedData && machineGeneration(machineId) === generation) {
        writeSessionCache(machineId, sessionId, {
          ...loadedData,
          ...$state.snapshot({
            header: sessionModel.header,
            entries: sessionModel.entries,
            outline: sessionModel.outline,
            total: sessionModel.total,
            from: sessionModel.from,
            hash: sessionModel.hash,
            precedingId: sessionModel.precedingId,
          }),
          name:
            (sessionTitle.machineId === machineId &&
              sessionTitle.id === sessionId &&
              sessionTitle.name) ||
            loadedData.name,
        });
      }
      stopWatchingPosition();
      disposeRuntime?.();
      onSessionLeave(sessionModel);
      resetSessionModals();
      resetSessionRuntime();
      resetSessionRuntimeContext();
    };
  });
</script>

{#if error}
  <SessionPlaceholder {machineId} {sessionId}>
    <div class="session-loading session-loading--error">
      <h1>{error}</h1>
      <p><a href={pageUrl('/', machineId)}>{t('session.backToSessions')}</a></p>
    </div>
  </SessionPlaceholder>
{:else if !loading}
  <SessionShell
    {sessionModel}
    {contentRuntime}
    {sessionId}
    {sessionUUID}
    {title}
    {scratchpad}
    {cwd}
    {chatAvailable}
    {chatDisabledReason}
    {modelLabel}
    {thinkingLevel}
    {runningSessionIds}
    {offline}
    {onRetry}
    bind:dataEl
  />
{/if}
