import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isRefusal, wasDelivered } from './message-delivery.js';

const said = (id, text) => ({ id, type: 'message', message: { role: 'user', content: text } });
let session;
let queue;
let state;
let steering;
let bashOnly;
let isConnected;
let urls;

beforeEach(() => {
  vi.useFakeTimers();
  session = [said('e1', 'continue')];
  queue = [];
  state = 'idle';
  steering = undefined;
  bashOnly = undefined;
  isConnected = true;
  urls = [];
  window.fetch = vi.fn(async (url) => {
    urls.push(url);
    if (!isConnected) throw new TypeError('Failed to fetch');
    if (url.includes('/api/chat/queue')) return Response.json({ items: queue });
    if (url.includes('/api/worker-status')) return Response.json({ state, steering, bashOnly });
    const entries = url.includes('paginate=1') ? session.slice(-2) : session;
    return Response.json({ entries });
  });
});

afterEach(() => vi.useRealTimers());

const ask = (sent = {}, machineId = '') => {
  const answer = vi.fn();
  void wasDelivered(
    { message: 'continue', lastEntryId: 'e1', ...sent },
    { machineId, findSessionId: () => 's' },
  ).then(answer);
  return answer;
};

describe('wasDelivered', () => {
  it('finds it in the session or the queue, on its own machine', async () => {
    session.push(said('e2', 'continue'));
    const inSession = ask({}, 'pirc');
    await vi.advanceTimersByTimeAsync(0);
    expect(inSession).toHaveBeenCalledWith(true);
    expect(urls.every((url) => url.startsWith('/m/pirc/api/'))).toBe(true);

    session.pop();
    queue = [{ message: 'continue' }];
    const inQueue = ask();
    await vi.advanceTimersByTimeAsync(0);
    expect(inQueue).toHaveBeenCalledWith(true);
  });

  it('is not misled by the same text said or queued before', async () => {
    queue = [{ message: 'continue' }];
    const answer = ask({ pending: 1 });
    await vi.advanceTimersByTimeAsync(0);
    expect(answer).toHaveBeenCalledWith(false);
  });

  it('is not misled by it when the entry before is no longer in the loaded end', async () => {
    session.push(said('e2', 'other'), said('e3', 'more'), said('e4', 'even more'));
    const answer = ask({ lastEntryId: 'e2' });
    await vi.advanceTimersByTimeAsync(0);
    expect(answer).toHaveBeenCalledWith(false);
    session.push(said('e5', 'continue'), said('e6', 'x'), said('e7', 'y'));
    const later = ask({ lastEntryId: 'e2' });
    await vi.advanceTimersByTimeAsync(0);
    expect(later).toHaveBeenCalledWith(true);
  });

  it('finds a steer that pi holds back until its tool call ends', async () => {
    state = 'running';
    steering = ['other', 'continue'];
    const answer = ask();
    await vi.advanceTimersByTimeAsync(0);
    expect(answer).toHaveBeenCalledWith(true);

    const sameAgain = ask({ pending: 1 });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(sameAgain).toHaveBeenCalledWith(false);
  });

  it('does not wait for a shell command', async () => {
    state = 'running';
    bashOnly = true;
    const answer = ask();
    await vi.advanceTimersByTimeAsync(0);
    expect(answer).toHaveBeenCalledWith(false);
  });

  it('waits while pi starts', async () => {
    state = 'running';
    const answer = ask();
    await vi.advanceTimersByTimeAsync(4000);
    expect(answer).not.toHaveBeenCalled();
    session.push(said('e2', 'continue'));
    await vi.advanceTimersByTimeAsync(500);
    expect(answer).toHaveBeenCalledWith(true);
  });

  it('looks again when the connection is back, and gives up after 10 seconds', async () => {
    isConnected = false;
    session.push(said('e2', 'continue'));
    const back = ask();
    await vi.advanceTimersByTimeAsync(3000);
    expect(back).not.toHaveBeenCalled();
    isConnected = true;
    await vi.advanceTimersByTimeAsync(500);
    expect(back).toHaveBeenCalledWith(true);

    isConnected = false;
    const never = ask();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(never).toHaveBeenCalledWith(false);
    const requests = urls.length;
    await vi.advanceTimersByTimeAsync(5000);
    expect(urls).toHaveLength(requests);
  });
});

it.each([
  [404, null, true],
  [500, { error: 'boom' }, true],
  [502, { error: 'machine token rejected', code: 'machine_unauthorized' }, true],
  [502, { error: 'could not reach machine', code: 'machine_offline' }, false],
  [504, null, false],
  [202, { ok: true }, false],
])('HTTP %i with %j is a refusal: %s', (status, data, expected) => {
  expect(isRefusal({ status }, data)).toBe(expected);
});
