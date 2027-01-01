import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { render, cleanup, fireEvent } from '@testing-library/svelte';
import CommandMenu from './CommandMenu.svelte';
import { machineSessions } from '../../index/machine-sessions.svelte.js';
import {
  confirmRequest,
  saveConfirmInput,
  settleConfirm,
} from '../../shared/confirm-dialog.svelte.js';
import { sessionModals, resetSessionModals } from '../../session/session-modals.svelte.js';
import { setSessionPaletteApi } from '../../shared/command-palette-runtime.js';
import { sessionTitle, setSessionTitle } from '../../session/session-title.svelte.js';

// The menu button (#command-menu-btn) lives in SessionHeader; the menu reads it
// by id, so the test provides it. The session name now flows through the shared
// reactive store, seeded here.
beforeEach(() => {
  document.body.innerHTML = '';
  const btn = document.createElement('button');
  btn.id = 'command-menu-btn';
  document.body.appendChild(btn);
  Object.assign(sessionTitle, { id: 'session.jsonl', machineId: '', name: 'Old' });
  vi.spyOn(machineSessions('').index, 'refresh').mockResolvedValue();
  window.matchMedia = vi.fn(() => ({ matches: false }));
});

afterEach(() => {
  cleanup();
  settleConfirm(false);
  vi.restoreAllMocks();
  resetSessionModals();
  setSessionPaletteApi(null);
});

