import { matchesAction } from './keybindings.js';

const SCROLL_AMOUNT = 300;
const GG_TIMEOUT = 500; // ms window for double-tap 'gg'

/**
 * Returns true when the element is an input, textarea, select, or
 * contenteditable region where the user types text.
 */
export function isEditableTarget(element) {
  if (!element) return false;
  const tagName = element.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return true;
  }
  return element.isContentEditable || Boolean(element.closest?.('[contenteditable="true"]'));
}

/**
 * Returns true when a composer autocomplete popup (slash palette or @mention
 * file list) is currently displayed. These popups handle their own Escape via
 * the composer keydown listener, so document-level nav must not intercept it.
 */
export function isComposerPopupOpen(documentImpl = document) {
  const popups = documentImpl.querySelectorAll?.('#pi-chat-slash-popup, #pi-chat-mention-popup');
  if (!popups) return false;
  for (const popup of popups) {
    const display = popup.style?.display;
    if (display && display !== 'none') return true;
  }
  return false;
}

/**
 * Installs vim-style document-level keyboard navigation:
 *
 * 1. <kbd>Escape</kbd> blurs the active editable element so the user
 *    can then use the nav keys.
 * 2. <kbd>j</kbd> / <kbd>k</kbd> scroll down/up by SCROLL_AMOUNT px.
 * 3. <kbd>g g</kbd> (double-tap) scrolls to the very top of the page.
 * 4. <kbd>G</kbd> (shift+g) scrolls to the very bottom of the page.
 * 5. <kbd>I</kbd> (shift+i) focuses the main input box (chat composer).
 *
 * All scrolls use instant (no animation) for snappy vim-like feel.
 * Returns a function that removes the listeners.
 */
export function setupKeyboardNav({
  windowImpl = window,
  documentImpl = document,
  setTimeoutImpl = setTimeout,
  clearTimeoutImpl = clearTimeout,
  focusSelector = '#pi-chat-message',
  openSettings,
} = {}) {
  let ggTimer = null;
  const listeners = new AbortController();
  const { signal } = listeners;

  // Capture phase so Escape blurs the main input *before* bubble-phase
  // handlers see the event — but only when the user isn't inside a popup
  // or modal that has its own Escape handling (model popup, palette, etc.).
  documentImpl.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') {
        const active = documentImpl.activeElement;
        if (!isEditableTarget(active)) return;
        // Programs in the terminal need this key, and the scratchpad shows its preview.
        if (active.closest?.('.terminal-screen, #scratchpad-textarea')) return;
        // Don't steal Escape from popups / modals / overlays.
        if (
          active.closest?.(
            '.pi-chat-model-popup, .pi-chat-thinking-popup, [role="menu"], [role="dialog"], .command-menu-popover, .mobile-command-panel, .mobile-command-backdrop, #commandPalette, #sessionPalette, .model-selector-dropdown, .modal-overlay, .modal',
          )
        )
          return;
        // The slash and @mention popups anchor to the main composer textarea (a
        // sibling, not an ancestor), so closest() above can't see them. When one
        // is open, let Escape bubble to the composer's own close handler instead
        // of blurring the textarea.
        if (isComposerPopupOpen(documentImpl)) return;
        e.preventDefault();
        e.stopPropagation();
        active.blur();
      }
    },
    { capture: true, signal },
  );

  // Cmd/Ctrl+, opens the global settings page (standard macOS preferences
  // shortcut). Works regardless of focus, like a native app.
  documentImpl.addEventListener(
    'keydown',
    (e) => {
      if (matchesAction('open-settings', e)) {
        e.preventDefault();
        openSettings();
      }
    },
    { signal },
  );

  const onNavigationKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isEditableTarget(documentImpl.activeElement)) return;

    if (matchesAction('scroll-down', e)) {
      e.preventDefault();
      const content =
        typeof documentImpl.getElementById === 'function'
          ? documentImpl.getElementById('content')
          : null;
      if (content) {
        content.scrollBy({ top: SCROLL_AMOUNT, behavior: 'instant' });
      } else {
        windowImpl.scrollBy({ top: SCROLL_AMOUNT, behavior: 'instant' });
      }
    } else if (matchesAction('scroll-up', e)) {
      e.preventDefault();
      const content =
        typeof documentImpl.getElementById === 'function'
          ? documentImpl.getElementById('content')
          : null;
      if (content) {
        content.scrollBy({ top: -SCROLL_AMOUNT, behavior: 'instant' });
      } else {
        windowImpl.scrollBy({ top: -SCROLL_AMOUNT, behavior: 'instant' });
      }
    } else if (e.key === 'g') {
      e.preventDefault();
      if (ggTimer) {
        // Second 'g' within timeout — scroll to top
        clearTimeoutImpl(ggTimer);
        ggTimer = null;
        const content =
          typeof documentImpl.getElementById === 'function'
            ? documentImpl.getElementById('content')
            : null;
        if (content) {
          content.scrollTo({ top: 0, behavior: 'instant' });
        } else {
          windowImpl.scrollTo({ top: 0, behavior: 'instant' });
        }
      } else {
        // First 'g' — start the double-tap window
        ggTimer = setTimeoutImpl(() => {
          ggTimer = null;
        }, GG_TIMEOUT);
      }
    } else if (matchesAction('scroll-bottom', e)) {
      e.preventDefault();
      const content =
        typeof documentImpl.getElementById === 'function'
          ? documentImpl.getElementById('content')
          : null;
      if (content) {
        content.scrollTo({ top: content.scrollHeight, behavior: 'instant' });
      } else {
        windowImpl.scrollTo({
          top: documentImpl.documentElement.scrollHeight,
          behavior: 'instant',
        });
      }
    } else if (matchesAction('focus-composer', e)) {
      e.preventDefault();
      const el = documentImpl.querySelector(focusSelector);
      if (el) el.focus();
    }
  };
  documentImpl.addEventListener('keydown', onNavigationKey, { signal });

  return () => {
    listeners.abort();
    clearTimeoutImpl(ggTimer);
  };
}
