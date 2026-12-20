import { beforeEach, describe, expect, it } from 'vitest';
import { flushSync } from 'svelte';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SessionTree from './SessionTree.svelte';
import { SessionDataModel } from '../../session/data/session-data.svelte.js';

function modelWith(id) {
  const entries = [
    {
      type: 'message',
      id: `${id}-user`,
      parentId: null,
      message: { role: 'user', content: [{ type: 'text', text: `hello ${id}` }] },
    },
  ];
  return new SessionDataModel({ header: { cwd: '/tmp/p' }, entries, leafId: `${id}-user` });
}

describe('SessionTree', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('tabs between projects, project sessions, and the message outline', async () => {
    const user = userEvent.setup();
    render(SessionTree);

    const projectsTab = screen.getByRole('tab', { name: 'Projects' });
    const sessionsTab = screen.getByRole('tab', { name: 'Sessions' });
    const outlineTab = screen.getByRole('tab', { name: 'Outline' });
    expect(sessionsTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('searchbox', { name: 'Search project sessions…' })).toBeInTheDocument();

    await user.click(projectsTab);
    expect(projectsTab).toHaveAttribute('aria-selected', 'true');
    expect(document.getElementById('sidebar-projects-panel')).not.toHaveAttribute('hidden');
    expect(localStorage.getItem('pi-web:v1:left-sidebar-tab')).toBe('projects');

    await user.click(outlineTab);

    expect(outlineTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('searchbox', { name: 'Search outline…' })).toBeInTheDocument();
    expect(document.getElementById('tree-container')).toBeInTheDocument();
    expect(screen.getAllByRole('button').length).toBeGreaterThanOrEqual(5);
  });

  it('keeps Projects selected when the session page remounts', () => {
    localStorage.setItem('pi-web:v1:left-sidebar-tab', 'projects');

    render(SessionTree);

    expect(screen.getByRole('tab', { name: 'Projects' })).toHaveAttribute('aria-selected', 'true');
    expect(document.getElementById('sidebar-projects-panel')).not.toHaveAttribute('hidden');
    expect(document.getElementById('sidebar-sessions-panel')).toHaveAttribute('hidden');
  });

  it('renders the outline of whichever session model it is given', async () => {
    localStorage.setItem('pi-web:v1:left-sidebar-tab', 'outline');
    const modelA = modelWith('A');
    const { rerender } = render(SessionTree, { model: modelA });
    const container = () => document.getElementById('tree-container');
    expect(container().textContent).toContain('hello A');

    await rerender({ model: null });
    expect(container().textContent).toBe('');

    const modelB = modelWith('B');
    await rerender({ model: modelB });
    expect(container().textContent).toContain('hello B');
    expect(container().textContent).not.toContain('hello A');
  });

  it('drives the current model from #tree-search and the filter buttons', async () => {
    const user = userEvent.setup();
    localStorage.setItem('pi-web:v1:left-sidebar-tab', 'outline');
    const modelA = modelWith('A');
    const modelB = modelWith('B');
    const { rerender } = render(SessionTree, { model: modelA });
    await rerender({ model: modelB });

    await user.type(screen.getByRole('searchbox', { name: 'Search outline…' }), 'hi');
    expect(modelB.searchQuery).toBe('hi');
    expect(modelA.searchQuery).toBe('');

    await user.click(screen.getByRole('button', { name: 'All' }));
    flushSync();
    expect(modelB.filterMode).toBe('all');
    expect(modelA.filterMode).toBe('default');
    expect(document.querySelector('.filter-btn.active')?.dataset.filter).toBe('all');
  });
});
