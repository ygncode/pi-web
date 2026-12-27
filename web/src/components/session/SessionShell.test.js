import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSync } from 'svelte';
import { render } from '@testing-library/svelte';
import SessionPage from '../../routes/SessionPage.svelte';
import { openDiff, sessionModals } from '../../session/session-modals.svelte.js';
import { sessionTitle } from '../../session/session-title.svelte.js';

vi.mock('@pierre/diffs', () => ({ parsePatchFiles: () => [] }));

beforeEach(async () => {
  window.scrollTo = vi.fn();
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.stubGlobal(
    'EventSource',
    class {
      addEventListener() {}
      close() {}
    },
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) =>
      Response.json(
        String(url).includes('/api/session?')
          ? { name: 'On mini', header: { cwd: '/repo' }, entries: [], total: 0, from: 0 }
          : {},
      ),
    ),
  );
  window.history.replaceState({}, '', '/m/mini/session?id=s.jsonl');
  render(SessionPage, { props: { machineId: 'mini', sessionId: 's.jsonl' } });
  await vi.waitFor(() => expect(document.getElementById('messages')).not.toBeNull());
});

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});

it('keeps an open diff in its own address', () => {
  openDiff({ sessionId: 's.jsonl' });
  flushSync();
  expect(window.location.search).toBe('?id=s.jsonl&diff=open');
});

it('leaves the address of another machine alone when a diff opens or closes', () => {
  window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
  openDiff({ sessionId: 's.jsonl' });
  flushSync();
  expect(window.location.search).toBe('?id=s.jsonl');

  window.history.replaceState({}, '', '/m/pirc/session?id=s.jsonl&diff=open');
  sessionModals.diff.open = false;
  flushSync();
  expect(window.location.search).toBe('?id=s.jsonl&diff=open');
});

it('files the shared title under the machine of the page', () => {
  expect(sessionTitle).toEqual({ id: 's.jsonl', machineId: 'mini', name: 'On mini' });
});
