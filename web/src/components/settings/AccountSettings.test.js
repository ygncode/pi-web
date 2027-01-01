import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse } from '../machines/machines.test-helpers.js';
import AccountSettings from './AccountSettings.svelte';

const all = (selector) => [...document.querySelectorAll(selector)];
const button = (id) => document.querySelector(`[data-account-end="${id}"]`);
const at = Date.UTC(2026, 11, 30, 12);
const device = (id, name, current = false) => ({
  id,
  device: name,
  createdAt: at,
  seenAt: at,
  current,
});

let sessions;
let answers;
let fetchImpl;
let leave;
beforeEach(() => {
  sessions = [device('a', 'Firefox on Linux'), device('b', 'Chrome on Mac', true)];
  answers = {};
  leave = vi.fn();
  fetchImpl = vi.fn(async (url, { method }) => {
    const answer = answers[`${method} ${url}`];
    if (answer) return answer();
    if (url === '/api/account') return jsonResponse({ email: 'me@example.test' });
    if (url === '/api/account/sessions') return jsonResponse({ sessions });
    return jsonResponse({ ok: true });
  });
});
afterEach(cleanup);

async function open() {
  render(AccountSettings, { fetchImpl, leave });
  await waitFor(() => expect(all('[data-account-device]').length).toBe(sessions.length));
}

it('shows the address and this device first, as text and not as HTML', async () => {
  sessions[0].device = '<img src=x>';
  await open();
  expect(document.querySelector('[data-account-email]').textContent).toBe('me@example.test');
  expect(all('[data-account-device] .name').map((el) => el.textContent)).toEqual([
    'Chrome on Mac',
    '<img src=x>',
  ]);
  expect(document.querySelector('img')).toBeNull();
  expect(all('[data-account-end]')).toHaveLength(1); // Not this device, and no "all others" for one.
});

const titles = () => all('.settings-section-title').map((el) => el.textContent);
const secondFactor = 'GET /api/account/second-factor';
const secondFactorOff = () => jsonResponse({ available: true, on: false, recoveryLeft: 0 });

it('shows two-step sign-in directly after the account, before the devices', async () => {
  answers[secondFactor] = secondFactorOff;
  await open();
  expect(titles()).toEqual(['Account', 'Two-step sign-in', 'Signed-in devices']);
});

it('shows the devices only when two-step sign-in cannot move them any more', async () => {
  let answerSecondFactor;
  answers[secondFactor] = () => new Promise((resolve) => (answerSecondFactor = resolve));
  render(AccountSettings, { fetchImpl, leave });
  await waitFor(() => expect(answerSecondFactor).toBeDefined());
  expect(titles()).toEqual(['Account']);
  answerSecondFactor(secondFactorOff());
  await waitFor(() =>
    expect(titles()).toEqual(['Account', 'Two-step sign-in', 'Signed-in devices']),
  );
});

it('shows the devices also when two-step sign-in does not answer', async () => {
  answers[secondFactor] = () => new Promise(() => {});
  render(AccountSettings, { fetchImpl, leave });
  await waitFor(() => expect(titles()).toEqual(['Account', 'Signed-in devices']), {
    timeout: 3000,
  });
});

it('ends one device, also one that is signed out already, and says when a page may go on', async () => {
  sessions.push(device('c', 'Safari on iPhone'));
  answers['DELETE /api/account/sessions?id=a'] = () => jsonResponse({ ok: true, partial: true });
  answers['DELETE /api/account/sessions?id=c'] = () => jsonResponse({ error: 'not found' }, 404);
  await open();
  expect(button('others')).not.toBeNull();
  await fireEvent.click(button('a'));
  await waitFor(() => expect(button('a')).toBeNull());
  expect(document.querySelector('[role="status"]').textContent).toMatch(/about 10 minutes/);
  expect(button('others')).toBeNull();
  await fireEvent.click(button('c'));
  await waitFor(() => expect(all('[data-account-device]')).toHaveLength(1));
});

it('ends all others', async () => {
  sessions.push(device('c', 'Safari on iPhone'));
  await open();
  await fireEvent.click(button('others'));
  await waitFor(() => expect(all('[data-account-device]')).toHaveLength(1));
  expect(fetchImpl).toHaveBeenCalledWith('/api/account/sessions?id=others', { method: 'DELETE' });
});

it('keeps a device whose end failed', async () => {
  answers['DELETE /api/account/sessions?id=a'] = () => jsonResponse({}, 500);
  await open();
  await fireEvent.click(button('a'));
  await waitFor(() => expect(all('[role="alert"]').at(-1).textContent).toMatch(/did not work/));
  expect(button('a')).not.toBeNull();
  expect(button('a').disabled).toBe(false);
});

