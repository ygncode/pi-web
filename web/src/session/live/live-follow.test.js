import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { createFollowScrollController } from './live-follow.js';

function setup({
  scrollHeight = 2000,
  innerHeight = 1000,
  endsAtOlderMessage,
  ResizeObserver,
} = {}) {
  const dom = new JSDOM('<body><main id="content"></main></body>');
  const documentImpl = dom.window.document;
  Object.defineProperty(documentImpl.documentElement, 'scrollHeight', {
    value: scrollHeight,
    configurable: true,
  });
  Object.defineProperty(documentImpl.body, 'scrollHeight', {
    value: scrollHeight,
    configurable: true,
  });

  const handlers = {};
  const windowImpl = {
    scrollY: 0,
    pageYOffset: 0,
    innerHeight,
    ResizeObserver,
    scrollTo: vi.fn(),
    setTimeout: (cb) => {
      cb();
      return 0;
    },
    requestAnimationFrame: (cb) => {
      cb();
      return 0;
    },
    addEventListener: (type, handler) => {
      (handlers[type] ||= []).push(handler);
    },
    removeEventListener: (type, handler) => {
      handlers[type] = (handlers[type] || []).filter((h) => h !== handler);
    },
  };
  const fire = (type, extra = {}) => (handlers[type] || []).forEach((h) => h({ type, ...extra }));

  const controller = createFollowScrollController({
    documentImpl,
    windowImpl,
    requestAnimationFrameImpl: (cb) => {
      cb();
      return 0;
    },
    setTimeoutImpl: (cb, ms) => setTimeout(cb, ms),
    endsAtOlderMessage,
  });
  return { dom, documentImpl, windowImpl, handlers, fire, controller };
}

