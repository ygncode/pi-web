import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { render, cleanup, fireEvent } from '@testing-library/svelte';
import { machineSessions, resetMachineSessionsForTests } from '../index/machine-sessions.svelte.js';
import SettingsPage from './SettingsPage.svelte';
import { writeRouteCache } from '../shared/route-cache.js';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/settings');
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function activeNav() {
  return document.querySelector('.settings-sidebar-item.active')?.getAttribute('data-settings-nav');
}

describe('SettingsPage tab persistence', () => {
  it('defaults to the appearance tab when no section is in the URL', async () => {
    render(SettingsPage);
    await tick();
    expect(activeNav()).toBe('appearance');
  });

  it('restores the active tab from the ?section= query param on mount', async () => {
    window.history.replaceState({}, '', '/settings?section=about');
    render(SettingsPage);
    await tick();
    expect(activeNav()).toBe('about');
  });

  it('falls back to the default tab for an unknown section param', async () => {
    window.history.replaceState({}, '', '/settings?section=bogus');
    render(SettingsPage);
    await tick();
    expect(activeNav()).toBe('appearance');
  });

  it('writes the selected tab to the URL so a refresh restores it', async () => {
    render(SettingsPage);
    await tick();

    await fireEvent.click(document.querySelector('[data-settings-nav="notifications"]'));
    await tick();

    expect(window.location.search).toBe('?section=notifications');
    expect(activeNav()).toBe('notifications');
  });

  it('updates the URL without adding history entries when switching tabs', async () => {
    render(SettingsPage);
    await tick();
    const lengthBefore = window.history.length;

    await fireEvent.click(document.querySelector('[data-settings-nav="language"]'));
    await tick();
    await fireEvent.click(document.querySelector('[data-settings-nav="about"]'));
    await tick();

    expect(window.history.length).toBe(lengthBefore);
    expect(window.location.search).toBe('?section=about');
  });
});

describe('SettingsPage route cache', () => {
  it('seeds controls from the cached server settings before they reload', async () => {
    // Never resolves: anything shown comes from the cache.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    writeRouteCache('settings:', { 'pi-web-theme': 'light' });
    window.history.replaceState({}, '', '/settings?section=appearance');
    render(SettingsPage);
    await tick();
    expect(document.querySelector('.settings-pane select').value).toBe('light');
  });

  it('lets localStorage override an older cached value', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    writeRouteCache('settings:', { 'pi-web-theme': 'light' });
    localStorage.setItem('pi-web-theme', 'custom');
    window.history.replaceState({}, '', '/settings?section=appearance');
    render(SettingsPage);
    await tick();
    expect(document.querySelector('.settings-pane select').value).toBe('custom');
  });
});

it('marks a chosen user theme as active without waiting for an event', async () => {
  window.history.replaceState({}, '', '/m/pirc/settings');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => Response.json(url === '/api/themes' ? { themes: ['sea'] } : {})),
  );
  render(SettingsPage);
  const use = await vi.waitFor(() => {
    const button = document.querySelector('[data-user-theme-use]');
    expect(button).not.toBeNull();
    return button;
  });
  await fireEvent.click(use);
  expect(document.querySelector('[data-user-theme-active]')).not.toBeNull();
  expect(document.documentElement.dataset.theme).toBe('sea');
  expect(localStorage.getItem('pi-web-theme')).toBe('sea');
  delete document.documentElement.dataset.theme;
});

it('goes back to the session the user came from, not to the newest', async () => {
  machineSessions('').open('older.jsonl');
  render(SettingsPage);
  await fireEvent.click(document.querySelector('.session-header-back'));
  expect(window.location.pathname + window.location.search).toBe('/session?id=older.jsonl');
  resetMachineSessionsForTests();
});
