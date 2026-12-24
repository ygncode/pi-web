import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/svelte';
import CommandPalette, { normalizePaletteSession } from './CommandPalette.svelte';
import { loadedIndex, row } from '../../index/session-index.test-helpers.js';
import {
  getSessionPaletteApi,
  openSessionPalette,
  setSessionPaletteApi,
} from '../../shared/command-palette-runtime.js';

afterEach(() => {
  cleanup();
  setSessionPaletteApi(null);
  delete window.__piOpenSessionPalette;
  delete window.__piSessionPalette;
});

describe('CommandPalette', () => {
  it('normalizes sessions', () => {
    const session = normalizePaletteSession({ ID: 'abc', Name: 'Fix bug', Project: '/repo' });
    expect(session.href).toBe('/session?id=abc');
  });

  it('opens through the window bridge and navigates a selected session', async () => {
    const { index } = await loadedIndex({ sessions: [row('s1', 'Session one')] });
    const seen = [];
    render(CommandPalette, {
      props: {
        index,
        navigate: (url) => seen.push(url),
      },
    });
    await window.__piOpenSessionPalette();
    await screen.findByText('Session one');
    await fireEvent.click(screen.getByText('Session one'));
    expect(seen).toEqual(['/session?id=s1']);
  });

  it('registers the explicit session palette runtime API', async () => {
    const { index } = await loadedIndex({ sessions: [row('s1', 'Session one')] });
    render(CommandPalette, {
      props: {
        index,
      },
    });
    expect(getSessionPaletteApi()).toBeTruthy();
    await openSessionPalette();
    expect(await screen.findByText('Session one')).toBeTruthy();
  });

  it('shows the configured running animation beside active sessions', async () => {
    const { index } = await loadedIndex({ sessions: [row('s1', 'Session one')] });
    const { container } = render(CommandPalette, {
      props: {
        index,
        runningSessionIds: new Set(['s1']),
      },
    });
    await openSessionPalette();
    await screen.findByText('Session one');

    const spinner = container.querySelector('[data-running-spinner]');
    expect(spinner).toBeTruthy();
    expect(spinner.textContent).not.toBe('');
    expect(spinner.style.fontFamily).toContain('runcat');
  });

  it('updates while open and keeps the selected session selected', async () => {
    const { index, send } = await loadedIndex({ sessions: [row('s1', 'Ship one')] });
    render(CommandPalette, { props: { index, getCwd: () => '/repo/a' } });
    await openSessionPalette();
    const input = document.getElementById('session-palette-search');
    await fireEvent.input(input, { target: { value: 'ship' } });
    await fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(document.querySelector('.palette-result--selected').textContent).toContain('Ship one');

    const later = '2026-02-01T00:00:00Z';
    send({ type: 'upsert', session: row('s2', 'Ship two', '/repo/a', later) });
    send({ type: 'upsert', session: row('s3', 'Unrelated', '/repo/a', later) });
    send({ type: 'upsert', session: row('s4', 'Ship elsewhere', '/repo/b', later) });
    await screen.findByText('Ship two');
    expect(
      [...document.querySelectorAll('.palette-result-title')].map((el) => el.textContent),
    ).toEqual(['Ship two', 'Ship one']);
    expect(document.querySelector('.palette-result--selected').textContent).toContain('Ship one');
  });

  it('only renders supported session actions', () => {
    const { container } = render(CommandPalette);
    expect(container.querySelector('[data-new-session-btn]')).toBeTruthy();
    expect(container.querySelector('[data-import-session-btn]')).toBeNull();
  });
});
