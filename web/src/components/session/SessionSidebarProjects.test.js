import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import userEvent from '@testing-library/user-event';
import SessionSidebarProjects from './SessionSidebarProjects.svelte';
import { loadedIndex, row } from '../../index/session-index.test-helpers.js';

const day = (n) => new Date(Date.UTC(2026, 0, n)).toISOString();
const headings = () =>
  [...document.querySelectorAll('.sidebar-project-title')].map((el) => el.textContent);

const twoProjects = () =>
  loadedIndex({
    sessions: [
      row('a1', 'A one', '/repo/a'),
      row('b1', 'B one', '/repo/b', day(2)),
      row('b2', 'B two', '/repo/b', day(1)),
    ],
  });

describe('SessionSidebarProjects', () => {
  it('puts the current project first and expands only it', async () => {
    const { index } = await twoProjects();
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', currentSessionId: 'a1', index } });
    expect(headings()).toEqual(['a', 'b']);
    expect(screen.getByRole('link', { name: 'A one' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: /^b/ })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'B one' })).not.toBeInTheDocument();
    expect(screen.getByText('2 / 2 projects')).toBeInTheDocument();
  });

  it('opens settings from the footer', async () => {
    const { index } = await twoProjects();
    const pushState = vi.spyOn(window.history, 'pushState').mockImplementation(() => {});
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    const link = screen.getByRole('link', { name: 'Settings' });
    expect(link).toHaveAttribute('href', '/settings');
    await userEvent.click(link);
    expect(pushState).toHaveBeenCalledWith({}, '', '/settings');
    pushState.mockRestore();
  });

  it('expands and collapses a project', async () => {
    const { index } = await twoProjects();
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    const button = screen.getByRole('button', { name: /^b/ });
    await userEvent.click(button);
    expect(screen.getByRole('link', { name: 'B one' })).toBeInTheDocument();
    await userEvent.click(button);
    expect(screen.queryByRole('link', { name: 'B one' })).not.toBeInTheDocument();
  });

  it('follows changes made elsewhere without closing folders', async () => {
    const { index, send } = await twoProjects();
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    await userEvent.click(screen.getByRole('button', { name: /^b/ }));
    const list = screen.getByRole('region', { name: 'b sessions' });

    send({ type: 'upsert', session: row('b3', 'B three', '/repo/b', day(3)) });
    send({ type: 'upsert', session: row('b2', 'B renamed', '/repo/b', day(1)) });
    send({ type: 'removed', id: 'b1' });
    send({ type: 'upsert', session: row('n1', 'N one', '/repo/new') });
    await waitFor(() => expect(headings()).toContain('new'));
    expect(screen.getByRole('region', { name: 'b sessions' })).toBe(list);
    expect(
      within(list)
        .getAllByRole('link')
        .map((link) => link.textContent.trim()),
    ).toEqual(['B three', 'B renamed']);
  });

  it('shows five more sessions when a list is scrolled to the bottom', async () => {
    const { index } = await loadedIndex({
      sessions: Array.from({ length: 7 }, (_, i) => row(`s${i}`, `S${i}`)),
    });
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    const list = screen.getByRole('region', { name: 'a sessions' });
    expect(within(list).getAllByRole('link')).toHaveLength(5);
    await fireEvent.scroll(list);
    expect(within(list).getAllByRole('link')).toHaveLength(7);
  });

  it('expands the project of a newly opened session and keeps the others open', async () => {
    const { index } = await twoProjects();
    const props = { cwd: '/repo/a', currentSessionId: 'a1', index };
    const { rerender } = render(SessionSidebarProjects, { props });
    await rerender({ ...props, cwd: '/repo/b', currentSessionId: 'b1' });
    expect(headings()).toEqual(['b', 'a']);
    expect(screen.getByRole('link', { name: 'B one' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'A one' })).toBeInTheDocument();
  });

  it('starts a new session from an empty project, or says why it could not', async () => {
    const { index } = await loadedIndex({ projects: [{ path: '/repo/empty', enabled: true }] });
    const createSession = vi
      .fn()
      .mockRejectedValueOnce(new Error('path does not exist'))
      .mockResolvedValueOnce({ id: 'fresh.jsonl' });
    const pushState = vi.spyOn(window.history, 'pushState');
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index, createSession } });
    await userEvent.click(screen.getByRole('button', { name: /empty/ }));
    const start = screen.getByRole('button', { name: 'Start a new session' });

    await userEvent.click(start);
    expect(await screen.findByText('path does not exist')).toBeInTheDocument();
    await waitFor(() => expect(start).toBeEnabled());
    expect(pushState).not.toHaveBeenCalled();

    await userEvent.click(start);
    expect(createSession).toHaveBeenLastCalledWith('/repo/empty');
    await waitFor(() => expect(pushState).toHaveBeenCalledWith({}, '', '/session?id=fresh.jsonl'));
    pushState.mockRestore();
  });

  it('starts a new session from the project menu', async () => {
    const { index } = await loadedIndex({ sessions: [row('o1', 'Other', '/repo/other')] });
    const createSession = vi.fn().mockResolvedValue({ ok: true, id: 'fresh.jsonl' });
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index, createSession } });

    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    const items = screen.getAllByRole('menuitem');
    expect(items.map((item) => item.textContent.trim())).toEqual(['New', 'Archive', 'Delete…']);
    await userEvent.click(items[0]);

    expect(createSession).toHaveBeenCalledWith('/repo/other');
    await waitFor(() => expect(window.location.search).toBe('?id=fresh.jsonl'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('keeps running and done indicators live', async () => {
    const { index } = await twoProjects();
    const runningSessionIds = new SvelteSet();
    const runningSessionProjects = new SvelteMap();
    const unseenDoneSessionIds = new SvelteSet();
    render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/a',
        index,
        runningSessionIds,
        runningSessionProjects,
        unseenDoneSessionIds,
      },
    });
    const button = screen.getByRole('button', { name: /^b/ });
    runningSessionIds.add('b1');
    await waitFor(() =>
      expect(button.querySelector('[data-project-running-spinner]')).not.toBeNull(),
    );
    await userEvent.click(button);
    const link = screen.getByRole('link', { name: /B one/ });
    expect(link.querySelector('[data-running-spinner]')).not.toBeNull();

    runningSessionIds.delete('b1');
    unseenDoneSessionIds.add('b1');
    await waitFor(() => expect(link.querySelector('[data-done-indicator]')).not.toBeNull());
    expect(button.querySelector('[data-project-running-spinner]')).toBeNull();
  });
});
