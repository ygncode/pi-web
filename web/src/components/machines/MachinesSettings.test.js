import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import MachinesSettings from './MachinesSettings.svelte';
import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';
import { jsonResponse, pirc, resetMachines } from './machines.test-helpers.js';

const q = (selector) => document.querySelector(selector);
const field = (name) => q(`[data-machine-field="${name}"]`);
const type = (name, value) => fireEvent.input(field(name), { target: { value } });

afterEach(() => {
  cleanup();
  settleConfirm(false);
  resetMachines();
  vi.unstubAllGlobals();
});

// Answers the list from `machines`, and every other request from `reply`.
async function renderLoaded(machines, reply = () => jsonResponse({ ok: true })) {
  const requests = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init = {}) => {
      if (url === '/api/machines/versions') return jsonResponse({ machines: [] });
      if (url === '/api/machines/update') return jsonResponse({ update: null });
      if (!init.method) return jsonResponse({ self: { name: 'mini' }, machines });
      requests.push({ url, method: init.method, body: init.body && JSON.parse(init.body) });
      return reply(url);
    }),
  );
  const onSaved = vi.fn();
  const openPage = vi.fn();
  render(MachinesSettings, { onSaved, openPage });
  await waitFor(() => expect(q('[data-machines-settings]').textContent).not.toContain('Checking…'));
  return { requests, onSaved, openPage };
}

