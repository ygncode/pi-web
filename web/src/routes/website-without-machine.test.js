// /settings and /schedules on the piremotecontrol website, with no machine in the
// address. The website has no such settings or schedules of its own: it answers "not
// found", or accepts a setting of a machine and keeps nothing.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, pirc, resetMachines } from '../components/machines/machines.test-helpers.js';
import { resetRouteCacheForTests } from '../shared/route-cache.js';
import { refreshMachines } from '../shared/machines-store.svelte.js';
import SchedulesPage from './SchedulesPage.svelte';
import SettingsPage from './SettingsPage.svelte';

const TITLES = 'pi-web:v1:auto-title:enabled';
const TERMINAL = 'pi-web:v1:terminal-live:enabled';
const work = { ...pirc, id: 'work', name: 'Work' };
const q = (selector) => document.querySelector(selector);
const radio = (id) => q(`[data-settings-machine="${id}"]`);
const setting = (key) => q(`[data-setting="${key}"]`);
const saved = () => q('[data-settings-saved].visible');
const text = () => document.body.textContent;

let machines;
let listFails;
let saveFails;
let stored;
let posts;
let requests;

beforeEach(() => {
  machines = [pirc];
  listFails = false;
  saveFails = false;
  stored = { pirc: { [TITLES]: 'false', [TERMINAL]: 'true' }, work: { [TERMINAL]: 'false' } };
  posts = [];
  requests = [];
  localStorage.clear();
  document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
  vi.stubGlobal('fetch', async (input, init) => {
    const url = String(input);
    const body = init?.body && JSON.parse(init.body);
    requests.push(url);
    if (body) posts.push([url, body]);
    if (url === '/api/machines') {
      return listFails
        ? jsonResponse({ error: 'no line' }, 502)
        : jsonResponse({ self: null, machines });
    }
    if (url === '/api/settings') return jsonResponse({ settings: { 'pi-web-theme': 'light' } });
    const [, id, path] = url.match(/^\/m\/([a-z]+)(\/api\/[a-z-]+)/) || [];
    if (!id) return jsonResponse({ error: 'not found' }, 404);
    if (path === '/api/settings') {
      if (body && saveFails) return jsonResponse({ error: 'disk full' }, 500);
      return jsonResponse({ settings: Object.assign(stored[id], body?.settings) });
    }
    if (path === '/api/default-model') {
      return jsonResponse({ provider: 'acme', modelId: id, thinkingLevel: '' });
    }
    if (path === '/api/models') {
      return jsonResponse({ models: [{ provider: 'acme', id, name: id }] });
    }
    if (path === '/api/mcp-servers') return jsonResponse({ servers: [], path: url });
    if (path === '/api/schedules' && !body) {
      return jsonResponse({
        schedules: [{ id: 'a', name: `Job of ${id}`, instructions: 'x', cronExpr: '' }],
      });
    }
    return jsonResponse({});
  });
});
afterEach(() => {
  cleanup();
  resetMachines();
  resetRouteCacheForTests();
  q('meta[name="pi-web-service"]').remove();
  vi.unstubAllGlobals();
});

function open(url) {
  window.history.replaceState({}, '', url);
  if (url.startsWith('/schedules')) {
    refreshMachines(); // what App.svelte does
    render(SchedulesPage);
  } else {
    render(SettingsPage);
  }
}
const asksWebsite = () =>
  requests.filter(
    (url) => !url.startsWith('/m/') && !/^\/api\/(machines|settings|themes)$/.test(url),
  );

it.each([
  ['sessionTitles', TITLES, 'true'],
  ['machineOptions', TERMINAL, 'false'],
])('%s: with one machine, shows its value and saves there', async (section, key, changed) => {
  open(`/settings?section=${section}`);
  await waitFor(() => expect(setting(key)).not.toBeNull());
  await waitFor(() => expect(String(setting(key).checked)).toBe(stored.pirc[key]));
  await fireEvent.click(setting(key));
  await waitFor(() => expect(saved()).not.toBeNull());
  expect(stored.pirc[key]).toBe(changed);
  expect(posts.map(([url]) => url)).toEqual(['/m/pirc/api/settings']);
  expect(radio('pirc')).toBeNull();
});

