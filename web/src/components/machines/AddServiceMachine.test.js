import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { machinesStore } from '../../shared/machines-store.svelte.js';
import AddServiceMachine from './AddServiceMachine.svelte';
import { jsonResponse, pirc, resetMachines } from './machines.test-helpers.js';
import { refreshTold, untoldTerminals } from './terminal-told.svelte.js';

const q = (selector) => document.querySelector(selector);
const studio = { ...pirc, id: 'studio', name: 'studio' };

let machines;
let codes;
let codeAnswer;
let requests;
let onDone;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  machines = [pirc];
  codes = 0;
  codeAnswer = null;
  requests = [];
  onDone = vi.fn();
  vi.stubGlobal('fetch', async (url, init) => {
    requests.push({ url, body: init?.body && JSON.parse(init.body) });
    if (url === '/api/machines')
      return jsonResponse({ self: null, machines, displayNotice: false });
    if (url !== '/api/machines/code') return jsonResponse({ ok: true });
    codes++;
    return (
      codeAnswer?.() ??
      jsonResponse({ command: `run code-${codes}`, expiresAt: Date.now() + 600_000 })
    );
  });
});

afterEach(() => {
  cleanup();
  resetMachines();
  localStorage.clear();
  refreshTold();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const open = () => render(AddServiceMachine, { onDone });
const command = () => q('[data-machine-command]')?.textContent;
const shows = (text) => waitFor(() => expect(command()).toBe(text));
const listRequests = () => requests.filter(({ url }) => url === '/api/machines').length;

it('shows the command at once, and copies it', async () => {
  const writeText = vi.fn(async () => {});
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
  open();
  await shows('run code-1');
  await fireEvent.click(q('[data-machine-copy]'));
  expect(writeText).toHaveBeenCalledWith('run code-1');
  await waitFor(() => expect(q('[data-machine-copy]').textContent).toContain('Copied'));
});

const withWindows = () =>
  jsonResponse({
    command: 'for unix',
    commands: { unix: 'for unix', windows: 'for windows' },
    expiresAt: Date.now() + 600_000,
  });
const onPlatform = (platform) => vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform);

it.each([
  ['Win32', 'for windows', '/install.ps1'],
  ['MacIntel', 'for unix', '/install'],
  ['Linux x86_64', 'for unix', '/install'],
  ['iPhone', 'for unix', '/install'],
])(
  'starts with the command for the system of this browser: %s',
  async (platform, wanted, script) => {
    onPlatform(platform);
    codeAnswer = withWindows;
    open();
    await shows(wanted);
    expect(q('.add-machine-about > a').getAttribute('href')).toBe(script);
  },
);

it('switches between the systems with one code, and says what was not tried', async () => {
  const writeText = vi.fn(async () => {});
  onPlatform('MacIntel');
  vi.stubGlobal('navigator', { platform: 'MacIntel', clipboard: { writeText } });
  codeAnswer = withWindows;
  open();
  await shows('for unix');
  expect(q('[data-machine-untried]')).toBeNull();
  await fireEvent.click(q('[data-machine-copy]'));
  await waitFor(() => expect(q('[data-machine-copy]').textContent).toContain('Copied'));
  await fireEvent.click(q('[data-machine-system="windows"]'));
  await shows('for windows');
  expect(q('[data-machine-system="windows"]').getAttribute('aria-pressed')).toBe('true');
  expect(q('[data-machine-copy]').textContent).not.toContain('Copied');
  expect(q('[data-machine-untried]').textContent).toMatch(/not yet on Windows 10 or 11/);
  expect(q('[data-machine-adding]').textContent).toMatch(/In PowerShell there/);
  await fireEvent.click(q('[data-machine-copy]'));
  expect(writeText).toHaveBeenLastCalledWith('for windows');
  expect(codes).toBe(1);
});

it('has no switch with a website that knows only one command', async () => {
  onPlatform('Win32');
  open();
  await shows('run code-1');
  expect(q('[data-machine-system]')).toBeNull();
  expect(q('[data-machine-untried]')).toBeNull();
});

it('says in one line who can run commands there, and the rest on request', async () => {
  open();
  await shows('run code-1');
  expect(q('.add-machine-about > p').textContent).toMatch(/can run commands on it.*terminal/);
  expect(q('details').open).toBe(false);
  const terminal = q('[data-machine-terminal-notice]').textContent;
  expect(terminal).toMatch(/real shell.*No session records it.*limits.*passwords.*this website/);
  expect(terminal).toContain('~/.pi/agent/bin/pi-web remote terminal off');
  expect(q('[data-machine-updates-notice]').textContent).toMatch(
    /updates of pi-web.*running responses and every open terminal/,
  );
  expect(q('[data-machine-display-notice]').textContent).toMatch(/one you removed before/);
});

it('waits until the machine is connected, not only listed, and then names it', async () => {
  open();
  await shows('run code-1');
  machines = [pirc, { ...studio, status: 'offline' }];
  await vi.advanceTimersByTimeAsync(3100);
  expect(q('[data-machine-added]')).toBeNull();
  machines = [pirc, studio];
  await vi.advanceTimersByTimeAsync(3100);
  await waitFor(() => expect(q('[data-machine-added]')?.textContent).toContain('studio'));
  const asked = listRequests();
  await vi.advanceTimersByTimeAsync(60_000);
  expect(listRequests()).toBe(asked);
  await fireEvent.input(q('[data-machine-name-input]'), { target: { value: 'Workshop' } });
  await fireEvent.submit(q('[data-machine-added]'));
  await waitFor(() => expect(onDone).toHaveBeenCalled());
  expect(requests.find(({ url }) => url === '/api/machines/rename').body).toEqual({
    id: 'studio',
    name: 'Workshop',
  });
});

it('keeps the code while it is closed, and takes a new one once it was used', async () => {
  open();
  await shows('run code-1');
  cleanup();
  const asked = requests.length;
  await vi.advanceTimersByTimeAsync(60_000);
  expect(requests).toHaveLength(asked);
  open();
  await shows('run code-1');
  expect(codes).toBe(1);
  cleanup();
  machines = [pirc, studio];
  open();
  await shows('run code-2');
});

it('asks nothing while the page is hidden', async () => {
  open();
  await shows('run code-1');
  const asked = listRequests();
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  await vi.advanceTimersByTimeAsync(30_000);
  expect(listRequests()).toBe(asked);
  visibility.mockReturnValue('visible');
  await vi.advanceTimersByTimeAsync(3100);
  expect(listRequests()).toBe(asked + 1);
});

it('offers a new code when the time is over', async () => {
  open();
  await shows('run code-1');
  await vi.advanceTimersByTimeAsync(606_000);
  await waitFor(() => expect(q('[data-machine-code-expired]')).not.toBeNull());
  const asked = listRequests();
  await vi.advanceTimersByTimeAsync(30_000);
  expect(listRequests()).toBe(asked);
  await fireEvent.click(q('[data-machine-new-code]'));
  await shows('run code-2');
});

it('says why there is no code, and tries again', async () => {
  codeAnswer = () => jsonResponse({ error: 'This account can have 5 machines.' }, 409);
  open();
  await waitFor(() => expect(q('[data-machine-error]')?.textContent).toContain('5 machines'));
  expect(command()).toBeUndefined();
  codeAnswer = null;
  await fireEvent.click(q('[data-machine-new-code]'));
  await shows('run code-2');
});

it('takes no machine for new that was there, when the list could not be loaded', async () => {
  const answer = fetch;
  let fails = true;
  vi.stubGlobal('fetch', async (url, init) => {
    if (url === '/api/machines' && fails) throw new Error('network');
    return answer(url, init);
  });
  open();
  await waitFor(() => expect(q('[data-machine-error]')).not.toBeNull());
  expect(codes).toBe(0);
  expect(machinesStore.machines).toEqual([]);
  fails = false;
  await fireEvent.click(q('[data-machine-new-code]'));
  await shows('run code-1');
});

it('takes no old machine for the new one when the code runs out during a request', async () => {
  const answer = fetch;
  let delay = 0;
  vi.stubGlobal('fetch', async (url, init) => {
    if (url === '/api/machines' && delay) await new Promise((done) => setTimeout(done, delay));
    return answer(url, init);
  });
  open();
  await shows('run code-1');
  await vi.advanceTimersByTimeAsync(590_000);
  delay = 20_000;
  await vi.advanceTimersByTimeAsync(60_000);
  expect(q('[data-machine-code-expired]')).not.toBeNull();
  expect(q('[data-machine-added]')).toBeNull();
});

it('says so when a kept code is shown again and the list cannot be loaded', async () => {
  open();
  await shows('run code-1');
  cleanup();
  const answer = fetch;
  let fails = true;
  vi.stubGlobal('fetch', async (url, init) => {
    if (url === '/api/machines' && fails) throw new Error('network');
    return answer(url, init);
  });
  open();
  await waitFor(() => expect(q('[data-machine-error]')).not.toBeNull());
  expect(command()).toBeUndefined();
  fails = false;
  await fireEvent.click(q('[data-machine-new-code]'));
  await shows('run code-1');
  machines = [pirc, studio];
  await vi.advanceTimersByTimeAsync(3100);
  await waitFor(() => expect(q('[data-machine-added]')).not.toBeNull());
});

it('takes one code when it is closed and opened again while that is on its way', async () => {
  let arrive;
  codeAnswer = () =>
    new Promise((done) => {
      arrive = () => done(jsonResponse({ command: 'run late', expiresAt: Date.now() + 600_000 }));
    });
  open();
  await waitFor(() => expect(codes).toBe(1));
  cleanup();
  open();
  await vi.advanceTimersByTimeAsync(100);
  arrive();
  await shows('run late');
  expect(codes).toBe(1);
});

it('takes no code when it is closed before the list is there', async () => {
  open();
  cleanup();
  await vi.advanceTimersByTimeAsync(1000);
  expect(codes).toBe(0);
});

it.each([
  ['were open', true],
  ['were never open', false],
])('counts the terminal as told only if the details were open: %s', async (_, opens) => {
  open();
  await shows('run code-1');
  if (opens) {
    q('details').open = true;
    await fireEvent(q('details'), new Event('toggle'));
  }
  machines = [pirc, { ...studio, terminal: true }];
  await vi.advanceTimersByTimeAsync(3100);
  await waitFor(() => expect(q('[data-machine-added]')).not.toBeNull());
  expect(untoldTerminals(machines).map(({ id }) => id)).toEqual(opens ? [] : ['studio']);
});