it('goes to the sign-in page after signing out, and when this browser is signed out already', async () => {
  await open();
  await fireEvent.click(document.querySelector('[data-account-signout]'));
  await waitFor(() => expect(leave).toHaveBeenCalledWith('/signin'));
  expect(fetchImpl).toHaveBeenCalledWith('/auth/signout', { method: 'POST' });
  cleanup();
  leave.mockClear();
  answers['GET /api/account'] = () => jsonResponse({ error: 'unauthorized' }, 401);
  render(AccountSettings, { fetchImpl, leave });
  await waitFor(() => expect(leave).toHaveBeenCalledWith('/signin'));
});

describe('signing out with notifications on', () => {
  const steps = () =>
    fetchImpl.mock.calls.map(([url]) => url).filter((url) => /push|signout/.test(url));
  const serviceWorker = (ready) =>
    Object.defineProperty(navigator, 'serviceWorker', { value: { ready }, configurable: true });
  afterEach(() => {
    delete navigator.serviceWorker;
    vi.useRealTimers();
  });

  it('ends the subscription first, so that nothing on its way is shown afterwards', async () => {
    const unsubscribe = vi.fn(async () => {
      expect(steps()).toEqual([]);
      return true;
    });
    const subscription = { endpoint: 'https://push.example.test/1', unsubscribe };
    serviceWorker(Promise.resolve({ pushManager: { getSubscription: async () => subscription } }));
    await open();
    await fireEvent.click(document.querySelector('[data-account-signout]'));
    await waitFor(() => expect(leave).toHaveBeenCalledWith('/signin'));
    expect(unsubscribe).toHaveBeenCalledOnce();
    expect(steps()).toEqual(['/api/push/unsubscribe', '/auth/signout']);
  });

  it('signs out also when the browser does not answer', async () => {
    serviceWorker(new Promise(() => {}));
    await open();
    vi.useFakeTimers();
    await fireEvent.click(document.querySelector('[data-account-signout]'));
    await vi.advanceTimersByTimeAsync(3000);
    expect(steps()).toEqual(['/auth/signout']);
    expect(leave).toHaveBeenCalledWith('/signin');
  });
});

it('leaves when this browser was signed out from elsewhere meanwhile', async () => {
  answers['DELETE /api/account/sessions?id=a'] = () => jsonResponse({ error: 'unauthorized' }, 401);
  await open();
  await fireEvent.click(button('a'));
  await waitFor(() => expect(leave).toHaveBeenCalledWith('/signin'));
  expect(document.querySelector('[role="status"]').textContent).toBe('');
});

it('stays when signing out failed, and offers to load again', async () => {
  answers['POST /auth/signout'] = () => jsonResponse({}, 500);
  await open();
  await fireEvent.click(document.querySelector('[data-account-signout]'));
  await waitFor(() => expect(all('[role="alert"]').at(-1).textContent).toMatch(/did not work/));
  expect(leave).not.toHaveBeenCalled();
  cleanup();
  answers['GET /api/account'] = () => jsonResponse({}, 500);
  render(AccountSettings, { fetchImpl, leave });
  await waitFor(() => expect(document.querySelector('button')?.textContent).toBe('Try again'));
  delete answers['GET /api/account'];
  await fireEvent.click(document.querySelector('button'));
  await waitFor(() => expect(all('[data-account-device]')).toHaveLength(2));
});

it('keeps the recovery codes on the page when it cannot load again, and drops the other devices', async () => {
  const base = '/api/account/second-factor';
  answers[`GET ${base}`] = () => jsonResponse({ available: true, on: false, proof: 'email' });
  answers[`POST ${base}/setup`] = () =>
    jsonResponse({ key: 'ABCD', uri: 'otpauth://x', qr: ['1'] });
  answers[`POST ${base}/confirm`] = () => jsonResponse({ recoveryCodes: ['aaaaa-bbbbb'] });
  await open();
  await waitFor(() => expect(document.querySelector('[data-two-step-start]')).not.toBeNull());
  await fireEvent.click(document.querySelector('[data-two-step-start]'));
  await waitFor(() => expect(document.querySelector('#two-step-code')).not.toBeNull());
  for (const path of ['/api/account', '/api/account/sessions'])
    answers[`GET ${path}`] = () => jsonResponse({}, 500);
  await fireEvent.input(document.querySelector('#two-step-code'), { target: { value: '123456' } });
  await fireEvent.submit(document.querySelector('form'));
  await waitFor(() => expect(all('[data-account-device]')).toHaveLength(1));
  expect(document.body.textContent).toContain('aaaaa-bbbbb');
});
