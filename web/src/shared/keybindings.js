// Central registry of remappable keyboard actions.
//
// The handlers ask matchesAction() whether an event triggers a named action. The user
// can change the combos under Settings → Keyboard shortcuts; those are kept in the
// setting SHORTCUTS_KEY and win over the defaults here.
//
// Scope: only the global / navigation / composer shortcuts live here. Structural
// modal keys (Escape-to-close, arrow navigation, Tab focus-traps) and the
// composer's Enter-to-submit stay hardcoded in their components — they are UI
// affordances, not preferences. The multi-key `g g` sequence also stays in
// keyboard-nav.js; the registry models single chords only.

import { shortcuts } from './shortcut-overrides.svelte.js';

export const SHORTCUTS_KEY = 'pi-web:v1:shortcuts';

// A combo is a `+`-joined string of optional modifiers followed by one key,
// e.g. `mod+k`, `mod+shift+l`, `shift+i`, `ctrl+i`, `j`.
//
//   mod   → the platform command key: metaKey OR ctrlKey (⌘ on macOS, Ctrl
//           elsewhere). This mirrors the existing `e.metaKey || e.ctrlKey` guards.
//   ctrl  → ctrlKey specifically, independent of ⌘. Used by the composer
//           model-selector, which historically checked only ctrlKey.
//   shift → shiftKey. alt → altKey.
//
// The final token is the key, matched case-insensitively against event.key
// (so `shift+i` matches the 'I' that Shift+i produces). The + key is written `plus`.

export const KEY_ACTIONS = [
  // General
  { id: 'open-palette', label: 'shortcuts.searchSessions', category: 'general', combo: 'mod+k' },
  { id: 'toggle-sidebar', label: 'shortcuts.toggleSidebar', category: 'general', combo: 'mod+b' },
  { id: 'new-session', label: 'shortcuts.newSession', category: 'general', combo: 'mod+t' },
  { id: 'toggle-theme', label: 'shortcuts.toggleTheme', category: 'general', combo: 'mod+shift+l' },
  {
    id: 'toggle-scratchpad',
    label: 'session.toggleScratchpad',
    category: 'general',
    combo: 'mod+shift+n',
  },
  {
    id: 'toggle-terminal',
    label: 'shortcuts.toggleTerminal',
    category: 'general',
    combo: 'ctrl+`',
  },
  // ⌘E alone is the browser's: find the selection on macOS, search on Windows.
  {
    id: 'toggle-swarm-flow',
    label: 'shortcuts.toggleSwarmFlow',
    category: 'general',
    combo: 'mod+shift+e',
  },
  { id: 'open-projects', label: 'index.manageProjectsTitle', category: 'general', combo: 'mod+p' },
  { id: 'open-shortcuts-help', label: 'shortcuts.toggleHelp', category: 'general', combo: 'mod+/' },
  { id: 'open-settings', label: 'shortcuts.openSettings', category: 'general', combo: 'mod+,' },

  // Only while the command palette is open. It also takes `mod` with a digit,
  // see commandDigit().
  { id: 'add-machine', label: 'machines.add', category: 'palette', combo: 'mod+shift+k' },

  // Navigation. The calling handler already excludes editable targets and
  // command modifiers. These match the literal produced key (`j`, `k`, and the
  // shifted `G`/`I`) exactly as the original `e.key === …` checks did, so
  // Caps Lock and every other path behave identically.
  {
    id: 'scroll-down',
    label: 'shortcuts.scrollDown',
    category: 'navigation',
    combo: 'j',
    literalKey: true,
  },
  {
    id: 'scroll-up',
    label: 'shortcuts.scrollUp',
    category: 'navigation',
    combo: 'k',
    literalKey: true,
  },
  {
    id: 'scroll-bottom',
    label: 'shortcuts.scrollBottom',
    category: 'navigation',
    combo: 'shift+g',
    literalKey: true,
  },
  {
    id: 'focus-composer',
    label: 'shortcuts.focusInput',
    category: 'navigation',
    combo: 'shift+i',
    literalKey: true,
  },

  // Entry toggles. Their original handler matched the key alone with no
  // modifier guard, so these stay key-only (`plain`) to preserve that exactly.
  {
    id: 'toggle-activity',
    label: 'shortcuts.toggleActivity',
    category: 'toggles',
    combo: 'a',
    plain: true,
  },
  {
    id: 'toggle-thinking',
    label: 'shortcuts.toggleThinking',
    category: 'toggles',
    combo: 't',
    plain: true,
  },
  {
    id: 'toggle-tools',
    label: 'shortcuts.toggleTools',
    category: 'toggles',
    combo: 'o',
    plain: true,
  },
  {
    id: 'toggle-tool-outputs',
    label: 'shortcuts.toggleToolOutputs',
    category: 'toggles',
    combo: 'p',
    plain: true,
  },

  // Scratchpad. Only while the focus is in it, and before the keys above.
  {
    id: 'edit-notes',
    label: 'shortcuts.editNotes',
    category: 'scratchpad',
    combo: 'i',
    literalKey: true,
  },

  // Diff window. It handles these before the navigation keys above, which use the
  // same letters for the chat behind it.
  {
    id: 'diff-next-change',
    label: 'diff.nextChange',
    category: 'diff',
    combo: 'n',
    literalKey: true,
  },
  {
    id: 'diff-previous-change',
    label: 'diff.previousChange',
    category: 'diff',
    combo: 'p',
    literalKey: true,
  },
  { id: 'diff-next-file', label: 'diff.nextFile', category: 'diff', combo: 'j', literalKey: true },
  {
    id: 'diff-previous-file',
    label: 'diff.previousFile',
    category: 'diff',
    combo: 'k',
    literalKey: true,
  },
  {
    id: 'diff-toggle-seen',
    label: 'diff.markAsSeen',
    category: 'diff',
    combo: 's',
    literalKey: true,
  },

  // Composer
  {
    id: 'cycle-thinking-level',
    label: 'shortcuts.cycleThinking',
    category: 'composer',
    combo: 'shift+tab',
  },
  {
    id: 'open-model-selector',
    label: 'shortcuts.switchModel',
    category: 'composer',
    combo: 'ctrl+i',
  },
  // `ctrl`, not `mod`: ⌘L is the browser's address bar on macOS and stays so.
  // (Ctrl+L used to be a second binding for the model selector.)
  { id: 'compact-context', label: 'shortcuts.compact', category: 'composer', combo: 'ctrl+l' },
];

