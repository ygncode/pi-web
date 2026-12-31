// How long after the release a click can still come, on touch devices.
const CLICK_WAIT_MS = 300;

/**
 * For a list that is drawn again when an answer comes: there is no click when its entry
 * is replaced between press and release. `redraw(draw)` calls `draw` at once, or after
 * the click when an entry is being pressed. Only the last one counts.
 */
export function createRedrawAfterPress(list, { documentImpl = document } = {}) {
  let isPressed = false;
  let waiting = null;
  let timer;

  function end() {
    clearTimeout(timer);
    isPressed = false;
    const draw = waiting;
    waiting = null;
    draw?.();
  }
  const onPress = ({ button, ctrlKey }) => {
    // These open the system's menu, and the page may never hear of their release.
    if (button !== 0 || ctrlKey) return;
    clearTimeout(timer);
    isPressed = true;
  };
  const onRelease = () => {
    if (!isPressed) return;
    clearTimeout(timer);
    timer = setTimeout(end, CLICK_WAIT_MS);
  };
  // Listeners of the list itself come first, so the choice is made by then.
  const onEnd = () => {
    if (isPressed) end();
  };
  list.addEventListener('pointerdown', onPress);
  list.addEventListener('click', onEnd);
  documentImpl.addEventListener('pointerup', onRelease);
  documentImpl.addEventListener('pointercancel', onEnd);
  // No release may follow: a long press opened a menu, or another window came to the front.
  documentImpl.addEventListener('contextmenu', onEnd);
  documentImpl.defaultView?.addEventListener('blur', onEnd);

  return {
    redraw(draw) {
      if (isPressed) waiting = draw;
      else draw();
    },
    dispose() {
      clearTimeout(timer);
      waiting = null;
      documentImpl.removeEventListener('pointerup', onRelease);
      documentImpl.removeEventListener('pointercancel', onEnd);
      documentImpl.removeEventListener('contextmenu', onEnd);
      documentImpl.defaultView?.removeEventListener('blur', onEnd);
    },
  };
}
