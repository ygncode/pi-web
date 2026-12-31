<script>
  // The "btw" floating, draggable, resizable scratch-chat opened from the git
  // bar (#pi-btw-button, in <ChatComposer>). Its own per-parent btw session is
  // persisted server-side and synced over SSE. The transcript renders reactively;
  // drag/resize/SSE/status-polling/submit stay imperative.  See docs/sequence-flows/btw.md.
  import { onMount, untrack } from 'svelte';
  import { getSpinnerConfig } from '../../session/live/chat-preview.js';
  import { t } from '../../shared/i18n.js';
  import { apiUrl } from '../../shared/machine.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { icon, X, Square, Send } from '../../shared/icons.js';
  import {
    enableBtwDrag,
    loadBtwGeometry,
    persistBtwResize,
    placeBtwInitial,
    saveBtwGeometry,
  } from './btw-geometry.js';
  import { wireBtwParentEvents, wireBtwSessionEvents } from './btw-events.js';
  import { setupSessionLiveConnection } from '../../session/live/live-connection.js';
  import { serializeReloads } from '../../session/live/live-events.js';
  import { answerServiceWorker, isInFront } from '../../session/done-cue.js';
  import {
    copiesOnDevice,
    hasUnansweredSends,
    holdBackSends,
    noteArrivedSends,
    openDraft,
    returnDraft,
    sendInTurn,
    startSend,
    unansweredSends,
  } from './chat/draft-store.js';
  import DraftNotice from './chat/DraftNotice.svelte';
  import { createDoubleTapCheck } from './chat/double-tap.js';
  import { createWaitingStop } from './chat/waiting-stop.js';
  import { createQueueApi } from './chat/queue-api.js';
  import { copyName, listWithoutKept, oneWindowAtATime } from './chat/stopped-copies.js';
  import { stoppedSteersDraft } from './chat/steer-queue.js';
  import { isRefusal, wasDelivered } from './chat/message-delivery.js';
  import { btwContentText, createBtwMarkdownRenderer, renderBtwEntryParts } from './btw-render.js';

  const props = $props();
  // Copied: during teardown the props already hold the next session's values.
  const { cwd = '', parentId = '' } = untrack(() => ({ ...props }));
  const machineId = viewMachine();

  const GLOBAL_PARENT = '__global__';
  // After a send, ignore an "idle" status for this long so the spinner doesn't
  // flicker off before the worker has actually started.
  const IDLE_GRACE_MS = 3000;
  const STATUS_POLL_MS = 1500;

  let open = $state(false);
  let entries = $state([]);
  let pendingUser = $state(null);
  let streamingText = $state('');
  let running = $state(false);
  let sessionId = $state('');
  let spinnerChar = $state('');
  let spinnerStyle = $state('');
  let draftNotices = $state([]);
  let isStopWaiting = $state(false);
  const waitingStop = createWaitingStop({
    showWaiting: (isWaiting) => (isStopWaiting = isWaiting),
  });

  let winEl, headerEl, bodyEl, inputEl;
  // Non-reactive runtime handles.
  let btnEl = null;
  let sessionConnection = null;
  let parentConnection = null;
  // The btw the server last named for this page. Differs from sessionId after "new".
  let activeId = '';
  let statusTimer = null;
  let spinnerTimer = null;
  let spinnerFrame = 0;
  let spinnerConfig = null;
  let lastSentAt = 0;
  let nearBottom = true;
  let disposed = false;
  let draft = null;

  const parentTopic = () => parentId || GLOBAL_PARENT;
  const draftOwner = () => ({ machineId, sessionId: `btw:${parentTopic()}` });
  const isMobile = () =>
    !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  const doFetch = (path, ...args) => window.fetch(apiUrl(path, machineId), ...args);
  const toHtml = createBtwMarkdownRenderer({ documentImpl: document });
  const renderEntryParts = (entry) => renderBtwEntryParts(entry, { toHtml });

  const renderedEntries = $derived(entries.map(renderEntryParts).filter(Boolean));
  const isEmpty = $derived(
    renderedEntries.length === 0 && !pendingUser && !(running || streamingText),
  );

  const loadGeom = () => loadBtwGeometry({ storage: window.localStorage });
  const saveGeom = (patch) => saveBtwGeometry(patch, { storage: window.localStorage });

  function atBottom() {
    if (!bodyEl) return true;
    return bodyEl.scrollHeight - bodyEl.scrollTop - bodyEl.clientHeight < 40;
  }
  function scrollToBottom() {
    if (bodyEl) bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  // ── data loading + live updates ──
  const loadTranscript = serializeReloads(() => {
    if (!sessionId) {
      entries = [];
      return Promise.resolve();
    }
    const id = sessionId;
    return doFetch('/api/session?id=' + encodeURIComponent(id))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || disposed || id !== sessionId) return;
        entries = data.entries || [];
        if (pendingUser) {
          const arrived = entries.some(
            (e) =>
              e &&
              e.type === 'message' &&
              e.message &&
              e.message.role === 'user' &&
              btwContentText(e.message.content).trim() === pendingUser,
          );
          if (arrived) pendingUser = null;
        }
      })
      .catch(() => {});
  });

  // Nothing is announced for the time before a connection opens, at first or after it
  // was lost, so each opening looks at what is there.
  function catchUp() {
    loadTranscript();
    refreshStatus();
    void collectStopped();
  }

  function subscribe() {
    unsubscribe();
    sessionConnection = setupSessionLiveConnection({
      sessionId,
      machineId,
      wireEvents: (events) =>
        wireBtwSessionEvents({ ...events, onQueue: collectStopped, onRun: waitingStop.onRun }),
      onOpen: catchUp,
      onReload: () => {
        streamingText = '';
        loadTranscript();
        refreshStatus();
      },
      onChatPreview: (payload) => {
        streamingText = payload.content || '';
        if (!payload.done) setRunning(true);
      },
    });
    sessionConnection.connect();
  }
  function unsubscribe() {
    sessionConnection?.dispose();
    sessionConnection = null;
  }
  function subscribeGlobal() {
    if (parentConnection) return;
    // Another device may have changed the btw while nothing was announced. The same
    // answer as before is no change: after "new" it would bring the old chat back.
    const checkActive = async () => {
      const before = activeId;
      const id = await findBtwSession().catch(() => before);
      if (parentConnection && activeId === before && id !== before) setActive(id);
    };
    if (parentId) {
      // The page has a stream for this session already.
      const onBtwChanged = (event) => setActive(event.detail.sessionId);
      window.addEventListener('pi-btw-changed', onBtwChanged);
      window.addEventListener('pi-session-stream-open', checkActive);
      parentConnection = {
        dispose() {
          window.removeEventListener('pi-btw-changed', onBtwChanged);
          window.removeEventListener('pi-session-stream-open', checkActive);
        },
      };
      return;
    }
    parentConnection = setupSessionLiveConnection({
      sessionId: parentTopic(),
      machineId,
      wireEvents: (events) => wireBtwParentEvents({ ...events, onChanged: setActive }),
      onReload: checkActive,
    });
    parentConnection.connect();
  }
  function unsubscribeGlobal() {
    parentConnection?.dispose();
    parentConnection = null;
  }

  // ── worker running state (spinner + cancel button) ──
  function startSpinner() {
    if (spinnerTimer) return;
    spinnerConfig = getSpinnerConfig(window);
    spinnerStyle = `font-family:${spinnerConfig.fontFamily};width:${spinnerConfig.width}`;
    spinnerChar = spinnerConfig.frames[spinnerFrame % spinnerConfig.frames.length] || '';
    spinnerTimer = window.setInterval(() => {
      spinnerFrame += 1;
      spinnerChar = spinnerConfig.frames[spinnerFrame % spinnerConfig.frames.length] || '';
    }, spinnerConfig.interval || 100);
  }
  function stopSpinner() {
    if (spinnerTimer) {
      window.clearInterval(spinnerTimer);
      spinnerTimer = null;
    }
  }
  function setRunning(on) {
    if (disposed) return;
    running = !!on;
    if (running) startSpinner();
    else {
      stopSpinner();
      streamingText = '';
    }
  }

  function refreshStatus() {
    if (!sessionId) return Promise.resolve();
    const id = sessionId;
    const sends = unansweredSends(draftOwner());
    const ids = sends.map((send) => `&send=${encodeURIComponent(send)}`).join('');
    return doFetch('/api/worker-status?id=' + encodeURIComponent(id) + ids)
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (!data || id !== sessionId) return;
        noteArrivedSends(draftOwner(), sends, data.arrived);
        if (data.state === 'running') return setRunning(true);
        const isOver =
          data.state === 'error' ||
          (data.state === 'idle' && Date.now() - lastSentAt > IDLE_GRACE_MS);
        if (!isOver || hasUnansweredSends(draftOwner())) return;
        // The reply may never have been announced, e.g. while there is no connection.
        if (running) await loadTranscript();
        if (id === sessionId) setRunning(false);
      })
      .catch(() => {});
  }
  function startStatusPolling() {
    // On the website the status comes with the session's reload events; a
    // timer would wake the machine's line every 1.5 s.
    if (statusTimer || isServiceMode()) return;
    statusTimer = window.setInterval(() => refreshStatus(), STATUS_POLL_MS);
  }
  function stopStatusPolling() {
    if (statusTimer) {
      window.clearInterval(statusTimer);
      statusTimer = null;
    }
  }

  // What Stop took back from pi waits in the session's queue on the server. This window
  // does not show a queue, so it puts the text into its box. From the server only once it
  // is safe on this device.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- bookkeeping only, never rendered
  const collected = new Set();
  async function collect(id, stopped) {
    const queueApi = createQueueApi({ sessionId: id, machineId, fetchImpl: window.fetch });
    const nameOf = (item) => copyName(id, item);
    // Two windows must not both put it into their box. No request in here: it could wait
    // for a connection that the other window has.
    const saved = await oneWindowAtATime(draftOwner(), async () => {
      const kept = await copiesOnDevice(draftOwner());
      // Without a position there is no copy on the server.
      const taken = stopped.filter(
        (item) => !item.position || !(collected.has(nameOf(item)) || kept.has(nameOf(item))),
      );
      if (!taken.length) return [];
      const copies = taken.filter(({ position }) => position);
      for (const item of copies) collected.add(nameOf(item));
      // All at once: each one that returns goes in front of the text in the box.
      const { text } = stoppedSteersDraft(taken.map(({ message }) => ({ message })));
      const isSaved = await returnDraft(draftOwner(), { text }, { copies: copies.map(nameOf) });
      if (taken.some((item) => item.unsure)) draftNotices = [t('command.mayHaveRun')];
      return isSaved ? copies : [];
    });
    for (const { position } of saved) await queueApi.remove(position).catch(() => {});
  }
  const collectStopped = serializeReloads(async () => {
    if (!sessionId || disposed) return;
    const id = sessionId;
    const queueApi = createQueueApi({ sessionId: id, machineId, fetchImpl: window.fetch });
    const list = await listWithoutKept(draftOwner(), id, queueApi).catch(() => null);
    const stopped = (list?.items || []).filter((item) => item.stopped);
    if (stopped.length) await collect(id, stopped);
  });

  function cancel() {
    const unanswered = holdBackSends(draftOwner());
    if (!sessionId) return;
    const ids = unanswered.map((id) => `&unanswered=${encodeURIComponent(id)}`).join('');
    const id = sessionId;
    const url = `/api/chat/cancel?id=${encodeURIComponent(id)}&takeSteers=1${ids}`;
    waitingStop
      .send((signal) => doFetch(url, { method: 'POST', signal }))
      .then(async (response) => {
        lastSentAt = 0;
        if (!hasUnansweredSends(draftOwner())) setRunning(false);
        const { steers } = await response.json().catch(() => ({}));
        if (steers?.length) await collect(id, steers);
      })
      .catch(() => {})
      .finally(collectStopped);
  }

  // ── actions ──
  function setActive(id) {
    activeId = id;
    if (id !== sessionId) setSession(id);
  }
  function setSession(id) {
    if (disposed) return;
    sessionId = id || '';
    entries = [];
    pendingUser = null;
    streamingText = '';
    setRunning(false);
    if (sessionId) {
      subscribe();
      catchUp();
    } else {
      unsubscribe();
    }
  }
  function createSession() {
    return doFetch('/api/btw/new', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: cwd, parent: parentId }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data && data.id) {
          activeId = data.id;
          setSession(data.id);
          return data.id;
        }
        throw new Error(data && data.error ? data.error : 'failed to create btw session');
      });
  }
  // Lazy "new": clear to the empty state without creating a session file.
  function startNewSession() {
    setSession('');
    inputEl?.focus();
  }
  async function submitMessage() {
    const message = inputEl ? inputEl.value.trim() : '';
    if (!message) return;
    const unsent = { text: message };
    const sent = { message, lastEntryId: entries.at(-1)?.id };
    const endSend = startSend(draftOwner(), unsent, sent);
    let targetId = sessionId;
    let isRefused = false;
    inputEl.value = '';
    draftNotices = [];
    pendingUser = message;
    lastSentAt = Date.now();
    try {
      targetId ||= await createSession();
      // createSession() runs setSession() which clears optimistic state; re-show.
      pendingUser = message;
      setRunning(true);
      const body = new window.FormData();
      body.set('message', message);
      const resp = await sendInTurn(draftOwner(), (id) => {
        body.set('sendId', id);
        return doFetch('/api/chat?id=' + encodeURIComponent(targetId), { method: 'POST', body });
      });
      const data = await resp.json().catch(() => ({}));
      isRefused = isRefusal(resp, data);
      if (!lastSentAt) void refreshStatus();
      if (!resp.ok) throw new Error(data.error || 'chat request failed');
      if (data.status === 'reloaded') {
        // "/reload" is not a message, so no reply follows.
        pendingUser = null;
        setRunning(false);
      }
      endSend();
    } catch (error) {
      const findSessionId = async () => targetId;
      const mayHaveArrived = !!targetId && !isRefused && !error.isHeldBack;
      if (mayHaveArrived && (await wasDelivered(sent, { machineId, findSessionId }))) {
        endSend();
        if (!disposed) loadTranscript();
        return;
      }
      pendingUser = null;
      // No run to wait for: the next "idle" counts at once.
      lastSentAt = 0;
      setRunning(false);
      endSend({ mayHaveArrived });
      returnDraft(draftOwner(), unsent);
    }
  }

  function onInput() {
    forgetTap();
    const hasContent = !!inputEl.value.trim();
    if (!hasContent) draftNotices = [];
    draft?.changed(hasContent);
  }
  async function findBtwSession() {
    const response = await doFetch('/api/btw?parent=' + encodeURIComponent(parentTopic()));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()).sessionId;
  }

  // ── open / close ──
  function openWindow() {
    open = true;
    // Clear `hidden` synchronously (Svelte's flush from `open` is async) so the
    // window has real dimensions when initial placement measures it.
    if (winEl) winEl.hidden = false;
    const geom = loadGeom();
    if (winEl && geom && geom.width) winEl.style.width = `${geom.width}px`;
    if (winEl && geom && geom.height) winEl.style.height = `${geom.height}px`;
    if (winEl)
      placeBtwInitial(winEl, {
        windowImpl: window,
        loadGeometry: loadGeom,
        saveGeometry: saveGeom,
      });
    btnEl?.setAttribute('aria-expanded', 'true');
    saveGeom({ open: true });
    subscribeGlobal();
    if (sessionId) subscribe();
    startStatusPolling();
    doFetch('/api/btw?parent=' + encodeURIComponent(parentTopic()))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const id = data && data.sessionId ? data.sessionId : '';
        setActive(id);
        if (id) catchUp();
      })
      .catch(() => {});
    inputEl?.focus();
  }
  function closeWindow() {
    open = false;
    btnEl?.setAttribute('aria-expanded', 'false');
    saveGeom({ open: false });
    unsubscribe();
    unsubscribeGlobal();
    stopStatusPolling();
    stopSpinner();
  }
  function toggle() {
    if (open) closeWindow();
    else openWindow();
  }

  function onSubmit(e) {
    e.preventDefault();
    submitMessage();
  }
  const { isSecondTap, forget: forgetTap } = createDoubleTapCheck();
  function onSend(event) {
    if (isSecondTap(event, running ? 'stop' : 'send')) return;
    if (running) cancel();
    else submitMessage();
  }

  // Changes whenever the visible transcript does, so the auto-scroll effect can
  // depend on one value instead of listing each piece of state separately.
  const transcriptSignature = $derived(
    [renderedEntries.length, pendingUser ?? '', streamingText, running, open].join('|'),
  );

  // Auto-scroll to bottom when the transcript changes if the user was near it.
  $effect(() => {
    void transcriptSignature;
    if (open && nearBottom) scrollToBottom();
  });

  onMount(() => {
    let resizeObserver = null;
    if (winEl) document.body.appendChild(winEl);
    if (winEl && headerEl) {
      enableBtwDrag(winEl, headerEl, {
        documentImpl: document,
        windowImpl: window,
        saveGeometry: saveGeom,
      });
      resizeObserver = persistBtwResize(winEl, { windowImpl: window, saveGeometry: saveGeom });
    }
    const input = inputEl;
    draft = openDraft(draftOwner(), {
      read: () => ({ text: input.value }),
      receive: ({ text }, { wasBeingSent = false } = {}) => {
        input.value = [text, input.value].filter(Boolean).join(' ').replace(/\n+/g, ' ');
        if (wasBeingSent) draftNotices = [t('composer.draftWasBeingSent')];
      },
      wasDelivered: (sent) => wasDelivered(sent, { machineId, findSessionId: findBtwSession }),
    });
    const onBodyScroll = () => {
      nearBottom = atBottom();
    };
    bodyEl?.addEventListener('scroll', onBodyScroll);

    btnEl = document.getElementById('pi-btw-button');
    const onBtnClick = (e) => {
      e.preventDefault();
      toggle();
    };
    if (btnEl) {
      btnEl.setAttribute('aria-haspopup', 'dialog');
      btnEl.setAttribute('aria-expanded', 'false');
      btnEl.addEventListener('click', onBtnClick);
    }

    const composerTextarea = document.getElementById('pi-chat-message');
    const onComposerFocus = () => {
      if (isMobile() && open) closeWindow();
    };
    composerTextarea?.addEventListener('focus', onComposerFocus);

    // A btw chat is a session of its own, and an open window shows it.
    const stopAnswering = answerServiceWorker({
      windowImpl: window,
      machineId,
      getSessionId: () => (open ? sessionId : ''),
      describe: () => ({ shown: true, looking: isInFront(document) }),
    });

    // Auto-reopen if it was open before a reload — but not on mobile.
    const initialGeom = loadGeom();
    if (initialGeom && initialGeom.open && !isMobile()) openWindow();

    return () => {
      disposed = true;
      draft.close();
      stopAnswering();
      resizeObserver?.disconnect();
      unsubscribe();
      unsubscribeGlobal();
      stopStatusPolling();
      stopSpinner();
      btnEl?.removeEventListener('click', onBtnClick);
      composerTextarea?.removeEventListener('focus', onComposerFocus);
      bodyEl?.removeEventListener('scroll', onBodyScroll);
      // eslint-disable-next-line svelte/no-dom-manipulating -- imperatively-created popup window, not a Svelte-rendered node
      winEl?.remove();
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<div class="pi-btw-window" role="dialog" aria-label="btw" bind:this={winEl} hidden={!open}>
  <div class="pi-btw-header" bind:this={headerEl}>
    <span class="pi-btw-title">btw</span>
    <div class="pi-btw-actions">
      <button type="button" class="pi-btw-new" title={t('btw.newChat')} onclick={startNewSession}
        >{t('btw.new')}</button
      >
      <button
        type="button"
        class="pi-btw-close"
        aria-label={t('common.close')}
        onclick={closeWindow}>{@html icon(X, { size: 16 })}</button
      >
    </div>
  </div>
  <div class="pi-btw-body" id="pi-btw-body" bind:this={bodyEl}>
    {#if isEmpty}
      <div class="pi-btw-empty">
        {sessionId ? t('btw.emptyHasSession') : t('btw.emptyNoSession')}
      </div>
    {:else}
      {#each renderedEntries as r, rIndex (rIndex)}
        <div class="pi-btw-msg {r.role}">
          {#each r.parts as p, pIndex (pIndex)}
            {#if p.kind === 'md'}<div class="pi-btw-md">{@html p.html}</div>{:else}<div
                class="pi-btw-tool"
              >
                {p.text}
              </div>{/if}
          {/each}
        </div>
      {/each}
      {#if pendingUser}<div class="pi-btw-msg user pending">
          <div class="pi-btw-md">{@html toHtml(pendingUser)}</div>
        </div>{/if}
      {#if running || streamingText}
        <div class="pi-btw-msg assistant working">
          {#if streamingText}<div class="pi-btw-md">{@html toHtml(streamingText)}</div>{:else}<span
              class="pi-btw-working"
              ><span class="pi-btw-spinner" style={spinnerStyle}>{spinnerChar}</span><span
                class="pi-btw-working-label">{t('btw.working')}</span
              ></span
            >{/if}
        </div>
      {/if}
    {/if}
  </div>
  <DraftNotice notices={draftNotices} />
  <DraftNotice notices={isStopWaiting ? [t('composer.stopNoAnswer')] : []} />
  <form class="pi-btw-input-row" id="pi-btw-form" onsubmit={onSubmit}>
    <input
      type="text"
      class="pi-btw-input"
      id="pi-btw-input"
      placeholder={t('btw.inputPlaceholder')}
      autocomplete="off"
      bind:this={inputEl}
      oninput={onInput}
    />
    <button
      type="button"
      class="pi-btw-send"
      id="pi-btw-send"
      class:cancel={running}
      aria-label={running ? t('composer.cancel') : t('composer.send')}
      title={running ? t('btw.stop') : t('composer.send')}
      onclick={onSend}
      >{@html running ? icon(Square, { size: 16 }) : icon(Send, { size: 16 })}</button
    >
  </form>
</div>
