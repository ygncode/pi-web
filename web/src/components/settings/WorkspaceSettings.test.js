import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { machinesStore } from '../../shared/machines-store.svelte.js';
import { jsonResponse, resetMachines } from '../machines/machines.test-helpers.js';
import WorkspaceSettings from './WorkspaceSettings.svelte';

const q = (selector) => document.querySelector(selector);
const input = () => q('#workspace-name');
const alert = () => q('[data-workspace-error]');

/** answers: path → the answer, or a function of the request's body. */
function stub(answers) {
  const fetchImpl = vi.fn(async (path, { body } = {}) => {
    const answer = answers[path];
    return typeof answer === 'function' ? answer(body && JSON.parse(body)) : jsonResponse(answer);
  });
  vi.stubGlobal('fetch', fetchImpl);
  return fetchImpl;
}

async function open(onSaved) {
  render(WorkspaceSettings, { onSaved });
  await waitFor(() => expect(input().disabled).toBe(false));
}

afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
});

it('has words for each entry about work between computers', async () => {
  const source = (await import('./WorkspaceSettings.svelte?raw')).default;
  const { en } = await import('../../shared/locales/en.js').then((all) => ({
    en: all.default ?? all.en,
  }));
  const keys = [...source.matchAll(/'control-[a-z-]+': '(workspace\.control\w+)'/g)];
  expect(keys).toHaveLength(8);
  for (const [, key] of keys) expect(en[key]).toContain('{name}');
});

it('shows a pi-web only its name, and asks for nothing else', async () => {
  const fetchImpl = stub({ '/api/workspace': { name: '' } });
  await open();
  expect(input().value).toBe('');
  expect(input().placeholder).toBe('Personal');
  expect(q('[data-workspace-hours]')).toBeNull();
  expect(q('[data-workspace-record]')).toBeNull();
  expect(fetchImpl).toHaveBeenCalledTimes(1);
});

it('saves the name as the server keeps it, also for the machine menu', async () => {
  stub({
    '/api/workspace': (body) => jsonResponse({ name: body ? body.name.trim() : 'Home' }),
  });
  const onSaved = vi.fn();
  await open(onSaved);
  expect(input().value).toBe('Home');
  await fireEvent.input(input(), { target: { value: ' Studio ' } });
  await fireEvent.change(input());
  await waitFor(() => expect(input().value).toBe('Studio'));
  expect(machinesStore.workspaceName).toBe('Studio');
  expect(onSaved).toHaveBeenCalledOnce();
});

it('keeps what was typed when saving fails, and saves it with Try again', async () => {
  let fails = true;
  stub({
    '/api/workspace': (body) =>
      body && fails
        ? jsonResponse({ error: 'no room' }, 500)
        : jsonResponse({ name: body?.name ?? 'Home' }),
  });
  const onSaved = vi.fn();
  await open(onSaved);
  await fireEvent.input(input(), { target: { value: 'Studio' } });
  await fireEvent.change(input());
  await waitFor(() => expect(alert()?.textContent).toContain('no room'));
  expect(input().value).toBe('Studio');
  expect(onSaved).not.toHaveBeenCalled();
  fails = false;
  await fireEvent.click(alert().querySelector('button'));
  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(alert()).toBeNull();
});

it('does not offer an empty name for editing when loading failed', async () => {
  let fails = true;
  stub({
    '/api/workspace': () =>
      fails ? jsonResponse({ error: 'away' }, 502) : jsonResponse({ name: 'Home' }),
  });
  render(WorkspaceSettings);
  await waitFor(() => expect(alert()?.textContent).toContain('away'));
  expect(input().disabled).toBe(true);
  fails = false;
  await fireEvent.click(alert().querySelector('button'));
  await waitFor(() => expect(input().value).toBe('Home'));
});

it('shows limits and record of the website, also an entry it does not know', async () => {
  stub({
    '/api/workspace': {
      name: 'Home',
      use: {
        machines: { used: 2, max: 10 },
        busyHours: { used: 3.52, max: 60 },
        resetsAt: Date.UTC(2027, 0, 1),
      },
    },
    '/api/workspace/record': {
      entries: [
        { id: 3, at: Date.UTC(2026, 11, 30, 9), what: 'machine-added', detail: 'studio' },
        { id: 2, at: Date.UTC(2026, 11, 29, 9), what: 'something-new', detail: 'laptop' },
      ],
    },
  });
  await open();
  expect(q('[data-workspace-machines] .settings-control').textContent.trim()).toBe('2 of 10');
  expect(q('[data-workspace-hours] .settings-control').textContent.trim()).toBe('3.5 of 60 hours');
  expect(q('[data-workspace-hours]').textContent).toMatch(/January 1|1 January/);
  await waitFor(() => expect(q('[data-workspace-entry]')).not.toBeNull());
  const entries = [...document.querySelectorAll('[data-workspace-entry]')].map(
    (el) => el.textContent,
  );
  expect(entries[0]).toContain('studio was added');
  expect(entries[1]).toContain('something-new laptop');
});
