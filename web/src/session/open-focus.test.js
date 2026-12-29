import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { focusOpenedSession, openNewSession, TOUCH_FOCUS_KEY } from './open-focus.js';

const opened = { sessionId: 'a.jsonl', machineId: '' };
const focusedId = () => document.activeElement.id;
let pointer;

beforeEach(() => {
  pointer = 'coarse';
  vi.stubGlobal('matchMedia', (query) => ({ matches: query === `(pointer: ${pointer})` }));
  document.body.innerHTML = `
    <input id="drawer-search" />
    <main id="content"></main>
    <textarea id="pi-chat-message"></textarea>`;
  document.getElementById('drawer-search').focus();
});

afterEach(() => {
  localStorage.clear();
  history.replaceState({}, '', '/');
  vi.unstubAllGlobals();
});

it('focuses the message box with a mouse, whatever the setting', () => {
  pointer = 'fine';
  localStorage.setItem(TOUCH_FOCUS_KEY, 'false');
  focusOpenedSession(opened);
  expect(focusedId()).toBe('pi-chat-message');
});

it('focuses the conversation on a touch screen, and leaves a search field', () => {
  focusOpenedSession(opened);
  expect(focusedId()).toBe('content');
  // Reachable by script only, not another stop for Tab.
  expect(document.activeElement.tabIndex).toBe(-1);
});

it('focuses the message box on a touch screen with the setting on', () => {
  localStorage.setItem(TOUCH_FOCUS_KEY, 'true');
  focusOpenedSession(opened);
  expect(focusedId()).toBe('pi-chat-message');
});

it('focuses the message box of a session just created, the first time only', () => {
  openNewSession('a.jsonl', '');
  expect(location.pathname + location.search).toBe('/session?id=a.jsonl');
  focusOpenedSession(opened);
  expect(focusedId()).toBe('pi-chat-message');
  focusOpenedSession(opened);
  expect(focusedId()).toBe('content');
});

it('knows a new session by its machine too, and forgets it when another opens', () => {
  openNewSession('a.jsonl', 'pirc');
  focusOpenedSession(opened);
  expect(focusedId()).toBe('content');
  focusOpenedSession({ ...opened, machineId: 'pirc' });
  expect(focusedId()).toBe('content');
});