it('does not say "Saved" when the machine did not save', async () => {
  saveFails = true;
  open('/settings?section=machineOptions');
  await waitFor(() => expect(setting(TERMINAL)).not.toBeNull());
  await fireEvent.click(setting(TERMINAL));
  await waitFor(() => expect(text()).toContain('Could not save on Pi RC: disk full'));
  expect(saved()).toBeNull();
  expect(setting(TERMINAL).checked).toBe(true);
});

it('default model and MCP servers: with one machine, are its own', async () => {
  open('/settings?section=defaultModel');
  await waitFor(() => expect(q('[data-default-model]')?.value).toBe('acme/pirc'));
  await fireEvent.click(q('[data-settings-nav="mcpServers"]'));
  await waitFor(() =>
    expect(q('[data-mcp-settings]')?.textContent).toContain('/m/pirc/api/mcp-servers'),
  );
  expect(text()).not.toContain('not found');
  expect(asksWebsite()).toEqual([]);
});

it('with several machines, the user chooses first', async () => {
  machines = [pirc, work];
  open('/settings?section=machineOptions');
  await waitFor(() => expect(radio('work')).not.toBeNull());
  expect(radio('')).toBeNull();
  expect(q('[data-settings-machines] input:checked')).toBeNull();
  expect(setting(TERMINAL)).toBeNull();
  expect(text()).toContain('Choose a machine.');
  await fireEvent.click(radio('work'));
  await waitFor(() => expect(setting(TERMINAL)?.checked).toBe(false));
  await fireEvent.click(setting(TERMINAL));
  await waitFor(() => expect(saved()).not.toBeNull());
  expect(posts.map(([url]) => url)).toEqual(['/m/work/api/settings']);
  expect(window.location.search).toBe('?section=machineOptions&machine=work');
});

it('never moves to another machine by itself', async () => {
  open('/settings?section=machineOptions');
  await waitFor(() => expect(setting(TERMINAL)?.checked).toBe(true));
  machines = [pirc, work];
  await refreshMachines();
  await waitFor(() => expect(radio('pirc')?.checked).toBe(true));
  machines = [work];
  await refreshMachines();
  await waitFor(() => expect(setting(TERMINAL)).toBeNull());
  expect(radio('work').checked).toBe(false);
});

it.each(['sessionTitles', 'defaultModel', 'schedules'])(
  '%s: without a machine, says what to do',
  async (section) => {
    machines = [];
    open(`/settings?section=${section}`);
    await waitFor(() => expect(q('[data-machine-needed-add]')).not.toBeNull());
    expect(q('.settings-pane [data-setting]')).toBeNull();
    expect(q('[data-testid="schedule-new"]')).toBeNull();
    expect(text()).not.toContain('not found');
    expect(asksWebsite()).toEqual([]);
    await fireEvent.click(q('[data-machine-needed-add]'));
    expect(q('[data-service-machines]')).not.toBeNull();
    expect(window.location.search).toBe('?section=machines');
  },
);

it('offers to try again when the list of machines cannot be loaded', async () => {
  listFails = true;
  open('/settings?section=sessionTitles');
  await waitFor(() => expect(q('[data-machine-needed-retry]')).not.toBeNull());
  expect(setting(TITLES)).toBeNull();
  listFails = false;
  await fireEvent.click(q('[data-machine-needed-retry]'));
  await waitFor(() => expect(setting(TITLES)).not.toBeNull());
});

