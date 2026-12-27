import { beforeEach, expect, it, vi } from 'vitest';
import { restoreReadingPosition, watchReadingPosition } from './reading-position.js';

const ENTRY = 100;
let content;

// A pane 200 high with entries of 100 each; `ids` may change between visits.
function render(ids, scrollTop) {
  document.body.innerHTML = `<div id="content">${ids
    .map((id) => `<div id="entry-${id}"></div>`)
    .join('')}</div>`;
  content = document.getElementById('content');
  Object.defineProperties(content, {
    clientHeight: { value: 200, configurable: true },
    scrollHeight: { value: ids.length * ENTRY },
  });
  content.scrollTop = scrollTop;
  content.getBoundingClientRect = () => ({ top: 50, bottom: 250 });
  ids.forEach((id, index) => {
    const top = () => 50 + index * ENTRY - content.scrollTop;
    document.getElementById(`entry-${id}`).getBoundingClientRect = () => ({
      top: top(),
      bottom: top() + ENTRY,
    });
  });
}

function read(where, scrollTop) {
  const stop = watchReadingPosition(where);
  content.scrollTop = scrollTop;
  content.dispatchEvent(new Event('scroll'));
  stop();
}

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (callback) => {
    callback();
    return 0;
  });
});

const hub = { machineId: '', sessionId: 's' };
const pirc = { machineId: 'pirc', sessionId: 's' };

it('returns to the same line, also with entries loaded in front', () => {
  render(['a', 'b', 'c', 'd', 'e', 'f'], 0);
  read(hub, 130);
  render(['x', 'y', 'a', 'b', 'c', 'd', 'e', 'f', 'new'], 0);
  expect(restoreReadingPosition(pirc)).toBe(false);
  expect(restoreReadingPosition(hub)).toBe(true);
  expect(content.scrollTop).toBe(330);
});

it('forgets the place at the bottom, so that new messages are followed', () => {
  render(['a', 'b', 'c', 'd', 'e', 'f'], 0);
  read(hub, 130);
  read(hub, 400);
  expect(restoreReadingPosition(hub)).toBe(false);
});

it('keeps the place while the session is hidden', () => {
  render(['a', 'b', 'c', 'd', 'e', 'f'], 0);
  read(hub, 130);
  Object.defineProperty(content, 'clientHeight', { value: 0 });
  read(hub, 0);
  render(['a', 'b', 'c', 'd', 'e', 'f'], 0);
  expect(restoreReadingPosition(hub)).toBe(true);
  expect(content.scrollTop).toBe(130);
});