describe('CommandMenu', () => {
  it('renames via the API and updates the page title', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(new Response(JSON.stringify({ name: 'New Name' }), { status: 200 })),
      ),
    );
    render(CommandMenu, { props: { sessionId: 'session.jsonl' } });
    await tick();

    await fireEvent.click(document.querySelector('[data-action="rename"]'));
    expect(confirmRequest.current.input).toBe('Old');
    await saveConfirmInput(' New Name ');
    expect(sessionTitle.name).toBe('New Name');
    expect(fetch).toHaveBeenCalledWith(
      '/api/rename-session?id=session.jsonl',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('keeps the old title when the rename API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(JSON.stringify({ error: 'bad' }), { status: 500 }))),
    );
    render(CommandMenu, { props: { sessionId: 'session.jsonl' } });
    await tick();

    await fireEvent.click(document.querySelector('[data-action="rename"]'));
    await saveConfirmInput('New Name');
    expect(confirmRequest.current.error).toBe('Rename failed: bad');
    expect(sessionTitle.name).toBe('Old');
  });

  it('has the version row in the phone menu too', async () => {
    render(CommandMenu, { props: { sessionId: 's' } });
    await tick();
    for (const menu of ['#command-menu-popover', '#mobile-command-panel']) {
      const row = document.querySelector(`${menu} [data-version-row]`);
      expect(row?.textContent).toContain('Version');
      expect(row.querySelector('[data-version-status]')).toBeTruthy();
    }
  });

  it('closes the actions menu before navigating to /schedules', async () => {
    const pushState = vi.spyOn(window.history, 'pushState');
    render(CommandMenu, { props: { sessionId: 's' } });
    await tick();

    const menuBtn = document.getElementById('command-menu-btn');
    await fireEvent.click(menuBtn);
    expect(menuBtn.getAttribute('aria-expanded')).toBe('true');

    const link = document.querySelector('#command-menu-popover a[href="/schedules"]');
    expect(link).toBeTruthy();
    expect(link.textContent).toContain('Schedules');

    await fireEvent.click(link);
    expect(pushState).toHaveBeenCalledWith({ back: '/' }, '', '/schedules');
    expect(menuBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('links to the insights of this computer, not of another machine', async () => {
    const link = () => document.querySelector('#command-menu-popover a[href$="/insights"]');
    render(CommandMenu, { props: { sessionId: 's' } });
    expect(link().getAttribute('href')).toBe('/insights');
    cleanup();
    window.history.replaceState({}, '', '/m/pirc/session?id=s');
    render(CommandMenu, { props: { sessionId: 's' } });
    expect(link()).toBeNull();
    window.history.replaceState({}, '', '/');
  });

  it.each([
    ['desktop', false, '#command-menu-popover'],
    ['phone', true, '#mobile-command-panel'],
  ])('shows and hides the %s menu when it is pressed again quickly', async (_, matches, menu) => {
    window.matchMedia = vi.fn(() => ({ matches }));
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', (callback) => frames.push(callback));
    try {
      render(CommandMenu, { props: { sessionId: 's' } });
      await tick();
      const press = () => fireEvent.click(document.getElementById('command-menu-btn'));
      const element = document.querySelector(menu);

      // Opened again just before the closed menu is taken away.
      await press();
      frames.shift()();
      await press();
      await press();
      vi.advanceTimersByTime(1000);
      frames.shift()();
      expect(element.style.display).toBe('');
      expect(element.classList.contains('open')).toBe(true);

      // Closed before the first frame of the open menu.
      await press();
      vi.advanceTimersByTime(1000);
      await press();
      await press();
      frames.shift()();
      vi.advanceTimersByTime(1000);
      expect(element.classList.contains('open')).toBe(false);
      expect(element.style.display).toBe('none');
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });

  it('names the outline entry after the tab, without the shortcut of the sidebar', () => {
    render(CommandMenu, { props: { sessionId: 's' } });
    const item = document.querySelector('#command-menu-popover [data-action="outline"]');
    expect(item.textContent.trim()).toBe('Outline');
    expect(item.querySelector('kbd')).toBeNull();
  });

  it('opens the keyboard shortcuts from the desktop menu only', async () => {
    render(CommandMenu, { props: { sessionId: 's' } });
    await tick();
    expect(document.querySelector('#mobile-command-panel [data-action="shortcuts"]')).toBeNull();
    const item = document.querySelector('#command-menu-popover [data-action="shortcuts"]');
    expect(item.textContent).toBe('Keyboard shortcutsCtrl+/');

    await fireEvent.click(item);
    expect(sessionModals.shortcuts).toBe(true);
    expect(document.activeElement.id).toBe('command-menu-btn');
  });

  it('opens model usage via the modal store + the session-list palette runtime', async () => {
    const openPalette = vi.fn();
    render(CommandMenu, { props: { sessionId: 's' } });
    await tick();
    setSessionPaletteApi({ open: openPalette });

    await fireEvent.click(document.querySelector('[data-action="model-usage"]'));
    await fireEvent.click(document.querySelector('[data-action="list-sessions"]'));
    expect(sessionModals.modelUsage).toBe(true);
    expect(openPalette).toHaveBeenCalled();
  });
});

// Both machines have the session s.jsonl. The page belongs to the hub; the
// address moves on to "pirc" while a request is still running.
describe('CommandMenu after the address moved to another machine', () => {
  let replies;
  let view;
  const urls = () => fetch.mock.calls.map(([url]) => url);
  const press = (action) => fireEvent.click(document.querySelector(`[data-action="${action}"]`));
  const reply = async (body) => {
    replies.shift()(Response.json(body));
    await new Promise((resolve) => setTimeout(resolve));
  };
  const moveToOtherMachine = () => window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
  const userMessage = { id: 'e1', type: 'message', message: { role: 'user', content: 'hello' } };

  beforeEach(async () => {
    window.history.replaceState({}, '', '/session?id=s.jsonl');
    replies = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise((resolve) => replies.push(resolve))),
    );
    view = render(CommandMenu, { props: { sessionId: 's.jsonl' } });
    await tick();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState({}, '', '/');
  });

  it('renames and clones on its own machine while it is still on screen', async () => {
    moveToOtherMachine();
    await press('rename');
    saveConfirmInput('New Name');
    await press('clone');
    expect(urls()).toEqual(['/api/rename-session?id=s.jsonl', '/api/clone-session?id=s.jsonl']);
  });

  it('keeps the title of the next page when a rename finishes late', async () => {
    await press('rename');
    saveConfirmInput('New Name');
    moveToOtherMachine();
    view.unmount();
    setSessionTitle('Other machine', 's.jsonl', 'pirc');
    await reply({ name: 'New Name' });
    expect(sessionTitle.name).toBe('Other machine');
  });

  it('does not open a late fork list over the next page', async () => {
    await press('fork');
    moveToOtherMachine();
    view.unmount();
    await reply({ entries: [userMessage] });
    expect(sessionModals.fork.open).toBe(false);
  });

  it('forks on its own machine when the list was already open', async () => {
    await press('fork');
    await reply({ entries: [userMessage] });
    expect(sessionModals.fork.open).toBe(true);
    moveToOtherMachine();
    sessionModals.fork.onSelect('e1');
    expect(urls()).toEqual(['/api/session?id=s.jsonl', '/api/fork-session?id=s.jsonl']);
    await reply({ id: 'fork.jsonl' });
    expect(window.location.pathname + window.location.search).toBe('/m/pirc/session?id=s.jsonl');
  });

  it.each([
    ['another machine', '/m/pirc/session?id=s.jsonl'],
    ['another session', '/session?id=other.jsonl'],
  ])('leaves the user on %s when a clone finishes late', async (_, address) => {
    await press('clone');
    window.history.pushState({}, '', address);
    await reply({ id: 'clone.jsonl' });
    expect(window.location.pathname + window.location.search).toBe(address);
  });

  it('opens the clone when the user stayed', async () => {
    await press('clone');
    await reply({ id: 'clone.jsonl' });
    expect(window.location.pathname + window.location.search).toBe('/session?id=clone.jsonl');
  });
});

it.each([true, false])('has a version except on the website: %s', (website) => {
  if (website)
    document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
  try {
    render(CommandMenu, { props: { sessionId: 's' } });
    expect(!!document.querySelector('[data-version-row]')).toBe(!website);
  } finally {
    document.querySelector('meta[name="pi-web-service"]')?.remove();
  }
});
