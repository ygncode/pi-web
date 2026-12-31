// Slash-command palette for the chat composer. Typing "/" at the start of the
// message opens a popup listing every command pi loaded for the session
// (extensions, prompt templates, and skills), filtered as you type. Picking one
// inserts "/<name> " into the composer.
//
// Commands only count to pi when the message starts with the slash, so the
// trigger is deliberately anchored to position 0. A slash mid-message, such as
// in a file path, never opens the palette.

import { t } from '../../../shared/i18n.js';
import { createRedrawAfterPress } from './redraw-after-press.js';

const SOURCE_ORDER = ['pi-web', 'prompt', 'skill'];
const SOURCE_LABELS = {
  'pi-web': 'pi-web',
  prompt: 'Prompts',
  skill: 'Skills',
};

// Commands pi-web carries out itself instead of sending them to pi as a
// prompt. pi's rpc prompt path does not know its built-in commands, so
// "/compact" or "/reload" sent as a message would reach the model as text.
function builtinCommands() {
  return [
    { name: 'compact', description: t('composer.compactCommandDescription'), source: 'pi-web' },
    { name: 'reload', description: t('composer.reloadCommandDescription'), source: 'pi-web' },
  ];
}

// The server applies the same rule (chat.IsReloadCommand).
export function isReloadCommand(message) {
  return String(message ?? '').trim() === '/reload';
}

// Recognises "/compact" and "/compact <instructions>" (any whitespace after
// the command, so instructions may start on the next line). Returns null for
// anything else. The server applies the same rule (chat.CompactCommand).
export function parseCompactCommand(message) {
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text.startsWith('/compact')) return null;
  const rest = text.slice('/compact'.length);
  if (rest && !/^\s/.test(rest)) return null;
  return { customInstructions: rest.trim() };
}

// Only prompt templates and skills expand into a normal agent turn over the
// headless RPC worker. Extension commands drive pi's TUI via
// extension_ui_request events and never emit agent_end, so sending one leaves
// the session stuck "running" forever. They are excluded from the palette.
const PALETTE_SOURCES = new Set(['prompt', 'skill']);

export function isPaletteCommand(cmd) {
  return !!cmd && PALETTE_SOURCES.has(cmd.source);
}

export function parseSlashTrigger(text, caret) {
  if (typeof text !== 'string' || !text.startsWith('/')) return null;
  const wsMatch = text.match(/\s/);
  const tokenEnd = wsMatch ? wsMatch.index : text.length;
  if (caret > tokenEnd) return null;
  return { query: text.slice(1, tokenEnd), start: 0, end: tokenEnd };
}

export function filterCommands(commands, query) {
  const list = Array.isArray(commands) ? commands : [];
  const q = (query || '').toLowerCase();
  if (!q) return list.slice();
  return list.filter((c) => (c.name || '').toLowerCase().includes(q));
}

export function groupCommands(commands) {
  const buckets = new Map();
  (commands || []).forEach((c) => {
    const source = c.source || 'other';
    if (!buckets.has(source)) buckets.set(source, []);
    buckets.get(source).push(c);
  });
  const groups = [];
  SOURCE_ORDER.forEach((source) => {
    if (buckets.has(source)) {
      groups.push({
        source,
        label: SOURCE_LABELS[source],
        items: buckets.get(source),
      });
      buckets.delete(source);
    }
  });
  for (const [source, items] of buckets) {
    groups.push({ source, label: 'Other', items, _source: source });
  }
  return groups;
}

export function renderCommandList(
  commands,
  { query = '', escapeHtml = String, loading = false } = {},
) {
  const filtered = filterCommands(commands, query);
  if (filtered.length === 0) {
    return loading
      ? '<div class="slash-empty">Loading commands...</div>'
      : '<div class="slash-empty">No commands match</div>';
  }

  let html = '';
  groupCommands(filtered).forEach((group) => {
    html += `<div class="slash-group">${escapeHtml(group.label)}</div>`;
    group.items.forEach((cmd) => {
      const name = cmd.name || '';
      const desc = cmd.description || '';
      const descHtml = desc ? `<span class="slash-item-desc">${escapeHtml(desc)}</span>` : '';
      html +=
        `<button type="button" class="slash-item" data-insert="${escapeHtml(name)}">` +
        `<span class="slash-item-name">/${escapeHtml(name)}</span>${descHtml}</button>`;
    });
  });
  if (loading) html += '<div class="slash-empty">Loading commands...</div>';
  return html;
}

