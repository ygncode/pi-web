import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import SchedulesPanel from './SchedulesPanel.svelte';
import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
import { navigate } from '../../shared/navigation.js';
import { resetRouteCacheForTests } from '../../shared/route-cache.js';
import {
  jsonResponse,
  pirc,
  resetMachines,
  setMachines,
} from '../machines/machines.test-helpers.js';

vi.mock('../../shared/confirm-dialog.svelte.js', () => ({ confirmDialog: vi.fn() }));
vi.mock('../../shared/navigation.js', () => ({ navigate: vi.fn() }));

const work = { ...pirc, id: 'work', name: 'Work', status: 'offline' };
const schedule = (name) => ({
  id: 'same-id',
  name,
  instructions: 'x',
  cronExpr: '',
  enabled: true,
  projectPath: '/repo',
});
const group = (id) => document.querySelector(`[data-schedule-machine="${id}"]`);
const inGroup = (id, testId) => group(id).querySelector(`[data-testid="${testId}"]`);
const byTestId = (id) => document.querySelector(`[data-testid="${id}"]`);
// A card takes one action at a time.
const cardIsFree = (id) =>
  waitFor(() => expect(inGroup(id, 'schedule-run').getAttribute('aria-disabled')).toBe('false'));
const requests = (method = 'GET') =>
  fetch.mock.calls.filter(([, init]) => (init?.method || 'GET') === method).map(([url]) => url);

let replies;
let machines;

beforeEach(() => {
  machines = [pirc, work];
  setMachines(machines);
  replies = {
    '/api/schedules': { schedules: [schedule('Hub job')] },
    '/m/pirc/api/schedules': { schedules: [schedule('Remote job')] },
    '/api/models': { models: [{ provider: 'p', id: 'hub-model' }] },
    '/m/pirc/api/models': { models: [{ provider: 'p', id: 'remote-model' }] },
    '/api/recent-locations': { locations: ['/hub'] },
    '/m/pirc/api/recent-locations': { locations: ['/remote'] },
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init) => {
      if (url === '/api/machines') return jsonResponse({ self: { name: 'mini' }, machines });
      const reply = init?.method ? undefined : replies[url];
      return typeof reply === 'function' ? reply() : jsonResponse(reply ?? { ok: true });
    }),
  );
  confirmDialog.mockResolvedValue(true);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  resetMachines();
  resetRouteCacheForTests();
});

async function renderBoth() {
  const view = render(SchedulesPanel);
  await waitFor(() => {
    expect(group('').textContent).toContain('Hub job');
    expect(group('pirc').textContent).toContain('Remote job');
  });
  return view;
}

it('groups schedules by machine and never asks an offline one', async () => {
  await renderBoth();
  expect(
    [...document.querySelectorAll('[data-schedule-machine]')].map(
      (el) => el.dataset.scheduleMachine,
    ),
  ).toEqual(['', 'pirc', 'work']);
  expect(group('work').textContent).toContain('Offline');
  expect(requests().some((url) => url.startsWith('/m/work/'))).toBe(false);
});

it("puts a remote page's own machine first", async () => {
  window.history.replaceState({}, '', '/m/pirc/schedules');
  await renderBoth();
  expect(document.querySelector('[data-schedule-machine]').dataset.scheduleMachine).toBe('pirc');
});

it('shows no machine names or machine field with one machine', async () => {
  machines = [];
  setMachines([]);
  render(SchedulesPanel);
  await waitFor(() => expect(document.body.textContent).toContain('Hub job'));
  expect(document.querySelector('.schedule-machine-heading')).toBeNull();
  await fireEvent.click(byTestId('schedule-new'));
  await waitFor(() => expect(byTestId('schedule-name')).not.toBeNull());
  expect(byTestId('schedule-machine')).toBeNull();
});

it('does not let a slow machine hold back the others', async () => {
  replies['/m/pirc/api/schedules'] = () => new Promise(() => {});
  render(SchedulesPanel);
  await waitFor(() => expect(group('').textContent).toContain('Hub job'));
  expect(group('pirc').textContent).toContain('Loading');
});

