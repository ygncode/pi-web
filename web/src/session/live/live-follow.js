import {
  createFollowButton,
  isAtBottom,
  removeFollowButton,
  scrollElementAboveComposer,
  scrollToBottom,
  setFollowButtonText,
} from './live-scroll.js';

// How long the page has to stand still for a glide to be over.
const GLIDE_STOPPED_MS = 100;
const END_TOLERANCE_PX = 2;

// Owns the follow-scroll decision state for the live session viewer: whether we
// auto-stick to the bottom as new entries stream in, the floating "scroll to
// bottom" button, the pending-entry counter, and the short window after a sent
// message during which we keep following the streaming preview. Extracted from
// LiveReload.svelte so the decision logic is unit-testable in isolation; the
// scroll primitives still default to the real document/window in production.
export function createFollowScrollController({
  documentImpl = document,
  windowImpl = window,
  requestAnimationFrameImpl = windowImpl.requestAnimationFrame.bind(windowImpl),
  setTimeoutImpl = windowImpl.setTimeout.bind(windowImpl),
  // Whether the page ends before the newest message, so that its end is not a place to
  // follow from.
  endsAtOlderMessage = () => false,
} = {}) {
  const scrollImpls = { documentImpl, windowImpl };
  let following = true;
  // Someone reads an older message, also when it is at the end of the page. They stay
  // there until they go to the newest one themselves: the first new line can be so
  // short that the page still counts as "at the bottom" when the next one comes.
  let held = false;
  let wantsNewest = false;
  // The page scrolls by itself too, for example when it opens.
  let userActed = false;
  // The page glides to a new message, and the next one can land meanwhile. That is
  // following, not being away from the end, until the user scrolls up or touches the
  // page, or the page stops short of the end: then something else moved it.
  let isGoingToEnd = false;
  let glide = 0;
  let followBtn = null;
  let pendingCount = 0;
  let forcePreviewFollowUntil = 0;
  let lastScrollTop = 0;
  let timesLeftBottom = 0;
  let disposed = false;
  const contentEl = documentImpl.getElementById('content');
  let lastViewportHeight = 0;
  let lastContentHeight = 0;
  const cleanups = [];
  const on = (host, type, handler, opts) => {
    host.addEventListener(type, handler, opts);
    cleanups.push(() => host.removeEventListener(type, handler, opts));
  };

  function hold() {
    if (!held) userActed = false;
    held = true;
    following = false;
    isGoingToEnd = false;
  }
  function isHeld() {
    if (!endsAtOlderMessage()) wantsNewest = false;
    else if (!wantsNewest) hold();
    return held;
  }
  function goToNewest() {
    wantsNewest = true;
    held = false;
    following = true;
    pendingCount = 0;
  }

  function startGlide() {
    isGoingToEnd = true;
    glide += 1;
    watchGlide(glide, getScrollPosition());
  }
  function watchGlide(watched, lastPosition) {
    // Looked at in a frame, so that a busy page is not taken for one that stands still.
    const look = () => {
      if (disposed || !isGoingToEnd || watched !== glide) return;
      const position = getScrollPosition();
      if (position !== lastPosition) {
        watchGlide(watched, position);
        return;
      }
      isGoingToEnd = false;
      following = isAtBottom(scrollImpls);
      if (!following) showFollowButton();
    };
    setTimeoutImpl(() => requestAnimationFrameImpl(look), GLIDE_STOPPED_MS);
  }

  function showFollowButton() {
    if (followBtn) return;
    followBtn = createFollowButton({
      documentImpl,
      requestAnimationFrameImpl,
      onClick: () => {
        goToNewest();
        scrollToBottom(true, scrollImpls);
        startGlide();
        hideFollowButton();
      },
    });
    setFollowButtonText(followBtn, pendingCount);
  }
  function hideFollowButton() {
    if (!followBtn) return;
    removeFollowButton(followBtn, { windowImpl });
    followBtn = null;
  }

  function getScrollPosition() {
    let scrolled =
      windowImpl.scrollY ||
      windowImpl.pageYOffset ||
      documentImpl.documentElement.scrollTop ||
      documentImpl.body.scrollTop;
    if (contentEl && contentEl.scrollHeight > contentEl.clientHeight) {
      scrolled = Math.max(scrolled, contentEl.scrollTop);
    }
    return scrolled;
  }
  function rememberHeights(viewportHeight = contentEl?.clientHeight ?? 0) {
    lastViewportHeight = viewportHeight;
    lastContentHeight = contentEl?.scrollHeight ?? 0;
  }
  function rememberScroll(top = getScrollPosition(), viewportHeight) {
    lastScrollTop = top;
    rememberHeights(viewportHeight);
  }
  rememberScroll();

  /**
   * Runs `change`, which can take something off the page, such as the line "Working…".
   * At the end of the page Safari then moves it up a little, and if the reply lands
   * before that is told, it looks like the user scrolling up. Only the move that
   * `change` made is taken out, so a scroll by the user at the same time still counts.
   *
   * A move just before it that left the page at its very end was not the user leaving it
   * either: the queue panel above the message box went away, for example.
   */
  function withoutOwnMove(change) {
    const before = getScrollPosition();
    if (isAtBottom({ ...scrollImpls, threshold: END_TOLERANCE_PX }))
      lastScrollTop = Math.min(lastScrollTop, before);
    const result = change();
    lastScrollTop += getScrollPosition() - before;
    // The new end, for a move that the browser makes when the viewport grows next. Always with
    // the position: one it has not reported yet would look like the user scrolling up.
    if (isAtBottom({ ...scrollImpls, threshold: END_TOLERANCE_PX })) {
      lastScrollTop = Math.min(lastScrollTop, getScrollPosition());
      rememberHeights();
    }
    return result;
  }

  function disableFollowOnUserInteraction(e) {
    if (e.type === 'keydown') {
      const scrollingKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
      if (scrollingKeys.indexOf(e.key) === -1) return;
    }
    forcePreviewFollowUntil = 0;
    isGoingToEnd = false;
    // A press or a turn of the wheel at an older message is not a wish to leave it.
    if (isHeld()) {
      userActed = true;
      return;
    }
    if (isAtBottom(scrollImpls)) {
      following = true;
      hideFollowButton();
    } else {
      following = false;
      timesLeftBottom++;
      showFollowButton();
    }
  }

  function onScroll() {
    const currentScroll = getScrollPosition();
    const viewportHeight = contentEl?.clientHeight ?? 0;
    // If the composer shrinks, the viewport grows and the browser can clamp to
    // the old transcript's end. New content may already be below that position.
    const clamped =
      viewportHeight > lastViewportHeight &&
      currentScroll < lastScrollTop &&
      Math.abs(currentScroll - Math.max(0, lastContentHeight - viewportHeight)) < END_TOLERANCE_PX;
    const scrolledUp = currentScroll < lastScrollTop && !clamped;
    const scrolledDown = currentScroll > lastScrollTop;
    rememberScroll(currentScroll, viewportHeight);
    const atBottom = isAtBottom(scrollImpls);
    if (isHeld() && atBottom) {
      if (!userActed || !scrolledDown || endsAtOlderMessage()) return;
      held = false;
    }
    if (clamped && following && !held && !atBottom) {
      scrollAfterLayout(false);
      return;
    }
    if (atBottom || scrolledUp) isGoingToEnd = false;
    following = atBottom || isGoingToEnd;
    if (scrolledUp && !atBottom) {
      // User manually scrolled up and away from the bottom; release the forced
      // follow so they can read previous messages without being yanked back
      // down. A downward scrollTop clamp (the browser shrinking the document
      // when a streaming preview is finalized/removed) also decreases scrollTop
      // but leaves us pinned at the bottom — that must not release follow, or
      // the "scroll to bottom" button wrongly appears when the agent finishes.
      forcePreviewFollowUntil = 0;
      following = false;
      wantsNewest = false;
      timesLeftBottom++;
    }
    if (following) {
      hideFollowButton();
      pendingCount = 0;
    } else {
      showFollowButton();
    }
  }

  function scrollAfterLayout(smooth, target) {
    // Whoever scrolls up before the layout is done must not be pulled down again.
    const timesLeftBefore = timesLeftBottom;
    const scroll = () => {
      if (disposed || timesLeftBottom !== timesLeftBefore) return;
      scrollElementAboveComposer(target, !!smooth, scrollImpls);
      if (smooth) startGlide();
      else {
        isGoingToEnd = false;
        // The viewport can resize before the browser reports this scroll.
        if (isAtBottom({ ...scrollImpls, threshold: END_TOLERANCE_PX })) rememberScroll();
      }
    };
    requestAnimationFrameImpl(() => {
      scroll();
      setTimeoutImpl(scroll, 40);
    });
  }
  function forceFollowToBottom(smooth) {
    goToNewest();
    hideFollowButton();
    scrollAfterLayout(!!smooth);
  }

  on(windowImpl, 'scroll', onScroll, { passive: true });
  if (contentEl) on(contentEl, 'scroll', onScroll, { passive: true });
  on(windowImpl, 'wheel', disableFollowOnUserInteraction, { passive: true });
  on(windowImpl, 'touchmove', disableFollowOnUserInteraction, { passive: true });
  on(windowImpl, 'keydown', disableFollowOnUserInteraction, { passive: true });
  // Also the scroll bar.
  const onPointerDown = ({ target }) => {
    userActed = true;
    if (contentEl?.contains(target)) isGoingToEnd = false;
  };
  on(windowImpl, 'pointerdown', onPointerDown, { passive: true });

  // When nothing is left to scroll, no scroll event tells it. Only then: a hidden chat, or a
  // message box that gets smaller, can also bring the end near, and the reader stays away.
  if (contentEl && windowImpl.ResizeObserver) {
    const observer = new windowImpl.ResizeObserver(() => {
      const { clientHeight, scrollHeight } = contentEl;
      if (followBtn && clientHeight > 0 && scrollHeight - clientHeight < 80) onScroll();
    });
    observer.observe(contentEl);
    for (const part of contentEl.children) observer.observe(part);
    cleanups.push(() => observer.disconnect());
  }

  scrollToBottom(false, scrollImpls);

  return {
    withoutOwnMove,
    hold,
    isHeld,
    isFollowing: () => !isHeld() && following,
    isAtBottom: () => !isHeld() && isAtBottom(scrollImpls),
    shouldFollow: () => !isHeld() && (following || Date.now() < forcePreviewFollowUntil),
    // For a message that was just sent: whoever sends one wants to see the answer.
    extendPreviewFollow: (ms = 30000) => {
      wantsNewest = true;
      held = false;
      forcePreviewFollowUntil = Date.now() + ms;
      // Sending makes the message box smaller, and the browser may not have reported yet
      // that it moved the page. Only what comes after this is the user leaving.
      rememberScroll();
    },
    incrementPending: (count) => {
      pendingCount += count;
    },
    showFollowButton,
    forceFollowToBottom,
    scrollAfterLayout,
    dispose: () => {
      disposed = true;
      hideFollowButton();
      for (const fn of cleanups) fn();
    },
  };
}
