import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import PreviewSettings from './PreviewSettings.svelte';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const trail = {
  appPort: 5173,
  port: 31420,
  title: 'Trail app',
  url: 'https://mini.example.ts.net:31420',
  running: true,
};
const untitled = { appPort: 3000, port: 31421, title: '', url: '', running: false };
const off = { on: false, previews: [] };

// Answers each request with the next reply, then repeats the last one.
function stubApi(...replies) {
  const posts = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((url, init) => {
      expect(url).toBe('/api/previews');
      if (init?.method) posts.push(JSON.parse(init.body));
      const reply = replies.length > 1 ? replies.shift() : replies[0];
      const status = reply.error ? 400 : 200;
      return Promise.resolve({ ok: !reply.error, status, json: () => Promise.resolve(reply) });
    }),
  );
  return posts;
}

const q = (selector) => document.querySelector(selector);

async function renderLoaded(...replies) {
  const posts = stubApi(...replies);
  render(PreviewSettings);
  await waitFor(() => expect(q('[data-preview-switch]').disabled).toBe(false));
  return posts;
}

describe('PreviewSettings', () => {
  it('is off at first and shows nothing to open', async () => {
    const posts = await renderLoaded(off, { on: true, previews: [] });
    expect(q('[data-preview-switch]').checked).toBe(false);
    expect(q('form')).toBeNull();
    expect(q('[data-preview-access]').textContent).toContain('only on that computer');
    await fireEvent.click(q('[data-preview-switch]'));
    await waitFor(() => expect(q('[data-preview-empty]')).not.toBeNull());
    expect(posts).toEqual([{ action: 'switch', on: true }]);
  });

  it('lists what is open, with its state in words', async () => {
    await renderLoaded({ on: true, tailnet: true, previews: [untitled, trail] });
    expect(q('[data-preview-access]').textContent).toContain('all your devices');
    const link = q('[data-preview="5173"] a');
    expect(link.href).toBe('https://mini.example.ts.net:31420/');
    expect(link.rel).toContain('noopener');
    expect(q('[data-preview="5173"] [data-preview-status]').textContent).toBe(
      'Running on port 5173',
    );
    expect(q('[data-preview="3000"] .name').textContent).toBe('App on port 3000');
    expect(q('[data-preview="3000"] [data-preview-status]').textContent).toBe(
      'Not running, port 3000',
    );
    expect(q('[data-preview="3000"] a')).toBeNull();
  });

  it('opens a port, closes one and closes all', async () => {
    const both = { on: true, previews: [untitled, trail] };
    const none = { on: true, previews: [] };
    const posts = await renderLoaded(none, both, { on: true, previews: [trail] }, none);
    await fireEvent.input(q('#preview-port'), { target: { value: '5173' } });
    await fireEvent.submit(q('form'));
    await waitFor(() => expect(q('[data-preview="3000"]')).not.toBeNull());
    await waitFor(() => expect(q('#preview-port').value).toBe(''));
    await fireEvent.click(q('[data-preview="3000"] [data-preview-close]'));
    await waitFor(() => expect(q('[data-preview="3000"]')).toBeNull());
    await fireEvent.click(q('[data-preview-close-all]'));
    await waitFor(() => expect(q('[data-preview-empty]')).not.toBeNull());
    expect(posts).toEqual([
      { action: 'open', appPort: 5173 },
      { action: 'close', appPort: 3000 },
      { action: 'close-all' },
    ]);
  });

  it('says why it failed, keeps the port, and puts the switch back', async () => {
    const on = { on: true, previews: [] };
    await renderLoaded(on, { error: 'raw', code: 'own_port' }, { error: 'no' }, on);
    await fireEvent.input(q('#preview-port'), { target: { value: '31415' } });
    await fireEvent.submit(q('form'));
    await waitFor(() =>
      expect(q('[data-preview-error]').textContent).toContain('This port belongs to pi-web'),
    );
    expect(q('#preview-port').value).toBe('31415');
    await fireEvent.click(q('[data-preview-switch]'));
    await waitFor(() => expect(q('[data-preview-error]').textContent).toBe('no'));
    expect(q('[data-preview-switch]').checked).toBe(true);
  });

  it('notices by itself that an app stopped', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderLoaded(
      { on: true, previews: [trail] },
      { on: true, previews: [{ ...trail, running: false }] },
    );
    await vi.advanceTimersByTimeAsync(5000);
    await waitFor(() =>
      expect(q('[data-preview-status]').textContent).toBe('Not running, port 5173'),
    );
  });
});