it("sends every action to the schedule's own machine", async () => {
  await renderBoth();
  await fireEvent.click(inGroup('pirc', 'schedule-toggle'));
  await waitFor(() => expect(requests('POST')).toEqual(['/m/pirc/api/schedule?id=same-id']));
  await cardIsFree('pirc');

  replies['/m/pirc/api/schedule/runs?id=same-id'] = {
    runs: [{ id: 1, sessionId: 's.jsonl', status: 'ok' }],
  };
  await fireEvent.click(inGroup('pirc', 'schedule-runs'));
  await waitFor(() => expect(inGroup('pirc', 'run-open')).not.toBeNull());
  expect(group('').querySelector('.run-log')).toBeNull();
  await fireEvent.click(inGroup('pirc', 'run-open'));
  expect(navigate).toHaveBeenCalledWith('/m/pirc/session?id=s.jsonl');

  await fireEvent.click(inGroup('pirc', 'schedule-delete'));
  await waitFor(() => expect(requests('DELETE')).toEqual(['/m/pirc/api/schedule?id=same-id']));
  expect(confirmDialog.mock.calls[0][0].message).toContain('On Pi RC:');
  await cardIsFree('pirc');

  await fireEvent.click(inGroup('pirc', 'schedule-run'));
  await waitFor(() =>
    expect(requests('POST')).toContain('/m/pirc/api/schedule/run?background=1&id=same-id'),
  );
});

it('creates on the chosen machine with its own models and folders', async () => {
  await renderBoth();
  await fireEvent.click(byTestId('schedule-new'));
  await waitFor(() => expect(byTestId('schedule-machine')).not.toBeNull());
  const select = byTestId('schedule-machine');
  expect(select.value).toBe('');
  expect(select.querySelector('[value="work"]').disabled).toBe(true);

  await fireEvent.click(document.querySelector('.model-trigger'));
  await fireEvent.click(document.querySelector('.model-item'));
  await fireEvent.input(byTestId('schedule-project'), { target: { value: '/hub' } });
  await fireEvent.input(byTestId('schedule-name'), { target: { value: 'New' } });
  await fireEvent.input(byTestId('schedule-instructions'), { target: { value: 'Do it' } });

  await fireEvent.change(select, { target: { value: 'pirc' } });
  expect(byTestId('schedule-project').value).toBe('');
  expect(document.querySelector('.model-trigger').textContent).not.toContain('hub-model');
  await fireEvent.click(document.querySelector('.model-trigger'));
  await waitFor(() =>
    expect(document.querySelector('.model-item')?.textContent).toContain('remote-model'),
  );
  await fireEvent.focus(byTestId('schedule-project'));
  expect(document.querySelector('.project-item').textContent).toContain('/remote');

  await fireEvent.click(byTestId('schedule-save'));
  await waitFor(() => expect(requests('POST')).toEqual(['/m/pirc/api/schedules']));
  const [, init] = fetch.mock.calls.find(([, options]) => options?.method === 'POST');
  expect(JSON.parse(init.body)).toMatchObject({ name: 'New', modelId: '', projectPath: '' });
});

it('ignores models that arrive after another machine was chosen', async () => {
  let answer;
  replies['/m/pirc/api/models'] = () => new Promise((resolve) => (answer = resolve));
  await renderBoth();
  await fireEvent.click(byTestId('schedule-new'));
  await waitFor(() => expect(byTestId('schedule-machine')).not.toBeNull());
  await fireEvent.change(byTestId('schedule-machine'), { target: { value: 'pirc' } });
  await waitFor(() => expect(answer).toBeTypeOf('function'));
  await fireEvent.change(byTestId('schedule-machine'), { target: { value: '' } });
  answer(jsonResponse({ models: [{ provider: 'p', id: 'remote-model' }] }));
  await new Promise((resolve) => setTimeout(resolve));
  await fireEvent.click(document.querySelector('.model-trigger'));
  expect(document.querySelector('.model-list').textContent).toContain('hub-model');
  expect(document.querySelector('.model-list').textContent).not.toContain('remote-model');
});

