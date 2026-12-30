// An app may call focus() at any time: a dialog, autofocus after a hot reload. The
// browser then sends it what the user types next, which was meant for the chat or
// the terminal. This gives the focus back unless the user went into the app.
//
// The page sees no event for a click or tap inside the iframe. But the pointer is
// over it then, and a Tab key that leads into it was pressed here.

const CHECK_MS = 250;
// With the pointer left on the app while typing elsewhere, a key this recent says
// that the user is still typing.
const TYPING_MS = 1000;
// Each time, the app may get a letter before the focus is back. Login pages, dialogs
// and hot reload took it at most 4 times in 5 seconds when measured.
const GRABS = 5;
const GRABS_MS = 2500;

/**
 * Guards one iframe until the returned function is called. `mayEnter()` is false
 * while the app is hidden, `isAlone()` true while nothing else can be typed into.
 * `onGrabbing()` is called when the app keeps taking the focus from the user.
 */
export function keepKeyboard(iframe, { mayEnter, isAlone = () => false, onGrabbing = () => {} }) {
  const doc = iframe.ownerDocument;
  const win = doc.defaultView;
  let last = null; // where the user was
  let entered = false;
  let key = null;
  let keyTime = -Infinity;
  let hoveredAtKey = false;
  let grabs = [];

  const hasFocus = () => doc.activeElement === iframe;

  function noteUser() {
    if (hasFocus()) return;
    entered = false;
    last = doc.activeElement === doc.body ? null : doc.activeElement;
  }

  function userWentIn() {
    if (!mayEnter()) return false;
    if (isAlone()) return true;
    const now = performance.now();
    if (key?.key === 'Tab' && !key.defaultPrevented && now - keyTime < TYPING_MS) return true;
    if (!iframe.matches(':hover')) return false;
    // A tap brings no pointer event, but the app is hovered from then on.
    return !hoveredAtKey || now - keyTime > TYPING_MS;
  }

  function check() {
    if (!hasFocus()) {
      entered = false;
      return;
    }
    if (entered && mayEnter()) return;
    if (userWentIn()) {
      entered = true;
      return;
    }
    const wasElsewhere = last?.isConnected;
    if (wasElsewhere) last.focus({ preventScroll: true });
    if (hasFocus()) iframe.blur();
    if (!wasElsewhere) return;
    const now = performance.now();
    grabs = [...grabs.filter((time) => now - time < GRABS_MS), now];
    if (grabs.length >= GRABS) onGrabbing();
  }

  function onKey(event) {
    key = event;
    keyTime = performance.now();
    hoveredAtKey = iframe.matches(':hover');
    noteUser();
  }
  // The browser is still moving the focus during this event and would undo a change.
  const onBlur = () => win.setTimeout(check);
  // A Tab that led to something else says nothing about the app.
  function onFocusIn(event) {
    if (event.target === iframe) return;
    key = null;
    noteUser();
  }

  noteUser();
  doc.addEventListener('focusin', onFocusIn);
  doc.addEventListener('keydown', onKey, true);
  doc.addEventListener('pointerup', noteUser);
  win.addEventListener('blur', onBlur);
  // The focus can also move while the window itself is in the background.
  const timer = win.setInterval(check, CHECK_MS);
  return () => {
    doc.removeEventListener('focusin', onFocusIn);
    doc.removeEventListener('keydown', onKey, true);
    doc.removeEventListener('pointerup', noteUser);
    win.removeEventListener('blur', onBlur);
    win.clearInterval(timer);
  };
}
