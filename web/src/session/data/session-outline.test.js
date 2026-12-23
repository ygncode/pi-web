import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import { flushSync } from 'svelte';
import { SessionDataModel } from './session-data.svelte.js';
import { createSessionDataModel } from './session-data.js';
import SessionInfoHeader from '../../components/session/SessionInfoHeader.svelte';

const ts = (i) => new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString();

// A linear 6-entry chain: m0 (user) → m1 (assistant) → … → m5. Index 0..5.
function fullEntry(i, text = `body ${i}`) {
  const role = i % 2 === 0 ? 'user' : 'assistant';
  return {
    type: 'message',
    id: `m${i}`,
    parentId: i === 0 ? null : `m${i - 1}`,
    timestamp: ts(i),
    message: {
      role,
      content: [{ type: 'text', text }],
      ...(role === 'assistant'
        ? { model: 'm-x', provider: 'p', usage: { input: 100, output: 10 } }
        : {}),
    },
  };
}
function stubOf(entry) {
  return {
    ...entry,
    stub: true,
    message: {
      ...entry.message,
      content: entry.message.content.map((c) => ({ ...c, text: c.text.slice(0, 200) })),
    },
  };
}

const all = [
  fullEntry(0, 'ANCIENT_NEEDLE early question'),
  ...[1, 2, 3, 4, 5].map((i) => fullEntry(i)),
];
const outline = all.map(stubOf);
const tail = all.slice(4); // m4, m5 loaded; from = 4

function cutModel(extra = {}) {
  return new SessionDataModel(
    createSessionDataModel({
      header: {},
      entries: tail,
      total: 6,
      from: 4,
      outline,
      leafId: 'm5',
      ...extra,
    }),
  );
}

describe('SessionDataModel outline (merged list)', () => {
  it('builds the tree over the whole outline, substituting loaded full entries', () => {
    const m = cutModel();
    expect(m.entries.map((e) => e.id)).toEqual(['m4', 'm5']);
    expect(m.mergedEntries.map((e) => e.id)).toEqual(['m0', 'm1', 'm2', 'm3', 'm4', 'm5']);
    expect(m.mergedEntries[0].stub).toBe(true);
    expect(m.mergedEntries[4]).toBe(m.entries[0]);
    expect(m.mergedEntries[4].stub).toBeUndefined();
    expect(m.flatNodes).toHaveLength(6);
    expect(m.tree.map((n) => n.entry.id)).toEqual(['m0']);
  });

  it('search finds an older message that is only a stub', () => {
    const m = cutModel();
    m.searchQuery = 'ancient_needle';
    expect(m.filteredNodes.map((n) => n.node.entry.id)).toEqual(expect.arrayContaining(['m0']));
    expect(m.filteredNodes.find((n) => n.node.entry.id === 'm0').node.entry.stub).toBe(true);
  });

  it('filters run over stubs too (user-only)', () => {
    const m = cutModel();
    m.filterMode = 'user-only';
    expect(m.filteredNodes.map((n) => n.node.entry.id)).toEqual(['m0', 'm2', 'm4', 'm5']);
  });

  it('marks the active path across stubs but keeps content on full entries', () => {
    const m = cutModel();
    expect([...m.activePathIds].sort()).toEqual(['m0', 'm1', 'm2', 'm3', 'm4', 'm5']);
    expect(m.activePath.map((e) => e.id)).toEqual(['m4', 'm5']);
    expect(m.activePath.some((e) => e.stub)).toBe(false);
    expect(m.byId.has('m0')).toBe(false);
  });

  it('finds the earliest unloaded index on the root→target path', () => {
    const m = cutModel();
    expect(m.firstUnloadedIndex('m5', 'm2')).toBe(0);
    expect(m.firstUnloadedIndex('m5', 'm5')).toBe(0);
    const full = new SessionDataModel({ header: {}, entries: all, leafId: 'm5' });
    expect(full.firstUnloadedIndex('m5', 'm0')).toBe(-1);
  });

  it('reconcile with earlier full entries keeps the outline and swaps stubs out', () => {
    const m = cutModel();
    m.reconcile([...all.slice(2, 4), ...m.entries], { from: 2 });
    expect(m.outline).toEqual(outline);
    expect(m.from).toBe(2);
    expect(m.truncated).toBe(true);
    expect(m.mergedEntries.map((e) => Boolean(e.stub))).toEqual([
      true,
      true,
      false,
      false,
      false,
      false,
    ]);
    expect(m.flatNodes).toHaveLength(6);
  });

  it('a full live reload leaves the model consistent: everything loaded, no outline', () => {
    const m = cutModel();
    m.reconcile(all, { outline: null, from: 0 });
    expect(m.outline).toBeNull();
    expect(m.from).toBe(0);
    expect(m.truncated).toBe(false);
    expect(m.mergedEntries).toBe(m.entries);
  });

  it('without an outline the merged list is entries (regression)', () => {
    const m = new SessionDataModel({ header: {}, entries: all, leafId: 'm5' });
    expect(m.outline).toBeNull();
    expect(m.mergedEntries).toBe(m.entries);
    expect(m.flatNodes).toHaveLength(6);
    expect(m.activePath).toHaveLength(6);
  });

  it('keeps stable lookup-map identity across reconcile', () => {
    const m = cutModel();
    const { byId, toolCallMap, labelMap } = m;
    m.reconcile(all, { outline: null, from: 0 });
    expect(m.byId).toBe(byId);
    expect(m.toolCallMap).toBe(toolCallMap);
    expect(m.labelMap).toBe(labelMap);
  });
});

describe('SessionInfoHeader over the outline', () => {
  it('totals cover the whole session, not just the loaded tail', () => {
    const { container } = render(SessionInfoHeader, { props: { model: cutModel() } });
    // 3 user + 3 assistant across 6 entries; only 1+1 are loaded.
    expect(container.textContent).toContain('3 user, 3 assistant');
    expect(container.textContent).toContain('↑300');
  });

  // Live stats come from the model, not a DOM patch: an appended entry (an
  // incremental live update) or a full reload must change the rendered totals.
  it('updates live when an incremental update appends to the loaded tail', () => {
    const model = cutModel();
    const { container } = render(SessionInfoHeader, { props: { model } });
    const m6 = fullEntry(6);
    const m7 = fullEntry(7);
    model.reconcile([...tail, m6, m7], {
      outline: [...outline, stubOf(m6), stubOf(m7)],
      from: 4,
      total: 8,
      hash: 'h8',
    });
    flushSync();
    expect(container.textContent).toContain('4 user, 4 assistant');
    expect(container.textContent).toContain('↑400');
    expect(container.textContent).toContain('↓40');
  });

  it('updates live after a full reload replaces the outline', () => {
    const model = cutModel();
    const { container } = render(SessionInfoHeader, { props: { model } });
    model.reconcile([...all, fullEntry(6)], { outline: null, from: 0, total: 7, hash: 'h7' });
    flushSync();
    expect(container.textContent).toContain('4 user, 3 assistant');
  });
});
