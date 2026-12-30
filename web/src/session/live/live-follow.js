import { isEditableTarget } from '../ui/search-filters.js';
import {
  createFollowButton,
  isAtBottom,
  removeFollowButton,
  scrollElementAboveComposer,
  scrollToBottom,
  setFollowButtonText,
} from './live-scroll.js';

const USER_SCROLL_GAP_MS = 300;
// The browser may tell of a scroll a little after the change that caused it.
const LAYOUT_CHANGE_MS = 100;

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
  let actedWhileHeld = false;
  let followBtn = null;
  let pendingCount = 0;
  let forcePreviewFollowUntil = 0;
  let lastScrollTop = 0;
  let timesLeftBottom = 0;
  // A smooth scroll to the end is under way.
  let isGoingToEnd = false;
  let disposed = false;
  const contentEl = documentImpl.getElementById('content');
  const cleanups = [];
  const on = (host, type, handler, opts) => {
    host.addEventListener(type, handler, opts);
    cleanups.push(() => host.removeEventListener(type, handler, opts));
  };

  function hold() {
    if (!held) actedWhileHeld = false;
    held = true;
    following = false;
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

  function showFollowButton() {
    if (followBtn) return;
    followBtn = createFollowButton({
      documentImpl,
      requestAnimationFrameImpl,
      onClick: () => {
        goToNewest();
        isGoingToEnd = true;
        scrollToBottom(true, scrollImpls);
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
  lastScrollTop = getScrollPosition();

  // The page also moves when what is on it changes: a sent message gives way to the
  // saved one, a reply grows, the keyboard opens. Only a scroll by the user, or a jump to
  // another place, may end the following.
  function readLayout() {
    const { scrollHeight, clientHeight } = contentEl || documentImpl.documentElement;
    return `${scrollHeight} ${clientHeight}`;
  }
  let lastLayout = readLayout();
  let layoutChangedAt = -Infinity;
  function noteLayout() {
    const layout = readLayout();
    if (layout !== lastLayout) layoutChangedAt = Date.now();
    lastLayout = layout;
  }
  // The last sign of the user scrolling. After the finger is lifted the page rolls on,
  // so each scroll up soon after it counts as another one. Not a scroll down: that is
  // also how the page follows a reply.
  let userScrolledAt = -Infinity;
  const isUserScrolling = () => Date.now() - userScrolledAt < USER_SCROLL_GAP_MS;

  function onUserScroll({ type, key, target }) {
    if (type === 'keydown') {
      const scrollingKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
      if (!scrollingKeys.includes(key) || isEditableTarget(target)) return;
    } else if (contentEl && target && !contentEl.contains(target)) {
      return;
    }
    userScrolledAt = Date.now();
    isGoingToEnd = false;
    // A touch or a turn of the wheel at an older message is not a wish to leave it.
    if (isHeld()) {
      actedWhileHeld = true;
      return;
    }
    if (isAtBottom(scrollImpls)) {
      following = true;
      hideFollowButton();
    } else if (!following) {
      forcePreviewFollowUntil = 0;
      timesLeftBottom++;
      showFollowButton();
    }
  }

  /** The page went to another place, which may be away from the bottom. */
  function leaveBottom() {
    if (isAtBottom(scrollImpls)) return;
    forcePreviewFollowUntil = 0;
    following = false;
    wantsNewest = false;
    isGoingToEnd = false;
    timesLeftBottom++;
    showFollowButton();
  }

  // Whoever follows is at the end: the page must not stay between the two.
  function returnToEnd() {
    if (disposed || !following || isHeld() || isGoingToEnd || isUserScrolling()) return;
    if (!isAtBottom(scrollImpls)) scrollToBottom(false, scrollImpls);
  }

  function onScroll() {
    const currentScroll = getScrollPosition();
    const scrolledUp = currentScroll < lastScrollTop;
    const scrolledDown = currentScroll > lastScrollTop;
    noteLayout();
    const isLayoutChange = Date.now() - layoutChangedAt < LAYOUT_CHANGE_MS;
    lastScrollTop = currentScroll;
    const byUser = isUserScrolling();
    if (byUser && scrolledUp) userScrolledAt = Date.now();

    if (isAtBottom(scrollImpls)) {
      if (isHeld()) {
        if (!actedWhileHeld || !scrolledDown || endsAtOlderMessage()) return;
        held = false;
      }
      following = true;
      isGoingToEnd = false;
      pendingCount = 0;
      hideFollowButton();
      return;
    }
    if (isLayoutChange && !(byUser && scrolledUp)) {
      setTimeoutImpl(returnToEnd, LAYOUT_CHANGE_MS);
      return;
    }
    if (scrolledUp) {
      leaveBottom();
    } else if (!isGoingToEnd) {
      following = false;
      showFollowButton();
    }
  }

  function scrollAfterLayout(smooth, target) {
    // Whoever scrolls up before the layout is done must not be pulled down again.
    const timesLeftBefore = timesLeftBottom;
    const scroll = () => {
      if (disposed || timesLeftBottom !== timesLeftBefore) return;
      isGoingToEnd = Boolean(smooth);
      scrollElementAboveComposer(target, !!smooth, scrollImpls);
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
  // The scroll bar belongs to the element itself, not to anything in it.
  const onPointerDown = ({ target }) => {
    if (target !== contentEl) return;
    userScrolledAt = Date.now();
    actedWhileHeld = true;
  };
  if (contentEl) on(contentEl, 'pointerdown', onPointerDown, { passive: true });
  on(windowImpl, 'wheel', onUserScroll, { passive: true });
  on(windowImpl, 'touchmove', onUserScroll, { passive: true });
  on(windowImpl, 'keydown', onUserScroll, { passive: true });

  if (contentEl && windowImpl.ResizeObserver) {
    // The page can grow without a scroll.
    const pageObserver = new windowImpl.ResizeObserver(noteLayout);
    for (const part of contentEl.children) pageObserver.observe(part);
    // The keyboard opens or closes, or the message box changes its height.
    const viewObserver = new windowImpl.ResizeObserver(() => {
      noteLayout();
      if (following && !isHeld() && !isGoingToEnd && !isUserScrolling())
        scrollToBottom(false, scrollImpls);
    });
    viewObserver.observe(contentEl);
    cleanups.push(() => pageObserver.disconnect());
    cleanups.push(() => viewObserver.disconnect());
  }

  scrollToBottom(false, scrollImpls);

  return {
    leaveBottom,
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
