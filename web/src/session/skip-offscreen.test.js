import { expect, it, vi } from 'vitest';
import { skipOffscreen } from './skip-offscreen.js';

function setup(count) {
  const frames = new Map();
  let nextFrame = 1;
  let resized;
  const windowImpl = {
    requestAnimationFrame: (run) => (frames.set(nextFrame, run), nextFrame++),
    cancelAnimationFrame: (id) => frames.delete(id),
    ResizeObserver: class {
      constructor(callback) {
        resized = (width) => callback([{ contentRect: { width } }]);
      }
      observe() {}
      disconnect = vi.fn();
    },
  };
  const list = document.createElement('div');
  document.createElement('div').append(list);
  const add = (n) => {
    for (let i = 0; i < n; i += 1) list.append(document.createElement('div'));
  };
  add(count);
  const runFrame = () => {
    const due = [...frames.values()];
    frames.clear();
    due.forEach((run) => run());
  };
  const measured = () => list.querySelectorAll('[data-measured]').length;
  const action = skipOffscreen(list, { length: count }, { windowImpl });
  return { add, runFrame, measured, action, resize: (width) => resized(width), frames };
}

it('leaves a chat of usual length alone', () => {
  const { runFrame, measured } = setup(299);
  runFrame();
  runFrame();
  expect(measured()).toBe(0);
});

it('marks messages only after they were laid out', () => {
  const { add, runFrame, measured, action } = setup(300);
  runFrame();
  expect(measured()).toBe(0);
  runFrame();
  expect(measured()).toBe(300);

  add(2);
  action.update({ length: 302 });
  runFrame();
  expect(measured()).toBe(300);
  runFrame();
  expect(measured()).toBe(302);
});

it('measures all again when the width changes, and only then', () => {
  const { runFrame, measured, resize } = setup(300);
  resize(700);
  runFrame();
  runFrame();
  resize(700);
  expect(measured()).toBe(300);
  resize(500);
  expect(measured()).toBe(0);
  runFrame();
  runFrame();
  expect(measured()).toBe(300);
});

it('does nothing after the page is gone', () => {
  const { runFrame, measured, action } = setup(300);
  action.destroy();
  runFrame();
  runFrame();
  expect(measured()).toBe(0);
});
