import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import SessionsPage from './SessionsPage.svelte';
import { resetSettingsSyncForTests } from '../shared/settings-store.js';

const HOME_VIEW = 'pi-web:v1:home-view';

// Serves /api/settings (GET + POST) and /api/sessions; stubs EventSource (jsdom
// has none). `saveOk: false` makes POST /api/settings fail.
function stubApi({ homeView = '', saveOk = true } = {}) {
  const settings = { [HOME_VIEW]: homeView };
  const posts = [];
  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, opts = {}) => {
      const u = String(url);
      if (u.startsWith('/api/settings')) {
        if (opts.method === 'POST') {
          const body = JSON.parse(opts.body);
          posts.push(body.settings);
          if (!saveOk) return json({ error: 'nope' }, 500);
          Object.assign(settings, body.settings);
        }
        return json({ settings: { ...settings } });
      }
      if (u.startsWith('/api/sessions')) {
        return json({
          sessions: [
            {
              id: 'newest.jsonl',
              name: 'Newest',
              project: '/p',
              lastActivity: '2026-12-21T00:00:00Z',
            },
            {
              id: 'older.jsonl',
              name: 'Older',
              project: '/p',
              lastActivity: '2026-12-20T00:00:00Z',
            },
          ],
          total: 2,
        });
      }
      return json({});
    }),
  );
  vi.stubGlobal(
    'EventSource',
    class {
      addEventListener() {}
      close() {}
    },
  );
  return { posts };
}

const chooser = () => document.querySelector('[data-home-view-chooser]');
const chooserOpen = () => chooser()?.classList.contains('visible');

beforeEach(() => {
  localStorage.clear();
  resetSettingsSyncForTests();
  window.history.replaceState({}, '', '/');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SessionsPage home view', () => {
  it('asks how pi-web should open on first run and saves the list choice', async () => {
    const { posts } = stubApi({ homeView: '' });
    render(SessionsPage);

    await vi.waitFor(() => expect(chooserOpen()).toBe(true));
    await fireEvent.click(document.querySelector('[data-home-view="list"]'));

    await vi.waitFor(() => expect(chooserOpen()).toBe(false));
    expect(posts).toContainEqual({ [HOME_VIEW]: 'list' });
    expect(localStorage.getItem(HOME_VIEW)).toBe('list');
    expect(window.location.pathname + window.location.search).toBe('/');
  });

  it('opens the latest session when that is chosen', async () => {
    const { posts } = stubApi({ homeView: '' });
    render(SessionsPage);

    await vi.waitFor(() => expect(chooserOpen()).toBe(true));
    await vi.waitFor(() => expect(document.body.textContent).toContain('Newest'));
    await fireEvent.click(document.querySelector('[data-home-view="session"]'));

    await vi.waitFor(() =>
      expect(window.location.pathname + window.location.search).toBe('/session?id=newest.jsonl'),
    );
    expect(posts).toContainEqual({ [HOME_VIEW]: 'session' });
  });

  it('keeps asking and explains when saving the choice fails', async () => {
    stubApi({ homeView: '', saveOk: false });
    render(SessionsPage);

    await vi.waitFor(() => expect(chooserOpen()).toBe(true));
    await fireEvent.click(document.querySelector('[data-home-view="list"]'));

    await vi.waitFor(() =>
      expect(chooser().querySelector('[role="alert"]').textContent).toMatch(/save/i),
    );
    expect(chooserOpen()).toBe(true);
  });

  it('does not ask once a choice is saved', async () => {
    stubApi({ homeView: 'list' });
    render(SessionsPage);

    await vi.waitFor(() => expect(document.body.textContent).toContain('Newest'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(chooserOpen()).toBe(false);
  });

  it('opens the latest session when the server says pi-web opens to it', async () => {
    stubApi({ homeView: 'session' });
    render(SessionsPage);

    await vi.waitFor(() =>
      expect(window.location.pathname + window.location.search).toBe('/session?id=newest.jsonl'),
    );
    expect(chooserOpen()).toBe(false);
  });
});

describe('SessionsPage route cache', () => {
  it('renders the previous list synchronously on revisit, then refreshes it', async () => {
    stubApi({ homeView: 'list' });
    const first = render(SessionsPage);
    await vi.waitFor(() => expect(document.body.textContent).toContain('Newest'));
    first.unmount();
    fetch.mockClear();

    render(SessionsPage);
    // Painted from the cache before any fetch resolves: no loading state.
    expect(document.body.textContent).toContain('Newest');
    expect(document.body.textContent).toContain('Older');
    expect(document.body.textContent).not.toContain('Loading sessions');
    await vi.waitFor(() =>
      expect(fetch.mock.calls.some(([url]) => String(url).startsWith('/api/sessions'))).toBe(true),
    );
  });
});