it('schedules: with one machine, are read and created there', async () => {
  open('/schedules');
  await waitFor(() => expect(text()).toContain('Job of pirc'));
  expect(document.querySelectorAll('[data-schedule-machine]')).toHaveLength(1);
  await fireEvent.click(q('[data-testid="schedule-new"]'));
  await waitFor(() => expect(q('[data-testid="schedule-name"]')).not.toBeNull());
  expect(q('[data-testid="schedule-machine"]')).toBeNull();
  await fireEvent.input(q('[data-testid="schedule-name"]'), { target: { value: 'New' } });
  await fireEvent.input(q('[data-testid="schedule-instructions"]'), { target: { value: 'Do' } });
  await fireEvent.click(q('[data-testid="schedule-save"]'));
  await waitFor(() => expect(posts.map(([url]) => url)).toEqual(['/m/pirc/api/schedules']));
  expect(text()).not.toContain('not found');
  expect(asksWebsite()).toEqual([]);
});

it('schedules: with several machines, lists only those and lets the user choose', async () => {
  machines = [pirc, work];
  open('/schedules');
  await waitFor(() => expect(text()).toContain('Job of pirc'));
  await waitFor(() => expect(text()).toContain('Job of work'));
  expect(document.querySelectorAll('[data-schedule-machine]')).toHaveLength(2);
  expect(text()).not.toContain('This machine');
  await fireEvent.click(q('[data-testid="schedule-new"]'));
  await waitFor(() => expect(q('[data-testid="schedule-machine"]')?.value).toBe(''));
  await fireEvent.input(q('[data-testid="schedule-name"]'), { target: { value: 'New' } });
  await fireEvent.input(q('[data-testid="schedule-instructions"]'), { target: { value: 'Do' } });
  await fireEvent.click(q('[data-testid="schedule-save"]'));
  expect(q('.sched-error').textContent).toBe('Choose a machine.');
  expect(posts).toEqual([]);
  await fireEvent.change(q('[data-testid="schedule-machine"]'), { target: { value: 'work' } });
  await fireEvent.click(q('[data-testid="schedule-save"]'));
  await waitFor(() => expect(posts.map(([url]) => url)).toEqual(['/m/work/api/schedules']));
});

it('schedules: can still choose when only one machine is left while typing', async () => {
  machines = [pirc, work];
  open('/schedules');
  await waitFor(() => expect(text()).toContain('Job of work'));
  await fireEvent.click(q('[data-testid="schedule-new"]'));
  await waitFor(() => expect(q('[data-testid="schedule-machine"]')).not.toBeNull());
  await fireEvent.input(q('[data-testid="schedule-name"]'), { target: { value: 'New' } });
  await fireEvent.input(q('[data-testid="schedule-instructions"]'), { target: { value: 'Do' } });
  machines = [work];
  await refreshMachines();
  await waitFor(() => expect(text()).not.toContain('Job of pirc'));
  await fireEvent.change(q('[data-testid="schedule-machine"]'), { target: { value: 'work' } });
  expect(q('[data-testid="schedule-name"]').value).toBe('New');
  await fireEvent.click(q('[data-testid="schedule-save"]'));
  await waitFor(() => expect(posts.map(([url]) => url)).toEqual(['/m/work/api/schedules']));
});

it('schedules: loads again when the page is shown again', async () => {
  open('/schedules');
  await waitFor(() => expect(text()).toContain('Job of pirc'));
  const loads = () => requests.filter((url) => url === '/m/pirc/api/schedules').length;
  const before = loads();
  document.dispatchEvent(new Event('visibilitychange'));
  await waitFor(() => expect(loads()).toBe(before + 1));
});

it('schedules: names the only machine when it is offline', async () => {
  machines = [{ ...pirc, status: 'offline' }];
  open('/schedules');
  await waitFor(() => expect(q('[data-schedule-machine]')?.textContent).toContain('Offline'));
  expect(requests).not.toContain('/m/pirc/api/schedules');
});

it('schedules: without a machine, leads to adding one', async () => {
  machines = [];
  open('/schedules');
  await waitFor(() => expect(q('[data-machine-needed-add]')).not.toBeNull());
  expect(q('[data-testid="schedule-new"]')).toBeNull();
  expect(q('[data-testid="schedule-new-fab"]')).toBeNull();
  await fireEvent.click(q('[data-machine-needed-add]'));
  expect(window.location.pathname + window.location.search).toBe('/settings?section=machines');
});
