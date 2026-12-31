// The sign-in page is written by Go (internal/ui/embedded/signin*.{html,js}) and has
// its own English, so that it works without JavaScript. Its two scripts run here with
// the texts as the build gives them.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/svelte';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import de from './locales/de.js';
import en from './locales/en.js';

const embedded = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../internal/ui/embedded',
);
const read = (file) => fs.readFileSync(path.join(embedded, file), 'utf8');
const source = read('signin.html');
const q = (selector) => document.querySelector(selector);
const shown = () => [...document.querySelectorAll('form')].filter((form) => !form.hidden);

let answers;
let sent;
let left;
let asked; // What GET /auth/start-over answers; undefined: the website does not have it.

function open({
  step = 'email',
  languages = ['en-US'],
  texts = { en, de },
  scripts = true,
  fetchImpl,
} = {}) {
  document.documentElement.lang = 'en';
  document.body.innerHTML = source
    .replace(/[\s\S]*<body>|<\/body>[\s\S]*/g, '')
    .replace('{{.Step}}', step)
    .replace(/\{\{[\s\S]*?\}\}/g, '');
  vi.stubGlobal('navigator', { languages });
  if (!scripts) return;
  q('#token').form.remove(); // Go writes it only into pi-web's own page.
  q('#texts').textContent = JSON.stringify(texts);
  new Function('fetch', 'location', read('signin.js') + read('signin-website.js'))(
    fetchImpl ??
      (async (url, { body } = {}) => {
        if (!body) return new Response(JSON.stringify(asked ?? {}), { status: asked ? 200 : 404 });
        sent.push([url, JSON.parse(body)]);
        const [status, answer] = answers.shift();
        return new Response(JSON.stringify(answer), { status });
      }),
    { replace: (url) => (left = url) },
  );
}
async function submit(step, value) {
  const form = q(`#${step}-step`);
  form.querySelector('input').value = value;
  form.dispatchEvent(new Event('submit', { cancelable: true }));
  await waitFor(() => expect(form.querySelector('button').disabled).toBe(false));
  await new Promise((resolve) => setTimeout(resolve)); // What follows the answer.
}

