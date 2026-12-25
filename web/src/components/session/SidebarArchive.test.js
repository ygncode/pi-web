import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SidebarArchive from './SidebarArchive.svelte';
import { loadedIndex } from '../../index/session-index.test-helpers.js';
import { otherMachines } from '../../index/other-machines.svelte.js';
import { pirc, resetMachines, setMachines } from '../machines/machines.test-helpers.js';
import { sidebarActions } from '../../session/sidebar-actions.svelte.js';

function archivePayload() {
  return {
    total: 2,
    projects: [
      {
        path: '/repo/old',
        sessionCount: 2,
        sessions: [
          { ID: 'a.jsonl', Name: 'First archived', Project: '/repo/old' },
          { ID: 'b.jsonl', Name: 'Second archived', Project: '/repo/old' },
        ],
      },
    ],
  };
}

describe('SidebarArchive', () => {
  afterEach(() => {
    sidebarActions.archiveExpanded = false;
    vi.restoreAllMocks();
    otherMachines.machines = [];
    resetMachines();
    localStorage.clear();
  });

  it('stays collapsed and does not fetch until expanded', async () => {
    const fetchArchive = vi.fn().mockResolvedValue(archivePayload());
    render(SidebarArchive, { props: { fetchArchive } });

    const toggle = screen.getByRole('button', { name: /Archive/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(fetchArchive).not.toHaveBeenCalled();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByRole('button', { name: /old/ })).toBeInTheDocument();
    expect(fetchArchive).toHaveBeenCalledOnce();
  });

  it('lists archived sessions with unarchive and delete actions', async () => {
    const fetchArchive = vi.fn().mockResolvedValue(archivePayload());
    render(SidebarArchive, { props: { fetchArchive } });

    await userEvent.click(screen.getByRole('button', { name: /Archive/ }));
    await userEvent.click(await screen.findByRole('button', { name: /old/ }));
    expect(screen.getByText('First archived')).toBeInTheDocument();

    const row = screen.getByText('First archived').closest('.sidebar-archive-session');
    await userEvent.click(within(row).getByRole('button', { name: 'More actions' }));
    const menu = screen.getByRole('menu');
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent.trim()),
    ).toEqual(['Unarchive', 'Delete…']);
  });

  it('reloads an open archive when another tab changes it', async () => {
    const { index, send } = await loadedIndex();
    const fetchArchive = vi.fn().mockResolvedValue({ projects: [], total: 0 });
    render(SidebarArchive, { props: { fetchArchive, index } });
    await userEvent.click(screen.getByRole('button', { name: /Archive/ }));
    await screen.findByText('Nothing archived yet.');

    fetchArchive.mockResolvedValue(archivePayload());
    send({ type: 'archive' });
    expect(await screen.findByRole('button', { name: /old/ })).toBeInTheDocument();
    expect(fetchArchive).toHaveBeenCalledTimes(2);
  });

  it('shows an empty state', async () => {
    const fetchArchive = vi.fn().mockResolvedValue({ projects: [], total: 0 });
    render(SidebarArchive, { props: { fetchArchive } });
    await userEvent.click(screen.getByRole('button', { name: /Archive/ }));
    await waitFor(() => expect(screen.getByText('Nothing archived yet.')).toBeInTheDocument());
  });

  it('lists every machine, and an unreachable one does not hide the others', async () => {
    const { index } = await loadedIndex();
    const { index: remote } = await loadedIndex();
    setMachines([pirc]);
    otherMachines.machines = [
      { id: 'pirc', name: 'Pi RC', status: 'offline', index: remote, running: new Map() },
    ];
    const fetchArchive = vi.fn(async (machineId) => {
      if (machineId) throw new Error('Pi RC did not answer');
      return archivePayload();
    });
    render(SidebarArchive, { props: { fetchArchive, index } });
    expect(fetchArchive).not.toHaveBeenCalled();
    const toggle = screen.getByRole('button', { name: /^Archive/ });
    await userEvent.click(toggle);
    const group = (id) => document.querySelector(`[data-machine-group="${id}"]`);
    expect(await within(group('')).findByRole('button', { name: /old/ })).toBeInTheDocument();
    expect(await within(group('pirc')).findByText('Pi RC did not answer')).toBeInTheDocument();
    expect(fetchArchive.mock.calls).toEqual([[''], ['pirc']]);
    // Counts the machines that can answer.
    expect(toggle.textContent.trim()).toBe('Archive 2');
  });

  it('does not load a machine whose group is collapsed', async () => {
    const { index } = await loadedIndex();
    const { index: remote } = await loadedIndex();
    setMachines([pirc]);
    otherMachines.machines = [
      { id: 'pirc', name: 'Pi RC', status: 'ready', index: remote, running: new Map() },
    ];
    localStorage.setItem('pi-web:v1:machines:archive-collapsed:pirc', 'true');
    const fetchArchive = vi.fn(async () => archivePayload());
    render(SidebarArchive, { props: { fetchArchive, index } });
    await userEvent.click(screen.getByRole('button', { name: /^Archive/ }));
    expect(fetchArchive.mock.calls).toEqual([['']]);
    // The total would miss a machine.
    const toggle = screen.getByRole('button', { name: /^Archive/ });
    expect(toggle.textContent.trim()).toBe('Archive');
    await userEvent.click(screen.getByRole('button', { name: /Pi RC/ }));
    expect(fetchArchive).toHaveBeenLastCalledWith('pirc');
  });
});
