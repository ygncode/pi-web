<script>
  // Live reload (SSE) — drives the streaming chat preview, follow/scroll, stats,
  // and reconciles the shared reactive model when the session JSONL changes. The
  // Svelte <SessionContent> owns #messages and re-renders from the model, so this
  // never patches the message DOM (reactive-only): on reload it reconciles the
  // model through the session runtime context and only tracks brand-new ids for the
  // follow/scroll/highlight decisions.
  //
  // The old live-reload runner has been split between this component and focused
  // live-only helpers in session/live/: connection/reconnect lifecycle, reload
  // events, follow-scroll, stats, and chat-preview all have focused unit tests.
  import { onMount } from 'svelte';
  import { marked } from 'marked';
  import { escapeHtml } from '../../session/render/session-format.js';
  import { safeMarkedParse } from '../../session/render/markdown.js';
  import {
    clearChatPreviewState,
    finishChatPreviewState,
    renderChatPreviewState,
    renderPendingChatState,
    renderWorkingChatState,
    settleChatPreviewState,
  } from '../../session/live/chat-preview.js';
  import {
    catchUpSessionReload,
    handleSessionReload,
    serializeReloads,
  } from '../../session/live/live-events.js';
  import { setupSessionLiveConnection } from '../../session/live/live-connection.js';
  import { modelReloadHooks } from '../../session/live/live-incremental.js';
  import { createFollowScrollController } from '../../session/live/live-follow.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { getSessionRuntime } from '../../session/session-runtime-context.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { setSessionTitle } from '../../session/session-title.svelte.js';

  // The session this view was built for. Not read from the URL, which names
  // the next session while a switch is still loading it.
  let { sessionId = '' } = $props();
  const machineId = viewMachine();

  // Asked on every scroll and every streamed word, and slow to find out in a long
  // session. The effect keeps the answer until the conversation or its end changes.
  const { model } = getSessionRuntime();
  const endsAtOlderMessage = $derived(Boolean(model?.endsAtOlderMessage?.()));
  $effect(() => void endsAtOlderMessage);

  onMount(() => {
    const documentImpl = document;
    const windowImpl = window;
    const runtime = getSessionRuntime();
    const reconcileEntries = runtime.reconcileEntries || (() => {});
    globalThis.__PI_TEST_LIVE_RELOAD_HOOK__?.();

    const fetchImpl = windowImpl.fetch.bind(windowImpl);
    const requestAnimationFrame = windowImpl.requestAnimationFrame.bind(windowImpl);
    const setTimeout = windowImpl.setTimeout.bind(windowImpl);

    let disposed = false;
    const cleanups = [];
    const on = (host, type, handler, opts) => {
      host.addEventListener(type, handler, opts);
      cleanups.push(() => host.removeEventListener(type, handler, opts));
    };

    // Markdown for the streaming preview — globally-configured (sanitized) marked
    // with an escapeHtml fallback (matches the former live-renderer.renderMarkdown).
    const renderMarkdown = (text) => {
      try {
        return safeMarkedParse(text, { marked });
      } catch {
        return escapeHtml(text);
      }
    };

    // New-entry highlight (after Svelte renders the reactive path).
    function highlightNewEntry(node) {
      node.classList.add('new-entry-highlight');
      setTimeout(() => {
        node.classList.remove('new-entry-highlight');
      }, 1500);
    }
    function highlightNewEntries(newIds) {
      requestAnimationFrame(() => {
        newIds.forEach((id) => {
          const el = documentImpl.getElementById('entry-' + id);
          if (el) highlightNewEntry(el);
        });
      });
    }

    // "seen" set seeded from the model (the DOM may not be flushed yet at startup).
    const LIVE_ENTRY_STATE = {
      seen: new Set((model?.entries || []).map((e) => e.id).filter(Boolean)),
      liveRendered: new Set(),
    };

    // ── Follow mode (auto-scroll + follow-button decisions) ────────────────────
    // The controller registers its own scroll/wheel/touch/keydown listeners and
    // performs the initial scroll-to-bottom; we just dispose it on unmount.
    const followScroll = createFollowScrollController({
      documentImpl,
      windowImpl,
      requestAnimationFrameImpl: requestAnimationFrame,
      setTimeoutImpl: setTimeout,
      endsAtOlderMessage: () => endsAtOlderMessage,
    });
    // A link to an older message.
    if (model?.isLinkedToOlderMessage?.()) followScroll.hold();
    cleanups.push(followScroll.dispose);
    const {
      shouldFollow,
      forceFollowToBottom,
      scrollAfterLayout,
      showFollowButton,
      incrementPending,
      isFollowing,
      isAtBottom,
      withoutOwnMove,
    } = followScroll;

    on(windowImpl, 'pi-chat-message-sent', (event) => {
      followScroll.extendPreviewFollow(30000);
      if (event && event.detail && event.detail.message) {
        renderPendingChat(event.detail.message);
        noteNewerContent(!event.detail.steer);
      } else {
        forceFollowToBottom(true);
      }
    });

    on(windowImpl, 'pi-command-started', (event) => {
      sessionRuntime.commands?.add(event.detail);
      forceFollowToBottom(true);
    });
    on(windowImpl, 'pi-session-reload', () => sessionRuntime.commands?.settle());
    function showCommands(commands) {
      const following = shouldFollow();
      const startedOrEnded = sessionRuntime.commands?.apply(commands);
      if (following) scrollAfterLayout(false);
      if (startedOrEnded) windowImpl.dispatchEvent(new CustomEvent('pi-run-event'));
    }

    function updateTitle(name) {
      setSessionTitle(name, sessId, machineId);
    }

    const sessId = sessionId;

    // ── Streaming chat preview ─────────────────────────────────────────────────
    const CHAT_PREVIEW_STATE = { chatPreviewEl: null, pendingUserEl: null };
    // Whether the preview on screen belongs to a run that has ended.
    let previewRunEnded = false;

    // Text being written, or a message just sent, ends the run of steps above it.
    // A steered message does not: the steps go on.
    function noteNewerContent(isNewMessage = false) {
      const { activity } = sessionRuntime;
      const { chatPreviewEl } = CHAT_PREVIEW_STATE;
      if (!activity) return;
      activity.hasNewerContent =
        isNewMessage ||
        Boolean(chatPreviewEl && !chatPreviewEl.classList.contains('chat-preview-waiting'));
    }

    function clearChatPreview({ assistantLanded = true } = {}) {
      const statusEl = documentImpl.getElementById('pi-chat-status');
      withoutOwnMove(() =>
        settleChatPreviewState(CHAT_PREVIEW_STATE, {
          // A compaction keeps the session busy without writing a response.
          running:
            !!statusEl?.classList.contains('running') && !statusEl.classList.contains('compacting'),
          assistantLanded,
          documentImpl,
          windowImpl,
          shouldFollow,
          forceFollowToBottom,
          scrollAfterLayout,
        }),
      );
      noteNewerContent();
    }
    // The message went to the chat queue (a terminal run owns the session),
    // so it shows in the queue panel, not as a pending bubble.
    on(windowImpl, 'pi-chat-message-queued', () => {
      clearChatPreviewState(CHAT_PREVIEW_STATE, { keepAssistant: true });
      noteNewerContent();
    });
    // Not sent after all: it must not look as if it were.
    on(windowImpl, 'pi-chat-message-failed', ({ detail }) => {
      clearChatPreviewState(CHAT_PREVIEW_STATE, { keepAssistant: detail.steer });
      noteNewerContent();
    });
    function finishChatPreview() {
      withoutOwnMove(() => finishChatPreviewState(CHAT_PREVIEW_STATE));
    }
    function renderChatPreview(payload) {
      previewRunEnded = false;
      const render = () =>
        renderChatPreviewState(payload, CHAT_PREVIEW_STATE, {
          documentImpl,
          windowImpl,
          renderMarkdown,
          shouldFollow,
          forceFollowToBottom,
          scrollAfterLayout,
        });
      // Finished text takes the line "Working…" away. Text that grows only adds.
      if (payload.done) withoutOwnMove(render);
      else render();
      noteNewerContent();
    }
    function renderPendingChat(message) {
      previewRunEnded = false;
      return renderPendingChatState(message, CHAT_PREVIEW_STATE, {
        documentImpl,
        windowImpl,
        renderMarkdown,
        shouldFollow,
        forceFollowToBottom,
        scrollAfterLayout,
      });
    }

    // ── Reload (fetch /api/session → reconcile the model) ──────────────────────
    const triggerReload = serializeReloads(() => {
      if (disposed) return undefined;
      return handleSessionReload({
        sessionId: sessId,
        machineId,
        isActive: () => !disposed,
        fetchImpl,
        entryState: LIVE_ENTRY_STATE,
        clearChatPreview,
        // Reactive mode: the Svelte model owns #messages, so no DOM patchers.
        // Stats need no update either: <SessionInfoHeader> derives them from
        // the model's merged entries (the whole file, outline included).
        updateTitle,
        isFollowing,
        isAtBottom,
        // Firefox: content removed during a smooth scroll moves the page up twice, so
        // the new reply ends below the edge. The preview is removed soon.
        scrollAfterLayout: (smooth) =>
          scrollAfterLayout(smooth && !CHAT_PREVIEW_STATE.chatPreviewEl),
        incrementPending,
        showFollowButton,
        // Live updates fetch only what was appended past the loaded end and
        // fall back to the full fetch when that can't be proven safe.
        ...modelReloadHooks(model, (entries, options) => {
          // Asked before the page goes on to the newest message.
          followScroll.isHeld();
          reconcileEntries(entries, options);
        }),
        onNewEntries: highlightNewEntries,
      }).catch((err) => {
        console.error('Live update failed:', err);
      });
    });

    // The status can turn "running" only after this run's text already finished
    // streaming. That text stays until its entry lands; a preview left over
    // from the previous run gives way to the working cat.
    on(windowImpl, 'pi-worker-running', () => {
      const leftOver = previewRunEnded;
      previewRunEnded = false;
      if (CHAT_PREVIEW_STATE.chatPreviewEl && !leftOver) return;
      renderWorkingChatState(CHAT_PREVIEW_STATE, {
        documentImpl,
        windowImpl,
        shouldFollow,
        forceFollowToBottom,
        scrollAfterLayout,
      });
    });

    on(windowImpl, 'pi-worker-done', () => {
      previewRunEnded = true;
      // If the final filesystem reload is missed/delayed, don't leave the
      // streaming preview "working"; proactively reconcile from /api/session.
      finishChatPreview();
      triggerReload().then((reloaded) => {
        if (reloaded) sessionRuntime.activity?.confirmRunEnd();
      });
    });

    // Only when the page opens: it may show what this tab remembered.
    let opened = false;
    const liveConnection = setupSessionLiveConnection({
      documentImpl,
      windowImpl,
      sessionId: sessId,
      machineId,
      onReload: triggerReload,
      onOpen: () => {
        const onGone = opened ? null : runtime.onSessionGone;
        opened = true;
        return catchUpSessionReload({
          onGone,
          sessionId: sessId,
          machineId,
          // Loaded entries are a contiguous tail starting at model.from.
          knownCount: (model?.from || 0) + (model?.entries?.length || 0),
          // model.hash fingerprints [0, model.total); it only proves the loaded
          // entries current when they reach that end.
          knownHash:
            (model?.from || 0) + (model?.entries?.length || 0) === model?.total
              ? model?.hash || ''
              : '',
          reload: triggerReload,
          fetchImpl,
        }).catch((err) => {
          console.error('Live catch-up failed:', err);
        });
      },
      onChatPreview: renderChatPreview,
      onCommands: showCommands,
      onAnnotations: (list) => sessionRuntime.annotations?.setAnnotations(list),
    });
    liveConnection.connect();
    cleanups.push(liveConnection.dispose);

    return () => {
      disposed = true;
      for (const fn of cleanups) fn();
      clearChatPreviewState(CHAT_PREVIEW_STATE);
    };
  });
</script>
