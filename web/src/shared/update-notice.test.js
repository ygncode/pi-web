import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { watchForUpdate } from './update-notice.js';

describe('watchForUpdate', () => {
  let stop;
  let reload;
  beforeEach(() => {
    reload = vi.fn();
    stop = watchForUpdate({ ownScript: '/static/assets/app-old.js', reload });
  });
  afterEach(() => {
    stop();
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
  });

  const miss = () => window.dispatchEvent(new Event('vite:preloadError'));
  const notice = () => document.querySelector('#app-updated.visible');

  it('offers a reload once when the program of this page is gone', async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', fetchImpl);
    miss();
    miss();
    await vi.waitFor(() => expect(notice()).not.toBeNull());
    expect(notice().textContent).toContain('pi-web was updated');
    notice().querySelector('button').click();
    expect(reload).toHaveBeenCalledOnce();

    const asked = fetchImpl.mock.calls.length;
    miss();
    await Promise.resolve();
    expect(notice()).toBeNull();
    expect(fetchImpl).toHaveBeenCalledTimes(asked);
  });

  it.each([
    ['the connection is gone', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['the program is still there', async () => new Response(null, { status: 200 })],
    ['the server has another problem', async () => new Response(null, { status: 502 })],
  ])('says nothing when %s', async (_why, answer) => {
    const fetchImpl = vi.fn(answer);
    vi.stubGlobal('fetch', fetchImpl);
    miss();
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledOnce());
    await new Promise((resolve) => setTimeout(resolve));
    expect(notice()).toBeNull();
  });
});
