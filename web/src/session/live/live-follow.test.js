import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { createFollowScrollController } from './live-follow.js';

function setup({ scrollHeight = 2000, innerHeight = 1000, endsAtOlderMessage } = {}) {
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
    setTimeoutImpl: (cb) => {
      cb();
      return 0;
    },
    endsAtOlderMessage,
  });
  return { dom, documentImpl, windowImpl, handlers, fire, controller };
}

describe('createFollowScrollController', () => {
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
    const dom = new JSDOM('<body></body>');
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

  describe('when the page moves by itself', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    // #content scrolls: 5000 high, 500 of it on screen.
    function follow() {
      const page = setup();
      const { documentImpl, fire } = page;
      const content = documentImpl.getElementById('content');
      const size = { scrollHeight: 5000, clientHeight: 500 };
      for (const name of ['scrollHeight', 'clientHeight'])
        Object.defineProperty(content, name, { get: () => size[name] });
      content.scrollTo = vi.fn();
      const scroll = (top, changes = {}) => {
        Object.assign(size, changes);
        content.scrollTop = top;
        fire('scroll');
      };
      scroll(4500);
      vi.advanceTimersByTime(1000);
      const button = () => documentImpl.querySelector('.follow-button');
      return { ...page, content, scroll, button };
    }

    it.each([
      ['a sent message gives way to the saved one and the reply', 4472, { scrollHeight: 5394 }],
      ['the reply grows before the scroll is told', 4500, { scrollHeight: 5900 }],
      ['the keyboard opens', 4490, { clientHeight: 250 }],
      [
        'the keyboard closes while the reply grows',
        4300,
        { scrollHeight: 5600, clientHeight: 700 },
      ],
    ])('keeps following: %s', (_name, top, changes) => {
      const { controller, scroll, button } = follow();
      scroll(top, changes);
      expect(controller.isFollowing()).toBe(true);
      expect(button()).toBeNull();
    });

    it('goes back to the end after a move that was not the user', () => {
      const { content, scroll } = follow();
      scroll(4472, { scrollHeight: 5394 });
      expect(content.scrollTo).toHaveBeenCalledWith({ top: 5394, behavior: 'auto' });
    });

    it('finishes a scroll to the end that was planned before the page moved', () => {
      const { controller, content, scroll } = follow();
      scroll(4472, { scrollHeight: 5394 });
      controller.scrollAfterLayout(false);
      expect(content.scrollTo).toHaveBeenCalledWith({ top: 5394, behavior: 'auto' });
    });

    it.each(['touchmove', 'wheel'])(
      'a scroll up by %s ends it, also while the reply grows',
      (type) => {
        const { controller, content, fire, scroll, button } = follow();
        fire(type, { target: content });
        scroll(4300, { scrollHeight: 5200 });
        expect(controller.isFollowing()).toBe(false);
        expect(button()).not.toBeNull();
      },
    );

    it('the page rolling on after the finger is lifted is still the user', () => {
      const { controller, content, fire, scroll } = follow();
      fire('touchmove', { target: content });
      for (const top of [4490, 4470, 4450]) {
        vi.advanceTimersByTime(200);
        scroll(top);
      }
      expect(controller.isFollowing()).toBe(true); // still near the end
      vi.advanceTimersByTime(200);
      scroll(4300, { scrollHeight: 5300 });
      expect(controller.isFollowing()).toBe(false);
    });

    it('following a reply after a touch does not count as the user scrolling', () => {
      const { controller, content, fire, scroll } = follow();
      fire('touchmove', { target: content });
      for (const height of [5100, 5200, 5300, 5400]) {
        vi.advanceTimersByTime(200);
        scroll(height - 500, { scrollHeight: height });
      }
      scroll(4872, { scrollHeight: 5800 });
      expect(controller.isFollowing()).toBe(true);
    });

    it('a finger or a key elsewhere is no scroll of the chat', () => {
      const { controller, documentImpl, fire, scroll } = follow();
      const box = documentImpl.body.appendChild(documentImpl.createElement('textarea'));
      fire('touchmove', { target: box });
      fire('keydown', { key: ' ', target: box });
      scroll(4472, { scrollHeight: 5394 });
      expect(controller.isFollowing()).toBe(true);
    });

    it('a jump to an older message ends it, also when entries were loaded for it', () => {
      const { controller, content, scroll } = follow();
      content.scrollTop = 900;
      controller.leaveBottom();
      scroll(900, { scrollHeight: 9000 });
      expect(controller.isFollowing()).toBe(false);
      expect(controller.shouldFollow()).toBe(false);
    });

    it('dragging the scroll bar or a search in the page ends it', () => {
      const { controller, scroll } = follow();
      scroll(3000);
      expect(controller.isFollowing()).toBe(false);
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
});
