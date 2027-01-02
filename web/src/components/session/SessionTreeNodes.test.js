import { tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/svelte';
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
  const COUNT = 1000;
  const ROW = 22;
  // jsdom has no layout: a list of 20 rows.
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(20 * ROW);
  });
  afterEach(() => vi.restoreAllMocks());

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
  const scrollToRow = (container, row) => {
    const list = container.querySelector('#tree-container');
    list.scrollTop = row * ROW;
    return fireEvent.scroll(list);
  };

  it.each([
    ['the newest message', {}, `m${COUNT - 1}`],
    ['a linked message', { urlTargetId: 'm400' }, 'm400'],
    ['the first message', { urlTargetId: 'm0' }, 'm0'],
  ])('opens at %s, with few rows in the page', async (_name, extra, active) => {
    const { container } = render(SessionTreeNodes, { props: { model: longModel(extra) } });
    await tick();
    expect(shownIds(container)).toContain(active);
    expect(shownIds(container).length).toBeLessThan(70);
  });

  it('shows every row while it is scrolled, in order', async () => {
    const { container } = render(SessionTreeNodes, { props: { model: longModel() } });
    const seen = new Set();
    for (let row = 0; row < COUNT; row += 10) {
      await scrollToRow(container, row);
      const ids = shownIds(container);
      expect(ids).toContain(`m${row}`);
      expect(ids).toEqual(
        long
          .slice(+ids[0].slice(1))
          .slice(0, ids.length)
          .map(({ id }) => id),
      );
      expect(container.querySelector('.tree-rows').style.paddingTop).toBe(
        `calc(var(--tree-row) * ${ids[0].slice(1)})`,
      );
      ids.forEach((id) => seen.add(id));
    }
    expect(seen.size).toBe(COUNT);
  });

  it('has rows only while it is shown, and then those of the open message', async () => {
    const model = longModel();
    const { container, rerender } = render(SessionTreeNodes, { props: { model, shown: false } });
    await tick();
    expect(shownIds(container)).toEqual([]);
    expect(container.querySelector('#tree-status').textContent).toBe(`${COUNT} / ${COUNT} entries`);
    model.navigateTo(model.currentLeafId, 'm500');
    await rerender({ model, shown: true });
    expect(shownIds(container)).toContain('m500');
    expect(container.querySelector('.active').dataset.id).toBe('m500');
  });

  it('follows when another message is opened', async () => {
    const model = longModel();
    const { container } = render(SessionTreeNodes, { props: { model } });
    model.navigateTo(model.currentLeafId, 'm3');
    await tick();
    expect(shownIds(container)).toContain('m3');
  });

  it('keeps the focus when the row that has it is scrolled away', async () => {
    const { container } = render(SessionTreeNodes, { props: { model: longModel() } });
    const list = container.querySelector('#tree-container');
    await scrollToRow(container, 500);
    container.querySelector('[data-id="m500"]').focus();
    await scrollToRow(container, 505);
    expect(document.activeElement.dataset.id).toBe('m500');
    await scrollToRow(container, 100);
    expect(document.activeElement).toBe(list);
  });

  it('has rows when a search leaves fewer than were scrolled past', async () => {
    const model = longModel();
    const { container } = render(SessionTreeNodes, { props: { model } });
    model.searchQuery = 'text 12';
    await tick();
    expect(shownIds(container)).toEqual(model.filteredNodes.map(({ node }) => node.entry.id));
    model.searchQuery = '';
    await tick();
    await scrollToRow(container, 0);
    expect(shownIds(container)[0]).toBe('m0');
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