describe('MachinesSettings', () => {
  it('adds a machine on the hub, also while viewing another one', async () => {
    window.history.replaceState({}, '', '/m/pirc/settings');
    const { requests, onSaved } = await renderLoaded([]);
    expect(q('[data-machines-empty]').textContent).toContain('No machines added yet.');
    expect(q('[data-machines-settings]').textContent).toContain('can run commands');
    await fireEvent.click(q('[data-machine-add-button]'));
    expect(field('token').required).toBe(true);
    await type('url', ' https://work.x.ts.net ');
    await type('token', 'secret');
    await fireEvent.submit(q('[data-machine-form]'));
    await waitFor(() => expect(q('[data-machine-form]')).toBeNull());
    expect(requests).toEqual([
      {
        url: '/api/machines',
        method: 'POST',
        body: { url: 'https://work.x.ts.net', token: 'secret' },
      },
    ]);
    expect(onSaved).toHaveBeenCalledOnce();
    expect(fetch.mock.calls.filter(([url]) => url === '/api/machines')).toHaveLength(3);
  });

  it('renames without touching the token, and replaces it when typed', async () => {
    const { requests } = await renderLoaded([pirc]);
    for (const token of ['', 'new-token']) {
      await fireEvent.click(q('[data-machine-edit]'));
      expect(field('token').value).toBe('');
      expect(field('token').required).toBe(false);
      await type('name', 'Lab');
      if (token) await type('token', token);
      await fireEvent.submit(q('[data-machine-form]'));
      await waitFor(() => expect(q('[data-machine-form]')).toBeNull());
    }
    const renamed = { id: 'pirc', name: 'Lab', url: pirc.url };
    expect(requests.map(({ body }) => body)).toEqual([renamed, { ...renamed, token: 'new-token' }]);
  });

  it('tests a saved machine with its saved token', async () => {
    const { requests } = await renderLoaded([pirc], () => jsonResponse({ status: 'ready' }));
    await fireEvent.click(q('[data-machine-edit]'));
    expect(q('[data-machine-test]').disabled).toBe(false);
    await fireEvent.click(q('[data-machine-test]'));
    await waitFor(() => expect(q('[data-machine-test-result]').textContent).toContain('Ready'));
    expect(requests[0].body).toEqual({ url: pirc.url, token: '' });
  });

  it('asks for the token again when the URL changes', async () => {
    await renderLoaded([pirc]);
    const keepHint = 'Leave empty to keep the current token.';
    await fireEvent.click(q('[data-machine-edit]'));
    expect(q('[data-machine-form]').textContent).toContain(keepHint);
    await type('url', 'https://other.x.ts.net');
    expect(field('token').required).toBe(true);
    expect(q('[data-machine-form]').textContent).not.toContain(keepHint);
    expect(q('[data-machine-test]').disabled).toBe(true);
    await type('token', 'secret');
    expect(q('[data-machine-test]').disabled).toBe(false);
    await type('token', '');
    await type('url', pirc.url);
    expect(field('token').required).toBe(false);
  });

  it('keeps the form and shows the error when saving fails', async () => {
    const { onSaved } = await renderLoaded([], () => jsonResponse({ error: 'bad url' }, 400));
    await fireEvent.click(q('[data-machine-add-button]'));
    await type('token', 'secret');
    await fireEvent.submit(q('[data-machine-form]'));
    await waitFor(() => expect(q('[data-machine-error]').textContent).toContain('bad url'));
    expect(field('token').value).toBe('secret');
    expect(onSaved).not.toHaveBeenCalled();
  });

  it.each([
    [{ status: 'ready', hostname: 'pirc', version: 'v1' }, 'Ready · pirc · v1'],
    [{ status: 'offline' }, 'Offline'],
    [{ status: 'unauthorized' }, 'Token rejected'],
    [{ status: 'outdated' }, 'Needs a pi-web update'],
    [{ status: 'pi_not_ready' }, 'pi has no usable model'],
  ])('tests a connection: %o', async (result, label) => {
    const { requests } = await renderLoaded([], () => jsonResponse(result));
    await fireEvent.click(q('[data-machine-add-button]'));
    expect(q('[data-machine-test]').disabled).toBe(true);
    await type('url', pirc.url);
    await type('token', 'secret');
    await fireEvent.click(q('[data-machine-test]'));
    await waitFor(() => expect(q('[data-machine-test-result]').textContent).toContain(label));
    expect(requests).toEqual([
      { url: '/api/machines/test', method: 'POST', body: { url: pirc.url, token: 'secret' } },
    ]);
  });

  it('drops a test result for a token that was edited meanwhile', async () => {
    let finish;
    await renderLoaded([], () => new Promise((resolve) => (finish = resolve)));
    await fireEvent.click(q('[data-machine-add-button]'));
    await type('url', pirc.url);
    await type('token', 'old');
    await fireEvent.click(q('[data-machine-test]'));
    await type('token', 'new');
    finish(jsonResponse({ status: 'ready' }));
    await new Promise((resolve) => setTimeout(resolve));
    expect(q('[data-machine-test-result]').textContent.trim()).toBe('');
    expect(q('[data-machine-test]').disabled).toBe(false);
  });

  it('removes only after confirming', async () => {
    const { requests, openPage } = await renderLoaded([pirc]);
    await fireEvent.click(q('[data-machine-remove]'));
    settleConfirm(false);
    await fireEvent.click(q('[data-machine-remove]'));
    expect(requests).toEqual([]);
    expect(confirmRequest.current.danger).toBe(true);
    settleConfirm(true);
    await waitFor(() => expect(requests).toHaveLength(1));
    expect(requests[0]).toMatchObject({ url: '/api/machines?id=pirc', method: 'DELETE' });
    expect(openPage).not.toHaveBeenCalled();
  });

  it('returns to the hub after removing the machine being viewed', async () => {
    window.history.replaceState({}, '', '/m/pirc/settings');
    const { openPage } = await renderLoaded([pirc]);
    await fireEvent.click(q('[data-machine-remove]'));
    settleConfirm(true);
    await waitFor(() => expect(openPage).toHaveBeenCalledWith('/settings?section=machines'));
  });

  it('reports a list that cannot load', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ error: 'broken file' }, 500)),
    );
    render(MachinesSettings, { onSaved: () => {} });
    await waitFor(() =>
      expect(q('[data-machines-load-error]').textContent).toContain('broken file'),
    );
    expect(q('[data-machines-empty]')).toBeNull();
  });
});