export function setupSlashCommands({
  documentImpl = document,
  sessionId,
  chatApi,
  escapeHtml = String,
} = {}) {
  const textarea = documentImpl.getElementById('pi-chat-message');
  const popup = documentImpl.getElementById('pi-chat-slash-popup');
  const list = documentImpl.getElementById('pi-chat-slash-list');
  if (!textarea || !popup || !list) return { handleKeydown: () => false };

  // Built-in commands are there at once; pi's own are added once loaded.
  let allCommands = builtinCommands();
  let loaded = false;
  let loading = false;
  let trigger = null;

  function isOpen() {
    return popup.style.display !== 'none' && popup.style.display !== '';
  }

  function items() {
    return list.querySelectorAll('.slash-item');
  }

  function setActive(index) {
    const all = items();
    const clamped = Math.max(0, Math.min(index, all.length - 1));
    list.dataset.activeIndex = String(all.length ? clamped : -1);
    all.forEach((el, i) => el.classList.toggle('active', i === clamped));
    all[clamped]?.scrollIntoView?.({ block: 'nearest' });
  }

  function render() {
    list.innerHTML = renderCommandList(allCommands, {
      query: trigger ? trigger.query : '',
      escapeHtml,
      loading: loading && !loaded,
    });
    setActive(0);
  }

  function open() {
    popup.style.display = 'block';
    render();
    if (!loaded && !loading) {
      loading = true;
      render();
      chatApi
        .getCommands(sessionId, { load: true })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('commands error'))))
        .then((data) => {
          allCommands = [...builtinCommands(), ...(data.commands || []).filter(isPaletteCommand)];
        })
        .catch(() => {
          allCommands = builtinCommands();
        })
        .finally(() => {
          loaded = true;
          loading = false;
          redrawAfterPress.redraw(() => {
            if (!isOpen()) return;
            const chosen = items()[list.dataset.activeIndex]?.dataset.insert;
            render();
            setActive([...items()].findIndex((item) => item.dataset.insert === chosen));
          });
        });
    }
  }

  function close() {
    popup.style.display = 'none';
    trigger = null;
  }

  function refresh() {
    const next = parseSlashTrigger(
      textarea.value,
      textarea.selectionStart ?? textarea.value.length,
    );
    if (!next) {
      if (isOpen()) close();
      return;
    }
    const wasOpen = isOpen();
    trigger = next;
    if (wasOpen) render();
    else open();
  }

  function insert(name) {
    if (!trigger) return;
    const value = textarea.value;
    const replacement = `/${name} `;
    textarea.value = value.slice(0, trigger.start) + replacement + value.slice(trigger.end);
    const caret = trigger.start + replacement.length;
    textarea.selectionStart = textarea.selectionEnd = caret;
    close();
    textarea.focus();
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Called by the composer's own keydown handler before its Enter-to-submit
  // logic so navigation/selection wins while the palette is open.
  function handleKeydown(event) {
    if (!isOpen()) return false;
    const all = items();
    let active = parseInt(list.dataset.activeIndex || '-1', 10);
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActive(active + 1);
        return true;
      case 'ArrowUp':
        event.preventDefault();
        setActive(active - 1);
        return true;
      case 'Enter':
      case 'Tab':
        if (active >= 0 && all[active]) {
          event.preventDefault();
          all[active].click();
          return true;
        }
        return false;
      case 'Escape':
        event.preventDefault();
        close();
        return true;
      default:
        return false;
    }
  }

  textarea.addEventListener('input', refresh);

  list.addEventListener('click', (event) => {
    const item = event.target.closest('.slash-item');
    if (!item) return;
    insert(item.dataset.insert || '');
  });

  // After the listener above, which makes the choice.
  const redrawAfterPress = createRedrawAfterPress(list, { documentImpl });

  const onDocumentClick = (event) => {
    if (isOpen() && !popup.contains(event.target) && event.target !== textarea) close();
  };
  documentImpl.addEventListener('click', onDocumentClick);

  return {
    handleKeydown,
    open,
    close,
    isOpen,
    refresh,
    // After a reload pi may have other commands.
    forgetCommands: () => {
      loaded = false;
    },
    dispose: () => {
      redrawAfterPress.dispose();
      documentImpl.removeEventListener('click', onDocumentClick);
    },
  };
}
