import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';
import { jsonResponse } from '../machines/machines.test-helpers.js';
import SecondFactor from './SecondFactor.svelte';

const BASE = '/api/account/second-factor';
const q = (selector) => document.querySelector(selector);
const click = (selector) => fireEvent.click(q(selector));
const codes = Array.from({ length: 10 }, (_, i) => `code${i}-abcde`);
const setup = {
  key: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',
  uri: 'otpauth://totp/x?secret=ABC',
  qr: ['10', '01'],
};

let status;
let answers;
let props;
let calls;
beforeEach(() => {
  status = { available: true, on: false, recoveryLeft: 0, fresh: true, proof: 'email' };
  answers = {
    [`POST ${BASE}/setup`]: () => jsonResponse(setup),
    [`POST ${BASE}/confirm`]: () => jsonResponse({ recoveryCodes: codes, ended: 1 }),
    'POST /auth/code': () => jsonResponse({ ok: true }),
  };
  calls = [];
  props = {
    email: 'me@example.test',
    leave: vi.fn(),
    stillWorkingMs: 0,
    onSignedOutOthers: vi.fn(),
    fetchImpl: vi.fn(async (url, { method, body }) => {
      calls.push([`${method} ${url}`, body && JSON.parse(body)]);
      if (url === BASE && method === 'GET') return jsonResponse(status);
      return answers[`${method} ${url}`]();
    }),
  };
});
afterEach(() => {
  settleConfirm(false);
  cleanup();
});

async function open() {
  render(SecondFactor, props);
  await waitFor(() => expect(q('[data-two-step]')).not.toBeNull());
}
async function type(code) {
  await waitFor(() => expect(q('#two-step-code')).not.toBeNull());
  await fireEvent.input(q('#two-step-code'), { target: { value: code } });
  await fireEvent.submit(q('form'));
}
const alert = () => q('[role="alert"]').textContent;
const accept = async () => {
  await waitFor(() => expect(confirmRequest.current).not.toBeNull());
  settleConfirm(true);
};

it('shows nothing on a website that does not have it, or cannot keep a secret', async () => {
  for (const answer of [
    () => jsonResponse({ error: 'not found' }, 404),
    () => jsonResponse({ ...status, available: false }),
  ]) {
    props.fetchImpl = vi.fn(async () => answer());
    render(SecondFactor, props);
    await waitFor(() => expect(props.fetchImpl).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve));
    expect(q('[data-two-step]')).toBeNull();
    cleanup();
  }
});

it('still shows it when it is on and the key of the website is unusable', async () => {
  status = { ...status, available: false, on: true, recoveryLeft: 4, proof: 'second' };
  await open();
  expect(q('[data-two-step-on]')).not.toBeNull();
});

it('says before turning on that nobody can help without app and recovery code', async () => {
  await open();
  expect(q('[data-two-step-off-state]').textContent).toMatch(/nobody can let you in/);
});

it('turns on: QR code, key, code, then the recovery codes once', async () => {
  await open();
  await click('[data-two-step-start]');
  await waitFor(() => expect(q('[data-two-step-setup]')).not.toBeNull());
  expect(q('.two-step-qr path').getAttribute('d')).toBe('M0 0h1v1h-1zM1 1h1v1h-1z');
  expect(q('[data-two-step-open]').getAttribute('href')).toBe(setup.uri);
  expect(q('[data-two-step-key]').textContent).toBe('ABCD EFGH IJKL MNOP QRST UVWX YZ23 4567');
  // Whatever fails after this, the codes must stay on the page.
  props.fetchImpl.mockImplementationOnce((url, { body }) => {
    calls.push([`POST ${url}`, JSON.parse(body)]);
    props.fetchImpl.mockRejectedValue(new Error('offline'));
    return Promise.resolve(jsonResponse({ recoveryCodes: codes, ended: 1 }));
  });
  await type('123456');
  await waitFor(() => expect(q('[data-two-step-codes]')).not.toBeNull());
  expect([...document.querySelectorAll('li')].map((li) => li.textContent)).toEqual(codes);
  expect(calls).toContainEqual([`POST ${BASE}/confirm`, { code: '123456' }]);
  expect(props.onSignedOutOthers).toHaveBeenCalledTimes(1);
  await click('[data-two-step-saved]');
  expect(document.body.textContent).not.toContain(codes[0]);
  expect(q('[data-two-step-on]')).not.toBeNull();
  expect(document.body.textContent).toContain('Recovery codes left: 10');
});

