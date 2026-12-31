// The sign-in page is written by Go (internal/ui/embedded/signin*.{html,js}) and has
// its own English, so that it works without JavaScript. Its two scripts run here with
// the texts as the build gives them.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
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

function open({ step = 'email', languages = ['en-US'], texts = { en, de }, scripts = true } = {}) {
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
    async (url, { body }) => {
      sent.push([url, JSON.parse(body)]);
      const [status, answer] = answers.shift();
      return new Response(JSON.stringify(answer), { status });
    },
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

it('sends no form as an address when its script fails, and has no style attributes', () => {
  open({ scripts: false });
  const forms = [...document.querySelectorAll('form')];
  expect(forms).toHaveLength(4);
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
