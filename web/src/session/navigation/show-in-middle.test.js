import { expect, it, vi } from 'vitest';
import { showInMiddle } from './show-in-middle.js';

// An entry whose place changes by itself in some frames, as when messages above it are drawn.
function setup(moves) {
  let top = 1000;
  const frames = [];
  const windowImpl = new EventTarget();
  windowImpl.requestAnimationFrame = (run) => frames.push(run);
  const element = document.body.appendChild(document.createElement('div'));
  element.scrollIntoView = vi.fn(() => (top = 300));
  element.getBoundingClientRect = () => ({ top });
  const runFrames = (count) => {
    for (let i = 0; i < count && frames.length; i += 1) {
      top += moves.shift() ?? 0;
      frames.shift()();
    }
    return frames.length;
  };
  return { element, windowImpl, runFrames, top: () => top };
}

it('scrolls again while messages around the entry get their height, then stops', () => {
  const { element, windowImpl, runFrames, top } = setup([0, 250, 0, -80]);
  showInMiddle(element, { windowImpl });
  expect(element.scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'auto' });
  expect(runFrames(50)).toBe(0);
  expect(top()).toBe(300);
});

it('leaves the page alone once the user scrolls', () => {
  const { element, windowImpl, runFrames, top } = setup([0, 0, 500]);
  showInMiddle(element, { windowImpl });
  runFrames(2);
  windowImpl.dispatchEvent(new Event('wheel'));
  const calls = element.scrollIntoView.mock.calls.length;
  expect(runFrames(50)).toBe(0);
  expect(element.scrollIntoView).toHaveBeenCalledTimes(calls);
  expect(top()).toBe(800);
});

it('does not interrupt a glide, and corrects its end', () => {
  const { element, windowImpl, runFrames } = setup([-10, -10, -10]);
  showInMiddle(element, { smooth: true, windowImpl });
  runFrames(4);
  expect(element.scrollIntoView.mock.calls).toEqual([[{ block: 'center', behavior: 'smooth' }]]);
  expect(runFrames(50)).toBe(0);
  expect(element.scrollIntoView).toHaveBeenLastCalledWith({ block: 'center', behavior: 'auto' });
});