export const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || '');

const ACTIONS_BY_ID = new Map(KEY_ACTIONS.map((a) => [a.id, a]));

// Default combo for an action id (throws in tests via the map miss if unknown).
export function defaultCombo(actionId) {
  return ACTIONS_BY_ID.get(actionId)?.combo ?? null;
}

// Parse a combo string into required modifiers and a normalized key.
export function parseCombo(combo) {
  const tokens = String(combo).split('+');
  const key = tokens[tokens.length - 1].toLowerCase();
  const mods = new Set(tokens.slice(0, -1));
  return {
    key: key === 'plus' ? '+' : key,
    mod: mods.has('mod'),
    ctrl: mods.has('ctrl'),
    shift: mods.has('shift'),
    alt: mods.has('alt'),
  };
}

// expectedEventKey returns the KeyboardEvent.key value a combo produces, for
// combos matched by their literal key: a shifted single letter arrives
// uppercased (`shift+g` → `G`), everything else unchanged (`j` → `j`).
export function expectedEventKey(combo) {
  const { key, shift } = parseCombo(combo);
  if (shift && key.length === 1) return key.toUpperCase();
  return key;
}

// comboMatchesEvent reports whether a modifier-bearing chord matches an event.
// Modifiers not named in the combo must be absent, so `mod+k` never fires for
// `mod+shift+k`. `mod` accepts meta or ctrl; `ctrl` requires ctrl specifically.
export function comboMatchesEvent(combo, event) {
  const want = parseCombo(combo);
  const hasCommand = Boolean(event.metaKey || event.ctrlKey);

  if (want.mod) {
    if (!hasCommand) return false;
  } else if (want.ctrl) {
    if (!event.ctrlKey) return false;
  } else if (hasCommand || event.altKey) {
    // Plain chords (no command modifier requested) must not carry ⌘/Ctrl/Alt.
    return false;
  }
  // Shift is only enforced where it changes meaning. For letters (compared
  // case-insensitively) and named keys like Tab, event.key is the same with or
  // without Shift, so `mod+k` must reject Cmd+Shift+K. For punctuation,
  // event.key is already the shifted result — some layouts need Shift to type
  // `/` at all — so an unrequested Shift there is layout noise, not a
  // different chord.
  const shiftChangesMeaning = want.key !== want.key.toUpperCase();
  if (want.shift && !event.shiftKey) return false;
  if (!want.shift && event.shiftKey && shiftChangesMeaning) return false;
  if (want.alt !== Boolean(event.altKey)) return false;
  return String(event.key).toLowerCase() === want.key;
}

// commandDigit returns 1 to 9 for `mod` with that digit, else 0. Layouts such as
// AZERTY type a digit only with Shift, so there the position of the key counts.
export function commandDigit(event) {
  if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return 0;
  if (/^[1-9]$/.test(event.key)) return Number(event.key);
  return Number(/^Digit([1-9])$/.exec(event.code)?.[1] || 0);
}

// matchesAction reports whether an event triggers the named action under its
// current binding. Plain-key actions (`plain: true`) compare only the key, so
// the caller's own editable/modifier guard stays authoritative — preserving the
// exact behavior of the pre-registry handlers.
export function matchesAction(actionId, event, bindings = shortcuts.overrides) {
  const action = ACTIONS_BY_ID.get(actionId);
  if (!action) return false;
  const combo = bindings[actionId] || action.combo;
  if (action.literalKey) {
    return event.key === expectedEventKey(combo);
  }
  if (action.plain) {
    return String(event.key).toLowerCase() === parseCombo(combo).key;
  }
  if (comboMatchesEvent(combo, event)) return true;
  return (action.aliases || []).some((alias) => comboMatchesEvent(alias, event));
}

