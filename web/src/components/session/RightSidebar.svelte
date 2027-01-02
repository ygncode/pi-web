<script>
  import { flushSync, onMount, untrack } from 'svelte';
  import { icon, CircleHelp, Eye, Maximize2, Pencil, X } from '../../shared/icons.js';
  import { ariaShortcut, matchesAction, shortcutLabel } from '../../shared/keybindings.js';
  import { t } from '../../shared/i18n.js';
  import ArtifactPanel from './ArtifactPanel.svelte';
  import PreviewPanel from './PreviewPanel.svelte';
  import ProjectFiles from './ProjectFiles.svelte';
  import StepsPanel from './StepsPanel.svelte';
  import AnnotationLayer from './AnnotationLayer.svelte';
  import ScratchpadPreview from './ScratchpadPreview.svelte';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { hasMarks } from './notes-merge.js';
  import { createScratchpadController } from './right-sidebar-scratchpad.js';
  import { machineGeneration } from '../../shared/machine-generation.svelte.js';
  import { loadJSON, saveJSON } from '../../shared/storage.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { createAppEvents } from '../../shared/app-events.js';
  import { previewAvailable, previewPanel } from '../../session/preview/preview-panel.svelte.js';
  import {
    loadSidebarCollapsed,
    setSidebarCollapsed,
    syncTreeToggle,
  } from '../../session/ui/sidebar.js';

  let {
    sessionId = '',
    scratchpad = '',
    projectPath = '',
    annotationConfig = {},
    activity = null,
    onAskPi = () => {},
  } = $props();
  // During teardown the prop already holds the next session's project.
  const notesProject = untrack(() => projectPath);
  const machineId = viewMachine();
  const generation = untrack(() => machineGeneration(machineId));

  const RIGHT_SIDEBAR_COLLAPSED_KEY = 'pi-web:v1:right-sidebar-collapsed';
  const RIGHT_SIDEBAR_WIDTH_KEY = 'pi-web:v1:right-sidebar-width';
  const RIGHT_SIDEBAR_TAB_KEY = 'pi-web:v1:right-sidebar-tab';
  // The size of an app or a page shown here, which leaves the chat MIN_CONTENT_WIDTH.
  const WIDE_WIDTH_KEY = 'pi-web:v1:right-sidebar-wide-width';
  // With less room than this, the project list hides while a wide tab is open.
  const MIN_WIDE_WIDTH = 480;
  const MIN_CONTENT_WIDTH = 320;
  const RESIZERS_WIDTH = 12; // two of --sidebar-resizer-width
  const DEFAULT_WIDTH_PX = 320; // double-click reset width
  const TAB_PANES = ['steps', 'scratchpad', 'notes', 'artifacts', 'files', 'preview'];
  const NARROW_QUERY = '(max-width: 900px)';

  function readInitialTab() {
    try {
      const stored = globalThis.localStorage?.getItem(RIGHT_SIDEBAR_TAB_KEY);
      if (stored && TAB_PANES.includes(stored)) return stored;
    } catch {}
    return 'scratchpad';
  }

  // The active tab is component-local state bound straight into the markup. The
  // collapse/expand state lives on <body> (it shifts the whole page layout) and
  // callers/tests expect it to react synchronously, so it stays imperative below.
  let chosenTab = $state(readInitialTab());
  let sidebarShown = $state(!isCollapsed());
  const hasStepsTab = $derived(Boolean(activity?.enabled) && !activity.isNarrow);
  const hasPreviewTab = $derived(previewAvailable(machineId) && !activity?.isNarrow);
  const activeTab = $derived(
    (chosenTab === 'steps' && !hasStepsTab) || (chosenTab === 'preview' && !hasPreviewTab)
      ? 'scratchpad'
      : chosenTab,
  );
  let artifactWantsRoom = $state(false);
  const isWideTab = $derived(
    activeTab === 'preview' || (activeTab === 'artifacts' && artifactWantsRoom),
  );
  $effect(() => {
    document
      .getElementById('toggle-right-sidebar-btn')
      ?.setAttribute('aria-expanded', String(sidebarShown));
  });
  const previewShown = $derived(activeTab === 'preview' && sidebarShown);
  // The app is loaded when it is first looked at, and then stays.
  let previewSeen = $state(false);
  $effect(() => {
    if (previewShown) previewSeen = true;
  });
  // What a line in the chat replaced when it opened the steps.
  let beforeSteps = null;

  function activateTab(pane) {
    if (!TAB_PANES.includes(pane)) return;
    beforeSteps = null;
    chosenTab = pane;
    noteStepsVisibility();
    try {
      globalThis.localStorage?.setItem(RIGHT_SIDEBAR_TAB_KEY, pane);
    } catch {}
  }

  // A copy for the preview and the notices: the text itself is what the textarea holds.
  let notes = $state(untrack(() => scratchpad));
  // The marks are in the notes, so the notice is also there after a reload and in
  // another window, until the user has removed them.
  const notesHaveConflict = $derived(hasMarks(notes));
  // Text that arrives from elsewhere must not take the textarea away from the user.
  let notesEditing = $state(false);
  const notesPreviewed = $derived(!notesEditing && notes.trim() !== '');

  function setNotesEditing(editing) {
    const textarea = document.getElementById('scratchpad-textarea');
    const shown = () => (notesPreviewed ? document.getElementById('scratchpad-preview') : textarea);
    const scrollable = (el) => el.scrollHeight - el.clientHeight;
    const from = shown();
    const position = from.scrollTop / Math.max(1, scrollable(from));
    // Now, because a phone opens its keyboard only for a focus during the tap.
    flushSync(() => (notesEditing = editing));
    const to = shown();
    // The button keeps the focus when it was pressed; Safari does not focus a clicked one.
    if (editing || document.activeElement?.id !== 'scratchpad-mode') {
      to.focus({ preventScroll: true });
    }
    to.scrollTop = position * scrollable(to);
  }

  function onScratchpadKey(event) {
    // Escape also ends what an input method is composing; Safari says so only with 229.
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
    const { target } = event;
    if (event.key === 'Escape' && target.id === 'scratchpad-textarea') {
      if (notes.trim()) setNotesEditing(false);
      else target.blur();
    } else if (
      activeTab === 'scratchpad' &&
      notesPreviewed &&
      !(event.metaKey || event.ctrlKey || event.altKey) &&
      matchesAction('edit-notes', event)
    ) {
      setNotesEditing(true);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  // Like typing that character, so it is merged and saved in the same way.
  function toggleTask(text, { at, mark }) {
    const textarea = document.getElementById('scratchpad-textarea');
    if (textarea.value !== text) return false;
    textarea.setRangeText(mark, at, at + 1, 'preserve');
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }

  // Texts that an older page or pi-web-ctl overwrote. The user has seen those up to
  // `seenReplaced`, on this device.
  const seenReplacedKey = `pi-web:v1:notes-replaced-seen:${JSON.stringify([machineId, notesProject])}`;
  let lastReplaced = $state(0);
  let seenReplaced = $state(loadJSON(seenReplacedKey, 0));
  let replacedTexts = $state(null);
  let replacedError = $state(false);
  let fetchReplaced = async () => [];
  async function showReplaced() {
    replacedError = false;
    try {
      const texts = await fetchReplaced();
      const unseen = texts.filter(({ id }) => id > seenReplaced);
      replacedTexts = unseen.length ? unseen : texts;
    } catch {
      replacedError = true;
    }
  }
  function closeReplaced() {
    seenReplaced = lastReplaced;
    replacedTexts = null;
    saveJSON(seenReplacedKey, seenReplaced);
  }

  // Assigned in onMount once the scratchpad controller exists; the visibility
  // helpers below call it when un-collapsing the sidebar.
  let loadScratchpad = () => {};

  function isCollapsed() {
    return document.body.classList.contains('right-sidebar-collapsed');
  }
  function setCollapsed(collapsed) {
    document.body.classList.toggle('right-sidebar-collapsed', collapsed);
    sidebarShown = !collapsed;
    try {
      globalThis.localStorage?.setItem(RIGHT_SIDEBAR_COLLAPSED_KEY, String(collapsed));
    } catch {}
    noteStepsVisibility();
  }
  function setExpanded(expanded) {
    document.body.classList.toggle('right-sidebar-expanded', expanded);
  }
  function toggleSidebar() {
    if (isCollapsed()) {
      setCollapsed(false);
      loadScratchpad();
    } else {
      collapseSidebar();
    }
  }
  function openSidebar() {
    if (isCollapsed()) {
      setCollapsed(false);
      loadScratchpad();
    }
  }
  function collapseSidebar() {
    setExpanded(false);
    setCollapsed(true);
    if (beforeSteps) activateTab(beforeSteps.tab);
  }

  // As a sheet, the steps do not depend on the sidebar.
  function noteStepsVisibility() {
    if (activity && !activity.isNarrow) {
      activity.isOpen = activity.enabled && chosenTab === 'steps' && !isCollapsed();
    }
  }
  function showSteps() {
    const before = beforeSteps || { tab: chosenTab, wasCollapsed: isCollapsed() };
    const wasShown = chosenTab === 'steps' && !isCollapsed();
    openSidebar();
    if (wasShown) return;
    activateTab('steps');
    if (before.tab !== 'steps') beforeSteps = before;
  }
  function hideSteps() {
    if (beforeSteps && !beforeSteps.wasCollapsed) activateTab(beforeSteps.tab);
    else collapseSidebar();
  }

  $effect(() => {
    activity?.enabled;
    untrack(noteStepsVisibility);
  });

  onMount(() => {
    if (!activity || !window.matchMedia) return undefined;
    const query = window.matchMedia(NARROW_QUERY);
    const applyWidth = () => {
      const wasOpen = activity.isOpen;
      activity.isNarrow = query.matches;
      if (!wasOpen) return;
      if (query.matches) collapseSidebar();
      else showSteps();
    };
    activity.isNarrow = query.matches;
    noteStepsVisibility();
    query.addEventListener?.('change', applyWidth);
    return () => query.removeEventListener?.('change', applyWidth);
  });

  // Turning an iPad moves the preview between the sidebar and its sheet.
  let wasNarrow = untrack(() => activity?.isNarrow);
  $effect(() => {
    const isNarrow = activity?.isNarrow;
    untrack(() => {
      if (isNarrow === wasNarrow) return;
      wasNarrow = isNarrow;
      if (isNarrow && chosenTab === 'preview' && sidebarShown) {
        collapseSidebar();
        previewPanel.sheetOpen = true;
      } else if (!isNarrow && previewPanel.sheetOpen) {
        previewPanel.sheetOpen = false;
        openSidebar();
        activateTab('preview');
      }
    });
  });

  $effect(() => {
    if (!sidebarShown || !isWideTab) return undefined;
    let hidesList = false;
    const makeRoom = () => {
      const list = document.getElementById('sidebar')?.getBoundingClientRect().width || 0;
      const room = window.innerWidth - list - RESIZERS_WIDTH - MIN_CONTENT_WIDTH;
      if (!list || room >= MIN_WIDE_WIDTH) return;
      // Not saved, so that the list comes back.
      hidesList = true;
      setSidebarCollapsed(true);
      syncTreeToggle();
    };
    document.body.classList.add('right-sidebar-wide');
    makeRoom();
    window.addEventListener('resize', makeRoom);
    return () => {
      document.body.classList.remove('right-sidebar-wide');
      window.removeEventListener('resize', makeRoom);
      if (!hidesList) return;
      setSidebarCollapsed(loadSidebarCollapsed());
      syncTreeToggle();
    };
  });

  function toggleExpanded() {
    if (document.body.classList.contains('right-sidebar-expanded')) {
      setExpanded(false);
    } else {
      if (isCollapsed()) setCollapsed(false);
      setExpanded(true);
      loadScratchpad();
    }
  }

  onMount(() => {
    const documentImpl = document;
    const windowImpl = window;
    const storage = globalThis.localStorage;

    sidebarShown = !isCollapsed();
    const sidebar = documentImpl.getElementById('right-sidebar');
    const resizer = documentImpl.getElementById('right-sidebar-resizer');
    const textarea = documentImpl.getElementById('scratchpad-textarea');
    const statusEl = documentImpl.getElementById('scratchpad-status');
    const toggleBtn = documentImpl.getElementById('toggle-right-sidebar-btn');
    const backdrop = documentImpl.getElementById('right-sidebar-backdrop');
    const cleanups = [];

    // The toggle button lives in <SessionHeader>; the backdrop is a
    // non-interactive overlay — both are wired by id to avoid an a11y lint on a
    // click handler attached to a static element.
    if (toggleBtn) {
      toggleBtn.addEventListener('click', toggleSidebar);
      cleanups.push(() => toggleBtn.removeEventListener('click', toggleSidebar));
    }
    if (backdrop) {
      backdrop.addEventListener('click', collapseSidebar);
      cleanups.push(() => backdrop.removeEventListener('click', collapseSidebar));
    }

    sessionRuntime.rightSidebar = {
      toggle: toggleSidebar,
      open: openSidebar,
      collapse: collapseSidebar,
      showSteps,
      hideSteps,
      // A sidebar the user opened stays when the activity view is turned off.
      undoShowSteps: () => beforeSteps && hideSteps(),
      activateTab,
    };

    if (!sidebar) {
      return () => {
        for (const fn of cleanups) fn();
        sessionRuntime.rightSidebar = null;
      };
    }

    // Before the keys of the page, which listen on the document.
    sidebar.addEventListener('keydown', onScratchpadKey);
    cleanups.push(() => sidebar.removeEventListener('keydown', onScratchpadKey));

    // ── Scratchpad load/save ─────────────────────────────────────────────────
    const scratchpadController = createScratchpadController({
      projectPath: notesProject,
      machineId,
      textarea,
      statusEl,
      fetchImpl: fetch,
      isCurrent: () => machineGeneration(machineId) === generation,
      onTextChange: (text) => (notes = text),
      onReplaced: (id) => (lastReplaced = id),
    });
    fetchReplaced = scratchpadController.fetchReplaced;
    loadScratchpad = scratchpadController.load;
    if (textarea) cleanups.push(scratchpadController.bind());
    const scratchpadEvents = createAppEvents({
      event: 'scratchpad',
      machineId,
      onEvent: (payload) => {
        if (!payload || payload.project !== notesProject) return;
        if (payload.lastReplaced !== undefined) lastReplaced = payload.lastReplaced;
        scratchpadController.applyRemote(payload.content ?? '', payload.version);
      },
    });
    try {
      scratchpadEvents.connect();
      cleanups.push(() => scratchpadEvents.cleanup());
    } catch {}

    function getRightSidebarBounds() {
      const rootStyles = windowImpl.getComputedStyle(documentImpl.documentElement);
      const minWidth = parseFloat(rootStyles.getPropertyValue('--right-sidebar-min-width')) || 240;
      const maxWidth = parseFloat(rootStyles.getPropertyValue('--right-sidebar-max-width')) || 640;
      const viewportMaxWidth = windowImpl.innerWidth - MIN_CONTENT_WIDTH;
      return { minWidth, maxWidth: Math.max(minWidth, Math.min(maxWidth, viewportMaxWidth)) };
    }
    function clampWidth(width) {
      const { minWidth, maxWidth } = getRightSidebarBounds();
      return Math.max(minWidth, Math.min(maxWidth, width));
    }
    const isWide = () => documentImpl.body.classList.contains('right-sidebar-wide');
    // CSS keeps a wide tab within the room there is.
    function applyWideWidth(width) {
      documentImpl.documentElement.style.setProperty(
        '--right-sidebar-wide-flex',
        `0 1 ${Math.round(Math.max(MIN_WIDE_WIDTH, width))}px`,
      );
    }
    function applyWidth(width) {
      if (isWide()) return applyWideWidth(width);
      const clamped = Math.round(clampWidth(width));
      documentImpl.documentElement.style.setProperty('--right-sidebar-width', `${clamped}px`);
    }
    function loadWidth() {
      try {
        const raw = storage?.getItem(RIGHT_SIDEBAR_WIDTH_KEY);
        if (raw == null) return null;
        const w = Number(raw);
        return Number.isFinite(w) ? w : null;
      } catch {
        return null;
      }
    }
    function saveWidth(width) {
      try {
        if (isWide()) storage?.setItem(WIDE_WIDTH_KEY, String(Math.round(width)));
        else storage?.setItem(RIGHT_SIDEBAR_WIDTH_KEY, String(Math.round(clampWidth(width))));
      } catch {}
    }

    // ── Resize (drag left edge) ──────────────────────────────────────────────
    if (resizer) {
      const savedWidth0 = loadWidth();
      if (savedWidth0 !== null) applyWidth(savedWidth0);

      let cleanupDrag = null;

      const stopDrag = (pointerId) => {
        if (cleanupDrag) {
          cleanupDrag(pointerId);
          cleanupDrag = null;
        }
      };

      const onPointerDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = sidebar.getBoundingClientRect().width;
        documentImpl.body.classList.add('right-sidebar-resizing');
        resizer.setPointerCapture?.(e.pointerId);

        const onPointerMove = (ev) => {
          applyWidth(startWidth + (startX - ev.clientX));
        };
        const onPointerUp = (ev) => stopDrag(ev.pointerId);
        const onPointerCancel = (ev) => stopDrag(ev.pointerId);

        cleanupDrag = (ptrId) => {
          // Before the class goes: without it, the last step would be animated.
          saveWidth(sidebar.getBoundingClientRect().width);
          documentImpl.body.classList.remove('right-sidebar-resizing');
          resizer.releasePointerCapture?.(ptrId);
          windowImpl.removeEventListener('pointermove', onPointerMove);
          windowImpl.removeEventListener('pointerup', onPointerUp);
          windowImpl.removeEventListener('pointercancel', onPointerCancel);
        };

        windowImpl.addEventListener('pointermove', onPointerMove);
        windowImpl.addEventListener('pointerup', onPointerUp);
        windowImpl.addEventListener('pointercancel', onPointerCancel);
      };
      resizer.addEventListener('pointerdown', onPointerDown);
      cleanups.push(() => resizer.removeEventListener('pointerdown', onPointerDown));

      const onDblClick = () => {
        if (isWide()) {
          documentImpl.documentElement.style.removeProperty('--right-sidebar-wide-flex');
          storage?.removeItem(WIDE_WIDTH_KEY);
          return;
        }
        applyWidth(DEFAULT_WIDTH_PX);
        saveWidth(DEFAULT_WIDTH_PX);
      };
      resizer.addEventListener('dblclick', onDblClick);
      cleanups.push(() => resizer.removeEventListener('dblclick', onDblClick));

      const onWindowResize = () => {
        if (isWide()) return;
        applyWidth(sidebar.getBoundingClientRect().width);
      };
      windowImpl.addEventListener('resize', onWindowResize);
      cleanups.push(() => windowImpl.removeEventListener('resize', onWindowResize));
    }

    // Bootstrap path: scratchpad arrives in the prop and is server-rendered into
    // the textarea, so adopt it as the baseline. SPA-nav path: the prop is empty
    // (loadSessionPageState skips the scratchpad fetch to keep it off the
    // critical path), so fetch it here instead.
    const savedWidth = loadWidth();
    if (savedWidth !== null) applyWidth(savedWidth);
    const wideWidth = Number(storage?.getItem(WIDE_WIDTH_KEY));
    if (wideWidth > 0) applyWideWidth(wideWidth);
    if (textarea && !textarea.value && notesProject) {
      scratchpadController.load();
    } else {
      scratchpadController.adoptCurrentValue();
      // For the version, and whether something was replaced.
      if (notesProject) scratchpadController.load();
    }

    // ── Artifacts help (?) modal ─────────────────────────────────────────────
    // Shown only on the Artifacts tab via CSS; toggled by the help button.
    const helpBtn = documentImpl.getElementById('artifact-help-btn');
    const helpModal = documentImpl.getElementById('artifact-help-modal');
    if (helpBtn && helpModal) {
      const hideHelp = () => {
        helpModal.hidden = true;
      };
      const onHelpBtn = () => {
        helpModal.hidden = false;
      };
      const onHelpModal = (e) => {
        if (e.target.closest('[data-action="close-artifact-help"]')) hideHelp();
      };
      const onHelpKeydown = (e) => {
        if (e.key === 'Escape' && !helpModal.hidden) hideHelp();
      };
      helpBtn.addEventListener('click', onHelpBtn);
      helpModal.addEventListener('click', onHelpModal);
      windowImpl.addEventListener('keydown', onHelpKeydown);
      cleanups.push(() => {
        helpBtn.removeEventListener('click', onHelpBtn);
        helpModal.removeEventListener('click', onHelpModal);
        windowImpl.removeEventListener('keydown', onHelpKeydown);
      });
    }

    return () => {
      for (const fn of cleanups) fn();
      sessionRuntime.rightSidebar = null;
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<div
  id="right-sidebar-resizer"
  class="right-sidebar-resizer"
  role="separator"
  aria-orientation="vertical"
  aria-label={t('sidebar.resizeScratchpad')}
></div>
<aside id="right-sidebar" class="right-sidebar" data-active-tab={activeTab}>
  <div class="right-sidebar-header">
    <div class="right-sidebar-tabs" role="tablist">
      {#if sessionId}<button
          type="button"
          id="right-tab-files"
          class="right-sidebar-tab"
          class:active={activeTab === 'files'}
          role="tab"
          data-pane="files"
          aria-selected={activeTab === 'files'}
          onclick={() => activateTab('files')}>{t('projectFiles.title')}</button
        >{/if}
      {#if hasPreviewTab}<button
          type="button"
          id="right-tab-preview"
          class="right-sidebar-tab"
          class:active={activeTab === 'preview'}
          role="tab"
          data-pane="preview"
          aria-selected={activeTab === 'preview'}
          onclick={() => activateTab('preview')}>{t('previews.title')}</button
        >{/if}
      {#if hasStepsTab}<button
          type="button"
          id="right-tab-steps"
          class="right-sidebar-tab"
          class:active={activeTab === 'steps'}
          role="tab"
          data-pane="steps"
          aria-selected={activeTab === 'steps'}
          onclick={() => activateTab('steps')}>{t('activity.stepsTitle')}</button
        >{/if}
      <button
        type="button"
        id="right-tab-scratchpad"
        class="right-sidebar-tab"
        class:active={activeTab === 'scratchpad'}
        role="tab"
        data-pane="scratchpad"
        aria-selected={activeTab === 'scratchpad'}
        onclick={() => activateTab('scratchpad')}>{t('sidebar.scratchpad')}</button
      >
      <button
        type="button"
        id="right-tab-notes"
        class="right-sidebar-tab"
        class:active={activeTab === 'notes'}
        role="tab"
        data-pane="notes"
        aria-selected={activeTab === 'notes'}
        onclick={() => activateTab('notes')}
        >{t('sidebar.annotations')}<span
          id="annotation-tab-count"
          class="right-sidebar-tab-count"
          hidden>0</span
        ></button
      >
      <button
        type="button"
        id="right-tab-artifacts"
        class="right-sidebar-tab"
        class:active={activeTab === 'artifacts'}
        role="tab"
        data-pane="artifacts"
        aria-selected={activeTab === 'artifacts'}
        onclick={() => activateTab('artifacts')}
        >{t('sidebar.artifacts')}<span
          id="artifact-tab-count"
          class="right-sidebar-tab-count"
          hidden>0</span
        ></button
      >
    </div>
    <div class="right-sidebar-actions">
      <button
        id="expand-right-sidebar"
        class="right-sidebar-btn"
        title={t('sidebar.expandPanel')}
        onclick={toggleExpanded}>{@html icon(Maximize2, { size: 14 })}</button
      >
      <button
        id="close-right-sidebar"
        class="right-sidebar-btn"
        title={`${t('sidebar.hidePanel')} (${shortcutLabel('toggle-scratchpad')})`}
        onclick={collapseSidebar}>{@html icon(X, { size: 15 })}</button
      >
    </div>
  </div>
  <div class="right-sidebar-content">
    {#if sessionId && activeTab === 'files'}
      <div class="right-sidebar-pane active" role="tabpanel" aria-labelledby="right-tab-files">
        {#key sessionId}
          <ProjectFiles {sessionId} active={sidebarShown} />
        {/key}
      </div>
    {/if}
    {#if hasPreviewTab && previewSeen}<div
        id="right-pane-preview"
        class="right-sidebar-pane"
        class:active={activeTab === 'preview'}
        role="tabpanel"
        aria-labelledby="right-tab-preview"
        hidden={activeTab !== 'preview'}
      >
        <PreviewPanel {sessionId} active={previewShown} onAsk={onAskPi} />
      </div>{/if}
    {#if hasStepsTab}<div
        id="right-pane-steps"
        class="right-sidebar-pane"
        class:active={activeTab === 'steps'}
        role="tabpanel"
        aria-labelledby="right-tab-steps"
        hidden={activeTab !== 'steps'}
      >
        {#if activity.isOpen}<StepsPanel {activity} />{/if}
      </div>{/if}
    <div
      id="right-pane-scratchpad"
      class="right-sidebar-pane"
      class:active={activeTab === 'scratchpad'}
      role="tabpanel"
      aria-labelledby="right-tab-scratchpad"
      hidden={activeTab !== 'scratchpad'}
    >
      <div class="scratchpad-conflict" role="status" hidden={!notesHaveConflict}>
        {notesHaveConflict ? t('scratchpad.conflict') : ''}
      </div>
      {#if lastReplaced > seenReplaced}
        <div class="scratchpad-conflict scratchpad-replaced" role="status">
          {t('scratchpad.replaced')}
          {#if replacedError}{t('scratchpad.replacedFailed')}{/if}
          {#each replacedTexts || [] as { id, content, replacedAt } (id)}
            <div class="scratchpad-replaced-time">{new Date(replacedAt).toLocaleString()}</div>
            <pre class="scratchpad-replaced-text" tabindex="0">{content}</pre>
          {/each}
          <div class="scratchpad-replaced-actions">
            {#if !replacedTexts}
              <button type="button" class="annotation-retry" onclick={showReplaced}
                >{t('scratchpad.showReplaced')}</button
              >
            {/if}
            <button type="button" class="annotation-retry" onclick={closeReplaced}
              >{t('common.close')}</button
            >
          </div>
        </div>
      {/if}
      {#if notesPreviewed}
        <ScratchpadPreview text={notes} onToggleTask={toggleTask} />
      {/if}
      <textarea
        id="scratchpad-textarea"
        class="scratchpad-textarea"
        hidden={notesPreviewed}
        onfocus={() => (notesEditing = true)}
        onblur={({ target }) => {
          // Not when only another window came to the front.
          if (document.activeElement !== target) notesEditing &&= notes.trim() !== '';
        }}
        placeholder={t('sidebar.scratchpadPlaceholder')}>{scratchpad}</textarea
      >
    </div>
    <div
      id="right-pane-artifacts"
      class="right-sidebar-pane"
      class:active={activeTab === 'artifacts'}
      role="tabpanel"
      aria-labelledby="right-tab-artifacts"
      hidden={activeTab !== 'artifacts'}
    >
      <button
        id="artifact-help-btn"
        class="right-sidebar-btn artifact-help-btn"
        title={t('sidebar.howArtifactsWork')}
        aria-label={t('sidebar.howArtifactsWork')}>{@html icon(CircleHelp, { size: 15 })}</button
      >
      <ArtifactPanel {sessionId} cwd={projectPath} onWantsRoom={() => (artifactWantsRoom = true)} />
    </div>
    <div
      id="right-pane-notes"
      class="right-sidebar-pane"
      class:active={activeTab === 'notes'}
      role="tabpanel"
      aria-labelledby="right-tab-notes"
      hidden={activeTab !== 'notes'}
    >
      <AnnotationLayer {...annotationConfig} />
    </div>
  </div>
  <div class="right-sidebar-footer" hidden={activeTab === 'files'}>
    {#if activeTab === 'scratchpad' && notes.trim()}
      {@const label = notesPreviewed ? t('scratchpad.edit') : t('scratchpad.preview')}
      {@const key = notesPreviewed ? shortcutLabel('edit-notes') : 'Esc'}
      <button
        type="button"
        id="scratchpad-mode"
        class="scratchpad-mode"
        title={`${label} (${key})`}
        aria-keyshortcuts={notesPreviewed ? ariaShortcut('edit-notes') : 'Escape'}
        onclick={() => setNotesEditing(notesPreviewed)}
        >{@html icon(notesPreviewed ? Pencil : Eye, { size: 14 })}{label}<kbd aria-hidden="true"
          >{key}</kbd
        ></button
      >
    {/if}
    <!-- Its "Saved" must not seem to be about a note. -->
    <span
      id="scratchpad-status"
      class="scratchpad-status"
      style:visibility={activeTab === 'notes' ? 'hidden' : null}
      >{scratchpad ? t('common.saved') : ''}</span
    >
  </div>
</aside>
<div id="right-sidebar-backdrop" class="right-sidebar-backdrop"></div>
<div id="artifact-help-modal" class="artifact-help-modal" hidden>
  <div class="artifact-help-backdrop" data-action="close-artifact-help"></div>
  <div
    class="artifact-help-card"
    role="dialog"
    aria-modal="true"
    aria-labelledby="artifact-help-title"
  >
    <div class="artifact-help-header">
      <h3 id="artifact-help-title">{t('sidebar.howArtifactsWork')}</h3>
      <button
        class="artifact-help-close"
        data-action="close-artifact-help"
        aria-label={t('common.close')}>{@html icon(X, { size: 16 })}</button
      >
    </div>
    <div class="artifact-help-body">
      <p>{@html t('artifactHelp.intro')}</p>
      <p>{@html t('artifactHelp.viewing')}</p>
      <p>{@html t('artifactHelp.annotating')}</p>
      <p>{@html t('artifactHelp.upToDate')}</p>
      <p class="artifact-help-note">{t('artifactHelp.note')}</p>
    </div>
  </div>
</div>