it('keeps the QR code after a wrong code, and starts again when it took too long', async () => {
  await open();
  await click('[data-two-step-start]');
  answers[`POST ${BASE}/confirm`] = () => jsonResponse({ code: 'wrong_code' }, 400);
  await type('000000');
  await waitFor(() => expect(alert()).toMatch(/not right/));
  expect(q('[data-two-step-setup]')).not.toBeNull();
  answers[`POST ${BASE}/confirm`] = () => jsonResponse({ code: 'setup_expired' }, 400);
  await type('000000');
  await waitFor(() => expect(alert()).toMatch(/took too long/));
  expect(q('[data-two-step-start]')).not.toBeNull();
  answers[`POST ${BASE}/setup`] = () => jsonResponse({ code: 'too_many_changes' }, 429);
  await click('[data-two-step-start]');
  await waitFor(() => expect(alert()).toMatch(/tomorrow/));
});

it('without a recent proof: sends an email code, then goes on with what was asked', async () => {
  let proved = false;
  answers[`POST ${BASE}/setup`] = () =>
    proved ? jsonResponse(setup) : jsonResponse({ code: 'prove', proof: 'email' }, 403);
  answers['POST /api/account/prove'] = () => {
    proved = true;
    return jsonResponse({ ok: true });
  };
  await open();
  await click('[data-two-step-start]');
  await waitFor(() => expect(q('[data-two-step-prove]').textContent).toContain('me@example.test'));
  expect(calls).toContainEqual(['POST /auth/code', { email: 'me@example.test' }]);
  await type('12345678');
  await waitFor(() => expect(q('[data-two-step-setup]')).not.toBeNull());
  expect(calls).toContainEqual(['POST /api/account/prove', { code: '12345678' }]);
});

it('when it is on it asks for the app, never for an email code', async () => {
  status = { ...status, on: true, recoveryLeft: 2, proof: 'second' };
  let proved = false;
  answers[`DELETE ${BASE}`] = () => {
    if (!proved) return jsonResponse({ code: 'prove', proof: 'second' }, 403);
    return jsonResponse({ ok: true });
  };
  answers['POST /api/account/prove'] = () => jsonResponse({ code: 'used_code' }, 400);
  await open();
  expect(document.body.textContent).toContain('Few are left');
  await click('[data-two-step-off]');
  await accept();
  await type('123456');
  await waitFor(() => expect(alert()).toMatch(/used already/));
  expect(q('[data-two-step-resend]')).toBeNull();
  answers['POST /api/account/prove'] = () => {
    proved = true;
    return jsonResponse({ ok: true });
  };
  await type('654321');
  await waitFor(() => expect(q('[data-two-step-off-state]')).not.toBeNull());
  expect(calls.some(([call]) => call === 'POST /auth/code')).toBe(false);
});

it('changes nothing when the question is not confirmed', async () => {
  status = { ...status, on: true, recoveryLeft: 10, proof: 'second' };
  await open();
  await click('[data-two-step-new-codes]');
  await waitFor(() => expect(confirmRequest.current).not.toBeNull());
  settleConfirm(false);
  await new Promise((resolve) => setTimeout(resolve));
  expect(calls).toHaveLength(1);
});

it('shows new recovery codes', async () => {
  status = { ...status, on: true, recoveryLeft: 1, proof: 'second' };
  answers[`POST ${BASE}/recovery-codes`] = () => jsonResponse({ recoveryCodes: codes });
  await open();
  await click('[data-two-step-new-codes]');
  await accept();
  await waitFor(() => expect(document.querySelectorAll('li')).toHaveLength(10));
});

it('leaves when too many wrong codes signed this browser out', async () => {
  status = { ...status, on: true, proof: 'second' };
  answers[`POST ${BASE}/setup`] = () => jsonResponse({ code: 'prove', proof: 'second' }, 403);
  answers['POST /api/account/prove'] = () => jsonResponse({ code: 'signed_out' }, 401);
  await open();
  await click('[data-two-step-app]');
  await type('000000');
  await waitFor(() => expect(props.leave).toHaveBeenCalledWith('/signin'));
});

