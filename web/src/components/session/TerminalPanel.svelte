<script>
  // Shells in the session's folder, below the chat, or in a full-screen sheet on
  // the mobile layout. They belong to the server: hiding this panel, leaving the
  // session or closing the page does not end them.
  import { onMount, tick, untrack } from 'svelte';
  import {
    icon,
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    ChevronDown,
    ClipboardPaste,
    Copy,
    Maximize2,
    Minimize2,
    Plus,
    Trash2,
    X,
  } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { createAppEvents } from '../../shared/app-events.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { copyToClipboard } from '../../shared/clipboard.js';
  import { showToast } from '../../shared/toast.js';
  import { MOBILE_MEDIA_QUERY } from '../../session/ui/sidebar.js';
  import {
    closeTerminalPanel,
    terminalPanel,
  } from '../../session/terminal/terminal-panel.svelte.js';
  import {
    endTerminal,
    listTerminals,
    startTerminal,
  } from '../../session/terminal/terminal-api.js';
  import { arrowKey, withModifiers } from '../../session/terminal/terminal-keys.js';
  import DiffMenu from './DiffMenu.svelte';
  import FullScreenSheet from './FullScreenSheet.svelte';
  import TerminalView, { lastTerminalSize } from './TerminalView.svelte';

  let { sessionId, cwd, machineId } = $props();

  const HEIGHT_KEY = 'pi-web:v1:terminal-height';
  // What stays for the chat: the message box and a few lines.
  const MIN_CHAT_HEIGHT = 240;
  const HEIGHT_STEP = 24;
  // Less than this is left beside an on-screen keyboard.
  const CROWDED_HEIGHT = 480;

  const mobileQuery = window.matchMedia?.(MOBILE_MEDIA_QUERY);
  // Not hover: some touch phones claim to have it (see open-focus.js).
  const isTouch = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  // The extra keys take 60px, or 104px in two rows.
  const DEFAULT_HEIGHT = isTouch ? 340 : 280;
  const MIN_HEIGHT = isTouch ? 240 : 140;
  let isMobile = $state(Boolean(mobileQuery?.matches));

  let all = $state([]);
  let selectedId = $state('');
  let loaded = $state(false);
  let starting = $state(false);
  let error = $state('');
  // How the selected terminal ended, while its last output is still shown.
  let ended = $state(null);
  let wantsFocus = $state(false);

  let view = $state(null);
  let panelEl = $state(null);
  let selected = $state('');
  let modifiers = $state({ ctrl: false, alt: false });
  // The latest output as text, which a phone can select.
  let asText = $state(null);

  const folderName = (dir) => dir.split(/[\\/]/).filter(Boolean).at(-1) || dir;
  const terminals = $derived(all.filter(({ dir }) => dir === cwd));
  // A terminal that ended leaves the list before its last output arrives here.
  let lastSelected = $state(null);
  const tabs = $derived(
    lastSelected?.id === selectedId && !terminals.some(({ id }) => id === selectedId)
      ? [...terminals, lastSelected].sort((a, b) => a.number - b.number)
      : terminals,
  );

  function select(terminal, { focus = true } = {}) {
    selectedId = terminal?.id || '';
    lastSelected = terminal ? { ...terminal } : null;
    ended = null;
    asText = null;
    selected = '';
    error = '';
    wantsFocus = focus && !isTouch;
  }

  async function refresh() {
    try {
      all = await listTerminals({ machineId });
      loaded = true;
    } catch (err) {
      if (err.code === 'off') closeTerminalPanel();
      throw err;
    }
  }

  async function open() {
    const { asked } = terminalPanel;
    terminalPanel.asked = false;
    wantsFocus = asked && !isTouch;
    error = '';
    try {
      await refresh();
    } catch (err) {
      error = err.message;
      return;
    }
    if (terminals.some(({ id }) => id === selectedId)) return;
    if (terminals.length) {
      select(terminals.at(-1), { focus: asked });
    } else {
      select(null);
      if (asked) await startNew();
    }
  }

  async function startNew() {
    if (starting) return;
    starting = true;
    error = '';
    try {
      const terminal = await startTerminal({ sessionId, ...lastTerminalSize() }, { machineId });
      if (!all.some(({ id }) => id === terminal.id)) all = [...all, terminal];
      select(terminal);
    } catch (err) {
      if (err.code === 'off') closeTerminalPanel();
      if (err.code === 'limit') await refresh().catch(() => {});
      error = startError(err);
    }
    starting = false;
  }

  function startError(err) {
    if (err.code === 'folder') return t('terminal.noFolder', { folder: cwd });
    if (err.code === 'limit') {
      const folders = [...new Set(all.map(({ dir }) => folderName(dir)))].join(', ');
      return t('terminal.limit', { count: all.length, folders });
    }
    return t('terminal.startFailed', { error: err.message });
  }

  function onEnd({ code, early, stopped }) {
    // Something the user has to read: why it failed, or that it is gone.
    if (early || (stopped && endingId !== selectedId)) {
      ended = { early, code };
      return;
    }
    leaveEnded();
  }

  function leaveEnded() {
    const others = terminals.filter(({ id }) => id !== selectedId);
    if (others.length) select(others.at(-1), { focus: true });
    else {
      select(null);
      closeTerminalPanel();
    }
  }

  let endingId = '';
  async function endSelected() {
    const { id, number } = lastSelected;
    const confirmed = await confirmDialog({
      title: t('terminal.endTitle', { number }),
      message: t('terminal.endMessage'),
      confirmLabel: t('terminal.end'),
      danger: true,
    });
    if (!confirmed) return;
    endingId = id;
    try {
      await endTerminal(id, { machineId });
    } catch (err) {
      showToast(t('terminal.endFailed', { error: err.message }), { duration: 5000 });
    }
  }

  function onType(data) {
    // A key such as an arrow, or an answer to the program, not a character.
    if (data.length > 1 && data.startsWith('\x1b')) return data;
    const typed = withModifiers(data, modifiers);
    modifiers = { ctrl: false, alt: false };
    return typed;
  }

  function pressKey(key) {
    const data = {
      esc: '\x1b',
      tab: '\t',
    }[key];
    const applicationMode = view.usesApplicationKeys();
    view.send(data ?? arrowKey(key, { ...modifiers, applicationMode }));
    modifiers = { ctrl: false, alt: false };
  }

  async function paste() {
    let text;
    try {
      text = await navigator.clipboard.readText();
    } catch {
      showToast(t('terminal.pasteBlocked'), { duration: 4000 });
      return;
    }
    if (text) view?.paste(text);
  }

  function addToChat(text) {
    window.dispatchEvent(new CustomEvent('pi-chat-attach-text', { detail: { original: text } }));
    if (isMobile) closeTerminalPanel();
    else if (terminalPanel.maximized) terminalPanel.maximized = false;
  }

  async function copyText(text) {
    if (await copyToClipboard(text)) showToast(t('common.copied'));
  }

  async function showAsText() {
    asText = view.text();
    selected = '';
    await tick();
    const element = panelText;
    element.scrollTop = element.scrollHeight;
  }
  let panelText = $state(null);

  // A tap on a button may clear the selection first, so an empty one is ignored
  // until the user touches the text again.
  function onTextSelection() {
    if (asText === null || !panelText) return;
    const selection = document.getSelection();
    const text = selection.toString();
    if (text && panelText.contains(selection.anchorNode)) selected = text;
  }

  // ── Height ──
  function readHeight() {
    try {
      return Number(localStorage.getItem(HEIGHT_KEY)) || DEFAULT_HEIGHT;
    } catch {
      return DEFAULT_HEIGHT;
    }
  }
  let height = $state(readHeight());
  function setHeight(next) {
    const room = panelEl.parentElement.clientHeight - MIN_CHAT_HEIGHT;
    height = Math.round(Math.max(MIN_HEIGHT, Math.min(next, room)));
    try {
      localStorage.setItem(HEIGHT_KEY, String(height));
    } catch {}
  }
  function startResize(event) {
    if (event.button !== 0) return;
    event.preventDefault();
    const handle = event.currentTarget;
    const startY = event.clientY;
    const startHeight = panelEl.offsetHeight;
    handle.setPointerCapture(event.pointerId);
    const onMove = (move) => setHeight(startHeight + startY - move.clientY);
    const onStop = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('lostpointercapture', onStop);
    };
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('lostpointercapture', onStop);
  }
  function resizeByKey(event) {
    const step = { ArrowUp: HEIGHT_STEP, ArrowDown: -HEIGHT_STEP }[event.key];
    if (!step) return;
    event.preventDefault();
    setHeight(panelEl.offsetHeight + step);
  }

  // What floats above the message box, such as a notice with a button, is above this panel too.
  let crowded = $state(false);
  $effect(() => {
    if (!panelEl) return;
    const root = document.documentElement;
    const column = panelEl.parentElement;
    const observer = new ResizeObserver(() => {
      if (!panelEl) return;
      root.style.setProperty('--pi-terminal-height', `${panelEl.offsetHeight}px`);
      crowded = column.clientHeight < CROWDED_HEIGHT;
    });
    observer.observe(panelEl);
    observer.observe(column);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--pi-terminal-height');
    };
  });

  $effect(() => {
    if (terminalPanel.open) untrack(open);
  });

  // A chat that shows its newest message keeps showing it when this panel takes
  // room from it or gives it back.
  onMount(() => {
    const chat = document.getElementById('content');
    if (!chat || !window.ResizeObserver) return;
    let chatHeight = chat.clientHeight;
    let panelHeight = 0;
    const observer = new ResizeObserver(() => {
      const wasAtBottom = chat.scrollHeight - chat.scrollTop - chatHeight < 80;
      const nextPanelHeight = panelEl?.offsetHeight || 0;
      if (nextPanelHeight !== panelHeight && wasAtBottom) chat.scrollTop = chat.scrollHeight;
      chatHeight = chat.clientHeight;
      panelHeight = nextPanelHeight;
    });
    observer.observe(chat);
    return () => observer.disconnect();
  });

  // The selected tab may be outside the row, which scrolls.
  let tabsEl = $state(null);
  $effect(() => {
    if (!tabs.some(({ id }) => id === selectedId)) return;
    tabsEl
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  });

  onMount(() => {
    const onLayout = () => (isMobile = mobileQuery.matches);
    mobileQuery?.addEventListener('change', onLayout);
    document.addEventListener('selectionchange', onTextSelection);
    const events = createAppEvents({
      event: 'terminals',
      machineId,
      onEvent: () => {
        if (terminalPanel.open) refresh().catch(() => {});
      },
    });
    events.connect();
    return () => {
      mobileQuery?.removeEventListener('change', onLayout);
      document.removeEventListener('selectionchange', onTextSelection);
      events.cleanup();
      // The next session's page comes up with its chat, not under a sheet.
      if (isMobile) closeTerminalPanel();
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#snippet key(label, onclick, { pressed, name } = {})}
  <button
    type="button"
    class="terminal-key"
    aria-label={name}
    aria-pressed={pressed}
    onmousedown={(event) => event.preventDefault()}
    {onclick}
    >{#if typeof label === 'string'}{label}{:else}{@html icon(label, { size: 18 })}{/if}</button
  >
{/snippet}

{#snippet body()}
  <div class="terminal-bar">
    <div class="terminal-tabs" role="tablist" aria-label={t('terminal.title')} bind:this={tabsEl}>
      {#each tabs as terminal (terminal.id)}
        <button
          type="button"
          role="tab"
          class="terminal-tab"
          class:active={terminal.id === selectedId}
          aria-selected={terminal.id === selectedId}
          onclick={() => {
            if (terminal.id !== selectedId) select(terminal);
            else if (!isTouch) view?.focus();
          }}>{t('terminal.tab', { number: terminal.number })}</button
        >
      {/each}
    </div>
    <button
      type="button"
      class="terminal-icon-button"
      aria-label={t('terminal.new')}
      title={t('terminal.new')}
      disabled={starting || !loaded}
      onclick={startNew}>{@html icon(Plus, { size: 16 })}</button
    >
    <div class="terminal-actions">
      {#if selected && !isTouch}
        <button type="button" class="terminal-action" onclick={() => addToChat(selected)}
          >{t('terminal.addToChat')}</button
        >
      {/if}
      {#if isMobile}
        {#if selectedId && !ended}
          <DiffMenu
            items={[{ label: t('terminal.end'), onSelect: endSelected }]}
            label={t('diff.more')}
          />
        {/if}
        <button
          type="button"
          class="terminal-icon-button"
          aria-label={t('common.close')}
          title={t('terminal.hide')}
          onclick={closeTerminalPanel}>{@html icon(X, { size: 18 })}</button
        >
      {:else}
        {#if selectedId && !ended}
          <button
            type="button"
            class="terminal-icon-button"
            aria-label={t('terminal.end')}
            title={t('terminal.end')}
            onclick={endSelected}>{@html icon(Trash2, { size: 16 })}</button
          >
        {/if}
        <button
          type="button"
          class="terminal-icon-button"
          aria-label={t(terminalPanel.maximized ? 'terminal.restore' : 'terminal.maximize')}
          title={t(terminalPanel.maximized ? 'terminal.restore' : 'terminal.maximize')}
          onclick={() => (terminalPanel.maximized = !terminalPanel.maximized)}
          >{@html icon(terminalPanel.maximized ? Minimize2 : Maximize2, { size: 16 })}</button
        >
        <button
          type="button"
          class="terminal-icon-button"
          aria-label={t('terminal.hide')}
          title={t('terminal.hide')}
          onclick={closeTerminalPanel}>{@html icon(ChevronDown, { size: 18 })}</button
        >
      {/if}
    </div>
  </div>

  {#if error}
    <div class="terminal-notice terminal-notice--error" role="alert">{error}</div>
  {/if}
  {#if ended}
    <div class="terminal-notice" role="status">
      <span
        >{ended.early
          ? t('terminal.endedEarly', { code: ended.code })
          : t('terminal.endedAway')}</span
      >
      <button type="button" class="terminal-action" onclick={startNew}>{t('terminal.new')}</button>
    </div>
  {/if}

  {#if selectedId}
    <div class="terminal-body" class:covered={asText !== null}>
      {#key selectedId}
        <TerminalView
          bind:this={view}
          id={selectedId}
          {machineId}
          focusOnOpen={wantsFocus}
          {onType}
          onSelection={(text) => (selected = text)}
          {onEnd}
        />
      {/key}
    </div>
    {#if asText !== null}
      <div class="terminal-notice">{t('terminal.selectHint')}</div>
      <pre
        class="terminal-text"
        bind:this={panelText}
        onpointerdown={() => (selected = '')}>{asText || t('terminal.noOutput')}</pre>
      <div class="terminal-text-actions">
        <button
          type="button"
          class="terminal-key"
          onclick={() => {
            asText = null;
            selected = '';
          }}>{t('common.back')}</button
        >
        <button
          type="button"
          class="terminal-key"
          disabled={!selected}
          onclick={() => copyText(selected)}>{t('terminal.copy')}</button
        >
        <button
          type="button"
          class="terminal-key"
          disabled={!selected}
          onclick={() => addToChat(selected)}>{t('terminal.addToChat')}</button
        >
      </div>
    {:else if isTouch && !ended}
      <div class="terminal-keys" role="group" aria-label={t('terminal.keys')}>
        <div class="terminal-keys-row">
          {@render key('Esc', () => pressKey('esc'))}
          {@render key('Tab', () => pressKey('tab'))}
          {@render key('Ctrl', () => (modifiers.ctrl = !modifiers.ctrl), {
            pressed: modifiers.ctrl,
          })}
          {@render key('Alt', () => (modifiers.alt = !modifiers.alt), { pressed: modifiers.alt })}
          {@render key(ArrowLeft, () => pressKey('left'), { name: t('terminal.left') })}
          {@render key(ArrowUp, () => pressKey('up'), { name: t('terminal.up') })}
          {@render key(ArrowDown, () => pressKey('down'), { name: t('terminal.down') })}
          {@render key(ArrowRight, () => pressKey('right'), { name: t('terminal.right') })}
          {@render key(Copy, showAsText, { name: t('terminal.copy') })}
          {@render key(ClipboardPaste, paste, { name: t('terminal.paste') })}
        </div>
      </div>
    {/if}
  {:else if loaded}
    <div class="terminal-empty">
      <p>{t('terminal.empty', { folder: folderName(cwd) })}</p>
      <button type="button" class="terminal-start" disabled={starting} onclick={startNew}
        >{t('terminal.new')}</button
      >
    </div>
  {:else if error}
    <div class="terminal-empty">
      <button
        type="button"
        class="terminal-start"
        onclick={() => {
          terminalPanel.asked = true;
          open();
        }}>{t('terminal.tryAgain')}</button
      >
    </div>
  {/if}
{/snippet}

{#if terminalPanel.open && !isMobile}
  <section
    id="terminal-panel"
    class="terminal-panel"
    class:maximized={terminalPanel.maximized}
    class:crowded
    style:height={terminalPanel.maximized ? undefined : `${height}px`}
    aria-label={t('terminal.title')}
    bind:this={panelEl}
  >
    {#if !terminalPanel.maximized}
      <div
        class="terminal-resizer"
        role="separator"
        aria-orientation="horizontal"
        aria-label={t('terminal.resize')}
        aria-valuenow={height}
        aria-valuemin={MIN_HEIGHT}
        tabindex="0"
        onpointerdown={startResize}
        onkeydown={resizeByKey}
        ondblclick={() => setHeight(DEFAULT_HEIGHT)}
      ></div>
    {/if}
    {@render body()}
  </section>
{/if}
<FullScreenSheet
  bind:open={
    () => terminalPanel.open && isMobile,
    (value) => {
      if (!value && isMobile) closeTerminalPanel();
    }
  }
  title={t('terminal.title')}
  showHeader={false}
  panelClass="terminal-sheet-panel"
  bodyClass="terminal-sheet-body"
>
  {@render body()}
</FullScreenSheet>