beforeEach(() => {
  answers = [];
  sent = [];
  left = '';
  asked = undefined;
  localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

it('has the English of en.js', () => {
  open({ scripts: false });
  const parts = [...document.querySelectorAll('[data-t]')];
  expect(parts.length).toBeGreaterThan(15);
  for (const part of parts) {
    const slot = part.querySelector('[data-slot]');
    if (slot) slot.textContent = `{${slot.dataset.slot}}`;
    expect(part.textContent, part.dataset.t).toBe(en[part.dataset.t]);
  }
});

it('says how to get an account as the website tells it, and closed when it tells nothing', () => {
  const style = `<style>${read('styles/signin.css')}</style>`;
  const visible = () =>
    [...document.querySelectorAll('#new-here span')]
      .filter((part) => getComputedStyle(part).display !== 'none')
      .map((part) => part.textContent);
  for (const [value, text] of [
    ['open', en['signIn.email.newHere']],
    ['closed', en['signIn.email.byInvitation']],
    ['__PRC_REGISTRATION__', en['signIn.email.byInvitation']],
  ]) {
    open();
    document.body.insertAdjacentHTML('beforeend', style);
    q('main').dataset.registration = value;
    expect(visible(), value).toEqual([text]);
  }
});

it('has the theme of the page that linked here, else the one used in this browser, else that of the device', () => {
  const themeOf = (saved, hash = '') => {
    localStorage.clear();
    if (saved) localStorage.setItem('pi-web-theme', saved);
    const device = Object.assign(new EventTarget(), { matches: false });
    document.head.innerHTML = '<meta name="theme-color" content="">';
    new Function('matchMedia', 'location', read('signin-website-theme.js'))(() => device, { hash });
    const before = document.documentElement.dataset.theme;
    device.matches = true;
    device.dispatchEvent(new Event('change'));
    expect(localStorage.getItem('pi-web-theme')).toBe(saved || null);
    return [before, document.documentElement.dataset.theme];
  };
  expect(themeOf('')).toEqual(['light', 'dark']);
  expect(themeOf('nord')).toEqual(['nord', 'nord']);
  // A theme of the user's own is never used here.
  expect(themeOf('ghosty')).toEqual(['light', 'dark']);
  expect(themeOf('', '#theme=dracula')).toEqual(['dracula', 'dracula']);
  expect(themeOf('nord', '#theme=light')).toEqual(['light', 'light']);
  expect(themeOf('nord', '#theme=auto')).toEqual(['light', 'dark']);
  for (const wrong of ['#theme=ghosty', '#theme=', '#theme="><b>', '#theme=%', '#dark']) {
    expect(themeOf('nord', wrong), wrong).toEqual(['nord', 'nord']);
    expect(themeOf('', wrong), wrong).toEqual(['light', 'dark']);
  }
});

it('sends no form as an address when its script fails, and has no style attributes', () => {
  open({ scripts: false });
  const forms = [...document.querySelectorAll('form')];
  expect(forms).toHaveLength(5);
  for (const form of forms) expect(form.method).toBe('post');
  expect(q('[style]')).toBeNull();
});

it('uses the language of this browser, and only built-in ones', () => {
  open({ languages: ['xx', 'de-CH', 'en'] });
  expect(document.documentElement.lang).toBe('de');
  expect(q('[data-t="signIn.email.send"]').textContent).toBe(de['signIn.email.send']);
  localStorage.setItem('pi-web:v1:locale', 'en');
  open({ languages: ['de'] });
  expect(document.documentElement.lang).toBe('en');
  for (const wrong of ['__proto__', 'constructor', '"><b>']) {
    localStorage.setItem('pi-web:v1:locale', wrong);
    open();
    expect(document.documentElement.lang).toBe('en');
    expect(q('[data-t="signIn.email.send"]').textContent).toBe('Send code');
  }
});

it('puts texts in as text, and keeps the address inside a translated sentence', async () => {
  const texts = { en, de: { ...de, 'signIn.email.title': '<img src=x>' } };
  open({ languages: ['de'], texts });
  expect(q('[data-t="signIn.email.title"]').textContent).toBe('<img src=x>');
  expect(q('img')).toBeNull();
  answers = [[200, { ok: true }]];
  await submit('email', ' me@example.test ');
  expect(q('[data-t="signIn.code.lead"]').textContent).toBe(
    de['signIn.code.lead'].replace('{email}', 'me@example.test'),
  );
});

it('signs in with the email code', async () => {
  open();
  answers = [
    [200, { ok: true }],
    [400, { error: 'x', code: 'wrong_code' }],
    [200, { ok: true }],
  ];
  await submit('email', 'me@example.test');
  expect(shown()).toEqual([q('#code-step')]);
  await submit('code', '1');
  expect(q('#code-error').textContent).toBe(en['signIn.code.error.wrong_code']);
  expect(left).toBe('');
  await submit('code', '12345678');
  expect(left).toBe('/');
  expect(sent).toEqual([
    ['/auth/code', { email: 'me@example.test' }],
    ['/auth/verify', { code: '1' }],
    ['/auth/verify', { code: '12345678' }],
  ]);
});

it('asks for the second code before it goes on, and starts again when that expired', async () => {
  open();
  answers = [
    [200, { ok: true }],
    [200, { ok: true, second: true }],
    [400, { error: 'x', code: 'second_expired' }],
  ];
  await submit('email', 'me@example.test');
  await submit('code', '12345678');
  expect(left).toBe('');
  expect(shown()).toEqual([q('#second-step')]);
  await submit('second', '123456');
  expect(shown()).toEqual([q('#email-step')]);
  expect(q('#email-error').textContent).toBe(en['signIn.second.error.second_expired']);
  open({ step: 'second' });
  expect(shown()).toEqual([q('#second-step')]);
  answers = [[200, { ok: true }]];
  await submit('second', '123456');
  expect(left).toBe('/');
});

it('shows the words of the website for a code it does not know', async () => {
  open({ languages: ['de'] });
  answers = [
    [400, { error: 'Something new.', code: 'something_new' }],
    [500, {}],
  ];
  await submit('email', 'me@example.test');
  expect(q('#email-error').textContent).toBe('Something new.');
  await submit('email', 'me@example.test');
  expect(q('#email-error').textContent).toBe(de['signIn.email.failed']);
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 10));
const inAWeek = Date.UTC(2027, 0, 7, 12);

it('offers to start over only where the website has it', async () => {
  open({ step: 'second' });
  await settle();
  expect(q('#lost-both').hidden).toBe(true);
  asked = { deletion: null };
  open({ step: 'second' });
  await waitFor(() => expect(q('#lost-both').hidden).toBe(false));
  q('#lost-both').click();
  expect(shown()).toEqual([q('#over-step')]);
  expect(q('#over-ask').textContent).toContain('pi-web remote disconnect');
  q('#over-back').click();
  expect(shown()).toEqual([q('#second-step')]);
});

it('asks to start over, shows the day, and withdraws in the same browser', async () => {
  asked = { deletion: null };
  open({ step: 'second' });
  await waitFor(() => expect(q('#lost-both').hidden).toBe(false));
  q('#lost-both').click();
  answers = [
    [429, { error: 'x', code: 'start_over_wait' }],
    [200, { ok: true, deletion: { at: inAWeek, firm: true, mine: true, others: true } }],
    [200, { ok: true }],
  ];
  const ask = async () => {
    q('#over-step').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
  };
  await ask();
  expect(q('#over-error').textContent).toBe(en['signIn.over.error.start_over_wait']);
  expect(q('#over-withdraw').hidden).toBe(true);
  await ask();
  expect(q('#over-date').textContent).toBe('Your account will be deleted on January 7, 2027');
  expect([q('#over-ask').hidden, q('#over-submit').hidden]).toEqual([true, true]);
  expect(q('#over-others').hidden).toBe(false);
  q('#over-withdraw').click();
  await waitFor(() => expect(shown()).toEqual([q('#second-step')]));
  await waitFor(() => expect(q('#second-deletion').textContent).toBe(''));
  expect(sent.map(([url]) => url)).toEqual([
    '/auth/start-over',
    '/auth/start-over',
    '/auth/start-over/withdraw',
  ]);
});

it('says at the second step that a deletion is asked, and offers no way to stop that of another browser', async () => {
  asked = { deletion: { at: inAWeek, firm: true, mine: false, others: true } };
  open({ step: 'second' });
  await waitFor(() => expect(q('#second-deletion').textContent).toContain('January 7, 2027'));
  q('#lost-both').click();
  expect(q('#over-withdraw').hidden).toBe(true);
  expect(q('#over-submit').hidden).toBe(false);
});

// A website that keeps its state. `broken` says what happens to the next answers of a request.
describe('starting over, when an answer is lost', () => {
  const state = () => ({
    step: shown()[0].id,
    line: q('#second-deletion').textContent,
    error: q('#over-error').textContent,
    asked: !q('#over-asked').hidden,
  });
  let isAsked;
  async function openSecond(broken) {
    isAsked = false;
    const answer = async (url, { method = 'GET' } = {}) => {
      const what = `${method} ${url.replace('/auth/start-over', '')}`;
      if (what === 'POST ') isAsked = true;
      if (what === 'POST /withdraw') isAsked = false;
      const how = broken[what]?.shift();
      if (how === 'lost') throw new TypeError('Failed to fetch');
      if (how === 'cut') return new Response('{"ok":true,"dele', { status: 200 });
      if (how === 'down') return new Response('{}', { status: 503 });
      const deletion = isAsked ? { at: inAWeek, firm: true, mine: true, others: false } : null;
      return new Response(JSON.stringify({ ok: true, deletion }));
    };
    open({ step: 'second', fetchImpl: answer });
    await waitFor(() => expect(q('#lost-both').hidden).toBe(false));
    q('#lost-both').click();
    q('#over-step').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
  }
  const withdraw = async () => {
    q('#over-withdraw').click();
    await settle();
  };
  const day = 'Your account will be deleted on January 7, 2027';
  const unknown = en['signIn.over.unknown'];

  it.each(['lost', 'cut', 'down'])(
    'asked, the answer is %s: it says that it is asked',
    async (how) => {
      await openSecond({ 'POST ': [how] });
      expect(state()).toEqual({ step: 'over-step', line: day, error: '', asked: true });
      q('#over-back').click();
      expect(state()).toMatchObject({ step: 'second-step', line: day });
    },
  );

  it('asked, and nothing answers any more: it says that it is not known, also after Back', async () => {
    await openSecond({ 'POST ': ['lost'], 'GET ': [undefined, 'down'] });
    expect(state()).toMatchObject({ error: unknown, asked: false });
    q('#over-back').click();
    expect(state()).toMatchObject({ step: 'second-step', line: unknown });
    // Asking again is the same request.
    q('#lost-both').click();
    q('#over-step').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
    expect(state()).toEqual({ step: 'over-step', line: day, error: '', asked: true });
  });

  it.each(['lost', 'cut', 'down'])('withdrawn, the answer is %s: nothing is asked', async (how) => {
    await openSecond({ 'POST /withdraw': [how] });
    await withdraw();
    expect(state()).toEqual({ step: 'second-step', line: '', error: '', asked: false });
  });

  it('withdrawn, then the state cannot be read: the old day is gone', async () => {
    await openSecond({ 'GET ': [undefined, 'down'] });
    await withdraw();
    expect(state()).toEqual({ step: 'second-step', line: '', error: '', asked: false });
  });

  it('withdrawn, and nothing answers any more: not known, never the old day', async () => {
    await openSecond({ 'POST /withdraw': ['lost'], 'GET ': [undefined, 'down'] });
    await withdraw();
    expect(state()).toMatchObject({ line: unknown, error: unknown });
  });
});
