import { describe, expect, it } from 'vitest';
import { createDoubleTapCheck, DOUBLE_TAP_MS } from './double-tap.js';

const tap = (timeStamp) => ({ detail: 1, timeStamp });

describe('createDoubleTapCheck', () => {
  it.each([
    ['send', 'stop'],
    ['stop', 'send'],
  ])('ignores a tap on %s that turned into %s, for a moment', (first, second) => {
    const { isSecondTap } = createDoubleTapCheck();
    expect(isSecondTap(tap(1000), first)).toBe(false);
    expect(isSecondTap(tap(1060), second)).toBe(true);
    // Counted from the tap that did something, so tapping on does not extend it.
    expect(isSecondTap(tap(1000 + DOUBLE_TAP_MS - 1), second)).toBe(true);
    expect(isSecondTap(tap(1000 + DOUBLE_TAP_MS), second)).toBe(false);
  });

  it('lets the keyboard stop at once, and the same action repeat', () => {
    const { isSecondTap } = createDoubleTapCheck();
    isSecondTap(tap(1000), 'send');
    expect(isSecondTap({ detail: 0, timeStamp: 1010 }, 'stop')).toBe(false);
    expect(isSecondTap(tap(1020), 'send')).toBe(false);
  });

  it('counts every tap after typing', () => {
    const { isSecondTap, forget } = createDoubleTapCheck();
    isSecondTap(tap(1000), 'stop');
    forget();
    expect(isSecondTap(tap(1060), 'send')).toBe(false);
  });
});
