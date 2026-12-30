// Settings of several machines on one page: each request goes to the chosen
// machine, and nothing of one machine ends up on another.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, pirc, resetMachines } from '../components/machines/machines.test-helpers.js';
import { confirmRequest, settleConfirm } from '../shared/confirm-dialog.svelte.js';
import SettingsPage from './SettingsPage.svelte';

const TITLES = 'pi-web:v1:auto-title:enabled';
const TERMINAL = 'pi-web:v1:terminal-live:enabled';
const q = (selector) => document.querySelector(selector);
const radio = (id) => q(`[data-settings-machine="${id}"]`);
const setting = (key) => q(`[data-setting="${key}"]`);

let machines;
let handlers;
let posts;

beforeEach(() => {
  machines = [pirc];
  posts = [];
  handlers = {};
  localStorage.clear();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input, init) => {
      const url = String(input);
      const body = init?.body && JSON.parse(init.body);
      if (body) posts.push([url, body]);
      if (url === '/api/machines') return jsonResponse({ self: { name: 'mini' }, machines });
      if (handlers[url]) return handlers[url](body);
      if (url.endsWith('/api/models')) {
        const id = url.startsWith('/m/') ? 'remote' : 'local';
        return jsonResponse({ models: [{ provider: 'acme', id, name: id }] });
      }
      if (url.endsWith('/api/settings')) return jsonResponse({ settings: body?.settings || {} });
      if (url.endsWith('/api/mcp-servers')) return jsonResponse({ servers: [], path: url });
      return jsonResponse({});
    }),
  );
});
afterEach(() => {
  cleanup();
  settleConfirm(false);
  resetMachines();
  vi.unstubAllGlobals();
});

function open(url) {
  window.history.replaceState({}, '', url);
  render(SettingsPage);
}
async function choose(id) {
  await waitFor(() => expect(radio(id)).not.toBeNull());
  await fireEvent.click(radio(id));
}
function deferred() {
  let resolve;
  const promise = new Promise((done) => (resolve = done));
  return { promise, resolve };
}

it('shows no groups, chooser or machine name with one machine', async () => {
  machines = [];
  open('/settings?section=machineOptions');
  await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/machines', expect.anything()));
  await waitFor(() => expect(setting(TERMINAL)).not.toBeNull());
  expect(setting('pi-web:v1:show-btw-in-index')).not.toBeNull();
  expect(q('[data-settings-group]')).toBeNull();
  expect(q('[data-settings-machines]')).toBeNull();
  expect(q('.settings-pane').textContent).not.toContain('mini');
});

it('groups the menu and keeps the chosen machine between sections and in the URL', async () => {
  open('/settings?section=machineOptions');
  await choose('pirc');
  expect(q('[data-settings-group="machine"]')).not.toBeNull();
  expect(window.location.search).toBe('?section=machineOptions&machine=pirc');
  await fireEvent.click(q('[data-settings-nav="mcpServers"]'));
  expect(window.location.search).toBe('?section=mcpServers&machine=pirc');
  expect(radio('pirc').checked).toBe(true);
  await waitFor(() =>
    expect(q('[data-mcp-settings]').textContent).toContain('/m/pirc/api/mcp-servers'),
  );
});

it('restores the machine from the URL, and starts on the page machine otherwise', async () => {
  open('/settings?section=mcpServers&machine=pirc');
  await waitFor(() => expect(radio('pirc')?.checked).toBe(true));
  expect(fetch).not.toHaveBeenCalledWith('/api/mcp-servers', expect.anything());
  cleanup();
  open('/m/pirc/settings?section=mcpServers');
  await waitFor(() => expect(radio('pirc')?.checked).toBe(true));
  await choose('');
  expect(window.location.search).toBe('?section=mcpServers&machine=');
  await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/mcp-servers', expect.anything()));
});

it('falls back to the page machine for one that is not in the list', async () => {
  open('/settings?section=mcpServers&machine=gone');
  await waitFor(() => expect(radio('')?.checked).toBe(true));
  await waitFor(() => expect(q('[data-mcp-empty]')).not.toBeNull());
});

