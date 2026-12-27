import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import SessionSidebarSessions from './SessionSidebarSessions.svelte';
import { loadedIndex, row } from '../../index/session-index.test-helpers.js';
import { otherMachines, showAllMachines } from '../../index/other-machines.svelte.js';
import { pirc, resetMachines, setMachines } from '../machines/machines.test-helpers.js';
import { SessionIndex } from '../../index/session-index.svelte.js';

const search = () => screen.getByRole('searchbox', { name: 'Search project sessions…' });
const titles = () =>
  [...document.querySelectorAll('.sidebar-session-title')].map((el) => el.textContent);
const day = (n) => new Date(Date.UTC(2026, 0, n)).toISOString();

const twoProjects = () =>
  loadedIndex({
    sessions: [
      row('a1', 'A one', '/repo/a'),
      row('a2', 'A two', '/repo/a'),
      row('b1', 'B one', '/repo/b'),
    ],
  });

describe('SessionSidebarSessions', () => {
  it('lists the active project and highlights the current session', async () => {
    const { index } = await loadedIndex({
      sessions: [
        { ...row('current', 'Current work'), modelProvider: 'anthropic', model: 'sonnet' },
        row('elsewhere', 'Elsewhere', '/repo/b'),
      ],
    });
    const { container } = render(SessionSidebarSessions, {
      props: {
        cwd: '/repo/a',
        currentSessionId: 'current',
        index,
        runningSessionIds: new Set(['current']),
      },
    });
    expect(screen.getByRole('link', { name: /Current work/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(titles()).toEqual(['Current work']);
    expect(screen.getByText('anthropic/sonnet')).toBeInTheDocument();
    const indicator = container.querySelector('.sidebar-session-indicator');
    expect(indicator.style.fontFamily).toContain('runcat');
    expect(indicator).toHaveClass('sidebar-session-indicator--running');
  });

  it('shows loading and then the error when the index cannot load', async () => {
    const index = new SessionIndex({ fetchSnapshot: () => Promise.reject(new Error('offline')) });
    render(SessionSidebarSessions, { props: { cwd: '/repo/a', index } });
    expect(screen.getByText('Loading sessions…')).toBeInTheDocument();
    index.refresh();
    expect(await screen.findByText('offline')).toBeInTheDocument();
  });

  it('does not claim that there are no sessions before the list has arrived', async () => {
    let answer;
    const index = new SessionIndex({ fetchSnapshot: () => new Promise((done) => (answer = done)) });
    const loading = index.refresh();
    render(SessionSidebarSessions, { props: { index } });
    expect(screen.queryByText('No sessions yet')).toBeNull();
    expect(screen.getByText('Loading sessions…')).toBeInTheDocument();
    answer({ epoch: 'e1', seq: 0, sessions: [], projects: [] });
    await loading;
    expect(await screen.findByText('No sessions yet')).toBeInTheDocument();
  });

  it('shows sessions started, renamed and removed elsewhere, keeping existing rows', async () => {
    const { index, send } = await loadedIndex({ sessions: [row('one', 'One', '/repo/a', day(1))] });
    render(SessionSidebarSessions, { props: { cwd: '/repo/a', currentSessionId: 'one', index } });
    const one = screen.getByRole('link', { name: /One/ });

    send({ type: 'upsert', session: row('two', 'Two', '/repo/a', day(2)) });
    await waitFor(() => expect(titles()).toEqual(['Two', 'One']));
    send({ type: 'upsert', session: row('one', 'One renamed', '/repo/a', day(1)) });
    await waitFor(() => expect(titles()).toEqual(['Two', 'One renamed']));
    expect(screen.getByRole('link', { name: /One renamed/ })).toBe(one);
    expect(screen.getByText('1–2 / 2 sessions')).toBeInTheDocument();

    send({ type: 'removed', id: 'two' });
    await waitFor(() => expect(titles()).toEqual(['One renamed']));
  });

  it('groups sessions by recency', async () => {
    const { index } = await loadedIndex({
      sessions: [
        row('today', 'Work today', '/repo/a', new Date().toISOString()),
        row('older', 'Older work', '/repo/a', new Date(Date.now() - 40 * 86400000).toISOString()),
      ],
    });
    render(SessionSidebarSessions, { props: { cwd: '/repo/a', index } });
    expect(screen.getByRole('heading', { name: /Today/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Older/ })).toBeInTheDocument();
  });

  it('searches, and only lets matching new sessions in', async () => {
    const { index, send } = await loadedIndex({
      sessions: [row('one', 'Fix sidebar'), row('two', 'Ship release', '/repo/a', day(1))],
    });
    render(SessionSidebarSessions, { props: { cwd: '/repo/a', index } });
    await userEvent.type(search(), 'ship');
    expect(titles()).toEqual(['Ship release']);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();

    send({ type: 'upsert', session: row('three', 'Unrelated', '/repo/a', day(3)) });
    send({ type: 'upsert', session: row('four', 'Ship again', '/repo/a', day(4)) });
    await waitFor(() => expect(titles()).toEqual(['Ship again', 'Ship release']));
    expect(search()).toHaveValue('ship');
  });

  it('stays on its page while sessions arrive, and leaves a page that empties', async () => {
    const { index, send } = await loadedIndex({
      sessions: Array.from({ length: 21 }, (_, i) => row(`s${i}`, `S${i}`, '/repo/a', day(i + 1))),
    });
    render(SessionSidebarSessions, { props: { cwd: '/repo/a', index } });
    expect(screen.getByText('1–20 / 21 sessions')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next sessions page' }));
    expect(titles()).toEqual(['S0']);

    send({ type: 'upsert', session: row('new', 'New', '/repo/a', day(30)) });
    expect(await screen.findByText('21–22 / 22 sessions')).toBeInTheDocument();
    expect(titles()).toEqual(['S1', 'S0']);

    send({ type: 'removed', id: 's0' });
    send({ type: 'removed', id: 's1' });
    expect(await screen.findByText('1–20 / 20 sessions')).toBeInTheDocument();
  });

  it('browses another project and stays there when the open session changes', async () => {
    const { index } = await twoProjects();
    const props = { cwd: '/repo/a', currentSessionId: 'a1', index };
    const { rerender } = render(SessionSidebarSessions, { props });
    await userEvent.click(screen.getByRole('button', { name: /Current project a/ }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search projects…' }), 'b');
    await userEvent.click(screen.getByRole('button', { name: /b \/repo\/b/ }));
    expect(titles()).toEqual(['B one']);
    expect(screen.getByText('Browsing project')).toBeInTheDocument();

    await rerender({ ...props, cwd: '/repo/c', currentSessionId: 'c1' });
    expect(titles()).toEqual(['B one']);
  });

  it('follows the open session to its project and clears the search', async () => {
    const { index } = await twoProjects();
    const props = { cwd: '/repo/a', currentSessionId: 'a1', index };
    const { rerender } = render(SessionSidebarSessions, { props });
    await userEvent.type(search(), 'two');
    await rerender({ ...props, cwd: '/repo/b', currentSessionId: 'b1' });
    expect(titles()).toEqual(['B one']);
    expect(search()).toHaveValue('');
    expect(screen.getByRole('link', { name: /B one/ })).toHaveAttribute('aria-current', 'page');
  });

  it('keeps running and done indicators live', async () => {
    const { index } = await twoProjects();
    const runningSessionIds = new SvelteSet();
    const unseenDoneSessionIds = new SvelteSet();
    render(SessionSidebarSessions, {
      props: {
        cwd: '/repo/a',
        currentSessionId: 'a1',
        index,
        runningSessionIds,
        unseenDoneSessionIds,
      },
    });
    const two = screen.getByRole('link', { name: /A two/ });
    runningSessionIds.add('a2');
    await waitFor(() => expect(two.querySelector('[data-running-spinner]')).not.toBeNull());
    runningSessionIds.delete('a2');
    unseenDoneSessionIds.add('a2');
    await waitFor(() => expect(two.querySelector('[data-done-indicator]')).not.toBeNull());
    expect(two.querySelector('[data-running-spinner]')).toBeNull();
  });
});

describe('SessionSidebarSessions with every machine', () => {
  const machineProjects = (id) => document.querySelector(`[data-machine-projects="${id}"]`);
  const picker = () => document.querySelector('.sidebar-project');

  async function renderTwoMachines(props = {}) {
    const { index } = await loadedIndex({ sessions: [row('a1', 'Hub one')] });
    const { index: remote } = await loadedIndex({ sessions: [row('a1', 'Remote one')] });
    const running = new SvelteMap([['a1', '/repo/a']]);
    setMachines([pirc]);
    otherMachines.machines = [
      { id: 'pirc', name: 'Pi RC', status: 'offline', index: remote, running },
    ];
    render(SessionSidebarSessions, {
      props: { cwd: '/repo/a', currentSessionId: 'a1', index, ...props },
    });
  }

  afterEach(() => {
    otherMachines.machines = [];
    showAllMachines(true);
    resetMachines();
  });

  it("shows another machine's sessions for the same path", async () => {
    await renderTwoMachines();
    expect(picker().textContent).toContain('mini');
    await userEvent.click(picker());
    expect(machineProjects('').querySelector('.active')).not.toBeNull();
    expect(machineProjects('pirc').querySelector('.active')).toBeNull();
    expect(machineProjects('pirc').textContent).toContain('Offline');

    await userEvent.click(machineProjects('pirc').querySelector('button'));
    expect(titles()).toEqual(['Remote one']);
    expect(picker().textContent).toContain('Browsing project · Pi RC');
    const link = screen.getByRole('link', { name: /Remote one/ });
    expect(link).toHaveAttribute('href', '/m/pirc/session?id=a1');
    expect(link).not.toHaveAttribute('aria-current');
    expect(link.querySelector('[data-running-spinner]')).not.toBeNull();

    showAllMachines(false);
    await waitFor(() => expect(titles()).toEqual(['Hub one']));
  });

  it('can pick a project before any session is open', async () => {
    await renderTwoMachines({ cwd: '', currentSessionId: '' });
    await userEvent.click(picker());
    await userEvent.click(machineProjects('pirc').querySelector('button'));
    expect(titles()).toEqual(['Remote one']);
  });
});