describe('createFollowScrollController', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  describe('when the chat changes its size without a scroll event', () => {
    function readAbove(top) {
      let resized;
      const disconnect = vi.fn();
      const ResizeObserver = class {
        constructor(callback) {
          resized = callback;
        }
        observe() {}
        disconnect = disconnect;
      };
      const page = setup({ ResizeObserver });
      const content = page.documentImpl.getElementById('content');
      const resize = (clientHeight, scrollHeight) => {
        Object.defineProperty(content, 'clientHeight', { value: clientHeight, configurable: true });
        Object.defineProperty(content, 'scrollHeight', { value: scrollHeight, configurable: true });
        resized();
      };
      content.scrollTop = top;
      resize(500, 2000);
      page.fire('wheel');
      const hasButton = () => page.documentImpl.querySelector('.follow-button') !== null;
      expect(hasButton()).toBe(true);
      return { ...page, resize, hasButton, disconnect };
    }

    it('hides the button when nothing is left to scroll', () => {
      const { controller, resize, hasButton, disconnect } = readAbove(0);
      resize(500, 560);
      expect(hasButton()).toBe(false);
      expect(controller.isFollowing()).toBe(true);
      controller.dispose();
      expect(disconnect).toHaveBeenCalled();
    });

    it.each([
      ['the chat is hidden for a moment', 500, 0, 0],
      ['the message box gets smaller near the end', 1350, 600, 2000],
    ])('does not follow again: %s', (_, top, clientHeight, scrollHeight) => {
      const { controller, resize, hasButton } = readAbove(top);
      resize(clientHeight, scrollHeight);
      resize(500, 2000);
      expect(hasButton()).toBe(true);
      expect(controller.shouldFollow()).toBe(false);
    });
  });

  it('starts following and scrolls to bottom on init', () => {
    const { windowImpl, controller } = setup();
    expect(controller.isFollowing()).toBe(true);
    expect(controller.shouldFollow()).toBe(true);
    expect(windowImpl.scrollTo).toHaveBeenCalledTimes(1);
  });

  it('stops following and shows the follow button when scrolled away from bottom', () => {
    const { documentImpl, windowImpl, fire, controller } = setup();
    windowImpl.scrollY = 0; // remaining = 2000 - 0 - 1000 = 1000 (> threshold)
    fire('scroll');
    expect(controller.isFollowing()).toBe(false);
    expect(documentImpl.querySelector('.follow-button')).not.toBeNull();
  });

  it('keeps following on a downward scrollTop clamp that stays at the bottom', () => {
    const { documentImpl, windowImpl, fire, controller } = setup();
    windowImpl.scrollY = 1000; // remaining = 2000 - 1000 - 1000 = 0 (at bottom)
    fire('scroll');
    expect(controller.isFollowing()).toBe(true);
    // The document shrinks when the streaming preview is finalized/removed, so
    // the browser clamps scrollTop downward — but we are still at the bottom.
    windowImpl.scrollY = 960; // remaining = 40 (< 80 threshold, still at bottom)
    fire('scroll');
    expect(controller.isFollowing()).toBe(true);
    expect(documentImpl.querySelector('.follow-button')).toBeNull();
  });

  it('releases forced follow when the user scrolls up away from the bottom', () => {
    const { windowImpl, fire, controller } = setup();
    windowImpl.scrollY = 1000;
    fire('scroll');
    controller.extendPreviewFollow(30000);
    expect(controller.shouldFollow()).toBe(true);
    windowImpl.scrollY = 0; // remaining = 1000 (away from bottom) and scrolled up
    fire('scroll');
    expect(controller.isFollowing()).toBe(false);
    expect(controller.shouldFollow()).toBe(false);
  });

  it.each([
    ['clamped to the old end', 0, 0, true],
    ['clamped before the app scroll was reported', 18, 0, true],
    ['scrolled farther up', 0, 40, false],
    ['scrolled farther up before the app scroll was reported', 18, 40, false],
  ])(
    'distinguishes a larger viewport from the reader leaving it: %s',
    (_, preview, extra, follows) => {
      const { documentImpl, fire, controller } = setup();
      const content = documentImpl.getElementById('content');
      let height = 2000;
      let viewport = 1000;
      Object.defineProperties(content, {
        scrollHeight: { get: () => height },
        clientHeight: { get: () => viewport },
      });
      content.scrollTo = vi.fn(({ top }) => (content.scrollTop = Math.min(top, height - viewport)));
      content.scrollTop = 1000;
      fire('scroll');
      controller.extendPreviewFollow();
      if (preview) {
        height += preview;
        controller.scrollAfterLayout(false);
        expect(content.scrollTop).toBe(1000 + preview);
        content.scrollTo.mockClear();
      }

      viewport += 130;
      content.scrollTop -= 130 + extra;
      height += 400;
      fire('scroll');

      expect(controller.isFollowing()).toBe(follows);
      expect(controller.shouldFollow()).toBe(follows);
      expect(content.scrollTo).toHaveBeenCalledTimes(follows ? 1 : 0);
    },
  );

  // The heights of a run on an iPad: the line "Working…" goes away, then the message box
  // gets smaller, and the reply lands before the browser reports that it moved the page.
  it.each([
    ['moved to the new end', 0, true],
    ['scrolled farther up', 40, false],
  ])(
    'the end after the page took something away is the one that counts: %s',
    (_, extra, follows) => {
      const { documentImpl, fire, controller } = setup();
      const content = documentImpl.getElementById('content');
      let height = 4413;
      let viewport = 294;
      Object.defineProperties(content, {
        scrollHeight: { get: () => height },
        clientHeight: { get: () => viewport },
      });
      content.scrollTo = vi.fn(({ top }) => (content.scrollTop = Math.min(top, height - viewport)));
      content.scrollTop = height - viewport;
      fire('scroll');
      controller.extendPreviewFollow();
      controller.withoutOwnMove(() => {
        height = 3874;
        content.scrollTop = height - viewport;
      });

      viewport = 386;
      content.scrollTop = height - viewport - extra;
      height = 4825;
      controller.withoutOwnMove(() => {});
      fire('scroll');

      expect(controller.shouldFollow()).toBe(follows);
      expect(content.scrollTo).toHaveBeenCalledTimes(follows ? 1 : 0);
    },
  );

  // The heights of a run on a GitHub computer: the message box gets smaller, and before the
  // browser reports that it moved the page, the line "Working…" goes away and the reply lands.
  it.each([
    ['moved to the new end', 0, true],
    ['scrolled farther up', 40, false],
  ])('a move before the page took something away is not the reader: %s', (_, extra, follows) => {
    const { documentImpl, fire, controller } = setup();
    const content = documentImpl.getElementById('content');
    let height = 3380;
    let viewport = 748;
    Object.defineProperties(content, {
      scrollHeight: { get: () => height },
      clientHeight: { get: () => viewport },
    });
    content.scrollTo = vi.fn(({ top }) => (content.scrollTop = Math.min(top, height - viewport)));
    content.scrollTop = height - viewport;
    fire('scroll');
    controller.extendPreviewFollow();

    viewport = 802;
    content.scrollTop = height - viewport - extra;
    height = 3671;
    controller.withoutOwnMove(() => (height = 3380));
    height = 3867;
    fire('scroll');

    expect(controller.shouldFollow()).toBe(follows);
  });

  // Also from such a run: sending makes the message box smaller, and the queue row makes it
  // larger again before the browser reports that it moved the page.
  it.each([
    ['before the message was sent', 0, true],
    ['up after the message was sent', 40, false],
  ])('a move %s', (_, extra, follows) => {
    const { documentImpl, fire, controller } = setup();
    const content = documentImpl.getElementById('content');
    let height = 3424;
    let viewport = 478;
    Object.defineProperties(content, {
      scrollHeight: { get: () => height },
      clientHeight: { get: () => viewport },
    });
    content.scrollTo = vi.fn(({ top }) => (content.scrollTop = Math.min(top, height - viewport)));
    content.scrollTop = height - viewport;
    fire('scroll');

    viewport = 532;
    content.scrollTop = height - viewport;
    controller.extendPreviewFollow();
    viewport = 440;
    height = 3765;
    content.scrollTop = 3424 - 532 - extra;
    fire('scroll');

    expect(controller.shouldFollow()).toBe(follows);
  });

  it('clicking the follow button re-follows and removes the button', () => {
    const { documentImpl, windowImpl, fire, controller } = setup();
    fire('scroll');
    const btn = documentImpl.querySelector('.follow-button');
    expect(btn).not.toBeNull();
    windowImpl.scrollTo.mockClear();
    btn.click();
    expect(windowImpl.scrollTo).toHaveBeenCalledWith({ top: 2000, behavior: 'smooth' });
    expect(documentImpl.querySelector('.follow-button')).toBeNull();
    expect(controller.isFollowing()).toBe(true);
  });

  it('extendPreviewFollow keeps shouldFollow true while not following', () => {
    const { fire, controller } = setup();
    fire('scroll'); // following becomes false
    expect(controller.shouldFollow()).toBe(false);
    controller.extendPreviewFollow(30000);
    expect(controller.shouldFollow()).toBe(true);
  });

  it('forceFollowToBottom re-follows and scrolls', () => {
    const { windowImpl, fire, controller } = setup();
    fire('scroll');
    expect(controller.isFollowing()).toBe(false);
    windowImpl.scrollTo.mockClear();
    controller.forceFollowToBottom(true);
    expect(controller.isFollowing()).toBe(true);
    expect(windowImpl.scrollTo).toHaveBeenCalled();
  });

  it('ignores non-scrolling keys for follow decisions', () => {
    const { fire, controller } = setup();
    fire('keydown', { key: 'a' });
    expect(controller.isFollowing()).toBe(true);
  });

  it('dispose removes listeners so later scrolls no longer change state', () => {
    const { fire, controller } = setup();
    controller.dispose();
    fire('scroll');
    expect(controller.isFollowing()).toBe(true);
  });

  it('takes its button with it and stops scrolling when disposed', () => {
    vi.useFakeTimers();
    const dom = new JSDOM('<body><main id="content"></main></body>');
    const { document: documentImpl } = dom.window;
    dom.window.scrollTo = vi.fn();
    const frames = [];
    const controller = createFollowScrollController({
      documentImpl,
      windowImpl: dom.window,
      requestAnimationFrameImpl: (callback) => frames.push(callback),
      setTimeoutImpl: setTimeout,
    });
    dom.window.setTimeout = setTimeout;
    controller.showFollowButton();
    controller.scrollAfterLayout(false);
    dom.window.scrollTo.mockClear();
    controller.dispose();
    frames.forEach((run) => run());
    vi.runAllTimers();
    vi.useRealTimers();
    expect(documentImpl.querySelector('.follow-button')).toBeNull();
    expect(dom.window.scrollTo).not.toHaveBeenCalled();
  });

  it('a scroll that waits for the layout does not pull back a user who scrolls up', () => {
    const dom = new JSDOM('<body></body>');
    const { document: documentImpl } = dom.window;
    Object.defineProperty(documentImpl.documentElement, 'scrollHeight', { value: 5000 });
    dom.window.scrollTo = vi.fn();
    const frames = [];
    const timers = [];
    const controller = createFollowScrollController({
      documentImpl,
      windowImpl: dom.window,
      requestAnimationFrameImpl: (callback) => frames.push(callback),
      setTimeoutImpl: (callback) => timers.push(callback),
    });
    dom.window.scrollTo.mockClear();
    controller.scrollAfterLayout(false);
    frames.shift()();
    expect(dom.window.scrollTo).toHaveBeenCalledTimes(1);

    dom.window.scrollY = 3000;
    dom.window.dispatchEvent(new dom.window.Event('scroll'));
    dom.window.scrollY = 100;
    dom.window.dispatchEvent(new dom.window.Event('scroll'));
    timers.shift()();
    expect(dom.window.scrollTo).toHaveBeenCalledTimes(1);

    controller.scrollAfterLayout(false);
    frames.pop()();
    expect(dom.window.scrollTo).toHaveBeenCalledTimes(2);
    controller.dispose();
  });

  describe('withoutOwnMove', () => {
    function sentAtTheEnd() {
      const page = setup();
      page.windowImpl.scrollY = 1000; // the end
      page.fire('scroll');
      page.controller.extendPreviewFollow();
      return page;
    }

    it('a move by the page itself does not count as the user scrolling up', () => {
      const { documentImpl, windowImpl, fire, controller } = sentAtTheEnd();
      controller.withoutOwnMove(() => (windowImpl.scrollY = 972));
      // The reply lands before the scroll is told.
      Object.defineProperty(documentImpl.body, 'scrollHeight', { value: 2400 });
      fire('scroll');
      expect(controller.shouldFollow()).toBe(true);
    });

    it('nor does one just before it that left the page at its end', () => {
      const { documentImpl, windowImpl, fire, controller } = sentAtTheEnd();
      // The queue panel went away: more room for the chat, and less to scroll.
      windowImpl.innerHeight = 1130;
      windowImpl.scrollY = 870;
      controller.withoutOwnMove(() => (windowImpl.scrollY = 842));
      Object.defineProperty(documentImpl.body, 'scrollHeight', { value: 2400 });
      fire('scroll');
      expect(controller.shouldFollow()).toBe(true);
    });

    it('a scroll by the user just before or after it still counts', () => {
      for (const when of ['before', 'after']) {
        const { documentImpl, windowImpl, fire, controller } = sentAtTheEnd();
        if (when === 'before') windowImpl.scrollY = 940;
        controller.withoutOwnMove(() => (windowImpl.scrollY -= 28));
        if (when === 'after') windowImpl.scrollY -= 60;
        Object.defineProperty(documentImpl.body, 'scrollHeight', { value: 2400 });
        fire('scroll');
        expect(controller.shouldFollow(), when).toBe(false);
      }
    });
  });

  describe('at an older message that ends the page', () => {
    // scrollHeight 2000 and innerHeight 1000: the bottom is at 1000.
    function atOlderMessage() {
      let endsAtOlder = true;
      const page = setup({ endsAtOlderMessage: () => endsAtOlder });
      page.windowImpl.scrollY = 1000;
      page.fire('scroll');
      return { ...page, showNewest: () => (endsAtOlder = false) };
    }
    const follows = ({ controller }) =>
      controller.isFollowing() || controller.isAtBottom() || controller.shouldFollow();

    it('does not follow, and shows no button before something is new', () => {
      const page = atOlderMessage();
      page.fire('keydown', { key: 'End' });
      expect(follows(page)).toBe(false);
      expect(page.documentImpl.querySelector('.follow-button')).toBeNull();
    });

    it('still does not follow after a new line so short that the bottom is near', () => {
      const page = atOlderMessage();
      expect(page.controller.isHeld()).toBe(true);
      page.showNewest();
      expect(follows(page)).toBe(false);
      // The page got shorter, for example because a preview was removed.
      page.windowImpl.scrollY = 990;
      page.fire('scroll');
      expect(follows(page)).toBe(false);
    });

    it('stays at the next older message that is opened after that', () => {
      let endsAtOlder = true;
      const { controller } = setup({ endsAtOlderMessage: () => endsAtOlder });
      controller.extendPreviewFollow();
      endsAtOlder = false;
      expect(controller.isHeld()).toBe(false);
      endsAtOlder = true;
      expect(controller.shouldFollow()).toBe(false);
    });

    it('follows again after scrolling down to the newest message', () => {
      const page = atOlderMessage();
      page.showNewest();
      // Not by the page itself.
      page.windowImpl.scrollY = 1010;
      page.fire('scroll');
      expect(follows(page)).toBe(false);

      page.fire('wheel');
      page.windowImpl.scrollY = 1020;
      page.fire('scroll');
      expect(follows(page)).toBe(true);
    });

    it.each([
      ['sending a message', (controller) => controller.extendPreviewFollow()],
      ['starting a command', (controller) => controller.forceFollowToBottom(false)],
    ])('follows after %s, also before it is in the file', (_name, act) => {
      const page = atOlderMessage();
      act(page.controller);
      page.fire('scroll');
      expect(follows(page)).toBe(true);
    });
  });

  describe('while the page glides to a new message', () => {
    // The end is at 1000.
    function gliding() {
      const page = setup();
      page.windowImpl.scrollY = 700;
      page.controller.scrollAfterLayout(true);
      const scroll = (top) => {
        page.windowImpl.scrollY = top;
        page.fire('scroll');
      };
      scroll(750);
      return { ...page, scroll };
    }

    it('still follows, and shows no button', () => {
      const { controller, documentImpl } = gliding();
      expect(controller.isFollowing()).toBe(true);
      expect(documentImpl.querySelector('.follow-button')).toBeNull();
    });

    it('ends with a scroll up, by whatever', () => {
      const { controller, scroll } = gliding();
      scroll(740);
      expect(controller.isFollowing()).toBe(false);
      scroll(745);
      expect(controller.isFollowing()).toBe(false);
    });

    it.each(['wheel', 'touchmove'])('ends with %s, also down', (type) => {
      const { controller, fire, scroll } = gliding();
      fire(type);
      scroll(760);
      expect(controller.isFollowing()).toBe(false);
    });

    it('goes on as long as the page moves', () => {
      const { controller, scroll } = gliding();
      for (let top = 760; top < 900; top += 10) {
        vi.advanceTimersByTime(90);
        scroll(top);
      }
      expect(controller.isFollowing()).toBe(true);
    });

    it('is over when the page stands still short of the end', () => {
      const { controller, documentImpl, scroll } = gliding();
      // Find in page: further down, but not to the end.
      scroll(850);
      vi.advanceTimersByTime(300);
      expect(controller.isFollowing()).toBe(false);
      expect(controller.shouldFollow()).toBe(false);
      expect(documentImpl.querySelector('.follow-button')).not.toBeNull();
    });

    it('ends with a press in the chat, as on its scroll bar', () => {
      const { controller, documentImpl, fire, scroll } = gliding();
      fire('pointerdown', { target: documentImpl.getElementById('content') });
      scroll(760);
      expect(controller.isFollowing()).toBe(false);
    });

    it('is over at the end: a later jump leaves it', () => {
      const { controller, scroll } = gliding();
      scroll(1000);
      scroll(300);
      expect(controller.isFollowing()).toBe(false);
    });
  });
});
