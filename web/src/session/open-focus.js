// Where the focus goes when a session opens. With a mouse it is the message box.
// On a touch screen that would open the keyboard over the conversation, so there it
// is the conversation, unless the setting is on or the session was just created.
import { navigate } from '../shared/navigation.js';
import { pageUrl } from '../shared/machine.js';

export const TOUCH_FOCUS_KEY = 'pi-web:v1:touch-focus:enabled';

let newSession = null;

/** Opens a session the user has just created, to type in it. */
export function openNewSession(sessionId, machineId) {
  newSession = { sessionId, machineId };
  navigate(pageUrl('/session?id=' + encodeURIComponent(sessionId), machineId));
}

function isTouchFocusEnabled(windowImpl) {
  try {
    return windowImpl.localStorage.getItem(TOUCH_FOCUS_KEY) === 'true';
  } catch {
    return false;
  }
}

export function focusOpenedSession({
  sessionId,
  machineId,
  windowImpl = window,
  documentImpl = document,
}) {
  const isNew = newSession?.sessionId === sessionId && newSession.machineId === machineId;
  newSession = null;
  // The main pointer, not the width: a narrow desktop window has no such keyboard,
  // an iPad in landscape has one. Nor hover, which some touch phones claim to have.
  const isTouch = !!windowImpl.matchMedia?.('(pointer: coarse)').matches;
  if (!isTouch || isNew || isTouchFocusEnabled(windowImpl)) {
    documentImpl.getElementById('pi-chat-message')?.focus();
    return;
  }
  // Moving the focus also closes the keyboard of a search field the session was
  // picked with: it stays focused in the closed drawer.
  const conversation = documentImpl.getElementById('content');
  if (!conversation) return;
  conversation.tabIndex = -1;
  conversation.focus({ preventScroll: true });
}