it('saves only on the chosen machine and leaves the local cache alone', async () => {
  localStorage.setItem(TITLES, 'true');
  handlers['/m/pirc/api/settings'] = (body) =>
    jsonResponse({ settings: { 'pi-web-theme': 'sea', [TITLES]: 'false', ...body?.settings } });
  open('/settings?section=sessionTitles&machine=pirc');
  await waitFor(() => expect(setting(TITLES)?.checked).toBe(false));
  await waitFor(() => expect(q('option[value="acme/remote"]')).not.toBeNull());
  await fireEvent.click(setting(TITLES));
  await waitFor(() => expect(q('[data-settings-saved].visible')).not.toBeNull());
  expect(posts).toEqual([
    ['/m/pirc/api/settings', { settings: { [TITLES]: 'true' }, change: expect.anything() }],
  ]);
  await fireEvent.click(setting(TITLES));
  await waitFor(() => expect(posts).toHaveLength(2));
  expect(localStorage.getItem(TITLES)).toBe('true');
  expect(Object.keys(localStorage).filter((key) => key.includes('pirc'))).toEqual([]);
  expect(document.documentElement.dataset.theme).not.toBe('sea');
});

it.each([
  ['an error', () => jsonResponse({ error: 'disk full' }, 500), 'disk full'],
  [
    'a value that did not stick',
    () => jsonResponse({ settings: { [TERMINAL]: 'true' } }),
    'not persisted',
  ],
])('restores the old value after %s', async (_, reply, message) => {
  handlers['/m/pirc/api/settings'] = (body) =>
    body ? reply() : jsonResponse({ settings: { [TERMINAL]: 'true' } });
  open('/settings?section=machineOptions&machine=pirc');
  await waitFor(() => expect(setting(TERMINAL)?.checked).toBe(true));
  await fireEvent.click(setting(TERMINAL));
  await waitFor(() =>
    expect(q('[data-settings-machine-save-error]')?.textContent).toContain(
      `Could not save on Pi RC: ${message}`,
    ),
  );
  expect(setting(TERMINAL).checked).toBe(true);
});

it('sends a change that still waits when the page is closed', async () => {
  const slow = deferred();
  handlers['/m/pirc/api/settings'] = (body) =>
    body ? slow.promise : jsonResponse({ settings: { [TERMINAL]: 'true' } });
  open('/settings?section=machineOptions&machine=pirc');
  await waitFor(() => expect(setting(TERMINAL)?.checked).toBe(true));
  await fireEvent.click(setting(TERMINAL));
  await fireEvent.click(setting(TERMINAL));
  expect(posts).toHaveLength(1);
  window.dispatchEvent(new Event('pagehide'));
  expect(posts.map(([, body]) => body.settings[TERMINAL])).toEqual(['false', 'true']);
  expect(posts[1][1].change.number).toBeGreaterThan(posts[0][1].change.number);
  const [, init] = fetch.mock.calls.findLast(([, options]) => options?.body);
  expect(init.keepalive).toBe(true);
  slow.resolve(jsonResponse({ settings: { [TERMINAL]: 'false' } }));
  await new Promise((done) => setTimeout(done, 20));
  expect(posts).toHaveLength(2);
});

it('ignores a reply that arrives after switching machine', async () => {
  const slow = deferred();
  handlers['/m/pirc/api/default-model'] = () => slow.promise;
  handlers['/api/default-model'] = () =>
    jsonResponse({ provider: 'acme', modelId: 'local', thinkingLevel: '' });
  open('/settings?section=defaultModel&machine=pirc');
  await choose('');
  await waitFor(() => expect(q('[data-default-model]').value).toBe('acme/local'));
  slow.resolve(jsonResponse({ provider: 'acme', modelId: 'remote', thinkingLevel: 'high' }));
  await new Promise((done) => setTimeout(done, 20));
  expect(q('[data-default-model]').value).toBe('acme/local');
  expect(q('[data-default-thinking]').value).toBe('');
});

it.each(['offline', 'unauthorized', 'outdated'])('does not edit an %s machine', async (status) => {
  machines = [{ ...pirc, status }];
  open('/settings?section=machineOptions&machine=pirc');
  await waitFor(() => expect(q('[data-settings-machine-unavailable]')).not.toBeNull());
  expect(setting(TERMINAL)).toBeNull();
  expect(fetch.mock.calls.filter(([url]) => String(url).startsWith('/m/pirc/'))).toEqual([]);
  await choose('');
  await waitFor(() => expect(setting(TERMINAL)).not.toBeNull());
});

it('loads the form once an offline machine is back', async () => {
  machines = [{ ...pirc, status: 'offline' }];
  open('/settings?section=machineOptions&machine=pirc');
  await waitFor(() => expect(q('[data-settings-machine-retry]')).not.toBeNull());
  machines = [pirc];
  await fireEvent.click(q('[data-settings-machine-retry]'));
  await waitFor(() => expect(setting(TERMINAL)).not.toBeNull());
});

