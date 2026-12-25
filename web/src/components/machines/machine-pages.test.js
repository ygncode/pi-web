// Components under /m/pirc/: links and requests stay on pirc, and the machine is
// named. On a hub without machines nothing about machines shows.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { loadedIndex, row } from '../../index/session-index.test-helpers.js';
import SettingsPage from '../../routes/SettingsPage.svelte';
import { openSessionPalette } from '../../shared/command-palette-runtime.js';
import ProjectsModal from '../index/ProjectsModal.svelte';
import ArtifactPanel from '../session/ArtifactPanel.svelte';
import BtwPopup from '../session/BtwPopup.svelte';
import ChatComposer from '../session/ChatComposer.svelte';
import CommandMenu from '../session/CommandMenu.svelte';
import SessionHeader from '../session/SessionHeader.svelte';
import SessionOnboarding from '../session/SessionOnboarding.svelte';
import SessionSidebarProjects from '../session/SessionSidebarProjects.svelte';
import SessionSidebarSessions from '../session/SessionSidebarSessions.svelte';
import ShareDialog from '../session/ShareDialog.svelte';
import CommandPalette from '../shared/CommandPalette.svelte';
import { sessionRuntime } from '../../session/session-runtime.js';
import { jsonResponse, pirc, resetMachines, setMachines } from './machines.test-helpers.js';

const q = (selector) => document.querySelector(selector);
const hrefs = () =>
  [...document.querySelectorAll('a[href^="/"]')].map((link) => link.getAttribute('href'));

beforeEach(() => {
  window.matchMedia = vi.fn(() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) =>
      jsonResponse(
        String(url) === '/api/machines'
          ? { self: { name: 'mini' }, machines: [pirc] }
          : { id: 'new.jsonl' },
      ),
    ),
  );
});
afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('on another machine', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/m/pirc/session?id=a');
    setMachines([pirc]);
  });

  it('header links and new sessions stay there', async () => {
    const pushState = vi.spyOn(window.history, 'pushState');
    render(SessionHeader, { cwd: '/tmp', sessionId: 'a' });
    expect(hrefs()).toEqual(['/m/pirc/schedules']);
    await fireEvent.click(document.getElementById('new-btn'));
    await waitFor(() =>
      expect(pushState).toHaveBeenCalledWith({}, '', '/m/pirc/session?id=new.jsonl'),
    );
    expect(fetch).toHaveBeenCalledWith('/m/pirc/api/new-session', expect.anything());
  });

  it('onboarding shows the switcher and stays there', () => {
    render(SessionOnboarding, { fetchRecent: async () => ({ locations: [] }) });
    expect(q('[data-machine-switcher]')).not.toBeNull();
    expect(hrefs()).toEqual(['/m/pirc/schedules', '/m/pirc/settings']);
  });

  it('sidebar and action menu links stay there', async () => {
    const { index } = await loadedIndex({ sessions: [row('s1', 'One')] });
    render(SessionSidebarProjects, { cwd: '/repo/a', index });
    render(SessionSidebarSessions, { cwd: '/repo/a', index });
    render(CommandMenu, { sessionId: 'a' });
    await screen.findAllByText('One');
    expect(hrefs()).toContain('/m/pirc/session?id=s1');
    expect(hrefs().filter((href) => !href.startsWith('/m/pirc/'))).toEqual([]);
    expect(q('a[href="https://t.me/"], a[target="_blank"]').getAttribute('href')).toMatch(
      /^https:/,
    );
  });

  it('shares from there', async () => {
    document.body.innerHTML = '<button id="share-btn"></button>';
    render(ShareDialog, { sessionId: 'a' });
    await fireEvent.click(q('#share-btn'));
    expect(fetch).toHaveBeenCalledWith('/m/pirc/share?id=a', { method: 'POST' });
  });

  it('btw chats there', async () => {
    vi.stubGlobal(
      'EventSource',
      class {
        addEventListener() {}
        close() {}
      },
    );
    document.body.innerHTML = '<button id="pi-btw-button"></button>';
    render(BtwPopup, { cwd: '/tmp', parentId: 'a' });
    await fireEvent.click(q('#pi-btw-button'));
    expect(fetch.mock.calls[0][0]).toBe('/m/pirc/api/btw?parent=a');
  });

  it('the hidden-artifacts hint links to its settings', async () => {
    render(ArtifactPanel, { highlight: () => null });
    sessionRuntime.artifacts.setArtifacts([], { hiddenCount: 2 });
    await waitFor(() => expect(hrefs()).toEqual(['/m/pirc/settings']));
  });

  it('names the machine in Manage Projects', () => {
    render(ProjectsModal, { open: true });
    expect(q('.modal h2').textContent).toBe('Projects on Pi RC');
  });

  it('settings leads back to that machine', () => {
    render(SettingsPage);
    expect(q('.session-header-back').getAttribute('href')).toBe('/m/pirc/');
  });
});

describe('composer', () => {
  beforeEach(() => {
    globalThis.__PI_TEST_CHAT_COMPOSER_HOOK__ = () => {
      throw new Error('skip runtime');
    };
  });
  afterEach(() => delete globalThis.__PI_TEST_CHAT_COMPOSER_HOOK__);

  it.each([
    [[pirc], 'Running on mini'],
    [[], undefined],
  ])('with machines %o shows %s', (machines, label) => {
    setMachines(machines);
    try {
      render(ChatComposer, { cwd: '/tmp' });
    } catch {}
    expect(q('.pi-chat-cwd')).not.toBeNull();
    expect(q('[data-composer-machine]')?.textContent).toBe(label);
  });
});

describe('command palette', () => {
  it('lists the other machines and opens one from the keyboard', async () => {
    setMachines([pirc]);
    const { index } = await loadedIndex({ sessions: [row('s1', 'Ship it')] });
    render(CommandPalette, { index });
    await openSessionPalette();
    const machine = await waitFor(() => {
      expect(q('[data-palette-machine]')).not.toBeNull();
      return q('[data-palette-machine]');
    });
    expect(machine.getAttribute('href')).toBe('/m/pirc/');
    expect(machine.getAttribute('rel')).toBe('external');
    const opened = vi.fn((event) => event.preventDefault());
    machine.addEventListener('click', opened);

    await fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(q('.palette-result--selected').textContent).toContain('Ship it');
    await fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(q('.palette-result--selected')).toBe(machine);
    await fireEvent.input(q('#session-palette-search'), { target: { value: 'rc' } });
    await fireEvent.keyDown(window, { key: 'Enter' });
    expect(opened).toHaveBeenCalledOnce();
  });
});

describe('without machines', () => {
  it('shows nothing new outside Settings', async () => {
    setMachines([]);
    const { index } = await loadedIndex({ sessions: [row('s1', 'One')] });
    render(SessionHeader, { sessionId: 'a' });
    render(ProjectsModal, { open: true });
    render(CommandPalette, { index });
    await openSessionPalette();
    await screen.findByText('One');
    expect(q('[data-machine-switcher]')).toBeNull();
    expect(q('[data-palette-machine]')).toBeNull();
    expect(q('.modal h2').textContent).toBe('Manage projects');
    expect(hrefs()).toEqual(['/schedules']);
    expect(fetch.mock.calls.filter(([url]) => url === '/api/machines')).toEqual([]);
  });

  it('settings has a Machines section', async () => {
    render(SettingsPage);
    await fireEvent.click(q('[data-settings-nav="machines"]'));
    expect(q('[data-machines-settings]')).not.toBeNull();
  });
});
