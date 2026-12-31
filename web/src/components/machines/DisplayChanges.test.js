import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { ACCOUNT_CHANGED } from '../../shared/line-events.js';
import { jsonResponse } from './machines.test-helpers.js';
import DisplayChanges from './DisplayChanges.svelte';

const notice = () => document.querySelector('[data-display-changes]');
const theme = {
  id: 'a',
  machines: ['Pi RC', 'mac'],
  key: 'pi-web-theme',
  value: 'nord',
  before: null,
  canUndo: true,
};

/** A website with these changes, that forgets one which was undone or closed. */
function website(changes, total) {
  const posts = [];
  const fetchImpl = vi.fn(async (_url, { body } = {}) => {
    if (body) {
      posts.push(JSON.parse(body));
      changes = changes.filter(({ id }) => id !== posts.at(-1).id);
      return jsonResponse({ ok: true });
    }
    return jsonResponse({ changes, total: total ?? changes.length });
  });
  return { fetchImpl, posts, set: (next) => (changes = next) };
}

afterEach(cleanup);

it('is not there without a change, and appears when the website says so', async () => {
  const site = website([]);
  render(DisplayChanges, { fetchImpl: site.fetchImpl });
  await waitFor(() => expect(site.fetchImpl).toHaveBeenCalled());
  expect(notice()).toBeNull();
  site.set([theme]);
  window.dispatchEvent(new Event(ACCOUNT_CHANGED));
  await waitFor(() => expect(notice()).not.toBeNull());
  expect(notice().textContent).toMatch(/pi on Pi RC, mac changed “Theme” from the default to nord/);
});

it('undoes a change and tells the page to look again', async () => {
  const site = website([theme]);
  const told = vi.fn();
  window.addEventListener(ACCOUNT_CHANGED, told);
  render(DisplayChanges, { fetchImpl: site.fetchImpl });
  await waitFor(() => expect(notice()).not.toBeNull());
  await fireEvent.click(notice().querySelector('.display-change-undo'));
  await waitFor(() => expect(notice()).toBeNull());
  expect(site.posts).toEqual([{ id: 'a', action: 'undo' }]);
  expect(told).toHaveBeenCalled();
  window.removeEventListener(ACCOUNT_CHANGED, told);
});

it('says that closing ends Undo, and offers none where there is none', async () => {
  const removed = { id: 'b', machines: ['mac'], theme: 'sea', what: 'removed', canUndo: false };
  const site = website([theme, removed]);
  render(DisplayChanges, { fetchImpl: site.fetchImpl });
  await waitFor(() => expect(notice()).not.toBeNull());
  const [first, second] = notice().querySelectorAll('li');
  expect([...first.querySelectorAll('button')].map((b) => b.textContent.trim())).toEqual([
    'Undo',
    'Keep it and end Undo',
  ]);
  expect([...second.querySelectorAll('button')].map((b) => b.textContent.trim())).toEqual([
    'Close',
  ]);
  await fireEvent.click(second.querySelector('button'));
  await waitFor(() => expect(notice().querySelectorAll('li')).toHaveLength(1));
  expect(site.posts).toEqual([{ id: 'b', action: 'dismiss' }]);
});

it('is in the language from before when pi changed the language', async () => {
  const change = { ...theme, key: 'pi-web:v1:locale', value: 'ja', before: 'de' };
  render(DisplayChanges, { fetchImpl: website([change]).fetchImpl });
  await waitFor(() => expect(notice()).not.toBeNull());
  expect(notice().lang).toBe('de');
  expect(notice().textContent).toContain('Deutsch');
  expect(notice().textContent).toContain('日本語');
  expect(notice().textContent).not.toContain('pi changed how');
});

it('says how many there are when it does not show all', async () => {
  const many = Array.from({ length: 5 }, (_, i) => ({ ...theme, id: `n${i}` }));
  render(DisplayChanges, { fetchImpl: website(many, 60).fetchImpl });
  await waitFor(() => expect(notice()).not.toBeNull());
  expect(notice().querySelectorAll('li')).toHaveLength(3);
  const all = [...notice().querySelectorAll('button')].at(-1);
  expect(all.textContent).toContain('60');
  await fireEvent.click(all);
  expect(notice().querySelectorAll('li')).toHaveLength(5);
  expect(notice().textContent).toContain('55 more');
});

it('says so when Undo fails, and keeps the change', async () => {
  const fetchImpl = async (_url, options) =>
    options?.method === 'POST' ? jsonResponse({}, 409) : jsonResponse({ changes: [theme] });
  render(DisplayChanges, { fetchImpl });
  await waitFor(() => expect(notice()).not.toBeNull());
  await fireEvent.click(notice().querySelector('.display-change-undo'));
  await waitFor(() => expect(notice().querySelector('[role="alert"]')).not.toBeNull());
  await waitFor(() => expect(notice().querySelector('.display-change-undo').disabled).toBe(false));
});
