<script module>
  import { marked } from 'marked';
  import { configureSessionMarkdown } from '../session/render/markdown.js';
  import { escapeHtml } from '../session/render/session-format.js';

  // Before any session renders: marked passes raw HTML through until this runs,
  // and a session can hold anything, including from another machine.
  configureSessionMarkdown({ marked, hljs: null, escapeHtml });
</script>

<script>
  import { onMount, tick } from 'svelte';
  import SessionShell from '../components/session/SessionShell.svelte';
  import { applyLazyHighlighting } from '../session/lazy-highlight.js';
  import { loadSessionPageState } from './session-page-data.js';
  import { SessionDataModel } from '../session/data/session-data.svelte.js';
  import {
    hydrateSessionModel,
    createLiveSessionRuntime,
  } from '../session/page/session-page-model.js';
  import { startSessionPageRuntime } from '../session/page/session-page-runtime.js';
  import { setSessionModel } from '../session/session-context.js';
  import { resetSessionModals } from '../session/session-modals.svelte.js';
  import { resetSessionRuntime } from '../session/session-runtime.js';
  import { resetSessionRuntimeContext } from '../session/session-runtime-context.js';
  import { sessionTitle } from '../session/session-title.svelte.js';
  import { writeSessionCache } from '../shared/route-cache.js';
  import { pageUrl } from '../shared/machine.js';
  import { viewMachine } from '../shared/view-machine.svelte.js';
  import { t } from '../shared/i18n.js';

  // Rebuilt for every session (keyed on ?id= inside the persistent
  // <SessionLayout>, which owns the sidebar and page-level setup).
  // onSessionReady({ cwd, model }) hands the loaded session's project and model
  // to the sidebar; onSessionLeave(model) withdraws the model on unmount.
  let { runningSessionIds = null, onSessionReady = () => {}, onSessionLeave = () => {} } = $props();
  const machineId = viewMachine();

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
  let showLoading = $state(false);
  let error = $state('');
  let sessionId = $state('');
  let sessionUUID = $state('');
  let title = $state('Session');
  let payloadBase64 = $state('');
  let scratchpad = $state('');
  let cwd = $state('');
  let chatAvailable = $state(true);
  let chatDisabledReason = $state('');
  let modelLabel = $state('');
  let dataEl = $state(null);

  onMount(() => {
    const previousTitle = document.title;
    let active = true;
    let disposeRuntime = null;
    // The raw /api/session reply this view was built from; on leave it is
    // cached with the live model's newer entries so a revisit opens current.
    let loadedData = null;
    // Read once: by the time a slow load resolves, the URL may already name
    // the next session.
    const locationSearch = window.location.search;

    // Avoid flashing the loading text on fast (localhost) loads: only reveal the
    // indicator if the fetch is still pending after a short delay.
    const loadingTimer = setTimeout(() => {
      if (active && loading) showLoading = true;
    }, 200);

    (async () => {
      try {
        const state = await loadSessionPageState({
          locationSearch,
          fetchImpl: window.fetch.bind(window),
        });
        if (!active) return;
        loadedData = state.data;
        sessionId = state.sessionId;
        sessionUUID = state.sessionUUID;
        title = state.title;
        document.title = title;
        cwd = state.cwd;
        scratchpad = state.scratchpad;
        payloadBase64 = state.payloadBase64;
        chatAvailable = state.chatAvailable;
        chatDisabledReason = state.chatDisabledReason;
        modelLabel = state.modelLabel;
        hydrateSessionModel({
          sessionModel,
          payloadBase64,
          locationSearch,
          windowImpl: window,
        });
        createLiveSessionRuntime({ sessionModel, contentRuntime, documentImpl: document });
        onSessionReady({ cwd, model: sessionModel });
        loading = false;
        clearTimeout(loadingTimer);
        await tick();
        if (!active) return;
        // Svelte does not interpolate mustache tags inside a <script> raw-text
        // element, so the embedded session payload must be assigned directly.
        if (dataEl) dataEl.textContent = payloadBase64;
        disposeRuntime = startSessionPageRuntime({
          sessionId,
          machineId,
          applyLazyHighlighting,
          windowImpl: window,
          documentImpl: document,
        });
        applyLazyHighlighting(document);
      } catch (err) {
        if (!active) return;
        error = err?.message || 'Failed to load session';
        loading = false;
        clearTimeout(loadingTimer);
      }
    })();

    return () => {
      active = false;
      clearTimeout(loadingTimer);
      if (loadedData) {
        writeSessionCache(sessionId, {
          ...loadedData,
          ...$state.snapshot({
            header: sessionModel.header,
            entries: sessionModel.entries,
            outline: sessionModel.outline,
            total: sessionModel.total,
            from: sessionModel.from,
            hash: sessionModel.hash,
          }),
          name: (sessionTitle.id === sessionId && sessionTitle.name) || loadedData.name,
        });
      }
      disposeRuntime?.();
      onSessionLeave(sessionModel);
      resetSessionModals();
      resetSessionRuntime();
      resetSessionRuntimeContext();
      document.title = previousTitle;
    };
  });
</script>

{#if loading || error}
  <!-- Stand-ins for the per-session header and content column, so the
       persistent sidebar keeps its place while this session loads or fails. -->
  <div class="session-header-bar" aria-hidden="true"></div>
  <div id="content-container" class="content-container">
    {#if error}
      <div class="session-loading session-loading--error">
        <h1>{error}</h1>
        <p><a href={pageUrl('/')}>{t('session.backToSessions')}</a></p>
      </div>
    {:else if showLoading}
      <div class="session-loading" role="status" aria-live="polite">
        <span class="session-loading-spinner" aria-hidden="true"></span>
        <span class="session-loading-text">{t('session.loading')}</span>
      </div>
    {/if}
  </div>
{:else}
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
    {runningSessionIds}
    bind:dataEl
  />
{/if}
