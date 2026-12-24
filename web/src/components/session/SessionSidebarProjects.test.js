import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import userEvent from '@testing-library/user-event';
import SessionSidebarProjects from './SessionSidebarProjects.svelte';
import { sessionTitle, setSessionTitle } from '../../session/session-title.svelte.js';

function session(id, name, project) {
  return {
    ID: id,
    Name: name,
    Project: project,
  };
}

describe('SessionSidebarProjects', () => {
  it('starts with the current project expanded and other projects collapsed', async () => {
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [
        {
          path: '/repo/other',
          sessionCount: 2,
        },
        {
          path: '/repo/pi-web',
          sessionCount: 7,
        },
      ],
    });
    const fetchSessions = vi.fn().mockResolvedValue({
      sessions: [
        session('current.jsonl', 'Review recent changes', '/repo/pi-web'),
        session('two.jsonl', 'Second session', '/repo/pi-web'),
        session('three.jsonl', 'Third session', '/repo/pi-web'),
        session('four.jsonl', 'Fourth session', '/repo/pi-web'),
        session('five.jsonl', 'Fifth session', '/repo/pi-web'),
      ],
      total: 7,
    });

    const { container } = render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/pi-web',
        currentSessionId: 'current.jsonl',
        fetchProjects,
        fetchSessions,
      },
    });

    expect(await screen.findByRole('link', { name: /Review recent changes/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('button', { name: /pi-web/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /other/ })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('2 / 2 projects')).toBeInTheDocument();
    expect(fetchProjects).toHaveBeenCalledOnce();
    expect(fetchProjects).toHaveBeenCalledWith({
      limit: 20,
      offset: 0,
      currentProject: '/repo/pi-web',
      currentSessionLimit: 5,
      filtered: true,
    });
    expect(fetchSessions).toHaveBeenCalledWith({
      project: '/repo/pi-web',
      limit: 5,
      offset: 0,
    });

    const headings = [...container.querySelectorAll('.sidebar-project-title')].map(
      (heading) => heading.textContent,
    );
    expect(headings).toEqual(['pi-web', 'other']);
    expect(container.querySelector('.sidebar-session-indicator')).toBeInTheDocument();
  });

  it('loads five more sessions when an expanded project list reaches the bottom', async () => {
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [{ path: '/repo/pi-web', sessionCount: 7 }],
    });
    const firstPage = Array.from({ length: 5 }, (_, index) =>
      session(`${index + 1}.jsonl`, `Session ${index + 1}`, '/repo/pi-web'),
    );
    const fetchSessions = vi
      .fn()
      .mockResolvedValueOnce({ sessions: firstPage, total: 7 })
      .mockResolvedValueOnce({
        sessions: [
          session('6.jsonl', 'Session 6', '/repo/pi-web'),
          session('7.jsonl', 'Session 7', '/repo/pi-web'),
        ],
        total: 7,
      });

    render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/pi-web',
        fetchProjects,
        fetchSessions,
      },
    });

    const list = await screen.findByRole('region', { name: 'pi-web sessions' });
    await waitFor(() => {
      expect(within(list).getAllByRole('link')).toHaveLength(5);
    });
    Object.defineProperties(list, {
      clientHeight: { configurable: true, value: 184 },
      scrollHeight: { configurable: true, value: 360 },
      scrollTop: { configurable: true, value: 176 },
    });
    await fireEvent.scroll(list);

    expect(await within(list).findByRole('link', { name: 'Session 7' })).toBeInTheDocument();
    expect(fetchSessions).toHaveBeenLastCalledWith({
      project: '/repo/pi-web',
      limit: 5,
      offset: 5,
    });
  });

  it('loads a collapsed project on demand and can collapse it again', async () => {
    const user = userEvent.setup();
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [{ path: '/repo/other', sessionCount: 1 }],
    });
    const fetchSessions = vi.fn().mockResolvedValue({
      sessions: [session('other.jsonl', 'Other project session', '/repo/other')],
      total: 1,
    });

    render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/pi-web',
        fetchProjects,
        fetchSessions,
      },
    });

    const projectButton = await screen.findByRole('button', { name: /other/ });
    expect(projectButton).toHaveAttribute('aria-expanded', 'false');
    expect(fetchSessions).not.toHaveBeenCalled();

    await user.click(projectButton);
    expect(await screen.findByRole('link', { name: 'Other project session' })).toBeInTheDocument();
    expect(projectButton).toHaveAttribute('aria-expanded', 'true');

    await user.click(projectButton);
    expect(projectButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Other project session' })).not.toBeInTheDocument();
  });

  it('loads twenty more projects when the main project list reaches the bottom', async () => {
    const firstProjects = [
      { path: '/repo/current', sessionCount: 0 },
      ...Array.from({ length: 19 }, (_, index) => ({
        path: `/repo/project-${index + 1}`,
        sessionCount: 0,
      })),
    ];
    const nextProjects = Array.from({ length: 5 }, (_, index) => ({
      path: `/repo/project-${index + 20}`,
      sessionCount: 0,
    }));
    const fetchProjects = vi
      .fn()
      .mockResolvedValueOnce({ projects: firstProjects, total: 25 })
      .mockResolvedValueOnce({ projects: nextProjects, total: 25 });
    const fetchSessions = vi.fn().mockResolvedValue({ sessions: [], total: 0 });

    const { container } = render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/current',
        fetchProjects,
        fetchSessions,
      },
    });

    expect(await screen.findByText('20 / 25 projects')).toBeInTheDocument();
    const list = container.querySelector('.sidebar-projects-list');
    Object.defineProperties(list, {
      clientHeight: { configurable: true, value: 600 },
      scrollHeight: { configurable: true, value: 1200 },
      scrollTop: { configurable: true, value: 600 },
    });
    await fireEvent.scroll(list);

    expect(await screen.findByRole('button', { name: /project-24/ })).toBeInTheDocument();
    expect(screen.getByText('25 / 25 projects')).toBeInTheDocument();
    expect(fetchProjects).toHaveBeenLastCalledWith({
      limit: 20,
      offset: 20,
      currentProject: '/repo/current',
      currentSessionLimit: 5,
      filtered: true,
    });
  });

  it('offers a retry when loading more projects is interrupted', async () => {
    const firstProjects = Array.from({ length: 20 }, (_, index) => ({
      path: `/repo/project-${index}`,
      sessionCount: 0,
    }));
    const fetchProjects = vi
      .fn()
      .mockResolvedValueOnce({ projects: firstProjects, total: 21 })
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce({
        projects: [{ path: '/repo/project-20', sessionCount: 0 }],
        total: 21,
      });

    const { container } = render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/current',
        fetchProjects,
        fetchSessions: vi.fn(),
      },
    });

    expect(await screen.findByText('20 / 21 projects')).toBeInTheDocument();
    const list = container.querySelector('.sidebar-projects-list');
    Object.defineProperties(list, {
      clientHeight: { configurable: true, value: 600 },
      scrollHeight: { configurable: true, value: 1200 },
      scrollTop: { configurable: true, value: 600 },
    });
    await fireEvent.scroll(list);

    const retry = await screen.findByRole('button', {
      name: "Couldn't load more projects. Retry",
    });
    expect(retry).toHaveAttribute('title', 'Failed to fetch');
    expect(fetchProjects).toHaveBeenCalledTimes(3);
    await userEvent.click(retry);

    expect(await screen.findByRole('button', { name: /project-20/ })).toBeInTheDocument();
    expect(screen.getByText('21 / 21 projects')).toBeInTheDocument();
    expect(fetchProjects).toHaveBeenCalledTimes(4);
  });

  it('uses sessions bundled with the first project page for the current project', async () => {
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [{ path: '/repo/pi-web', sessionCount: 8 }],
      total: 1,
      currentSessions: [
        session('current.jsonl', 'Bundled current session', '/repo/pi-web'),
        session('second.jsonl', 'Bundled second session', '/repo/pi-web'),
      ],
      currentSessionsTotal: 8,
    });
    const fetchSessions = vi.fn();

    render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/pi-web',
        currentSessionId: 'current.jsonl',
        fetchProjects,
        fetchSessions,
      },
    });

    expect(await screen.findByRole('link', { name: 'Bundled current session' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Bundled second session' })).toBeInTheDocument();
    expect(fetchSessions).not.toHaveBeenCalled();
  });

  it("shows the open session's new title without refetching", async () => {
    sessionTitle.id = '';
    sessionTitle.name = '';
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [{ path: '/repo/pi-video-pipeline', sessionCount: 1 }],
      total: 1,
      currentSessions: [
        session('2026-12-23T07-02-59.587Z_fe8ee1f.jsonl', '', '/repo/pi-video-pipeline'),
      ],
      currentSessionsTotal: 1,
    });
    const fetchSessions = vi.fn();

    render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/pi-video-pipeline',
        currentSessionId: '2026-12-23T07-02-59.587Z_fe8ee1f.jsonl',
        fetchProjects,
        fetchSessions,
      },
    });
    expect(await screen.findByRole('link', { name: /2026-12-23T07-02-59/ })).toBeInTheDocument();

    // A different session's title must not leak into this row.
    setSessionTitle('Someone else', 'other.jsonl');
    expect(screen.getByRole('link', { name: /2026-12-23T07-02-59/ })).toBeInTheDocument();

    setSessionTitle('Yo Explain Work', '2026-12-23T07-02-59.587Z_fe8ee1f.jsonl');
    expect(await screen.findByRole('link', { name: 'Yo Explain Work' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(fetchProjects).toHaveBeenCalledOnce();
    expect(fetchSessions).not.toHaveBeenCalled();
    sessionTitle.id = '';
    sessionTitle.name = '';
  });

  it('starts a new session from an empty project', async () => {
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [{ path: '/repo/empty', sessionCount: 0 }],
      total: 1,
    });
    const fetchSessions = vi.fn().mockResolvedValue({ sessions: [], total: 0 });
    const createSession = vi.fn().mockResolvedValue({ ok: true, id: 'fresh.jsonl' });
    const pushState = vi.spyOn(window.history, 'pushState');

    render(SessionSidebarProjects, {
      props: { cwd: '/repo/other', fetchProjects, fetchSessions, createSession },
    });

    await userEvent.click(await screen.findByRole('button', { name: /empty/ }));
    expect(await screen.findByText('No sessions found in this project.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Start a new session' }));

    expect(createSession).toHaveBeenCalledWith('/repo/empty');
    await waitFor(() => expect(pushState).toHaveBeenCalledWith({}, '', '/session?id=fresh.jsonl'));
    pushState.mockRestore();
  });

  it('starts a new session from the project menu', async () => {
    const user = userEvent.setup();
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [{ path: '/repo/other', sessionCount: 2 }],
    });
    const createSession = vi.fn().mockResolvedValue({ ok: true, id: 'fresh.jsonl' });
    render(SessionSidebarProjects, {
      props: { cwd: '/repo/pi-web', fetchProjects, fetchSessions: vi.fn(), createSession },
    });

    await user.click(await screen.findByRole('button', { name: 'More actions' }));
    const items = screen.getAllByRole('menuitem');
    expect(items.map((item) => item.textContent.trim())).toEqual(['New', 'Archive', 'Delete…']);
    await user.click(items[0]);

    expect(createSession).toHaveBeenCalledWith('/repo/other');
    await waitFor(() => expect(window.location.search).toBe('?id=fresh.jsonl'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('keeps the empty project in place and re-enables the button when creating fails', async () => {
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [{ path: '/repo/empty', sessionCount: 0 }],
      total: 1,
    });
    const fetchSessions = vi.fn().mockResolvedValue({ sessions: [], total: 0 });
    const createSession = vi.fn().mockRejectedValue(new Error('path does not exist'));
    const pushState = vi.spyOn(window.history, 'pushState');

    render(SessionSidebarProjects, {
      props: { cwd: '/repo/other', fetchProjects, fetchSessions, createSession },
    });

    await userEvent.click(await screen.findByRole('button', { name: /empty/ }));
    const startButton = await screen.findByRole('button', { name: 'Start a new session' });
    await userEvent.click(startButton);

    expect(createSession).toHaveBeenCalledOnce();
    expect(await screen.findByText('path does not exist')).toBeInTheDocument();
    await waitFor(() => expect(startButton).toBeEnabled());
    expect(pushState).not.toHaveBeenCalled();
    pushState.mockRestore();
  });

  it('shows a running indicator on a collapsed project with an active session', async () => {
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [
        {
          path: '/repo/other',
          sessionCount: 8,
          runningSessionIds: ['active.jsonl'],
        },
      ],
      total: 1,
    });

    render(SessionSidebarProjects, {
      props: {
        cwd: '/repo/pi-web',
        fetchProjects,
        fetchSessions: vi.fn(),
        runningSessionIds: new Set(['active.jsonl']),
      },
    });

    const indicator = await screen.findByLabelText('Project has an active session');
    const projectButton = screen.getByRole('button', { name: /other/ });
    expect(indicator).toBe(projectButton.lastElementChild);
    expect(projectButton).toHaveAttribute('aria-expanded', 'false');
  });

  describe('while mounted across session switches', () => {
    function deferred() {
      let resolve;
      const promise = new Promise((done) => (resolve = done));
      return { promise, resolve };
    }

    it('moves the highlight without refetching when the session is already loaded', async () => {
      const fetchProjects = vi.fn().mockResolvedValue({
        projects: [{ path: '/repo/pi-web', sessionCount: 2 }],
        total: 1,
        currentSessions: [
          session('one.jsonl', 'First session', '/repo/pi-web'),
          session('two.jsonl', 'Second session', '/repo/pi-web'),
        ],
        currentSessionsTotal: 2,
      });
      const fetchSessions = vi.fn();
      const props = {
        cwd: '/repo/pi-web',
        currentSessionId: 'one.jsonl',
        fetchProjects,
        fetchSessions,
      };
      const { rerender } = render(SessionSidebarProjects, { props });

      expect(await screen.findByRole('link', { name: /First session/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await rerender({ ...props, currentSessionId: 'two.jsonl' });

      expect(screen.getByRole('link', { name: /Second session/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(screen.getByRole('link', { name: /First session/ })).not.toHaveAttribute(
        'aria-current',
      );
      expect(screen.queryByText('Loading projects…')).not.toBeInTheDocument();
      expect(fetchProjects).toHaveBeenCalledOnce();
      expect(fetchSessions).not.toHaveBeenCalled();
    });

    it('quietly merges a session that was not loaded yet', async () => {
      const fetchProjects = vi.fn().mockResolvedValue({
        projects: [{ path: '/repo/pi-web', sessionCount: 1 }],
        total: 1,
        currentSessions: [session('one.jsonl', 'First session', '/repo/pi-web')],
        currentSessionsTotal: 1,
      });
      const refreshed = deferred();
      const fetchSessions = vi.fn(() => refreshed.promise);
      const props = {
        cwd: '/repo/pi-web',
        currentSessionId: 'one.jsonl',
        fetchProjects,
        fetchSessions,
      };
      const { rerender } = render(SessionSidebarProjects, { props });

      await screen.findByRole('link', { name: /First session/ });
      await rerender({ ...props, currentSessionId: 'new.jsonl' });

      expect(fetchSessions).toHaveBeenCalledWith({ project: '/repo/pi-web', limit: 5, offset: 0 });
      expect(screen.getByRole('link', { name: /First session/ })).toBeInTheDocument();
      expect(screen.queryByText('Loading projects…')).not.toBeInTheDocument();

      refreshed.resolve({
        sessions: [
          session('new.jsonl', 'Brand new session', '/repo/pi-web'),
          session('one.jsonl', 'First session', '/repo/pi-web'),
        ],
        total: 2,
      });
      expect(await screen.findByRole('link', { name: /Brand new session/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(screen.getByRole('link', { name: /First session/ })).toBeInTheDocument();
      expect(fetchProjects).toHaveBeenCalledOnce();
    });

    it('expands and loads the new current project, keeping user-expanded projects and pages', async () => {
      const user = userEvent.setup();
      const firstProjects = [
        { path: '/repo/pi-web', sessionCount: 1 },
        ...Array.from({ length: 19 }, (_, index) => ({
          path: `/repo/project-${index + 1}`,
          sessionCount: 1,
        })),
      ];
      const fetchProjects = vi
        .fn()
        .mockResolvedValueOnce({
          projects: firstProjects,
          total: 21,
          currentSessions: [session('one.jsonl', 'First session', '/repo/pi-web')],
          currentSessionsTotal: 1,
        })
        .mockResolvedValueOnce({ projects: [{ path: '/repo/later', sessionCount: 1 }], total: 21 });
      const fetchSessions = vi.fn(({ project }) =>
        Promise.resolve({
          sessions: [session(`${project}.jsonl`, `Session in ${project}`, project)],
          total: 1,
        }),
      );
      const props = {
        cwd: '/repo/pi-web',
        currentSessionId: 'one.jsonl',
        fetchProjects,
        fetchSessions,
      };
      const { container, rerender } = render(SessionSidebarProjects, { props });

      await screen.findByRole('link', { name: /First session/ });
      const list = container.querySelector('.sidebar-projects-list');
      Object.defineProperties(list, {
        clientHeight: { configurable: true, value: 600 },
        scrollHeight: { configurable: true, value: 1200 },
        scrollTop: { configurable: true, value: 600, writable: true },
      });
      await fireEvent.scroll(list);
      await screen.findByText('21 / 21 projects');
      await user.click(screen.getByRole('button', { name: /project-3\b/ }));
      await screen.findByRole('link', { name: /Session in \/repo\/project-3/ });

      await rerender({
        ...props,
        cwd: '/repo/project-7',
        currentSessionId: '/repo/project-7.jsonl',
      });

      expect(
        await screen.findByRole('link', { name: /Session in \/repo\/project-7/ }),
      ).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('button', { name: /project-7/ })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      expect(screen.getByRole('button', { name: /project-3\b/ })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      expect(container.querySelector('.sidebar-project-title').textContent).toBe('project-7');
      expect(screen.getByText('21 / 21 projects')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /later/ })).toBeInTheDocument();
      expect(list.scrollTop).toBe(600);
      expect(container.querySelector('.sidebar-projects-list')).toBe(list);
      expect(fetchProjects).toHaveBeenCalledTimes(2);
    });

    it('adds a new current project that is not in the loaded pages', async () => {
      const fetchProjects = vi.fn(({ currentProject }) =>
        Promise.resolve(
          currentProject === '/repo/elsewhere'
            ? {
                projects: [{ path: '/repo/elsewhere', sessionCount: 1 }],
                total: 2,
                currentSessions: [session('far.jsonl', 'Far session', '/repo/elsewhere')],
                currentSessionsTotal: 1,
              }
            : {
                projects: [{ path: '/repo/pi-web', sessionCount: 0 }],
                total: 1,
                currentSessions: [],
              },
        ),
      );
      const props = {
        cwd: '/repo/pi-web',
        currentSessionId: '',
        fetchProjects,
        fetchSessions: vi.fn(),
      };
      const { container, rerender } = render(SessionSidebarProjects, { props });

      await screen.findByRole('button', { name: /pi-web/ });
      await rerender({ ...props, cwd: '/repo/elsewhere', currentSessionId: 'far.jsonl' });

      expect(await screen.findByRole('link', { name: /Far session/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(container.querySelector('.sidebar-project-title').textContent).toBe('elsewhere');
      expect(screen.getByRole('button', { name: /pi-web/ })).toBeInTheDocument();
    });

    it('ignores a slow refresh for an earlier session after switching again', async () => {
      const fetchProjects = vi.fn().mockResolvedValue({
        projects: [{ path: '/repo/pi-web', sessionCount: 1 }],
        total: 1,
        currentSessions: [session('one.jsonl', 'First session', '/repo/pi-web')],
        currentSessionsTotal: 1,
      });
      const slowRefresh = deferred();
      const fetchSessions = vi
        .fn()
        .mockReturnValueOnce(slowRefresh.promise)
        .mockResolvedValueOnce({
          sessions: [
            session('newer.jsonl', 'Newer session', '/repo/pi-web'),
            session('one.jsonl', 'First session', '/repo/pi-web'),
          ],
          total: 2,
        });
      const props = {
        cwd: '/repo/pi-web',
        currentSessionId: 'one.jsonl',
        fetchProjects,
        fetchSessions,
      };
      const { rerender } = render(SessionSidebarProjects, { props });

      await screen.findByRole('link', { name: /First session/ });
      await rerender({ ...props, currentSessionId: 'slow.jsonl' });
      await rerender({ ...props, currentSessionId: 'newer.jsonl' });
      expect(await screen.findByRole('link', { name: /Newer session/ })).toHaveAttribute(
        'aria-current',
        'page',
      );

      slowRefresh.resolve({
        sessions: [session('stale.jsonl', 'Stale session', '/repo/pi-web')],
        total: 1,
      });
      await slowRefresh.promise;
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(screen.queryByRole('link', { name: /Stale session/ })).not.toBeInTheDocument();
      expect(
        screen.getByText('2', { selector: '.sidebar-project-session-count' }),
      ).toBeInTheDocument();
    });

    it('ignores a slow project lookup for an earlier cwd after switching again', async () => {
      const slowLookup = deferred();
      const fetchProjects = vi.fn(({ currentProject }) => {
        if (currentProject === '/repo/b') return slowLookup.promise;
        if (currentProject === '/repo/c') {
          return Promise.resolve({
            projects: [{ path: '/repo/c', sessionCount: 1 }],
            total: 3,
            currentSessions: [session('c.jsonl', 'C session', '/repo/c')],
            currentSessionsTotal: 1,
          });
        }
        return Promise.resolve({
          projects: [{ path: '/repo/a', sessionCount: 0 }],
          total: 1,
          currentSessions: [],
        });
      });
      const props = { cwd: '/repo/a', currentSessionId: '', fetchProjects, fetchSessions: vi.fn() };
      const { container, rerender } = render(SessionSidebarProjects, { props });

      await screen.findByRole('button', { name: /^a/ });
      await rerender({ ...props, cwd: '/repo/b', currentSessionId: 'b.jsonl' });
      await rerender({ ...props, cwd: '/repo/c', currentSessionId: 'c.jsonl' });
      await screen.findByRole('link', { name: /C session/ });

      slowLookup.resolve({
        projects: [{ path: '/repo/b', sessionCount: 1 }],
        total: 3,
        currentSessions: [session('b.jsonl', 'B session', '/repo/b')],
      });
      await slowLookup.promise;
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(screen.queryByRole('link', { name: /B session/ })).not.toBeInTheDocument();
      expect(container.querySelector('.sidebar-project-title').textContent).toBe('c');
    });

    it('keeps running indicators live when the running sets change or are replaced', async () => {
      const fetchProjects = vi.fn().mockResolvedValue({
        projects: [
          { path: '/repo/pi-web', sessionCount: 2 },
          { path: '/repo/other', sessionCount: 1 },
        ],
        total: 2,
        currentSessions: [
          session('one.jsonl', 'First session', '/repo/pi-web'),
          session('two.jsonl', 'Second session', '/repo/pi-web'),
        ],
        currentSessionsTotal: 2,
      });
      const runningSessionIds = new SvelteSet();
      const runningSessionProjects = new SvelteMap();
      const props = {
        cwd: '/repo/pi-web',
        currentSessionId: 'one.jsonl',
        fetchProjects,
        fetchSessions: vi.fn(),
        runningSessionIds,
        runningSessionProjects,
      };
      const { container, rerender } = render(SessionSidebarProjects, { props });

      const second = await screen.findByRole('link', { name: /Second session/ });
      expect(second.querySelector('[data-running-spinner]')).toBeNull();

      runningSessionIds.add('two.jsonl');
      runningSessionIds.add('far.jsonl');
      runningSessionProjects.set('far.jsonl', '/repo/other');
      await waitFor(() => expect(second.querySelector('[data-running-spinner]')).not.toBeNull());
      const otherButton = screen.getByRole('button', { name: /other/ });
      expect(otherButton.querySelector('[data-project-running-spinner]')).not.toBeNull();

      await rerender({
        ...props,
        runningSessionIds: new SvelteSet(),
        runningSessionProjects: new SvelteMap(),
      });
      expect(second.querySelector('[data-running-spinner]')).toBeNull();
      expect(otherButton.querySelector('[data-project-running-spinner]')).toBeNull();
      expect(container.querySelectorAll('[data-running-spinner]')).toHaveLength(0);
    });

    it('shows a done cat on a finished session that has not been opened', async () => {
      const fetchProjects = vi.fn().mockResolvedValue({
        projects: [{ path: '/repo/pi-web', sessionCount: 2 }],
        total: 1,
        currentSessions: [
          session('one.jsonl', 'First session', '/repo/pi-web'),
          session('two.jsonl', 'Second session', '/repo/pi-web'),
        ],
        currentSessionsTotal: 2,
      });
      render(SessionSidebarProjects, {
        props: {
          cwd: '/repo/pi-web',
          currentSessionId: 'one.jsonl',
          fetchProjects,
          fetchSessions: vi.fn(),
          runningSessionIds: new SvelteSet(),
          unseenDoneSessionIds: new SvelteSet(['two.jsonl']),
        },
      });

      const second = await screen.findByRole('link', { name: /Second session/ });
      expect(second.querySelector('[data-done-indicator]')).not.toBeNull();
      expect(second.querySelector('[data-running-spinner]')).toBeNull();
    });
  });
});