export const shortcutCombo = (actionId) => shortcuts.overrides[actionId] || defaultCombo(actionId);

const KEY_CAPS = isMac
  ? { mod: '⌘', ctrl: '⌃', alt: '⌥', shift: '⇧', tab: '⇥' }
  : { mod: 'Ctrl', ctrl: 'Ctrl', alt: 'Alt', shift: 'Shift', tab: 'Tab' };

export const comboKeys = (combo) =>
  combo.split('+').map((part) => KEY_CAPS[part] || (part === 'plus' ? '+' : part.toUpperCase()));

export const comboLabel = (combo) => comboKeys(combo).join(isMac ? '' : '+');

export const shortcutLabel = (actionId) => comboLabel(shortcutCombo(actionId));

// For aria-keyshortcuts.
export function ariaShortcut(actionId) {
  const names = { mod: isMac ? 'Meta' : 'Control', ctrl: 'Control', shift: 'Shift', plus: 'Plus' };
  return shortcutCombo(actionId)
    .split('+')
    .map((part) => names[part] || part.toUpperCase())
    .join('+');
}

// Copy, paste, undo, save, find, reload, zoom and the like, and ⌘1 to ⌘9 in the session search.
const RESERVED_COMMAND_KEYS = /^[acfrsvxyz0-9=+-]$/;
// `g g` scrolls to the top, and E edits a queued message.
const RESERVED_SINGLE_KEYS = ['g', 'e', 'shift+e'];

const isSingleKey = (action) => Boolean(action.literalKey || action.plain);

// Why an action cannot have a combo: 'needsCommand', 'needsSingleKey', 'reserved' or null.
// Single-key actions only listen outside text fields; the others also while typing.
export function comboProblem(actionId, combo) {
  const action = ACTIONS_BY_ID.get(actionId);
  if (combo === action.combo) return null;
  const { key, mod, ctrl, alt } = parseCombo(combo);
  const isCharacter = [...key].length === 1 && key.trim() !== '';
  if (isSingleKey(action)) {
    if (!isCharacter || mod || ctrl || alt) return 'needsSingleKey';
    return RESERVED_SINGLE_KEYS.includes(combo) ? 'reserved' : null;
  }
  if (!isCharacter || alt || !(mod || ctrl)) return 'needsCommand';
  return RESERVED_COMMAND_KEYS.test(key) ? 'reserved' : null;
}

export function comboFromEvent(actionId, event) {
  const action = ACTIONS_BY_ID.get(actionId);
  if (comboMatchesEvent(action.combo, event)) return action.combo;
  const key = event.key.toLowerCase();
  const parts = [];
  if (event.metaKey || event.ctrlKey) parts.push(isMac && !event.metaKey ? 'ctrl' : 'mod');
  if (event.altKey) parts.push('alt');
  // A sign such as ? is already what Shift makes of the key. Plain actions ignore Shift.
  const hasShiftedForm = key !== key.toUpperCase();
  if (event.shiftKey && hasShiftedForm && !action.plain) parts.push('shift');
  parts.push(key === '+' ? 'plus' : key);
  return parts.join('+');
}

// The other action that a combo would trigger as well. The Diff window has its own
// keys, and `ctrl` counts as `mod` because Ctrl triggers both.
export function actionUsing(combo, actionId) {
  const action = ACTIONS_BY_ID.get(actionId);
  const wanted = parseCombo(combo);
  return KEY_ACTIONS.find((other) => {
    if (other === action || isSingleKey(other) !== isSingleKey(action)) return false;
    if ((other.category === 'diff') !== (action.category === 'diff')) return false;
    const used = parseCombo(shortcutCombo(other.id));
    const ignoresShift = other.plain || action.plain;
    return used.key === wanted.key && (ignoresShift || used.shift === wanted.shift);
  });
}

// The setting's new value after giving an action a combo.
export function withShortcut(actionId, combo) {
  const { [actionId]: _, ...overrides } = shortcuts.overrides;
  if (combo !== defaultCombo(actionId)) overrides[actionId] = combo;
  return Object.keys(overrides).length ? JSON.stringify(overrides) : '';
}

export function applyShortcutSetting(value) {
  let stored = {};
  try {
    stored = JSON.parse(value) || {};
  } catch {
    // Empty: nothing was changed.
  }
  shortcuts.overrides = Object.fromEntries(
    KEY_ACTIONS.filter(
      ({ id }) => typeof stored[id] === 'string' && comboProblem(id, stored[id]) === null,
    ).map(({ id }) => [id, stored[id]]),
  );
}
