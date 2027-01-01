import { afterEach, expect, it, vi } from 'vitest';

vi.mock('./App.svelte', () => ({
  default: () => {
    throw new DOMException('no app');
  },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
});

it('tells the start logo when the app cannot be mounted', async () => {
  window.history.replaceState(null, '', '/settings');
  document.body.innerHTML = '<div id="spa-root"></div>';
  const reported = vi.fn();
  vi.stubGlobal('reportError', reported);
  const failed = vi.fn();
  window.addEventListener('pi:start-failed', failed, { once: true });
  await import('./main.js');
  await vi.waitFor(() => expect(failed).toHaveBeenCalledOnce());
  expect(reported.mock.calls[0][0].message).toBe('no app');
});