it('keeps the machine fixed when editing', async () => {
  await renderBoth();
  await fireEvent.click(inGroup('pirc', 'schedule-edit'));
  await waitFor(() => expect(byTestId('schedule-machine')).not.toBeNull());
  expect(byTestId('schedule-machine').value).toBe('pirc');
  expect(byTestId('schedule-machine').disabled).toBe(true);
  await fireEvent.click(byTestId('schedule-save'));
  await waitFor(() => expect(requests('POST')).toEqual(['/m/pirc/api/schedule?id=same-id']));
});

it('refreshes other machines every 30 seconds and loads one that comes back', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  const view = await renderBoth();
  replies['/m/pirc/api/schedules'] = { schedules: [schedule('Changed')] };
  replies['/m/work/api/schedules'] = { schedules: [schedule('Work job')] };
  machines = [pirc, { ...work, status: 'pi_not_ready' }];
  vi.advanceTimersByTime(30_000);
  await waitFor(() => {
    expect(group('pirc').textContent).toContain('Changed');
    expect(group('work').textContent).toContain('Work job');
  });
  view.unmount();
  fetch.mockClear();
  vi.advanceTimersByTime(60_000);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(fetch).not.toHaveBeenCalled();
});

it('keeps lists apart by machine on a revisit', async () => {
  (await renderBoth()).unmount();
  render(SchedulesPanel);
  expect(group('').textContent).toContain('Hub job');
  expect(group('').textContent).not.toContain('Remote job');
  expect(group('pirc').textContent).toContain('Remote job');
});

// Answers POST and DELETE requests only when the test says so.
function holdWrites() {
  const answers = [];
  const answerNow = fetch.getMockImplementation();
  fetch.mockImplementation((url, init) =>
    init?.method ? new Promise((resolve) => answers.push(resolve)) : answerNow(url, init),
  );
  return answers;
}

it('answers a click on Run now at once and starts one run', async () => {
  await renderBoth();
  const answers = holdWrites();
  const button = inGroup('pirc', 'schedule-run');
  await fireEvent.click(button);
  expect(button.textContent).toContain('Starting…');
  expect(button.getAttribute('aria-disabled')).toBe('true');
  await fireEvent.click(button);
  await fireEvent.click(inGroup('pirc', 'schedule-toggle'));
  expect(requests('POST')).toHaveLength(1);
  // The same schedule id on another machine is another schedule.
  expect(inGroup('', 'schedule-run').textContent).toContain('Run now');

  answers[0](jsonResponse({ ok: true, sessionId: 'new.jsonl' }));
  await waitFor(() => expect(navigate).toHaveBeenCalledWith('/m/pirc/session?id=new.jsonl'));
  // The page stays on screen while the session opens.
  await fireEvent.click(button);
  expect(requests('POST')).toHaveLength(1);
});

it('shows why a run failed on its own card and lets the user try again', async () => {
  await renderBoth();
  const answers = holdWrites();
  await fireEvent.click(inGroup('pirc', 'schedule-run'));
  answers[0](jsonResponse({ error: 'pi executable not found' }, 500));
  await waitFor(() =>
    expect(inGroup('pirc', 'schedule-card').querySelector('[role="alert"]')?.textContent).toBe(
      'pi executable not found',
    ),
  );
  expect(group('').querySelector('[role="alert"]')).toBeNull();
  await fireEvent.click(inGroup('pirc', 'schedule-run'));
  expect(requests('POST')).toHaveLength(2);
  expect(group('pirc').querySelector('[role="alert"]')).toBeNull();
});

it('shows that pausing and deleting are under way', async () => {
  await renderBoth();
  const answers = holdWrites();
  await fireEvent.click(inGroup('', 'schedule-toggle'));
  expect(inGroup('', 'schedule-toggle').textContent).toContain('Saving…');
  await fireEvent.click(inGroup('pirc', 'schedule-delete'));
  await waitFor(() =>
    expect(inGroup('pirc', 'schedule-delete').textContent).toContain('Deleting…'),
  );
  answers.forEach((answer) => answer(jsonResponse({ ok: true })));
  await waitFor(() => {
    expect(inGroup('', 'schedule-toggle').textContent).toContain('Pause');
    expect(inGroup('pirc', 'schedule-delete').textContent).toContain('Delete');
  });
});
