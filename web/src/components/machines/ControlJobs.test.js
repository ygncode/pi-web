import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse } from './machines.test-helpers.js';
import ControlJobs from './ControlJobs.svelte';

const first = {
  id: 'a',
  computer: 'win',
  fromSession: 'Lead',
  kind: 'start',
  project: '/home/me/app',
  newFolder: true,
  model: 'p/m',
  message: 'Run <b>all</b> tests\nthen stop',
};
const second = { id: 'b', computer: 'win', kind: 'message', sessionName: 'Tests', message: 'more' };

let streams;
class FakeEventSource extends EventTarget {
  constructor(url) {
    super();
    this.url = url;
    this.readyState = 1;
    streams.push(this);
  }
  close() {}
}
const tell = (count) => {
  for (const stream of streams)
    stream.dispatchEvent(new MessageEvent('control-jobs', { data: JSON.stringify({ count }) }));
};

const card = () => document.querySelector('.control-job');
const yes = () => card().querySelector('.control-job-yes');
const no = () => [...card().querySelectorAll('button')].find((button) => button !== yes());

function computer(jobs, answer = () => jsonResponse({ state: 'started' })) {
  const posts = [];
  const fetchImpl = vi.fn(async (_url, { body } = {}) => {
    if (!body) return jsonResponse({ jobs });
    posts.push(JSON.parse(body));
    return answer();
  });
  return { fetchImpl, posts, set: (next) => (jobs = next) };
}

beforeEach(() => {
  streams = [];
  vi.stubGlobal('EventSource', FakeEventSource);
});
afterEach(() => {
  vi.useRealTimers();
  cleanup();
  vi.unstubAllGlobals();
});

async function show(site) {
  render(ControlJobs, { machineId: '', settleMs: 10, fetchImpl: site.fetchImpl });
  tell(1);
  await waitFor(() => expect(card()).not.toBeNull());
}

it('asks for nothing until it is told that something waits', async () => {
  const site = computer([first]);
  render(ControlJobs, { machineId: '', fetchImpl: site.fetchImpl });
  tell(0);
  expect(site.fetchImpl).not.toHaveBeenCalled();
  tell(1);
  await waitFor(() => expect(card()).not.toBeNull());
  expect(site.fetchImpl).toHaveBeenCalledTimes(1);
  tell(0);
  await waitFor(() => expect(card()).toBeNull());
});

it('shows all of it as plain text', async () => {
  await show(computer([first]));
  expect(card().querySelector('pre').textContent).toBe(first.message);
  expect(card().querySelector('b')).toBeNull();
  expect(card().querySelector('h3').textContent).toContain('2 lines');
  for (const text of ['win', '/home/me/app', 'Lead', 'p/m', 'does not exist yet'])
    expect(card().textContent).toContain(text);
});

it('says yes to the job that is shown, and a second tap does not reach the next', async () => {
  // The test holds the clock: however slow the computer is, only tick() lets time pass.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const until = async (isSo) => {
    while (!isSo()) await new Promise((resolve) => setImmediate(resolve));
  };
  const tick = (ms) => vi.advanceTimersByTimeAsync(ms);
  const site = computer([first, second]);
  render(ControlJobs, { machineId: 'mini', fetchImpl: site.fetchImpl });
  tell(1);
  await until(card);
  expect(yes().disabled).toBe(true);
  await tick(800);
  expect(yes().disabled).toBe(false);
  await fireEvent.click(yes());
  // Before every step while the first one is answered and the second takes its place.
  // dispatchEvent, because click() does nothing on a button that still shows as disabled.
  const click = () => new MouseEvent('click', { bubbles: true });
  for (let tap = 1; !card().textContent.includes(second.sessionName); tap += 1) {
    yes().dispatchEvent(click());
    no().dispatchEvent(click());
    await (tap % 100 ? Promise.resolve() : new Promise((resolve) => setImmediate(resolve)));
  }
  await tick(700);
  await fireEvent.click(yes());
  await fireEvent.click(no());
  expect(site.posts).toEqual([{ id: 'a', yes: true }]);
  expect(site.fetchImpl.mock.calls.at(-1)[0]).toBe('/m/mini/api/control/jobs');
  await tick(100);
  await fireEvent.click(no());
  await until(() => !card());
  expect(site.posts[1]).toEqual({ id: 'b', yes: false });
});

it('takes a yes only after a long text was read to its end', async () => {
  const sizes = { scrollHeight: 900, clientHeight: 200 };
  for (const [name, value] of Object.entries(sizes))
    vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(value);
  const site = computer([first]);
  await show(site);
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(yes().disabled).toBe(true);
  expect(no().disabled).toBe(false);
  const text = card().querySelector('pre');
  text.scrollTop = 700;
  await fireEvent.scroll(text);
  await waitFor(() => expect(yes().disabled).toBe(false));
  vi.restoreAllMocks();
});

it('can be put off until another one comes', async () => {
  const site = computer([first]);
  await show(site);
  await fireEvent.click(card().querySelector('.control-job-later'));
  await waitFor(() => expect(card()).toBeNull());
  tell(1); // the stream connected again
  await waitFor(() => expect(site.fetchImpl).toHaveBeenCalledTimes(2));
  expect(card()).toBeNull();
  site.set([first, second]);
  tell(2);
  await waitFor(() => expect(card()).not.toBeNull());
  expect(site.posts).toEqual([]);
});

it('looks again when the answer did not count', async () => {
  const site = computer([first], () => {
    site.set([]);
    return jsonResponse({ error: 'does not wait any more' }, 409);
  });
  await show(site);
  await waitFor(() => expect(yes().disabled).toBe(false), { timeout: 6000 });
  await fireEvent.click(yes());
  await waitFor(() => expect(card()).toBeNull());
  expect(document.body.textContent).toContain('does not wait any more');
});
