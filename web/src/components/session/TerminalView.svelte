<script module>
  // A new terminal starts with the size of the last one, so that its first lines
  // do not have to be wrapped again.
  let lastSize = { cols: 80, rows: 24 };
  export const lastTerminalSize = () => lastSize;
</script>

<script>
  // One running terminal on screen. The parent rebuilds it for another terminal.
  import { onMount, untrack } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { matchesAction } from '../../shared/keybindings.js';
  import { copyToClipboard } from '../../shared/clipboard.js';
  import { listTerminals } from '../../session/terminal/terminal-api.js';
  import { connectTerminal } from '../../session/terminal/terminal-connection.js';
  import { terminalAppearance } from '../../session/terminal/terminal-theme.js';
  import { recentText } from '../../session/terminal/terminal-text.js';

  let {
    id: idProp,
    machineId,
    focusOnOpen = false,
    // What a typed character becomes, for the Ctrl and Alt keys on screen.
    onType = (data) => data,
    onSelection = () => {},
    // ({ code, early, stopped }): the shell ended by itself, failed to start, or
    // was stopped from outside.
    onEnd = () => {},
  } = $props();
  const id = untrack(() => idProp);

  let screenEl = $state(null);
  let phase = $state('loading'); // loading, failed, open, lost, ended
  let otherSize = $state(false);
  let term = null;
  let connection = null;
  let dispose = () => {};

  const isMac = /mac|iphone|ipad/i.test(navigator.platform || '');

  export const focus = () => term?.focus();
  export const selection = () => term?.getSelection() || '';
  export const text = () => (term ? recentText(term) : '');
  export const paste = (value) => term?.paste(value);
  export const usesApplicationKeys = () => Boolean(term?.modes.applicationCursorKeysMode);
  export function send(data) {
    connection?.send(data);
    term?.scrollToBottom();
  }

  // Copy and paste as in other terminals: Ctrl+C copies only a selection, and
  // interrupts the program otherwise. ⌘C and ⌘V need nothing.
  function onKey(event) {
    if (matchesAction('toggle-terminal', event)) return false; // For the page.
    if (event.type !== 'keydown' || isMac || !event.ctrlKey || event.altKey) return true;
    const key = event.key.toLowerCase();
    if (key === 'v') return false; // The browser pastes.
    if (key !== 'c' || !(event.shiftKey || term.hasSelection())) return true;
    event.preventDefault();
    event.stopPropagation();
    if (term.hasSelection()) copyToClipboard(term.getSelection()).then(() => term?.focus());
    term.clearSelection();
    return false;
  }

  // xterm.js 6 has no touch scrolling. A full-screen program gets wheel events.
  function scrollByTouch(element) {
    let lastY = null;
    let rest = 0;
    const onStart = (event) => {
      lastY = event.touches.length === 1 ? event.touches[0].clientY : null;
      rest = 0;
    };
    const onMove = (event) => {
      if (lastY === null || !term) return;
      event.preventDefault();
      const { clientX, clientY } = event.touches[0];
      const rowHeight = element.querySelector('.xterm-screen').clientHeight / term.rows;
      rest += (lastY - clientY) / rowHeight;
      lastY = clientY;
      const lines = Math.trunc(rest);
      if (!lines) return;
      rest -= lines;
      if (term.buffer.active.type === 'normal' && term.modes.mouseTrackingMode === 'none') {
        term.scrollLines(lines);
        return;
      }
      for (let i = 0; i < Math.abs(lines); i++) {
        term.element.querySelector('.xterm-screen').dispatchEvent(
          new WheelEvent('wheel', {
            deltaY: Math.sign(lines),
            deltaMode: 1,
            bubbles: true,
            cancelable: true,
            clientX,
            clientY,
          }),
        );
      }
    };
    element.addEventListener('touchstart', onStart, { passive: true });
    element.addEventListener('touchmove', onMove, { passive: false });
    return () => {
      element.removeEventListener('touchstart', onStart);
      element.removeEventListener('touchmove', onMove);
    };
  }

  // Programs ask the terminal questions. Only one window may answer, and never
  // to a question in replayed output, or the answer appears as typed text.
  function answerOnlyWhen(mayAnswer) {
    const swallow = () => !mayAnswer();
    const { parser } = term;
    for (const query of [
      { final: 'c' },
      { prefix: '>', final: 'c' },
      { final: 'n' },
      { prefix: '?', final: 'n' },
      { intermediates: '$', final: 'p' },
      { prefix: '?', intermediates: '$', final: 'p' },
    ]) {
      parser.registerCsiHandler(query, swallow);
    }
    parser.registerDcsHandler({ intermediates: '$', final: 'q' }, swallow);
    for (const color of [4, 10, 11, 12]) {
      parser.registerOscHandler(color, (data) => data.includes('?') && swallow());
    }
  }

  function start({ Terminal, FitAddon }) {
    const cleanups = [];
    let active = false;
    let replaying = true;

    term = new Terminal({
      ...lastSize,
      ...terminalAppearance(),
      scrollback: 5000,
      cursorBlink: true,
      // Colors that programs choose were made for a dark or a light background.
      minimumContrastRatio: 4.5,
      linkHandler: {
        activate: async (_event, uri) => {
          const open = await confirmDialog({
            title: t('terminal.openLinkTitle'),
            message: uri,
            confirmLabel: t('terminal.openLink'),
          });
          if (open) window.open(uri, '_blank', 'noopener,noreferrer');
        },
      },
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(screenEl);
    term.textarea.setAttribute('aria-label', t('terminal.title'));
    term.attachCustomKeyEventHandler(onKey);
    term.onSelectionChange(() => onSelection(term.getSelection()));
    answerOnlyWhen(() => active && !replaying);
    cleanups.push(scrollByTouch(screenEl));

    const size = () => {
      const fitting = fit.proposeDimensions();
      if (fitting?.cols > 2 && fitting.rows > 0) lastSize = fitting;
      return { cols: lastSize.cols, rows: lastSize.rows };
    };

    // Everything goes through write(), which keeps it in order with the output.
    const inOrder = (action) => term.write('', () => term && action());
    connection = connectTerminal({
      id,
      machineId,
      size,
      onOutput: (bytes, shown) => term.write(bytes, shown),
      onMessage: (message) => {
        if (message.type === 'replay') {
          replaying = true;
          term.write('\x1bc');
        } else if (message.type === 'live') {
          inOrder(() => (replaying = false));
        } else if (message.type === 'size') {
          active = Boolean(message.active);
          otherSize = !active;
          inOrder(() => term.resize(message.cols, message.rows));
        } else if (message.type === 'exit') {
          phase = 'ended';
          inOrder(() => onEnd(message));
        }
      },
      onState: (next) => (phase = next),
      onGone: () => {
        phase = 'ended';
        onEnd({ stopped: true });
      },
      stillRuns: async () => {
        try {
          return (await listTerminals({ machineId })).some((terminal) => terminal.id === id);
        } catch (err) {
          if (err.code === 'off') return false;
          throw err;
        }
      },
    });
    cleanups.push(connection.dispose);
    term.onData((data) => connection.send(onType(data)));
    term.onBinary((data) => connection.send(Uint8Array.from(data, (c) => c.charCodeAt(0))));

    const resizes = new ResizeObserver(() => {
      if (screenEl?.clientHeight) connection.resize();
    });
    resizes.observe(screenEl);
    // The style attribute also changes for reasons that do not concern us.
    let shownAppearance = JSON.stringify(terminalAppearance());
    const themes = new MutationObserver(async () => {
      const appearance = terminalAppearance();
      const wanted = JSON.stringify(appearance);
      if (wanted === shownAppearance) return;
      shownAppearance = wanted;
      await loadFont(appearance);
      if (!term || shownAppearance !== wanted) return;
      Object.assign(term.options, appearance);
      connection.resize();
    });
    themes.observe(document.documentElement, { attributeFilter: ['data-theme', 'style'] });
    cleanups.push(
      () => resizes.disconnect(),
      () => themes.disconnect(),
    );
    if (focusOnOpen) term.focus();

    dispose = () => {
      for (const cleanup of cleanups) cleanup();
      term.dispose();
      term = null;
      dispose = () => {};
    };
  }

  // xterm measures a letter once, so the font has to be there before. A font that
  // cannot be loaded is replaced by the next one of the stack.
  function loadFont({ fontFamily, fontSize }) {
    return document.fonts?.load(`${fontSize}px ${fontFamily}`, 'a').catch(() => {});
  }

  let mounted = true;
  async function load() {
    phase = 'loading';
    try {
      const [xterm] = await Promise.all([
        import('../../session/terminal/xterm.js'),
        loadFont(terminalAppearance()),
      ]);
      if (mounted) start(xterm);
    } catch (err) {
      if (mounted) phase = 'failed';
      console.error('terminal:', err);
    }
  }

  onMount(() => {
    load();
    return () => {
      mounted = false;
      dispose();
    };
  });
</script>

{#if phase === 'lost'}
  <div class="terminal-notice" role="status">{t('terminal.reconnecting')}</div>
{:else if phase === 'failed'}
  <div class="terminal-notice" role="alert">
    <span>{t('terminal.loadFailed')}</span>
    <button type="button" class="terminal-action" onclick={load}>{t('terminal.tryAgain')}</button>
  </div>
{:else if phase === 'open' && otherSize}
  <div class="terminal-notice" role="status">
    <span>{t('terminal.otherWindow')}</span>
    <button
      type="button"
      class="terminal-action"
      onclick={() => {
        connection.claim();
        focus();
      }}>{t('terminal.useThisSize')}</button
    >
  </div>
{/if}
<div class="terminal-screen" bind:this={screenEl} data-terminal-state={phase}></div>