// A website that keeps its state, and an answer that gets lost on the way back.
describe('when an answer is lost', () => {
  const lose = {
    'the connection': () => Promise.reject(new TypeError('Failed to fetch')),
    'half of it': () => new Response('{"recoveryCodes": ["aaaaa-', { status: 200 }),
    'the list of codes': () => jsonResponse({ ended: 1 }),
    'to a server error': () => jsonResponse({ error: 'internal error' }, 500),
  };
  const text = () => q('[data-two-step]').textContent;

  for (const [how, lost] of Object.entries(lose)) {
    it(`${how}: turning on says that it is on, and offers new codes`, async () => {
      answers[`POST ${BASE}/confirm`] = () => {
        status = { ...status, on: true, recoveryLeft: 10, proof: 'second' };
        return lost();
      };
      answers[`POST ${BASE}/recovery-codes`] = () => jsonResponse({ recoveryCodes: codes });
      await open();
      await click('[data-two-step-start]');
      await type('123456');
      await waitFor(() => expect(q('[data-two-step-on]')).not.toBeNull());
      expect(q('[data-two-step-codes]')).toBeNull();
      expect(alert()).toMatch(/Two-step sign-in is on.*Keep the entry in your app/);
      expect(props.onSignedOutOthers).toHaveBeenCalledTimes(1);
      await click('[data-two-step-new-codes]');
      await accept();
      await waitFor(() => expect(document.querySelectorAll('li')).toHaveLength(10));
      expect(alert()).toBe('');
    });

    it(`${how}: new recovery codes says that the old ones may be dead`, async () => {
      status = { ...status, on: true, recoveryLeft: 4, proof: 'second' };
      answers[`POST ${BASE}/recovery-codes`] = () => {
        status = { ...status, recoveryLeft: 10 };
        return lost();
      };
      await open();
      await click('[data-two-step-new-codes]');
      await accept();
      await waitFor(() => expect(alert()).toMatch(/old ones may not work/));
      expect(text()).toContain('Recovery codes left: 10');
      expect(q('[data-two-step-codes]')).toBeNull();
    });
  }

  it('turning off says that it is off, and that it is on when it is', async () => {
    status = { ...status, on: true, recoveryLeft: 4, proof: 'second' };
    answers[`DELETE ${BASE}`] = () => Promise.reject(new TypeError('Failed to fetch'));
    await open();
    await click('[data-two-step-off]');
    await accept();
    await waitFor(() => expect(alert()).toMatch(/did not work/));
    expect(q('[data-two-step-on]')).not.toBeNull();
    answers[`DELETE ${BASE}`] = () => {
      status = { ...status, on: false };
      return Promise.reject(new TypeError('Failed to fetch'));
    };
    await click('[data-two-step-off]');
    await accept();
    await waitFor(() => expect(q('[data-two-step-off-state]')).not.toBeNull());
    expect(q('[role="status"]').textContent).toMatch(/is off/);
    expect(alert()).toBe('');
  });

  it('another app: both entries must stay', async () => {
    status = { ...status, on: true, recoveryLeft: 4, proof: 'second' };
    answers[`POST ${BASE}/confirm`] = lose['the connection'];
    await open();
    await click('[data-two-step-app]');
    await type('123456');
    await waitFor(() => expect(alert()).toMatch(/entries in both apps/));
  });

  it('an expired setup that did turn it on says so', async () => {
    answers[`POST ${BASE}/confirm`] = () => {
      status = { ...status, on: true, recoveryLeft: 10, proof: 'second' };
      return jsonResponse({ code: 'setup_expired' }, 400);
    };
    await open();
    await click('[data-two-step-start]');
    await type('123456');
    await waitFor(() => expect(alert()).toMatch(/Two-step sign-in is on/));
  });

  it('does not say Off while the website is still working on it', async () => {
    answers[`POST ${BASE}/confirm`] = lose['the connection'];
    props.stillWorkingMs = 60;
    await open();
    await click('[data-two-step-start]');
    await type('123456');
    await waitFor(() => expect(q('[data-two-step-unknown]')).not.toBeNull());
    expect(q('[data-two-step-off-state]')).toBeNull();
    status = { ...status, on: true, recoveryLeft: 10, proof: 'second' };
    await waitFor(() => expect(q('[data-two-step-on]')).not.toBeNull());
    expect(alert()).toMatch(/Two-step sign-in is on/);
  });

  it('never says Off while it is not known, and looks again', async () => {
    let offline = false;
    const online = props.fetchImpl;
    props.fetchImpl = vi.fn((...args) => (offline ? lose['the connection']() : online(...args)));
    answers[`POST ${BASE}/confirm`] = () => {
      status = { ...status, on: true, recoveryLeft: 10, proof: 'second' };
      offline = true;
      return lose['the connection']();
    };
    await open();
    await click('[data-two-step-start]');
    await type('123456');
    await waitFor(() => expect(q('[data-two-step-unknown]')).not.toBeNull());
    expect(text()).toMatch(/Do not delete the entry/);
    expect([q('[data-two-step-off-state]'), q('[data-two-step-start]')]).toEqual([null, null]);
    await waitFor(() => expect(q('[data-two-step-look]').disabled).toBe(false));
    await click('[data-two-step-look]');
    await waitFor(() => expect(alert()).toMatch(/did not work/));
    expect(q('[data-two-step-unknown]')).not.toBeNull();
    offline = false;
    await waitFor(() => expect(q('[data-two-step-look]').disabled).toBe(false));
    await click('[data-two-step-look]');
    await waitFor(() => expect(q('[data-two-step-on]')).not.toBeNull());
  });
});
