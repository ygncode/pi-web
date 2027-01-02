import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import TelegramSettings from './TelegramSettings.svelte';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const TOKEN = '123456789:AAtest_token-for_the_fake_server_only0';
const none = { isSetUp: false, on: false, state: 'off' };
const bot = { id: 1, name: 'My pi', username: 'my_pi_bot' };
const on = { isSetUp: true, on: true, state: 'online', bot, folder: '/home/me/pi-telegram' };
const paired = { ...on, owner: { id: 42, name: 'Ann' }, session: 'a b.jsonl' };
const pairing = () => ({
  ...on,
  pair: {
    code: 'CODE',
    link: 'https://t.me/my_pi_bot?start=CODE',
    until: new Date(Date.now() + 600_000).toISOString(),
  },
});

// Answers each request with the next reply, then repeats the last one.
function stubApi(...replies) {
  const posts = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((url, init) => {
      expect(url).toBe('/api/telegram');
      if (init?.method) posts.push(JSON.parse(init.body));
      const reply = replies.length > 1 ? replies.shift() : replies[0];
      const status = reply.error ? 400 : 200;
      return Promise.resolve({ ok: !reply.error, status, json: () => Promise.resolve(reply) });
    }),
  );
  return posts;
}

const q = (name) => document.querySelector(`[data-telegram-${name}]`);

async function renderLoaded(...replies) {
  const posts = stubApi(...replies);
  render(TelegramSettings);
  await waitFor(() => expect(q('form') || q('switch')).not.toBeNull());
  return posts;
}

describe('TelegramSettings', () => {
  it('says what it means before it asks for the token, and forgets the token', async () => {
    const posts = await renderLoaded(none, on);
    expect(q('warning').textContent).toContain('can then run commands on this computer');
    await fireEvent.input(q('token'), { target: { value: TOKEN } });
    await fireEvent.submit(q('form'));
    await waitFor(() => expect(q('switch')).not.toBeNull());
    expect(posts).toEqual([{ action: 'connect', token: TOKEN, folder: '~/pi-telegram' }]);
    await fireEvent.click(q('new-token'));
    expect(q('token').value).toBe('');
  });

  it('says why it failed and keeps what was typed', async () => {
    await renderLoaded(none, { error: 'raw', code: 'webhook' });
    await fireEvent.input(q('token'), { target: { value: TOKEN } });
    await fireEvent.submit(q('form'));
    await waitFor(() => expect(q('error').textContent).toContain('Another program receives'));
    expect(q('token').value).toBe(TOKEN);
  });

  it('shows the link until the account is connected', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const posts = await renderLoaded(on, pairing(), on, paired);
    await fireEvent.click(q('pair'));
    await waitFor(() => expect(q('code').textContent).toBe('CODE'));
    expect(q('link').href).toBe('https://t.me/my_pi_bot?start=CODE');
    expect(q('link').rel).toContain('noopener');
    await vi.advanceTimersByTimeAsync(3000);
    expect(q('code')).not.toBeNull(); // an answer without the code
    await vi.advanceTimersByTimeAsync(3000);
    await waitFor(() => expect(q('owner').textContent).toBe('Only Ann can use the bot'));
    expect(q('code')).toBeNull();
    expect(q('session').getAttribute('href')).toBe('/session?id=a%20b.jsonl');
    expect(posts).toEqual([{ action: 'pair' }]);
  });

  it('offers a new code when the old one has expired', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderLoaded(on, pairing(), on);
    await fireEvent.click(q('pair'));
    await waitFor(() => expect(q('code')).not.toBeNull());
    await vi.advanceTimersByTimeAsync(601_000);
    await waitFor(() => expect(q('code')).toBeNull());
    expect(q('pair')).not.toBeNull();
  });

  it('puts the switch back when it was not saved', async () => {
    await renderLoaded(paired, { error: 'raw', code: 'unreachable' }, paired);
    await fireEvent.click(q('switch'));
    await waitFor(() => expect(q('error').textContent).toContain('could not be reached'));
    expect(q('switch').checked).toBe(true);
  });

  it.each([
    ['conflict', 'Another program uses this bot'],
    ['token', 'does not accept the token any more'],
  ])('names the problem: %s', async (state, text) => {
    await renderLoaded({ ...paired, state });
    expect(q('state').textContent).toContain(text);
  });
});