it('edits the default model of a machine whose pi is not ready', async () => {
  machines = [{ ...pirc, status: 'pi_not_ready' }];
  let saved = { provider: 'old', modelId: 'org/gone', thinkingLevel: 'max' };
  handlers['/m/pirc/api/default-model'] = (body) => {
    saved = { ...saved, ...body };
    return jsonResponse(saved);
  };
  open('/settings?section=defaultModel&machine=pirc');
  const model = () => q('[data-default-model]');
  await waitFor(() => expect(model()?.value).toBe('old/org/gone'));
  await waitFor(() => expect(q('option[value="acme/remote"]')).not.toBeNull());
  expect(model().value).toBe('old/org/gone');
  expect(q('[data-default-thinking]').value).toBe('max');

  await fireEvent.change(model(), { target: { value: 'acme/remote' } });
  await waitFor(() => expect(q('option[value="old/org/gone"]')).toBeNull());
  expect(model().value).toBe('acme/remote');
  await fireEvent.change(model(), { target: { value: '' } });
  await fireEvent.change(q('[data-default-thinking]'), { target: { value: 'low' } });
  await waitFor(() => expect(posts).toHaveLength(3));
  expect(posts.map(([, body]) => body)).toEqual([
    { provider: 'acme', modelId: 'remote' },
    { provider: '', modelId: '' },
    { thinkingLevel: 'low' },
  ]);
});

it('puts the default model back when saving fails', async () => {
  handlers['/m/pirc/api/default-model'] = (body) =>
    body
      ? jsonResponse({ error: 'read-only' }, 500)
      : jsonResponse({ provider: 'acme', modelId: 'remote', thinkingLevel: '' });
  open('/settings?section=defaultModel&machine=pirc');
  await waitFor(() => expect(q('[data-default-model]')?.value).toBe('acme/remote'));
  await fireEvent.change(q('[data-default-model]'), { target: { value: '' } });
  await waitFor(() =>
    expect(q('[data-default-model-save-error]')?.textContent).toContain('Pi RC: read-only'),
  );
  expect(q('[data-default-model]').value).toBe('acme/remote');
});

it('says that a pi-web without the endpoint needs an update', async () => {
  handlers['/m/pirc/api/default-model'] = () => new Response('404 page not found', { status: 404 });
  open('/settings?section=defaultModel&machine=pirc');
  await waitFor(() =>
    expect(q('[data-default-model-load-error]')?.textContent).toContain('Needs a pi-web update'),
  );
  expect(radio('')).not.toBeNull();
});

it('names the machine when removing an MCP server there', async () => {
  handlers['/m/pirc/api/mcp-servers'] = () =>
    jsonResponse({ servers: [{ name: 'docs', transport: 'http', url: 'https://x' }] });
  open('/settings?section=mcpServers&machine=pirc');
  await waitFor(() => expect(q('[data-mcp-remove]')).not.toBeNull());
  await fireEvent.click(q('[data-mcp-remove]'));
  await waitFor(() => expect(confirmRequest.current?.message).toMatch(/^On Pi RC: /));
  settleConfirm(true);
  await waitFor(() =>
    expect(posts).toEqual([['/m/pirc/api/mcp-servers', { action: 'remove', name: 'docs' }]]),
  );
});

it('renders the schedules panel without a chooser', async () => {
  open('/settings?section=schedules');
  await waitFor(() => expect(q('[data-settings-group]')).not.toBeNull());
  expect(q('[data-schedules-panel]')).not.toBeNull();
  expect(q('[data-settings-machines]')).toBeNull();
});

it('has Account on the website, and This pi-web elsewhere', async () => {
  open('/settings?section=account');
  expect(q('[data-settings-nav="account"]').textContent).toContain('This pi-web');
  expect(q('[data-this-pi-web]')).not.toBeNull();
  expect(fetch).not.toHaveBeenCalledWith('/api/account', expect.anything());
  cleanup();
  const service = document.createElement('meta');
  service.name = 'pi-web-service';
  service.content = '1';
  document.head.append(service);
  try {
    open('/m/pirc/settings?section=account');
    expect(q('[data-settings-nav="account"]').textContent).toContain('Account');
    expect(q('[data-this-pi-web]')).toBeNull();
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/account', { method: 'GET' }));
  } finally {
    service.remove();
  }
});
