import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import userEvent from '@testing-library/user-event';
import SessionSidebarProjects from './SessionSidebarProjects.svelte';
import { loadedIndex, row } from '../../index/session-index.test-helpers.js';
import { otherMachines, showAllMachines } from '../../index/other-machines.svelte.js';
import { SessionIndex } from '../../index/session-index.svelte.js';
import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';
import { prefetchSession, prefetchSessionSoon } from '../../routes/session-prefetch.js';
import {
  machineSessions,
  resetMachineSessionsForTests,
} from '../../index/machine-sessions.svelte.js';
import { resetSessionModals, sessionModals } from '../../session/session-modals.svelte.js';
import { pirc, resetMachines, setMachines } from '../machines/machines.test-helpers.js';

vi.mock('../../routes/session-prefetch.js', () => ({
  prefetchSession: vi.fn(),
  prefetchSessionSoon: vi.fn(() => () => {}),
}));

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

// Open folders are remembered per machine for the life of the page.
afterEach(() => {
  resetMachineSessionsForTests();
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

  it('opens the project of the newest session before that session is known', async () => {
    const { index } = await twoProjects();
    const { rerender } = render(SessionSidebarProjects, { props: { index } });
    expect(headings()).toEqual(['b', 'a']);
    expect(screen.getByRole('button', { name: /^b/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^a/ })).toHaveAttribute('aria-expanded', 'false');
    await rerender({ index, cwd: '/repo/b', currentSessionId: 'b1' });
    expect(headings()).toEqual(['b', 'a']);
    expect(screen.getByRole('button', { name: /^a/ })).toHaveAttribute('aria-expanded', 'false');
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

  it('shows more sessions when a list is scrolled to the bottom', async () => {
    const { index } = await loadedIndex({
      sessions: Array.from({ length: 8 }, (_, i) => row(`s${i}`, `S${i}`)),
    });
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    const list = screen.getByRole('region', { name: 'a sessions' });
    expect(within(list).getAllByRole('link')).toHaveLength(6);
    await fireEvent.scroll(list);
    expect(within(list).getAllByRole('link')).toHaveLength(8);
  });

  it('shows a swarm below its lead, with the idle sessions behind one row', async () => {
    const from = (startedBy, id) => ({ ...row(id, id.toUpperCase()), startedBy });
    const { index, send } = await loadedIndex({
      sessions: [row('lead', 'LEAD'), from('lead', 'a'), from('a', 'a1'), from('lead', 'b')],
    });
    const running = new SvelteMap([['a1', '/repo/a']]);
    render(SessionSidebarProjects, {
      props: { cwd: '/repo/a', currentSessionId: 'lead', index, runningSessionIds: running },
    });
    const list = screen.getByRole('region', { name: 'a sessions' });
    const rows = () =>
      within(list)
        .getAllByRole('link')
        .map((link) => [
          link.querySelector('.sidebar-project-session-title').textContent,
          link.parentElement.style.getPropertyValue('--swarm-level'),
        ]);
    // A is idle, but A1 runs below it.
    expect(rows()).toEqual([
      ['LEAD', ''],
      ['A', '1'],
      ['A1', '2'],
    ]);
    const fold = within(list).getByRole('button', { name: '1 idle' });
    expect(fold).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(fold);
    expect(rows().map(([name]) => name)).toContain('B');
    await userEvent.click(fold);

    send({ type: 'upsert', session: from('b', 'b1') });
    running.set('b1', '/repo/a');
    await waitFor(() => expect(rows()).toContainEqual(['B1', '2']));
    running.clear();
    await waitFor(() => expect(rows()).toEqual([['LEAD', '']]));
    // The number stays the same while they are shown.
    await userEvent.click(within(list).getByRole('button', { name: '4 idle' }));
    expect(rows()).toHaveLength(5);
    expect(within(list).getByRole('button', { name: '4 idle' })).toBeInTheDocument();
  });

  it('turns the reports of a swarm off in the menu of its lead', async () => {
    const { index } = await loadedIndex({
      sessions: [row('lead', 'Lead'), { ...row('a', 'Alone'), startedBy: 'lead' }],
    });
    const requests = [];
    vi.stubGlobal('fetch', async (url, { method = 'GET', body } = {}) => {
      requests.push([method, url, body]);
      return Response.json({ reports: true });
    });
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', currentSessionId: 'a', index } });
    const [lead, started] = within(screen.getByRole('region', { name: 'a sessions' }))
      .getAllByRole('link')
      .map((link) => within(link.parentElement).getByRole('button'));
    await userEvent.click(started);
    expect(screen.queryByRole('menuitem', { name: /Reports/ })).not.toBeInTheDocument();
    await userEvent.click(lead);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Reports to the lead…' }));
    await waitFor(() => expect(confirmRequest.current?.confirmLabel).toBe('Turn off'));
    expect(confirmRequest.current.message).toContain('makes that session run once');
    settleConfirm(true);
    await waitFor(() =>
      expect(requests.at(-1)).toEqual(['POST', '/api/swarm?id=lead', '{"reports":false}']),
    );
    vi.unstubAllGlobals();
  });

  it('starts a swarm from the menu of a project, and marks a lead without others', async () => {
    const { index } = await loadedIndex({ sessions: [{ ...row('lead', 'Lead'), lead: true }] });
    const createSession = vi.fn().mockResolvedValue({ id: 'fresh.jsonl' });
    const pushState = vi.spyOn(window.history, 'pushState');
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index, createSession } });
    expect(screen.getByRole('img', { name: 'Leads a swarm' })).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'More actions' })[0]);
    await userEvent.click(screen.getByRole('menuitem', { name: 'New swarm' }));
    expect(createSession).toHaveBeenCalledWith('/repo/a', '', { newSwarm: true });
    await waitFor(() => expect(pushState).toHaveBeenCalledWith({}, '', '/session?id=fresh.jsonl'));
    // This answer is one of an older pi-web.
    expect(await screen.findByText(/too old for swarms/)).toBeInTheDocument();
    pushState.mockRestore();
  });

  it('pauses, resumes and stops a swarm in the menu of its lead', async () => {
    const lead = { ...row('lead', 'Lead'), lead: true };
    const { index, send } = await loadedIndex({ sessions: [lead] });
    const requests = [];
    let isOld = false;
    vi.stubGlobal('fetch', async (_url, { body }) => {
      requests.push(JSON.parse(body));
      return Response.json(isOld ? {} : { paused: !requests.at(-1).resume });
    });
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    const choose = async (name) => {
      const link = screen.getByRole('link', { name: /Lead/ });
      await userEvent.click(within(link.parentElement).getByRole('button'));
      await userEvent.click(screen.getByRole('menuitem', { name }));
    };
    await choose('Pause swarm');
    await waitFor(() => expect(requests).toEqual([{ pause: true }]));
    send({ type: 'upsert', session: { ...lead, paused: true } });
    expect(await screen.findByRole('img', { name: 'Paused' })).toBeInTheDocument();
    await choose('Resume swarm');
    await waitFor(() => expect(requests.at(-1)).toEqual({ resume: true }));
    await choose('Stop all sessions…');
    await waitFor(() => expect(confirmRequest.current?.danger).toBe(true));
    expect(requests).toHaveLength(2); // asked first
    settleConfirm(true);
    await waitFor(() => expect(requests.at(-1)).toEqual({ stop: true }));
    expect(screen.queryByText(/Nothing was paused/)).not.toBeInTheDocument();
    isOld = true;
    send({ type: 'upsert', session: lead });
    await choose('Pause swarm');
    expect(await screen.findByText(/too old for this\. Nothing was paused/)).toBeInTheDocument();
    vi.unstubAllGlobals();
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
    expect(createSession).toHaveBeenLastCalledWith('/repo/empty', '');
    await waitFor(() => expect(pushState).toHaveBeenCalledWith({}, '', '/session?id=fresh.jsonl'));
    pushState.mockRestore();
  });

  it('starts a new session from the project menu', async () => {
    const { index } = await loadedIndex({ sessions: [row('o1', 'Other', '/repo/other')] });
    const createSession = vi.fn().mockResolvedValue({ ok: true, id: 'fresh.jsonl' });
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index, createSession } });

    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    const items = screen.getAllByRole('menuitem');
    expect(items.map((item) => item.textContent.trim())).toEqual([
      'New',
      'New swarm',
      'Hide',
      'Archive',
      'Delete…',
    ]);
    await userEvent.click(items[0]);

    expect(createSession).toHaveBeenCalledWith('/repo/other', '');
    await waitFor(() => expect(window.location.search).toBe('?id=fresh.jsonl'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('hides a project, says what goes on, and undoes it', async () => {
    const { index } = await twoProjects();
    vi.spyOn(machineSessions('').index, 'refresh').mockResolvedValue();
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ ok: true }) }));
    vi.stubGlobal('fetch', fetchMock);
    const running = new SvelteMap([['b1', '/repo/b']]);
    render(SessionSidebarProjects, {
      props: { cwd: '/repo/a', currentSessionId: 'a1', index, runningSessionIds: running },
    });
    const hide = async (menu) => {
      await userEvent.click(
        document.querySelectorAll('.sidebar-project-row .row-menu-button')[menu],
      );
      await userEvent.click(screen.getByRole('menuitem', { name: 'Hide' }));
    };
    const posted = () => JSON.parse(fetchMock.mock.lastCall[1].body);
    const notice = () => document.querySelector('#sidebar-action-toast.visible');

    await hide(1);
    expect(posted()).toEqual({ path: '/repo/b', action: 'hide' });
    await waitFor(() =>
      expect(notice()).toHaveTextContent('“b” is hidden. What runs in it goes on.'),
    );
    await userEvent.click(within(notice()).getByRole('button', { name: 'Undo' }));
    expect(posted()).toEqual({ path: '/repo/b', action: 'enable' });
    expect(notice()).toBeNull();

    await hide(0);
    await waitFor(() =>
      expect(notice()).toHaveTextContent(
        '“a” will be hidden when you open another project. Nothing is deleted.',
      ),
    );

    fetchMock.mockResolvedValue({ ok: false, json: async () => ({ error: 'unknown action' }) });
    await hide(0);
    await waitFor(() => expect(notice()).toHaveTextContent('too old to hide a project'));
    expect(within(notice()).queryByRole('button')).toBeNull();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('marks the open project when it is hidden, and leads to the hidden ones', async () => {
    const { index } = await loadedIndex({
      sessions: [row('a1', 'A one', '/repo/a'), row('b1', 'B one', '/repo/b')],
      projects: [
        { path: '/repo/a', enabled: false },
        { path: '/repo/b', enabled: false },
      ],
      filterEnabled: true,
    });
    const { rerender } = render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    expect(headings()).toEqual(['a']);
    expect(screen.getByRole('img', { name: /^Hidden/ })).toBeInTheDocument();
    await userEvent.click(document.querySelector('.sidebar-project-row .row-menu-button'));
    expect(screen.getByRole('menuitem', { name: 'Show' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Hide' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '2 hidden projects' }));
    expect(sessionModals.projects).toBe(true);
    expect(sessionModals.projectsMachineId).toBe('');
    resetSessionModals();

    await rerender({ cwd: '', index });
    expect(headings()).toEqual([]);
    expect(screen.queryByText('No projects found yet.')).not.toBeInTheDocument();
  });

  it('keeps running and done indicators live', async () => {
    const { index } = await twoProjects();
    const runningSessionIds = new SvelteMap();
    const unseenDoneSessionIds = new SvelteSet();
    render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/a',
        index,
        runningSessionIds,
        unseenDoneSessionIds,
      },
    });
    const button = screen.getByRole('button', { name: /^b/ });
    runningSessionIds.set('b1', '');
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

describe('SessionSidebarProjects with every machine', () => {
  const group = (id) => document.querySelector(`[data-machine-group="${id}"]`);
  const heading = (id) => group(id).querySelector('.sidebar-machine-heading');

  // The same project path and session id on both machines.
  async function twoMachines() {
    const { index } = await loadedIndex({ sessions: [row('a1', 'Hub one')] });
    const { index: remote } = await loadedIndex({
      sessions: [row('a1', 'Remote one'), row('a2', 'Remote two')],
    });
    const running = new SvelteMap();
    setMachines([pirc]);
    otherMachines.machines = [
      { id: 'pirc', name: 'Pi RC', status: 'ready', index: remote, running },
    ];
    return { index, running };
  }

  afterEach(() => {
    otherMachines.machines = [];
    showAllMachines(true);
    resetMachines();
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('keeps the same path and id on two machines apart', async () => {
    const { index } = await twoMachines();
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', currentSessionId: 'a1', index } });
    expect(
      [...document.querySelectorAll('.sidebar-projects-list .sidebar-machine-name')].map(
        (el) => el.textContent,
      ),
    ).toEqual(['mini', 'Pi RC']);
    expect(screen.getByText('2 / 2 projects')).toBeInTheDocument();
    // Only the open session's own project starts expanded.
    expect(screen.getAllByRole('link', { name: /one/ })).toHaveLength(1);

    await userEvent.click(within(group('pirc')).getByRole('button', { name: /^a/ }));
    const link = within(group('pirc')).getByRole('link', { name: 'Remote one' });
    expect(link).toHaveAttribute('href', '/m/pirc/session?id=a1');
    expect(link).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Hub one' })).toHaveAttribute('aria-current', 'page');

    await userEvent.hover(link);
    expect(prefetchSession).not.toHaveBeenCalled();
    expect(prefetchSessionSoon).toHaveBeenCalledExactlyOnceWith('pirc', 'a1');
    await userEvent.hover(screen.getByRole('link', { name: 'Hub one' }));
    expect(prefetchSession).toHaveBeenCalledWith('', 'a1');
  });

  it('shows what runs on another machine, on its heading when collapsed', async () => {
    const { index, running } = await twoMachines();
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    running.set('a1', '/repo/a');
    await waitFor(() =>
      expect(group('pirc').querySelector('[data-project-running-spinner]').textContent).not.toBe(
        '',
      ),
    );
    expect(group('').querySelector('[data-project-running-spinner]')).toBeNull();
    expect(group('pirc').querySelector('[data-machine-running-spinner]')).toBeNull();
    await userEvent.click(heading('pirc'));
    expect(group('pirc').querySelector('[data-machine-running-spinner]')).not.toBeNull();
  });

  it('remembers collapsed machines', async () => {
    const { index } = await twoMachines();
    const { unmount } = render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    await userEvent.click(heading('pirc'));
    expect(heading('pirc')).toHaveAttribute('aria-expanded', 'false');
    unmount();
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    expect(heading('pirc')).toHaveAttribute('aria-expanded', 'false');
    expect(heading('')).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps an offline machine listed without affecting the others', async () => {
    const { index } = await twoMachines();
    const down = new SessionIndex({ fetchSnapshot: () => Promise.reject(new Error('no answer')) });
    await down.refresh();
    otherMachines.machines = [
      { id: 'pirc', name: 'Pi RC', status: 'offline', index: down, running: new SvelteMap() },
    ];
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    expect(heading('pirc').textContent).toContain('Offline');
    // The heading says it; the proxy's own words would only repeat it.
    expect(group('pirc').textContent).not.toContain('no answer');
    expect(screen.getByRole('link', { name: 'Hub one' })).toBeInTheDocument();
  });

  it('shows why the list of a reachable machine cannot load', async () => {
    const { index } = await twoMachines();
    const broken = new SessionIndex({ fetchSnapshot: () => Promise.reject(new Error('bad file')) });
    await broken.refresh();
    otherMachines.machines = [
      { id: 'pirc', name: 'Pi RC', status: 'ready', index: broken, running: new SvelteMap() },
    ];
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    expect(group('pirc').textContent).toContain('bad file');
  });

  it('starts a session on the machine of its project', async () => {
    const { index } = await twoMachines();
    const createSession = vi.fn().mockResolvedValue({ error: 'stop here' });
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index, createSession } });
    await userEvent.click(within(group('pirc')).getByRole('button', { name: 'More actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'New' }));
    expect(createSession).toHaveBeenCalledWith('/repo/a', 'pirc');
  });

  it('opens a new session only if the user has not opened something else meanwhile', async () => {
    const { index } = await twoMachines();
    const pushState = vi.spyOn(window.history, 'pushState');
    const startOne = async () => {
      await userEvent.click(within(group('pirc')).getByRole('button', { name: 'More actions' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'New' }));
    };
    let finish;
    const createSession = vi.fn(() => new Promise((resolve) => (finish = resolve)));
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index, createSession } });
    await startOne();
    window.history.replaceState({}, '', '/session?id=elsewhere');
    finish({ id: 'new' });
    await waitFor(() => expect(createSession).toHaveBeenCalledOnce());
    await new Promise((resolve) => setTimeout(resolve));
    expect(pushState).not.toHaveBeenCalled();

    await startOne();
    finish({ id: 'new' });
    await waitFor(() => expect(pushState).toHaveBeenCalledWith({}, '', '/m/pirc/session?id=new'));
    pushState.mockRestore();
  });

  it('shows no machine headings when the view is off', async () => {
    const { index } = await twoMachines();
    showAllMachines(false);
    localStorage.setItem('pi-web:v1:machines:projects-collapsed:', 'true');
    render(SessionSidebarProjects, { props: { cwd: '/repo/a', index } });
    expect(document.querySelector('.sidebar-machine-heading')).toBeNull();
    expect(headings()).toEqual(['a']);
    expect(screen.getByRole('link', { name: 'Hub one' })).toBeVisible();
  });
});
