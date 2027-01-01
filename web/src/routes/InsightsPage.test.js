import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import {
  jsonResponse,
  pirc,
  resetMachines,
  setMachines,
} from '../components/machines/machines.test-helpers.js';
import { resetRouteCacheForTests } from '../shared/route-cache.js';
import InsightsPage from './InsightsPage.svelte';

const use = (input, more = {}) => ({
  sessions: 1,
  input,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0,
  cost: 0,
  workSeconds: 0,
  ...more,
});

function summary(input = 100) {
  const hours = Array.from({ length: 7 }, () => Array(24).fill(0));
  hours[2][15] = 3600;
  return {
    totals: use(input, { sessions: 2, cost: 4, workSeconds: 3600 }),
    unit: 'day',
    periods: [
      { start: '2026-05-03', ...use(0, { sessions: 0 }) },
      { start: '2026-05-04', ...use(input, { cost: 4 }) },
    ],
    models: [{ provider: 'p', model: 'large-model', ...use(input, { cost: 4 }) }],
    projects: [{ path: '/work/app', ...use(input, { cost: 4 }) }],
    hours,
    sessions: [
      { id: 'a.jsonl', name: 'Live one', project: '/work/app', archived: false, ...use(60) },
      { id: 'b.jsonl', name: 'Old one', project: '/work/app', archived: true, ...use(40) },
    ],
  };
}

