import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SessionTreeNodes from './SessionTreeNodes.svelte';
import { SessionDataModel } from '../../session/data/session-data.svelte.js';

// root → (old) and root → mid → leaf
const entries = [
  {
    id: 'root',
    timestamp: '2026-01-01T00:00:00Z',
    type: 'message',
    message: { role: 'user', content: 'hello world' },
  },
  {
    id: 'old',
    parentId: 'root',
    timestamp: '2026-01-01T00:01:00Z',
    type: 'message',
    message: { role: 'assistant', content: 'old branch reply' },
  },
  {
    id: 'mid',
    parentId: 'root',
    timestamp: '2026-01-01T00:02:00Z',
    type: 'message',
    message: { role: 'assistant', content: 'mid reply' },
  },
  {
    id: 'leaf',
    parentId: 'mid',
    timestamp: '2026-01-01T00:03:00Z',
    type: 'message',
    message: { role: 'user', content: 'tell me about widgets' },
  },
];

function mount(extra = {}) {
  const model = new SessionDataModel({ entries, header: {}, leafId: 'leaf', ...extra });
  const utils = render(SessionTreeNodes, { props: { model } });
  return { model, ...utils };
}

describe('a long outline', () => {
  afterEach(() => vi.useRealTimers());

  const COUNT = 1000;
  const long = Array.from({ length: COUNT }, (_, i) => ({
    id: `m${i}`,
    parentId: i ? `m${i - 1}` : null,
    timestamp: new Date(1_767_225_600_000 + i * 1000).toISOString(),
    type: 'message',
    message: { role: 'user', content: `text ${i}` },
  }));
  const longModel = (extra) =>
    new SessionDataModel({ entries: long, header: {}, leafId: `m${COUNT - 1}`, ...extra });
  const shownIds = (container) =>
    [...container.querySelectorAll('.tree-node')].map((node) => node.dataset.id);
  const allIds = long.map(({ id }) => id);

  it.each([
    ['the newest message', {}, `m${COUNT - 1}`],
    ['a linked message', { urlTargetId: 'm400' }, 'm400'],
    ['the first message', { urlTargetId: 'm0' }, 'm0'],
  ])('is built around %s first, then completely', async (_name, extra, active) => {
    vi.useFakeTimers();
    const { container } = render(SessionTreeNodes, { props: { model: longModel(extra) } });
    const first = shownIds(container);
    expect(first).toContain(active);
    expect(first.length).toBeLessThanOrEqual(150);

    await vi.runAllTimersAsync();
    expect(shownIds(container)).toEqual(allIds);
  });

  it('is built only when it is shown, and stays then', async () => {
    vi.useFakeTimers();
    const model = longModel();
    const { container, rerender } = render(SessionTreeNodes, { props: { model, shown: false } });
    await vi.runAllTimersAsync();
    expect(shownIds(container)).toEqual([]);
    expect(container.querySelector('#tree-status').textContent).toBe(`${COUNT} / ${COUNT} entries`);
    await rerender({ model, shown: true });
    await vi.runAllTimersAsync();
    await rerender({ model, shown: false });
    expect(shownIds(container)).toEqual(allIds);
  });

  it('is complete when messages arrive or a search changes it while it is built', async () => {
    vi.useFakeTimers();
    const model = longModel();
    const { container } = render(SessionTreeNodes, { props: { model } });
    await vi.advanceTimersToNextTimerAsync();
    model.reconcile([...long, { ...long[1], id: 'new', parentId: `m${COUNT - 1}` }]);
    await vi.advanceTimersToNextTimerAsync();
    model.searchQuery = 'text 1';
    await vi.runAllTimersAsync();
    expect(shownIds(container)).toEqual(model.filteredNodes.map(({ node }) => node.entry.id));
    model.searchQuery = '';
    await vi.runAllTimersAsync();
    expect(shownIds(container)).toEqual([...allIds, 'new']);
  });
});

describe('SessionTreeNodes', () => {
  it('renders one .tree-node per visible node with the active path marked', () => {
    const { container } = mount();
    const ids = [...container.querySelectorAll('.tree-node')].map((n) => n.dataset.id);
    expect(ids).toEqual(expect.arrayContaining(['root', 'old', 'mid', 'leaf']));
    // active path root→mid→leaf carries in-path; 'old' is off-path
    expect(container.querySelector('[data-id="leaf"]')).toHaveClass('in-path');
    expect(container.querySelector('[data-id="old"]')).not.toHaveClass('in-path');
  });

  it('renders the status line as "<filtered> / <total> entries"', () => {
    const { container, model } = mount();
    expect(container.querySelector('#tree-status').textContent).toBe(
      `${model.filteredNodes.length} / ${model.flatNodes.length} entries`,
    );
  });

  it('navigates to the newest leaf under a clicked node and sets it as target', async () => {
    const { container, model } = mount();
    await userEvent.click(container.querySelector('[data-id="root"]'));
    // newest leaf under root is 'leaf'; clicked node 'root' becomes the target
    expect(model.currentLeafId).toBe('leaf');
    expect(model.currentTargetId).toBe('root');
  });

  it('reactively grows the sidebar when entries are appended (live reload)', async () => {
    const { container, model } = mount();
    expect(container.querySelector('[data-id="leaf2"]')).not.toBeInTheDocument();
    // mimic live reconcile's in-place splice on the reactive entries array
    model.entries.push({
      id: 'leaf2',
      parentId: 'leaf',
      timestamp: '2026-01-01T00:04:00Z',
      type: 'message',
      message: { role: 'assistant', content: 'appended' },
    });
    await Promise.resolve();
    expect(container.querySelector('[data-id="leaf2"]')).toBeInTheDocument();
  });

  it('reactively re-renders the node list when the search filter changes', async () => {
    const { container, model } = mount();
    const before = container.querySelectorAll('.tree-node').length;
    model.searchQuery = 'widgets';
    await Promise.resolve();
    const after = container.querySelectorAll('.tree-node').length;
    expect(after).toBeLessThan(before);
    expect(container.querySelector('[data-id="leaf"]')).toBeInTheDocument();
  });
});
