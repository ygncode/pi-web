import { describe, expect, it } from 'vitest';
import {
  buildActivePathIds,
  buildTree,
  buildTreePrefix,
  buildTreeNodeMap,
  findNewestLeaf,
  flattenTree,
  getPath,
  stitchOrphanRoots,
} from './session-tree.js';

const entries = [
  { id: 'root', timestamp: '2026-01-01T00:00:00Z' },
  { id: 'old', parentId: 'root', timestamp: '2026-01-01T00:01:00Z' },
  { id: 'new', parentId: 'root', timestamp: '2026-01-01T00:02:00Z' },
  { id: 'leaf', parentId: 'new', timestamp: '2026-01-01T00:03:00Z' },
  { id: 'orphan', parentId: 'missing', timestamp: '2026-01-01T00:04:00Z' },
];

function byId() {
  return new Map(entries.map((entry) => [entry.id, entry]));
}

describe('session tree helpers', () => {
  it('builds roots, children, labels, and timestamp ordering', () => {
    const roots = buildTree(entries, new Map([['new', 'label']]));
    expect(roots.map((n) => n.entry.id)).toEqual(['root', 'orphan']);
    expect(roots[0].children.map((n) => n.entry.id)).toEqual(['old', 'new']);
    expect(roots[0].children[1].label).toBe('label');
  });

  it('ignores metadata entries without ids', () => {
    const roots = buildTree([...entries, { type: 'session_info', name: 'Renamed' }]);
    const flat = flattenTree(roots, buildActivePathIds('leaf', byId()));
    expect(flat.map((f) => f.node.entry.id)).toEqual(['root', 'new', 'leaf', 'old', 'orphan']);
  });

  it('deduplicates repeated ids before linking tree nodes', () => {
    const duplicated = [
      { id: 'session', timestamp: '2026-01-01T00:00:00Z', type: 'session' },
      {
        id: 'model',
        parentId: null,
        timestamp: '2026-01-01T00:01:00Z',
        type: 'model_change',
        modelId: 'old',
      },
      {
        id: 'thinking',
        parentId: 'model',
        timestamp: '2026-01-01T00:02:00Z',
        type: 'thinking_level_change',
        thinkingLevel: 'low',
      },
      {
        id: 'model',
        parentId: null,
        timestamp: '2026-01-01T00:03:00Z',
        type: 'model_change',
        modelId: 'new',
      },
      {
        id: 'thinking',
        parentId: 'model',
        timestamp: '2026-01-01T00:04:00Z',
        type: 'thinking_level_change',
        thinkingLevel: 'high',
      },
      {
        id: 'leaf',
        parentId: 'thinking',
        timestamp: '2026-01-01T00:05:00Z',
        type: 'message',
        message: { role: 'user', content: 'hi' },
      },
    ];

    const roots = buildTree(duplicated);
    const flat = flattenTree(
      roots,
      buildActivePathIds('leaf', new Map(duplicated.map((entry) => [entry.id, entry]))),
    );

    expect(flat.map((f) => f.node.entry.id)).toEqual(['model', 'thinking', 'leaf', 'session']);
    expect(roots.find((node) => node.entry.id === 'model').entry.modelId).toBe('new');
    expect(roots.find((node) => node.entry.id === 'model').children[0].entry.thinkingLevel).toBe(
      'high',
    );
  });

  it('builds active path and path entries from leaf to root', () => {
    expect([...buildActivePathIds('leaf', byId())]).toEqual(['leaf', 'new', 'root']);
    expect(getPath('leaf', byId()).map((e) => e.id)).toEqual(['root', 'new', 'leaf']);
  });

  it('finds newest reachable leaf', () => {
    const roots = buildTree(entries);
    expect(findNewestLeaf('root', buildTreeNodeMap(roots))).toBe('leaf');
    expect(findNewestLeaf('missing', roots)).toBe('missing');
  });

  it('does not treat label bookkeeping entries as newest navigable leaves', () => {
    const roots = buildTree([
      ...entries,
      {
        id: 'label-only',
        type: 'label',
        parentId: 'leaf',
        targetId: 'leaf',
        label: 'Done',
        timestamp: '2026-01-01T00:04:00Z',
      },
    ]);
    expect(findNewestLeaf('leaf', roots)).toBe('leaf');
  });

  it('flattens active branch first and builds prefixes', () => {
    const roots = buildTree(entries);
    const flat = flattenTree(roots, buildActivePathIds('leaf', byId()));
    expect(flat.map((f) => f.node.entry.id)).toEqual(['root', 'new', 'leaf', 'old', 'orphan']);
    expect(buildTreePrefix(flat[1])).toContain('├');
  });

  describe('stitchOrphanRoots', () => {
    it('links a resumed/forked second segment onto the prior segment leaf', () => {
      const forked = [
        { type: 'session', id: 'sess', timestamp: '2026-01-01T00:00:00Z' },
        { type: 'model_change', id: 'mc-pre', parentId: null, timestamp: '2026-01-01T00:00:01Z' },
        { type: 'message', id: 'u-pre', parentId: 'mc-pre', timestamp: '2026-01-01T00:00:02Z' },
        { type: 'message', id: 'a-pre', parentId: 'u-pre', timestamp: '2026-01-01T00:00:03Z' },
        { type: 'model_change', id: 'mc-post', parentId: null, timestamp: '2026-01-01T00:00:04Z' },
        { type: 'message', id: 'u-post', parentId: 'mc-post', timestamp: '2026-01-01T00:00:05Z' },
        { type: 'message', id: 'a-post', parentId: 'u-post', timestamp: '2026-01-01T00:00:06Z' },
      ];
      const stitched = stitchOrphanRoots(forked);
      // The post-fork root is re-pointed onto the fork point (last pre-fork entry).
      expect(stitched.find((e) => e.id === 'mc-post').parentId).toBe('a-pre');
      // The pre-fork root and session header are untouched.
      expect(stitched.find((e) => e.id === 'mc-pre').parentId).toBe(null);
      expect(stitched.find((e) => e.id === 'sess').parentId).toBeUndefined();
      // getPath from the newest leaf now spans both segments.
      const map = new Map(stitched.map((e) => [e.id, e]));
      expect(getPath('a-post', map).map((e) => e.id)).toEqual([
        'mc-pre',
        'u-pre',
        'a-pre',
        'mc-post',
        'u-post',
        'a-post',
      ]);
    });

    it('returns the input unchanged for a single-segment session', () => {
      const single = [
        { type: 'session', id: 'sess', timestamp: '2026-01-01T00:00:00Z' },
        { type: 'model_change', id: 'mc', parentId: null, timestamp: '2026-01-01T00:00:01Z' },
        { type: 'message', id: 'u', parentId: 'mc', timestamp: '2026-01-01T00:00:02Z' },
      ];
      expect(stitchOrphanRoots(single)).toBe(single);
    });

    // `before` (the outline ahead of a loaded tail) must stitch the tail exactly
    // as it would be stitched inside the whole file.
    const segments = [
      { type: 'session', id: 'sess' },
      { type: 'message', id: 'a1', parentId: null },
      { type: 'message', id: 'a2', parentId: 'a1' },
      { type: 'message', id: 'b1', parentId: null },
      { type: 'message', id: 'b2', parentId: 'b1' },
      { type: 'message', id: 'c1', parentId: null },
      { type: 'message', id: 'c2', parentId: 'c1' },
    ];
    const parents = (list) => list.map((e) => `${e.id}<${e.parentId ?? ''}`);
    it.each([1, 2, 3, 4, 5, 6, 7])(
      'stitches a tail cut at %i like the whole file when given what is before it',
      (cut) => {
        const whole = stitchOrphanRoots(segments);
        const tail = stitchOrphanRoots(segments.slice(cut), segments.slice(0, cut));
        expect(parents(tail)).toEqual(parents(whole.slice(cut)));
      },
    );

    it('leaves a tail root alone when nothing before it is a conversation root', () => {
      const tail = [{ type: 'message', id: 'x', parentId: null }];
      expect(stitchOrphanRoots(tail, [{ type: 'session', id: 'sess' }])).toBe(tail);
    });

    it('never links an entry onto itself or a copy of itself (no cycle)', () => {
      // Overlapping input: `before` repeats an id that is also in the tail.
      const tail = [
        { type: 'message', id: 'r', parentId: null },
        { type: 'message', id: 'k', parentId: 'r' },
      ];
      const stitched = stitchOrphanRoots(tail, [
        { type: 'message', id: 'p', parentId: null },
        { type: 'message', id: 'k', parentId: 'p' },
      ]);
      expect(stitched.find((e) => e.id === 'r').parentId).toBe('p');
      const map = new Map(stitched.map((e) => [e.id, e]));
      expect(getPath('k', map).map((e) => e.id)).toEqual(['r', 'k']);
      // The overlapping `k` is skipped as context: the tail root links onto
      // `p`, never onto `k` (which would make `r` its own grandparent).
      const looped = stitchOrphanRoots(
        [
          { type: 'message', id: 'r', parentId: null },
          { type: 'message', id: 'k', parentId: 'r' },
        ],
        [
          { type: 'message', id: 'p', parentId: null },
          { type: 'message', id: 'k', parentId: 'p' },
        ],
      );
      expect(looped[0].parentId).not.toBe('k');
      // Duplicate root ids within the list stay roots instead of pointing at
      // their own later copy.
      const dup = [
        { type: 'message', id: 'r', parentId: null },
        { type: 'message', id: 'q', parentId: 'r' },
        { type: 'message', id: 'r', parentId: null },
      ];
      const out = stitchOrphanRoots(dup);
      expect(out[2].parentId).toBe(null);
    });

    it('self-parented roots are stitched without producing a self-loop', () => {
      const list = [
        { type: 'message', id: 'a', parentId: null },
        { type: 'message', id: 'b', parentId: 'b' },
      ];
      const out = stitchOrphanRoots(list);
      expect(out[1].parentId).toBe('a');
    });
  });

  describe('parent walks terminate on malformed cycles', () => {
    const cyclic = new Map([
      ['x', { id: 'x', parentId: 'y' }],
      ['y', { id: 'y', parentId: 'z' }],
      ['z', { id: 'z', parentId: 'x' }],
    ]);
    it('getPath stops at a parent cycle', () => {
      // x → y → z → (x again: stop). Root-first order.
      expect(getPath('x', cyclic).map((e) => e.id)).toEqual(['z', 'y', 'x']);
    });
    it('buildActivePathIds stops at a parent cycle', () => {
      expect([...buildActivePathIds('x', cyclic)].sort()).toEqual(['x', 'y', 'z']);
    });
  });

  it('handles a conversation far longer than the call stack is deep', () => {
    const count = 50_000;
    const long = Array.from({ length: count }, (_, i) => ({
      type: 'message',
      id: `e${i}`,
      parentId: i ? `e${i - 1}` : null,
      timestamp: new Date(1_767_225_600_000 + i * 1000).toISOString(),
    }));
    long.push({ type: 'label', id: 'label', parentId: `e${count - 1}`, targetId: 'e5' });
    const byId = new Map(long.map((entry) => [entry.id, entry]));
    const tree = buildTree(long);
    const nodeMap = buildTreeNodeMap(tree);
    const newest = `e${count - 1}`;

    expect(nodeMap.size).toBe(count + 1);
    expect(findNewestLeaf('e0', nodeMap)).toBe(newest);
    expect(getPath(newest, byId)).toHaveLength(count);
    const flat = flattenTree(tree, buildActivePathIds(newest, byId));
    expect(flat.map((item) => item.node.entry.id)).toEqual(long.map((entry) => entry.id));
  });

  it('finds the newest leaf in an older branch when the newer one holds only metadata', () => {
    const at = (second) => new Date(1_767_225_600_000 + second * 1000).toISOString();
    const tree = buildTree([
      { type: 'message', id: 'root', parentId: null, timestamp: at(0) },
      { type: 'message', id: 'reply', parentId: 'root', timestamp: at(1) },
      { type: 'session_info', id: 'name', parentId: 'root', timestamp: at(2) },
      { type: 'label', id: 'label', parentId: 'name', timestamp: at(3) },
    ]);
    expect(findNewestLeaf('root', tree)).toBe('reply');
    expect(findNewestLeaf('name', tree)).toBe('name');
  });
});
