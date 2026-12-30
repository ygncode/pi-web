import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync } from 'svelte';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SessionTree from './SessionTree.svelte';
import { SessionDataModel } from '../../session/data/session-data.svelte.js';
import { sessionRuntime } from '../../session/session-runtime.js';
import {
  resetSessionRuntimeContext,
  setSessionRuntime,
} from '../../session/session-runtime-context.js';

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

const loaded = (model, sessionId = 's.jsonl') => ({ machineId: 'pirc', sessionId, model });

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

  it('shows the outline for the session menu, and remembers it like a click', () => {
    localStorage.setItem('pi-web:v1:left-sidebar-tab', 'projects');
    localStorage.setItem('pi-share:v1:sidebar-collapsed', 'true');
    document.body.classList.add('sidebar-collapsed');
    const { unmount } = render(SessionTree);
    const outlineTab = screen.getByRole('tab', { name: 'Outline' });

    for (let i = 0; i < 2; i++) {
      sessionRuntime.sidebar.showOutline();
      flushSync();
      expect(outlineTab).toHaveAttribute('aria-selected', 'true');
      expect(document.activeElement).toBe(outlineTab);
      expect(document.body).not.toHaveClass('sidebar-collapsed');
    }
    expect(localStorage.getItem('pi-web:v1:left-sidebar-tab')).toBe('outline');
    expect(localStorage.getItem('pi-share:v1:sidebar-collapsed')).toBe('false');
    unmount();
    expect(sessionRuntime.sidebar).toBeNull();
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
    const { rerender } = render(SessionTree, { outline: loaded(modelA) });
    const container = () => document.getElementById('tree-container');
    expect(container().textContent).toContain('hello A');

    await rerender({ outline: null });
    expect(container().textContent).toBe('');

    const modelB = modelWith('B');
    await rerender({ outline: loaded(modelB) });
    expect(container().textContent).toContain('hello B');
    expect(container().textContent).not.toContain('hello A');
  });

  it('drives the current model from #tree-search and the filter buttons', async () => {
    const user = userEvent.setup();
    localStorage.setItem('pi-web:v1:left-sidebar-tab', 'outline');
    const modelA = modelWith('A');
    const modelB = modelWith('B');
    const { rerender } = render(SessionTree, { outline: loaded(modelA) });
    await rerender({ outline: loaded(modelB) });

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

describe('SessionTree outline click-to-load', () => {
  const all = ['m0', 'm1', 'm2', 'm3', 'm4', 'm5'].map((id, index, ids) => ({
    type: 'message',
    id,
    parentId: index ? ids[index - 1] : null,
    message: {
      role: index % 2 ? 'assistant' : 'user',
      content: [{ type: 'text', text: `full body ${id}` }],
    },
  }));
  const outline = all.map((entry) => ({
    ...entry,
    stub: true,
    message: { ...entry.message, content: [{ type: 'text', text: `stub ${entry.id}` }] },
  }));

  function cutModel() {
    return new SessionDataModel({
      header: {},
      entries: all.slice(4),
      outline,
      total: 6,
      from: 4,
      leafId: 'm5',
    });
  }

  function deferredFetch() {
    let settle;
    const fetchImpl = vi.fn(
      () =>
        new Promise((resolve, reject) => {
          settle = { resolve, reject };
        }),
    );
    return { fetchImpl, settle: () => settle };
  }

  const node = (id) => document.querySelector(`.tree-node[data-id="${id}"]`);
  const respond = (entries, status = 200) => new Response(JSON.stringify({ entries }), { status });

  let navigateTo;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('pi-web:v1:left-sidebar-tab', 'outline');
    navigateTo = vi.fn();
  });

  afterEach(() => {
    resetSessionRuntimeContext();
  });

  function mount(model, fetchImpl) {
    setSessionRuntime({
      model,
      navigateTo: (leaf, mode, target) => {
        navigateTo(
          leaf,
          mode,
          target,
          model.entries.map((entry) => entry.id),
        );
        model.navigateTo(leaf, target);
      },
    });
    // The sidebar already names the next session; the outline is still this one's.
    return render(SessionTree, {
      outline: loaded(model, 's 1.jsonl'),
      sessionId: 'next',
      fetchImpl,
    });
  }

  it('loads the unloaded part of the path, then navigates', async () => {
    const model = cutModel();
    const { fetchImpl, settle } = deferredFetch();
    mount(model, fetchImpl);

    await userEvent.click(node('m2'));

    // from = earliest unloaded index on root→m2→newest leaf, count = model.from - from
    expect(fetchImpl).toHaveBeenCalledExactlyOnceWith(
      '/m/pirc/api/session?id=s%201.jsonl&from=0&count=4&images=later',
    );
    expect(navigateTo).not.toHaveBeenCalled();
    expect(node('m2')).toHaveClass('loading');
    expect(node('m2')).toHaveAttribute('aria-busy', 'true');
    expect(node('m2').querySelector('.tree-marker svg')).not.toBeNull();
    expect(node('m1')).not.toHaveClass('loading');

    settle().resolve(respond(all.slice(0, 4)));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledOnce());
    // Navigation happened after the entries were in the model.
    expect(navigateTo).toHaveBeenCalledWith('m5', 'target', 'm2', [
      'm0',
      'm1',
      'm2',
      'm3',
      'm4',
      'm5',
    ]);
    expect(model.from).toBe(0);
    expect(model.activePath.map((entry) => entry.id)).toEqual(['m0', 'm1', 'm2', 'm3', 'm4', 'm5']);
    expect(model.activePath.some((entry) => entry.stub)).toBe(false);
    await waitFor(() => expect(node('m2')).not.toHaveClass('loading'));
    expect(document.getElementById('tree-load-error')).toBeNull();
  });

  it('navigates straight away when the path is already loaded', async () => {
    const model = new SessionDataModel({ header: {}, entries: all, leafId: 'm5' });
    const fetchImpl = vi.fn();
    mount(model, fetchImpl);

    await userEvent.click(node('m2'));

    expect(fetchImpl).not.toHaveBeenCalled();
    expect(navigateTo).toHaveBeenCalledWith('m5', 'target', 'm2', expect.any(Array));
  });

  it('shows an error and does not navigate when the fetch fails', async () => {
    const model = cutModel();
    const { fetchImpl, settle } = deferredFetch();
    mount(model, fetchImpl);

    await userEvent.click(node('m2'));
    settle().resolve(respond([], 500));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Could not load these messages: HTTP 500');
    expect(navigateTo).not.toHaveBeenCalled();
    expect(node('m2')).not.toHaveClass('loading');
    expect(model.activePath.map((entry) => entry.id)).toEqual(['m4', 'm5']);

    // A retry that works clears the error.
    await userEvent.click(node('m2'));
    settle().resolve(respond(all.slice(0, 4)));
    await waitFor(() => expect(navigateTo).toHaveBeenCalledOnce());
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