let replies;
beforeEach(() => {
  resetRouteCacheForTests();
  window.history.replaceState({ back: '/session?id=s.jsonl' }, '', '/insights');
  replies = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((url) => new Promise((resolve) => replies.push({ url: String(url), resolve }))),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const answer = (index, body, ok = true) =>
  replies[index].resolve({
    ok,
    status: ok ? 200 : 500,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
    text: async () => JSON.stringify(body),
  });

const text = () => document.querySelector('.insights-page').textContent;

describe('InsightsPage', () => {
  it('asks once for 30 days and shows the tokens', async () => {
    render(InsightsPage);
    expect(text()).toContain('Reading your sessions');
    expect(replies).toHaveLength(1);
    expect(replies[0].url).toMatch(/^\/api\/insights\?days=30&tz=/);
    answer(0, summary());
    await vi.waitFor(() => expect(text()).toContain('large-model'));
    expect(text()).toContain('Highest: May 4');
    expect(document.querySelector('.session-header-back').getAttribute('href')).toBe(
      '/session?id=s.jsonl',
    );
  });

  it('links sessions, but not archived ones', async () => {
    render(InsightsPage);
    answer(0, summary());
    const link = await screen.findByText('Live one');
    expect(link.getAttribute('href')).toBe('/session?id=a.jsonl');
    expect(screen.getByText('Old one').closest('a')).toBeNull();
  });

  it('shows another figure without asking again', async () => {
    render(InsightsPage);
    answer(0, summary());
    await fireEvent.click(await screen.findByText('Estimated cost'));
    expect(document.querySelector('.insights-bars .insights-value').textContent).toBe('$4.00');
    await fireEvent.click(screen.getByText('Sessions', { selector: '.insights-figure-label' }));
    expect(text()).not.toContain('Largest sessions');
    expect(replies).toHaveLength(1);
  });

  it('ignores the late answer for a period that is not chosen any more', async () => {
    render(InsightsPage);
    await fireEvent.click(screen.getByText('7 days'));
    expect(replies[1].url).toContain('days=7');
    answer(1, summary(700));
    await vi.waitFor(() => expect(text()).toContain('700'));
    answer(0, summary(300));
    await new Promise((resolve) => setTimeout(resolve));
    expect(text()).not.toContain('300');
  });

  it('reads the bars with the arrow keys', async () => {
    render(InsightsPage);
    answer(0, summary());
    await vi.waitFor(() => expect(document.querySelector('.insights-chart')).toBeTruthy());
    await fireEvent.keyDown(document.querySelector('.insights-chart'), { key: 'ArrowLeft' });
    expect(document.querySelector('.insights-readout').textContent).toMatch(/0\s+May 3/);
  });

  it('keeps what a finger chose, but not what the mouse left', async () => {
    render(InsightsPage);
    answer(0, summary());
    await vi.waitFor(() => expect(document.querySelector('.insights-chart')).toBeTruthy());
    const [chartText, hoursText] = document.querySelectorAll('.insights-readout');
    const point = async (selector, index, parent, pointerType) => {
      const target = document.querySelectorAll(selector)[index];
      // jsdom has no PointerEvent with a pointerType.
      const send = (type, to) =>
        fireEvent(to, Object.assign(new Event(type, { bubbles: true }), { pointerType }));
      await send('pointerenter', target);
      await send('pointerdown', target);
      await send('pointerleave', document.querySelector(parent));
    };
    await point('.insights-column', 0, '.insights-chart', 'touch');
    expect(chartText.textContent).toMatch(/0\s+May 3/);
    await point('.insights-hour', 5, '.insights-hours', 'touch');
    expect(hoursText.textContent).toContain('Mon, 5 AM');
    await point('.insights-column', 0, '.insights-chart', 'mouse');
    expect(chartText.textContent).toContain('Highest');
    await point('.insights-hour', 5, '.insights-hours', 'mouse');
    expect(hoursText.textContent).toContain('Highest');
  });

  it('says when no price is known and when files could not be read', async () => {
    render(InsightsPage);
    const free = summary();
    for (const item of [free.totals, ...free.periods, ...free.models, ...free.projects])
      item.cost = 0;
    answer(0, { ...free, unreadable: 3 });
    await fireEvent.click(await screen.findByText('Estimated cost'));
    expect(text()).toContain('pi knows no price');
    expect(text()).not.toContain('Projects');
    expect(text()).toContain('When pi works');
    expect(text()).toContain('could not read them: 3');
  });

  it('says when nothing was used and when it failed', async () => {
    render(InsightsPage);
    answer(0, { ...summary(0), totals: use(0, { sessions: 0 }) });
    await vi.waitFor(() => expect(text()).toContain('pi was not used in this period.'));
    await fireEvent.click(screen.getByText('All time'));
    answer(1, { error: 'disk trouble' }, false);
    await vi.waitFor(() => expect(screen.getByRole('alert').textContent).toContain('disk trouble'));
  });
});

describe('InsightsPage with several machines', () => {
  const laptop = { ...pirc, id: 'laptop', name: 'Laptop', status: 'offline' };
  const old = { ...pirc, id: 'old', name: 'Old one' };
  let asked;
  let totals;

  beforeEach(() => {
    asked = [];
    const forOthers = summary(50);
    delete forOthers.projects;
    delete forOthers.sessions;
    totals = {
      '/api/insights': () => jsonResponse(summary(100)),
      '/m/pirc/api/insights/totals': () => jsonResponse(forOthers),
      '/m/old/api/insights/totals': () =>
        jsonResponse({ error: 'no', code: 'machine_path_forbidden' }, 403),
    };
    vi.stubGlobal('fetch', async (input) => {
      const url = new URL(String(input), 'http://x');
      if (url.pathname === '/api/machines') {
        return jsonResponse({ self: { name: 'mini' }, machines: [pirc, laptop, old] });
      }
      asked.push(url.pathname);
      return totals[url.pathname]();
    });
    setMachines([pirc, laptop, old]);
  });
  afterEach(() => {
    document.querySelector('meta[name="pi-web-service"]')?.remove();
    localStorage.clear();
    resetMachines();
  });
  const figure = () => document.querySelector('.insights-figure-value').textContent;

  it('adds up who answers and names who is missing and why', async () => {
    render(InsightsPage);
    await vi.waitFor(() => expect(figure()).toBe('150'));
    await vi.waitFor(() => expect(text()).toContain('Old one (Needs a pi-web update)'));
    expect(text()).toContain('Laptop (Offline)');
    const [, rows] = document.querySelectorAll('.insights-bars');
    expect(rows.textContent.replace(/\s+/g, ' ')).toMatch(/mini 100.*Pi RC 50/);
    expect(text()).not.toContain('Largest sessions');
    expect(asked.sort()).toEqual([
      '/api/insights',
      '/m/old/api/insights/totals',
      '/m/pirc/api/insights/totals',
    ]);
  });

  it('shows this machine alone with its projects, without asking again', async () => {
    render(InsightsPage);
    await vi.waitFor(() => expect(figure()).toBe('150'));
    const before = asked.length;
    await fireEvent.click(screen.getByRole('button', { name: 'mini' }));
    expect(figure()).toBe('100');
    expect(text()).toContain('Largest sessions');
    expect(text()).not.toContain('Not in these totals');
    await fireEvent.click(screen.getByText('All machines'));
    expect(figure()).toBe('150');
    expect(asked).toHaveLength(before);
  });

  it('asks only those again that did not answer', async () => {
    render(InsightsPage);
    await vi.waitFor(() => expect(text()).toContain('Old one (Needs'));
    totals['/m/old/api/insights/totals'] = totals['/m/pirc/api/insights/totals'];
    asked = [];
    await fireEvent.click(screen.getByText('Try again'));
    await vi.waitFor(() => expect(figure()).toBe('200'));
    expect(asked).toEqual(['/m/old/api/insights/totals']);
  });

  it('asks no other machine while only this one is shown', async () => {
    localStorage.setItem('pi-web:v1:machines:all-view', 'false');
    const { otherMachines } = await import('../index/other-machines.svelte.js');
    otherMachines.on = false;
    render(InsightsPage);
    await vi.waitFor(() => expect(figure()).toBe('100'));
    expect(asked).toEqual(['/api/insights']);
    otherMachines.on = true;
  });

  it('asks the website for nothing of its own', async () => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
    setMachines([pirc], null);
    render(InsightsPage);
    await vi.waitFor(() => expect(figure()).toBe('50'));
    expect(asked).not.toContain('/api/insights');
    expect(screen.queryByText('All machines')).toBeNull();
  });
});
