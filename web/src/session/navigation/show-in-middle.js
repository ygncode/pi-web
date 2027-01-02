// Scrolls an entry to the middle of the chat and keeps it there until the page stands
// still. Messages off screen have a guessed height (content-visibility in session.css),
// so those around the entry grow or shrink once they are drawn, and not every Safari
// makes up for that by itself. Whoever scrolls meanwhile wins.

const STILL_FRAMES = 5;
const MAX_FRAMES = 120;
const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

export function showInMiddle(element, { smooth = false, windowImpl = window } = {}) {
  let stopped = false;
  const stop = () => {
    stopped = true;
    for (const type of USER_EVENTS) windowImpl.removeEventListener(type, stop, true);
  };
  for (const type of USER_EVENTS)
    windowImpl.addEventListener(type, stop, { capture: true, passive: true });

  const show = (behavior) => element.scrollIntoView?.({ block: 'center', behavior });
  const place = () => Math.round(element.getBoundingClientRect().top);
  let isGliding = smooth;
  let last = null;
  let still = 0;
  let frames = 0;
  show(smooth ? 'smooth' : 'auto');

  const look = () => {
    if (stopped || !element.isConnected) return stop();
    // A glide must not be interrupted. When it is over its goal may have moved.
    if (!isGliding) show('auto');
    still = place() === last ? still + 1 : 0;
    last = place();
    frames += 1;
    if (still >= STILL_FRAMES && isGliding) {
      isGliding = false;
      still = 0;
    }
    if (still >= STILL_FRAMES || frames >= MAX_FRAMES) return stop();
    windowImpl.requestAnimationFrame(look);
  };
  windowImpl.requestAnimationFrame(look);
}
