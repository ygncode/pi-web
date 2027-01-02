<script>
  import { onMount, tick, untrack } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { icon, X } from '../../shared/icons.js';
  import { formatAnnotationsForPi } from '../../session/annotations/annotation-format.js';
  import {
    applyHighlights,
    getSelectionInfo,
    squash,
  } from '../../session/annotations/annotation-range.js';
  import { showInMiddle } from '../../session/navigation/show-in-middle.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { newClientId } from '../../shared/client-id.js';
  import { currentMachineName } from '../../shared/machines-store.svelte.js';
  import { showToast } from '../../shared/toast.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';

  // Reactive view state. The notes list, floating "Comment" popover, and note
  // modal are rendered declaratively; the selection/highlight machinery and API
  // calls stay imperative (they touch external scopes + the global selection).
  let savedNotes = $state.raw([]);
  // Notes the server has not confirmed. They stay on screen whatever it lists, with
  // `isSaving`, or `saveError` once that failed.
  let unsavedNotes = $state.raw([]);
  const annotations = $derived([...savedNotes, ...unsavedNotes]);
  // Note id → why it could not be deleted.
  let deleteErrors = $state({});
  let popoverVisible = $state(false);
  let popoverTop = $state(0);
  let popoverLeft = $state(0);
  let modalOpen = $state(false);
  let modalQuote = $state('');

  const noteNoun = $derived(
    annotations.length === 1 ? t('annotation.noteOne') : t('annotation.noteMany'),
  );

  // Runtime deps supplied by <SessionPage> via init() (live-only wiring).
  // Config is supplied declaratively by the parent. `api` + the callbacks are
  // stable; `scopes`/`composerEl`/`countEl` are live DOM anchors the parent
  // resolves after mount (so they may arrive a tick later, which the setup
  // $effect below handles). Standalone/tests pass them directly.
  let {
    api = null,
    scopes = [],
    composerEl = null,
    countEl = null,
    onSelectArtifact = null,
    onCreate = null,
    onSend = null,
    // Before the text of a note is scrolled to: something may lie over the chat.
    onShow = null,
    onAddToChat = null,
    resolveArtifact = null,
    selectionDelayMs = 250,
  } = $props();
  const FLASH_DURATION_MS = 1200;

  const machineId = viewMachine();
  // This session's, also when the props already belong to the next one.
  const unsavedStore = untrack(() => api?.unsaved);

  let pending = null; // selection info awaiting a note
  let observer = null;
  let selectionTimer = null;
  // Monotonic guard: a slow in-flight list() must not clobber newer state set by
  // a later refresh, an optimistic create, or an SSE snapshot.
  let loadSeq = 0;
  let disposed = false;
  // Note id → the request that creates it, while it runs. Nothing renders from it.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity
  const creating = new Map();

  let listRootEl;
  let popoverEl;
  let modalEl;
  let noteInputEl;

  // ── highlight (re)application ─────────────────────────────────────────────
  // Looking for old marks goes through the whole chat, with each word of an answer.
  let mayHaveMarks = false;
  function reapply() {
    if (disposed) return;
    observer?.disconnect();
    if (mayHaveMarks || annotations.length) {
      for (const scope of activeScopes) {
        applyHighlights(scope, annotations, { documentImpl: document });
      }
      mayHaveMarks = annotations.length > 0;
    }
    observer?.takeRecords?.();
    if (observer) {
      for (const scope of activeScopes) observer.observe(scope, { childList: true, subtree: true });
    }
  }

  function updateCount() {
    if (!countEl) return;
    countEl.textContent = String(annotations.length);
    countEl.hidden = annotations.length === 0;
  }

  // The notes list renders reactively from `annotations`; render() handles the
  // imperative side effects (highlights + the tab count badge).
  function render() {
    if (disposed) return;
    reapply();
    updateCount();
  }

  /** Takes the notes the server has. An unsaved one among them has arrived after all. */
  function setAnnotations(list) {
    loadSeq += 1; // supersede any in-flight refresh
    savedNotes = Array.isArray(list) ? list : [];
    const savedIds = savedNotes.map(({ id }) => id);
    unsavedNotes = unsavedNotes.filter(({ id }) => !savedIds.includes(id));
    unsavedStore?.forget(savedIds);
    render();
  }

  async function refresh() {
    // `api` is the next session's by the time this one is gone.
    if (!api || disposed) return;
    const seq = loadSeq + 1;
    loadSeq = seq;
    try {
      const list = await api.list();
      if (seq === loadSeq) setAnnotations(list); // else a newer update superseded this load
    } catch {
      /* keep current */
    }
  }

  /** The notes this tab could not save earlier, once it is known which ones arrived. */
  function restoreUnsaved() {
    if (disposed) return;
    const shown = annotations.map(({ id }) => id);
    const kept = (unsavedStore?.read() || []).filter(({ id }) => !shown.includes(id));
    if (!kept.length) return;
    unsavedNotes = [...kept, ...unsavedNotes];
    render();
  }

  function reasonOf(err) {
    if (err?.code === 'machine_offline')
      return t('machines.offlineTitle', { name: currentMachineName(machineId) });
    // What fetch() throws when there is no answer.
    if (['TypeError', 'TimeoutError', 'AbortError'].includes(err?.name))
      return t('index.networkError');
    return err?.message || t('index.networkError');
  }

  const announce = (message) => showToast(message, { id: 'annotation-toast', duration: 5000 });

  function sendToPi() {
    if (!composerEl || annotations.length === 0) return;
    composerEl.value = formatAnnotationsForPi(annotations, { resolveArtifact });
    composerEl.dispatchEvent(new Event('input', { bubbles: true }));
    if (typeof onSend === 'function') onSend();
    composerEl.focus();
  }

  async function deleteNote(id) {
    if (!id) return;
    const index = savedNotes.findIndex((a) => a.id === id);
    const saved = savedNotes[index];
    savedNotes = savedNotes.filter((a) => a.id !== id); // optimistic
    unsavedNotes = unsavedNotes.filter((a) => a.id !== id);
    unsavedStore?.forget([id]);
    delete deleteErrors[id];
    loadSeq += 1;
    render();
    const ownApi = api; // the next session's by the time the wait below is over
    const created = creating.get(id);
    try {
      // Else the delete can overtake the create. A create that failed may still have
      // reached the server, so delete then too.
      if (created) await created.catch(() => {});
      await ownApi?.remove(id);
      await refresh();
    } catch (err) {
      // An unsaved note is gone from here, and comes back only if the server has it.
      if (saved && !savedNotes.some((a) => a.id === id)) {
        savedNotes = [...savedNotes.slice(0, index), saved, ...savedNotes.slice(index)];
        render();
      }
      deleteErrors[id] = t('annotation.deleteFailed', { error: reasonOf(err) });
      await refresh(); // it may be deleted although the answer was lost
      if (savedNotes.some((a) => a.id === id)) announce(deleteErrors[id]);
    }
  }

  // ── popover / modal ───────────────────────────────────────────────────────
  function hidePopover() {
    popoverVisible = false;
  }

  function showCommentButton(rect) {
    popoverTop = Math.max(8, rect.bottom + 10);
    popoverLeft = Math.min(Math.max(8, rect.left), window.innerWidth - 150);
    popoverVisible = true;
  }

  function openNoteInput() {
    if (!pending) return;
    hidePopover();
    modalQuote = `"${String(pending.text || '')
      .replace(/\s+/g, ' ')
      .trim()}"`;
    modalOpen = true;
    // Toggle the attribute synchronously so focus() lands within the tap gesture
    // (mobile keyboard) before Svelte's async flush sets the same value.
    if (modalEl) modalEl.hidden = false;
    if (noteInputEl) {
      noteInputEl.value = '';
      noteInputEl.focus();
    }
  }

  function closeNote() {
    modalOpen = false;
    if (modalEl) modalEl.hidden = true;
    pending = null;
  }

  function addToChat() {
    if (!pending) return;
    const note = noteInputEl ? noteInputEl.value.trim() : '';
    const original = pending.text;
    pending = null;
    modalOpen = false;
    if (modalEl) modalEl.hidden = true;
    window.getSelection?.()?.removeAllRanges?.();
    if (typeof onAddToChat === 'function') onAddToChat({ original, note });
  }

  function saveComment() {
    if (!pending) return;
    const note = {
      // Kept by the server, so the note on screen is not replaced when it is saved: a
      // click on it at that moment would be lost. Trying again sends the same id.
      id: newClientId('ann'),
      anchorId: pending.anchorId,
      startOffset: pending.start,
      endOffset: pending.end,
      kind: 'comment',
      text: noteInputEl ? noteInputEl.value.trim() : '',
      original: pending.text,
    };
    pending = null;
    modalOpen = false;
    if (modalEl) modalEl.hidden = true;
    window.getSelection?.()?.removeAllRanges?.();
    void saveNote(note);
    if (typeof onCreate === 'function') onCreate();
  }

  // Also for another try. The note stays in this tab until the server has it.
  async function saveNote(note) {
    const { id, anchorId, startOffset, endOffset, kind, text, original } = note;
    const payload = { id, anchorId, startOffset, endOffset, kind, text, original };
    const show = (state) => {
      const shown = { ...payload, ...state };
      unsavedNotes = unsavedNotes.some((a) => a.id === id)
        ? unsavedNotes.map((a) => (a.id === id ? shown : a))
        : [...unsavedNotes, shown];
      render();
    };
    unsavedStore?.keep(payload);
    loadSeq += 1; // an older list does not have it
    show({ isSaving: true });
    // False once it was deleted, or was in a list from the server.
    const isWaiting = () => unsavedNotes.some((a) => a.id === id);
    const created = api.create(payload);
    creating.set(id, created);
    try {
      await created;
      unsavedStore?.forget([id]);
      if (isWaiting()) setAnnotations([...savedNotes, payload]);
      await refresh();
    } catch (err) {
      const message = t('annotation.saveFailed', { error: reasonOf(err) });
      if (isWaiting()) show({ saveError: message });
      await refresh(); // it may have arrived although the answer was lost
      if (isWaiting()) announce(message);
    } finally {
      if (creating.get(id) === created) creating.delete(id);
    }
  }

  // ── selection detection ───────────────────────────────────────────────────
  function maybeShowFromSelection() {
    if (modalOpen) return;
    if (popoverEl && popoverEl.contains(document.activeElement)) return;
    const sel = window.getSelection?.();
    const info = getSelectionInfo(sel, { documentImpl: document });
    if (!info || !activeScopes.some((s) => s.contains(info.anchorEl))) {
      if (popoverVisible) hidePopover();
      return;
    }
    pending = info;
    let rect = { bottom: 0, left: 0 };
    try {
      rect = sel.getRangeAt(0).getBoundingClientRect();
    } catch {
      /* default */
    }
    showCommentButton(rect);
  }

  function onMouseUp(e) {
    if (popoverEl?.contains(e.target) || modalEl?.contains(e.target)) return;
    maybeShowFromSelection();
  }

  function onSelectionChange() {
    if (window.clearTimeout) window.clearTimeout(selectionTimer);
    if (window.setTimeout)
      selectionTimer = window.setTimeout(maybeShowFromSelection, selectionDelayMs);
    else maybeShowFromSelection();
  }

  function onKeyDown(e) {
    if (e.key !== 'Escape' || !(modalOpen || popoverVisible)) return;
    e.preventDefault();
    if (modalOpen) closeNote();
    else hidePopover();
  }

  // ── list / popover / modal delegated handlers (a11y: no inline div onclick) ──
  function onListClick(e) {
    const del = e.target.closest?.('[data-action="delete"]');
    if (del) {
      const item = del.closest('.annotation-item');
      deleteNote(item?.dataset.annotationId);
      return;
    }
    if (e.target.closest?.('[data-action="send-to-pi"]')) {
      sendToPi();
      return;
    }
    const item = e.target.closest?.('.annotation-item');
    if (e.target.closest?.('[data-action="retry-save"]')) {
      const note = unsavedNotes.find((a) => a.id === item?.dataset.annotationId);
      if (note && !note.isSaving) void saveNote(note);
      return;
    }
    if (item) {
      const anchorId = item.dataset.anchorId || '';
      if (anchorId.indexOf('artifact-') === 0 && onSelectArtifact) {
        onSelectArtifact(anchorId.slice('artifact-'.length));
      }
      showAnnotation(annotations.find((a) => a.id === item.dataset.annotationId));
    }
  }

  async function showAnnotation(annotation) {
    if (!annotation) return;
    const { anchorId, original } = annotation;
    const entryEl = document.getElementById(anchorId);
    const isInChat = entryEl && squash(entryEl.textContent).includes(squash(original));
    const lineEl =
      !isInChat && anchorId.startsWith('entry-')
        ? sessionRuntime.activity?.reveal(anchorId.slice('entry-'.length), { quote: original })
        : null;
    const anchor = lineEl || entryEl;
    if (!anchor) return;
    onShow?.();
    showInMiddle(anchor, { smooth: true });
    anchor.classList.add('annotation-flash');
    window.setTimeout(() => anchor.classList.remove('annotation-flash'), FLASH_DURATION_MS);
    if (!lineEl) return;
    await tick();
    reapply();
    sessionRuntime.activity?.panelElement
      ?.querySelector(`mark[data-annotation-id="${CSS.escape(annotation.id)}"]`)
      ?.scrollIntoView({ block: 'center' });
  }

  // Active scopes after filtering out any null DOM anchors the parent hasn't
  // resolved yet.
  const activeScopes = $derived((Array.isArray(scopes) ? scopes : []).filter(Boolean));

  // (Re)load + observe whenever the api or the resolved scopes change. Document
  // listeners attach once in onMount; the handlers read the reactive config, so
  // they no-op until a scope/api is present.
  const hasScopes = $derived(activeScopes.length > 0);
  $effect(() => {
    if (!api || !hasScopes) return;
    if (window.MutationObserver && !observer) {
      observer = new window.MutationObserver((records) => {
        // Timers and spinners redraw their text many times a second.
        const isTicking = ({ target }) => target.closest?.('.activity-line, .preview-label');
        if (records.every(isTicking)) return;
        if (window.requestAnimationFrame) window.requestAnimationFrame(reapply);
        else reapply();
      });
    }
    void refresh().then(restoreUnsaved);
  });
  $effect(() => {
    if (activeScopes.length) untrack(reapply);
  });

  onMount(() => {
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('selectionchange', onSelectionChange);
    document.addEventListener('keydown', onKeyDown);
    // Relocate the popover + note modal to <body> so their fixed positioning is
    // viewport-relative (the right sidebar uses transforms, which would otherwise
    // become their containing block). Svelte keeps patching them by reference.
    document.body.appendChild(popoverEl);
    document.body.appendChild(modalEl);

    listRootEl.addEventListener('click', onListClick);
    popoverEl.addEventListener('mousedown', (e) => e.preventDefault()); // keep selection alive on desktop
    popoverEl.addEventListener('click', (e) => {
      if (e.target.closest?.('[data-action="start-comment"]')) openNoteInput();
    });
    modalEl.addEventListener('click', (e) => {
      const action = e.target.closest?.('[data-action]')?.dataset.action;
      if (action === 'save-note') saveComment();
      else if (action === 'add-to-chat') addToChat();
      else if (action === 'cancel-note') closeNote();
    });

    sessionRuntime.annotations = { setAnnotations, reapply, refresh };

    return () => {
      disposed = true;
      observer?.disconnect();
      if (window.clearTimeout) window.clearTimeout(selectionTimer);
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('selectionchange', onSelectionChange);
      document.removeEventListener('keydown', onKeyDown);
      // eslint-disable-next-line svelte/no-dom-manipulating -- imperatively-created popover, not a Svelte-rendered node
      popoverEl?.remove();
      // eslint-disable-next-line svelte/no-dom-manipulating -- imperatively-created modal, not a Svelte-rendered node
      modalEl?.remove();
      sessionRuntime.annotations = null;
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG markup -->
<div id="annotation-list-host" class="annotation-list-host" bind:this={listRootEl}>
  {#if annotations.length === 0}
    <div class="annotation-empty">{t('annotation.empty')}</div>
  {:else}
    <div class="annotation-list">
      {#each annotations as a (a.id)}
        <div class="annotation-item" data-annotation-id={a.id} data-anchor-id={a.anchorId}>
          <button
            type="button"
            class="annotation-delete"
            data-action="delete"
            title={t('annotation.deleteNote')}>{@html icon(X, { size: 14 })}</button
          >
          {#if a.original}<div class="annotation-quote">{a.original}</div>{/if}
          {#if a.text}<div class="annotation-note">{a.text}</div>{/if}
          {#if unsavedNotes.includes(a)}
            {#if !a.isSaving}
              <div class="annotation-error" role="alert">
                {a.saveError || t('annotation.notSaved')}
                <button type="button" class="annotation-retry" data-action="retry-save"
                  >{t('machines.retry')}</button
                >
              </div>
            {/if}
          {:else if deleteErrors[a.id]}
            <div class="annotation-error" role="alert">{deleteErrors[a.id]}</div>
          {/if}
        </div>
      {/each}
    </div>
    <div class="annotation-footer">
      <button type="button" class="annotation-send" data-action="send-to-pi"
        >{t('annotation.sendNotesToPi', { count: annotations.length, noun: noteNoun })}</button
      >
    </div>
  {/if}
</div>

<div
  class="annotation-popover"
  bind:this={popoverEl}
  hidden={!popoverVisible}
  style:top={`${popoverTop}px`}
  style:left={`${popoverLeft}px`}
  style:position="fixed"
>
  <button type="button" class="annotation-pop-btn" data-action="start-comment"
    >{t('annotation.comment')}</button
  >
</div>

<div class="annotation-note-modal" bind:this={modalEl} hidden={!modalOpen}>
  <div class="annotation-note-backdrop" data-action="cancel-note"></div>
  <div
    class="annotation-note-card"
    role="dialog"
    aria-modal="true"
    aria-label={t('annotation.addNote')}
  >
    <div class="annotation-note-quote">{modalQuote}</div>
    <textarea
      class="annotation-note-input"
      bind:this={noteInputEl}
      placeholder={t('annotation.addNotePlaceholder')}
      rows="3"
    ></textarea>
    <div class="annotation-note-actions">
      <button type="button" class="annotation-note-cancel" data-action="cancel-note"
        >{t('annotation.cancel')}</button
      >
      <button type="button" class="annotation-note-addchat" data-action="add-to-chat"
        >{t('annotation.addToChat')}</button
      >
      <button type="button" class="annotation-note-save" data-action="save-note"
        >{t('annotation.saveNote')}</button
      >
    </div>
  </div>
</div>
