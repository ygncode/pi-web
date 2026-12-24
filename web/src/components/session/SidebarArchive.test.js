import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SidebarArchive from './SidebarArchive.svelte';
import { loadedIndex } from '../../index/session-index.test-helpers.js';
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
});
