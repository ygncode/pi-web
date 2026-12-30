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
} = {}) {
  const scrollImpls = { documentImpl, windowImpl };
  let following = true;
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

  function showFollowButton() {
    if (followBtn) return;
    followBtn = createFollowButton({
      documentImpl,
      requestAnimationFrameImpl,
      onClick: () => {
        following = true;
        isGoingToEnd = true;
        pendingCount = 0;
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
    isGoingToEnd = false;
    timesLeftBottom++;
    showFollowButton();
  }

  // Whoever follows is at the end: the page must not stay between the two.
  function returnToEnd() {
    if (disposed || !following || isGoingToEnd || isUserScrolling()) return;
    if (!isAtBottom(scrollImpls)) scrollToBottom(false, scrollImpls);
  }

  function onScroll() {
    const currentScroll = getScrollPosition();
    const scrolledUp = currentScroll < lastScrollTop;
    noteLayout();
    const isLayoutChange = Date.now() - layoutChangedAt < LAYOUT_CHANGE_MS;
    lastScrollTop = currentScroll;
    const byUser = isUserScrolling();
    if (byUser && scrolledUp) userScrolledAt = Date.now();

    if (isAtBottom(scrollImpls)) {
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
    following = true;
    pendingCount = 0;
    hideFollowButton();
    scrollAfterLayout(!!smooth);
  }

  on(windowImpl, 'scroll', onScroll, { passive: true });
  if (contentEl) on(contentEl, 'scroll', onScroll, { passive: true });
  // The scroll bar belongs to the element itself, not to anything in it.
  const onPointerDown = ({ target }) => target === contentEl && (userScrolledAt = Date.now());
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
      if (following && !isGoingToEnd && !isUserScrolling()) scrollToBottom(false, scrollImpls);
    });
    viewObserver.observe(contentEl);
    cleanups.push(() => pageObserver.disconnect());
    cleanups.push(() => viewObserver.disconnect());
  }

  scrollToBottom(false, scrollImpls);

  return {
    leaveBottom,
    isFollowing: () => following,
    isAtBottom: () => isAtBottom(scrollImpls),
    shouldFollow: () => following || Date.now() < forcePreviewFollowUntil,
    extendPreviewFollow: (ms = 30000) => {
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
