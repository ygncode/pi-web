import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { SvelteSet } from 'svelte/reactivity';
import SessionSidebarSessions from './SessionSidebarSessions.svelte';
import { sessionTitle, setSessionTitle } from '../../session/session-title.svelte.js';

describe('SessionSidebarSessions', () => {
  it('loads sessions for the active project and highlights the current session', async () => {
    const fetchSessions = vi.fn().mockResolvedValue({
      sessions: [
        {
          ID: 'current.jsonl',
          Name: 'Current work',
          Project: '/repo/pi-web',
          LastActivity: '2026-07-28T10:00:00Z',
          ModelProvider: 'anthropic',
          Model: 'sonnet',
        },
        {
          ID: 'older.jsonl',
          Name: 'Older work',
          Project: '/repo/pi-web',
          LastActivity: '2026-07-27T10:00:00Z',
        },
      ],
    });

    const { container } = render(SessionSidebarSessions, {
      props: {
        cwd: '/repo/pi-web',
        currentSessionId: 'current.jsonl',
        fetchSessions,
        runningSessionIds: new Set(['current.jsonl']),
      },
    });

    await waitFor(() =>
      expect(fetchSessions).toHaveBeenCalledWith({
        project: '/repo/pi-web',
        limit: 20,
        offset: 0,
      }),
    );
    const current = await screen.findByRole('link', { name: /Current work/ });
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('pi-web')).toBeInTheDocument();
    expect(screen.getByText('anthropic/sonnet')).toBeInTheDocument();
    const activeIndicator = container.querySelector('.sidebar-session-indicator');
    expect(activeIndicator.textContent).not.toBe('');
    expect(activeIndicator.style.fontFamily).toContain('runcat');
    expect(activeIndicator).toHaveClass('sidebar-session-indicator--running');
  });

  it("shows the open session's new title as soon as it is renamed or auto-titled", async () => {
    sessionTitle.id = '';
    sessionTitle.name = '';
    const fetchSessions = vi.fn().mockResolvedValue({
      sessions: [
        {
          ID: 'current.jsonl',
          Name: '',
          Project: '/repo/pi-web',
          LastActivity: '2026-07-28T10:00:00Z',
        },
        {
          ID: 'other.jsonl',
          Name: 'Other work',
          Project: '/repo/pi-web',
          LastActivity: '2026-07-27T10:00:00Z',
        },
      ],
    });

    render(SessionSidebarSessions, {
      props: { cwd: '/repo/pi-web', currentSessionId: 'current.jsonl', fetchSessions },
    });
    expect(await screen.findByRole('link', { name: /current\.jsonl/ })).toBeInTheDocument();

    setSessionTitle('Yo Explain Work', 'current.jsonl');

    expect(await screen.findByRole('link', { name: /Yo Explain Work/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: /Other work/ })).toBeInTheDocument();
    sessionTitle.id = '';
    sessionTitle.name = '';
  });

  it('switches the sidebar to sessions from a selected project', async () => {
    const user = userEvent.setup();
    const fetchSessions = vi.fn(({ project }) =>
      Promise.resolve({
        sessions:
          project === '/repo/other'
            ? [{ id: 'other.jsonl', name: 'Other project work' }]
            : [{ id: 'current.jsonl', name: 'Current project work' }],
      }),
    );
    const fetchProjects = vi.fn().mockResolvedValue({
      projects: [
        { path: '/repo/pi-web', sessionCount: 1 },
        { path: '/repo/other', sessionCount: 1 },
      ],
    });

    render(SessionSidebarSessions, {
      props: {
        cwd: '/repo/pi-web',
        currentSessionId: 'current.jsonl',
        fetchSessions,
        fetchProjects,
      },
    });

    await screen.findByRole('link', { name: /Current project work/ });
    await user.click(screen.getByRole('button', { name: /Current project pi-web/ }));

    expect(fetchProjects).toHaveBeenCalledOnce();
    await user.type(screen.getByRole('searchbox', { name: 'Search projects…' }), 'other');
    await user.click(screen.getByRole('button', { name: /other \/repo\/other/ }));

    await waitFor(() =>
      expect(fetchSessions).toHaveBeenCalledWith({
        project: '/repo/other',
        limit: 20,
        offset: 0,
      }),
    );
    expect(await screen.findByRole('link', { name: /Other project work/ })).toBeInTheDocument();
    expect(screen.getByText('Browsing project')).toBeInTheDocument();
    expect(screen.getByText('other')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Current project work/ })).not.toBeInTheDocument();
  });

  it('groups sessions by recency', async () => {
    const now = Date.now();
    render(SessionSidebarSessions, {
      props: {
        cwd: '/repo',
        fetchSessions: vi.fn().mockResolvedValue({
          sessions: [
            { id: 'today.jsonl', name: 'Work today', lastActivity: new Date(now).toISOString() },
            {
              id: 'older.jsonl',
              name: 'Older work',
              lastActivity: new Date(now - 40 * 86400000).toISOString(),
            },
          ],
        }),
      },
    });

    expect(await screen.findByRole('heading', { name: /Today/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Older/ })).toBeInTheDocument();
  });

  it('filters the loaded project sessions by title', async () => {
    const user = userEvent.setup();
    const fetchSessions = vi.fn(({ query }) =>
      Promise.resolve({
        sessions: query
          ? [{ id: 'two.jsonl', name: 'Ship release' }]
          : [
              { id: 'one.jsonl', name: 'Fix sidebar' },
              { id: 'two.jsonl', name: 'Ship release' },
            ],
        total: query ? 1 : 2,
      }),
    );
    render(SessionSidebarSessions, {
      props: {
        cwd: '/repo',
        fetchSessions,
      },
    });

    await screen.findByRole('link', { name: /Fix sidebar/ });
    await user.type(screen.getByRole('searchbox', { name: 'Search project sessions…' }), 'ship');

    await waitFor(() =>
      expect(fetchSessions).toHaveBeenCalledWith({
        project: '/repo',
        limit: 20,
        offset: 0,
        query: 'ship',
      }),
    );
    expect(await screen.findByRole('link', { name: /Ship release/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Fix sidebar/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByText('1–1 / 1 sessions')).toBeInTheDocument();
  });

  it('loads one page of sessions at a time', async () => {
    const user = userEvent.setup();
    const fetchSessions = vi.fn(({ offset }) =>
      Promise.resolve({
        sessions:
          offset === 20
            ? [{ id: 'last.jsonl', name: 'Last session' }]
            : Array.from({ length: 20 }, (_, index) => ({
                id: `${index}.jsonl`,
                name: `Session ${index + 1}`,
              })),
        total: 21,
      }),
    );

    render(SessionSidebarSessions, {
      props: {
        cwd: '/repo',
        fetchSessions,
      },
    });

    expect(await screen.findByText('1–20 / 21 sessions')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next sessions page' }));

    await waitFor(() =>
      expect(fetchSessions).toHaveBeenCalledWith({
        project: '/repo',
        limit: 20,
        offset: 20,
      }),
    );
    expect(await screen.findByRole('link', { name: /Last session/ })).toBeInTheDocument();
    expect(screen.getByText('21–21 / 21 sessions')).toBeInTheDocument();
  });

  describe('while mounted across session switches', () => {
    function deferred() {
      let resolve;
      const promise = new Promise((done) => (resolve = done));
      return { promise, resolve };
    }

    function sessionsByProject(extra = {}) {
      return vi.fn(({ project }) =>
        Promise.resolve(
          extra[project] || {
            sessions: [
              { id: `${project}/one.jsonl`, name: `${project} one` },
              { id: `${project}/two.jsonl`, name: `${project} two` },
            ],
            total: 2,
          },
        ),
      );
    }

    it('moves the highlight without refetching when the session is already listed', async () => {
      const fetchSessions = sessionsByProject();
      const props = { cwd: '/repo/a', currentSessionId: '/repo/a/one.jsonl', fetchSessions };
      const { rerender } = render(SessionSidebarSessions, { props });

      expect(await screen.findByRole('link', { name: /\/repo\/a one/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await rerender({ ...props, currentSessionId: '/repo/a/two.jsonl' });

      expect(screen.getByRole('link', { name: /\/repo\/a two/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(screen.getByRole('link', { name: /\/repo\/a one/ })).not.toHaveAttribute(
        'aria-current',
      );
      expect(fetchSessions).toHaveBeenCalledOnce();
    });

    it('quietly refreshes to show a new session without blanking the list', async () => {
      const refreshed = deferred();
      const fetchSessions = vi
        .fn()
        .mockResolvedValueOnce({ sessions: [{ id: 'one.jsonl', name: 'First work' }], total: 1 })
        .mockReturnValueOnce(refreshed.promise);
      const props = { cwd: '/repo/a', currentSessionId: 'one.jsonl', fetchSessions };
      const { rerender } = render(SessionSidebarSessions, { props });

      await screen.findByRole('link', { name: /First work/ });
      await rerender({ ...props, currentSessionId: 'new.jsonl' });

      expect(fetchSessions).toHaveBeenCalledTimes(2);
      expect(screen.getByRole('link', { name: /First work/ })).toBeInTheDocument();
      expect(screen.queryByText('Loading sessions…')).not.toBeInTheDocument();

      refreshed.resolve({
        sessions: [
          { id: 'new.jsonl', name: 'New work' },
          { id: 'one.jsonl', name: 'First work' },
        ],
        total: 2,
      });
      expect(await screen.findByRole('link', { name: /New work/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });

    it('follows a cwd change when showing the previous current project', async () => {
      const user = userEvent.setup();
      const fetchSessions = sessionsByProject();
      const props = { cwd: '/repo/a', currentSessionId: '/repo/a/one.jsonl', fetchSessions };
      const { rerender } = render(SessionSidebarSessions, { props });

      await screen.findByRole('link', { name: /\/repo\/a one/ });
      await user.type(screen.getByRole('searchbox', { name: 'Search project sessions…' }), 'one');
      await waitFor(() => expect(fetchSessions).toHaveBeenCalledTimes(2));

      await rerender({ ...props, cwd: '/repo/b', currentSessionId: '/repo/b/two.jsonl' });

      expect(await screen.findByRole('link', { name: /\/repo\/b two/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(fetchSessions).toHaveBeenLastCalledWith({ project: '/repo/b', limit: 20, offset: 0 });
      expect(screen.getByText('Current project')).toBeInTheDocument();
      expect(screen.getByRole('searchbox', { name: 'Search project sessions…' })).toHaveValue('');
    });

    it('keeps a deliberately browsed project when cwd changes', async () => {
      const user = userEvent.setup();
      const fetchSessions = sessionsByProject();
      const fetchProjects = vi.fn().mockResolvedValue({
        projects: [{ path: '/repo/a' }, { path: '/repo/other' }],
      });
      const props = {
        cwd: '/repo/a',
        currentSessionId: '/repo/a/one.jsonl',
        fetchSessions,
        fetchProjects,
      };
      const { rerender } = render(SessionSidebarSessions, { props });

      await screen.findByRole('link', { name: /\/repo\/a one/ });
      await user.click(screen.getByRole('button', { name: /Current project a/ }));
      await user.click(await screen.findByRole('button', { name: /other \/repo\/other/ }));
      await screen.findByRole('link', { name: /\/repo\/other one/ });
      const callsBeforeSwitch = fetchSessions.mock.calls.length;

      await rerender({ ...props, cwd: '/repo/b', currentSessionId: '/repo/b/one.jsonl' });

      expect(screen.getByRole('link', { name: /\/repo\/other one/ })).toBeInTheDocument();
      expect(screen.getByText('Browsing project')).toBeInTheDocument();
      expect(fetchSessions).toHaveBeenCalledTimes(callsBeforeSwitch);
    });

    it('ignores a slow response for an earlier cwd after rapid switches', async () => {
      const slowB = deferred();
      const fetchSessions = vi.fn(({ project }) =>
        project === '/repo/b'
          ? slowB.promise
          : Promise.resolve({ sessions: [{ id: `${project}.jsonl`, name: `${project} work` }] }),
      );
      const props = { cwd: '/repo/a', currentSessionId: '/repo/a.jsonl', fetchSessions };
      const { rerender } = render(SessionSidebarSessions, { props });

      await screen.findByRole('link', { name: /\/repo\/a work/ });
      await rerender({ ...props, cwd: '/repo/b', currentSessionId: '/repo/b.jsonl' });
      await rerender({ ...props, cwd: '/repo/c', currentSessionId: '/repo/c.jsonl' });
      expect(await screen.findByRole('link', { name: /\/repo\/c work/ })).toHaveAttribute(
        'aria-current',
        'page',
      );

      slowB.resolve({ sessions: [{ id: '/repo/b.jsonl', name: '/repo/b work' }] });
      await slowB.promise;
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(screen.queryByRole('link', { name: /\/repo\/b work/ })).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: /\/repo\/c work/ })).toBeInTheDocument();
    });

    it('keeps running indicators live when the running set changes or is replaced', async () => {
      const runningSessionIds = new SvelteSet();
      const props = {
        cwd: '/repo/a',
        currentSessionId: '/repo/a/one.jsonl',
        fetchSessions: sessionsByProject(),
        runningSessionIds,
      };
      const { rerender } = render(SessionSidebarSessions, { props });

      const two = await screen.findByRole('link', { name: /\/repo\/a two/ });
      expect(two.querySelector('[data-running-spinner]')).toBeNull();

      runningSessionIds.add('/repo/a/two.jsonl');
      await waitFor(() => expect(two.querySelector('[data-running-spinner]')).not.toBeNull());

      await rerender({ ...props, runningSessionIds: new SvelteSet() });
      expect(two.querySelector('[data-running-spinner]')).toBeNull();
    });

    it('shows a done cat for a finished session until it stops being unseen', async () => {
      const runningSessionIds = new SvelteSet(['/repo/a/two.jsonl']);
      const unseenDoneSessionIds = new SvelteSet();
      render(SessionSidebarSessions, {
        props: {
          cwd: '/repo/a',
          currentSessionId: '/repo/a/one.jsonl',
          fetchSessions: sessionsByProject(),
          runningSessionIds,
          unseenDoneSessionIds,
        },
      });

      const two = await screen.findByRole('link', { name: /\/repo\/a two/ });
      expect(two.querySelector('[data-running-spinner]')).not.toBeNull();
      expect(two.querySelector('[data-done-indicator]')).toBeNull();

      runningSessionIds.delete('/repo/a/two.jsonl');
      unseenDoneSessionIds.add('/repo/a/two.jsonl');
      await waitFor(() => expect(two.querySelector('[data-done-indicator]')).not.toBeNull());
      expect(two.querySelector('[data-running-spinner]')).toBeNull();

      unseenDoneSessionIds.delete('/repo/a/two.jsonl');
      await waitFor(() => expect(two.querySelector('[data-done-indicator]')).toBeNull());
    });
  });
});
