import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createWaitingStop } from './waiting-stop.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function setup() {
  const showWaiting = vi.fn();
  const stop = createWaitingStop({ showWaiting });
  let answer;
  const request = vi.fn(
    (signal) =>
      new Promise((resolve, reject) => {
        answer = resolve;
        signal.addEventListener('abort', () => reject(new Error('aborted')));
      }),
  );
  return { showWaiting, stop, sent: stop.send(request), answer: (value) => answer(value) };
}

it('says after three seconds that there is no answer yet, until it comes', async () => {
  const { showWaiting, sent, answer } = setup();
  vi.advanceTimersByTime(2999);
  expect(showWaiting).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(showWaiting.mock.calls).toEqual([[true]]);
  answer('ok');
  await expect(sent).resolves.toBe('ok');
  expect(showWaiting).toHaveBeenLastCalledWith(false);
});

it('drops a Stop that still waits when a newer run starts', async () => {
  const { showWaiting, stop, sent } = setup();
  stop.onRun('idle');
  stop.onRun('running');
  await expect(sent).rejects.toMatchObject({ isDropped: true });
  expect(showWaiting).toHaveBeenLastCalledWith(false);
});

it('keeps a Stop that was pressed before its own run was announced', async () => {
  const { stop, sent, answer } = setup();
  stop.onRun('running');
  stop.onRun('idle');
  answer('ok');
  await expect(sent).resolves.toBe('ok');
});
