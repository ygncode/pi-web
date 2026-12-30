import { describe, expect, it } from 'vitest';
import { SessionDataModel } from './session-data.svelte.js';

// A small two-branch session: root → (old leaf) and root → mid → leaf.
const entries = [
  {
    id: 'root',
    timestamp: '2026-01-01T00:00:00Z',
    type: 'message',
    message: { role: 'user', content: 'start' },
  },
  {
    id: 'old',
    parentId: 'root',
    timestamp: '2026-01-01T00:01:00Z',
    type: 'message',
    message: { role: 'assistant', content: 'old branch' },
  },
  {
    id: 'mid',
    parentId: 'root',
    timestamp: '2026-01-01T00:02:00Z',
    type: 'message',
    message: { role: 'assistant', content: 'mid' },
  },
  {
    id: 'leaf',
    parentId: 'mid',
    timestamp: '2026-01-01T00:03:00Z',
    type: 'message',
    message: { role: 'user', content: 'tell me about widgets' },
  },
];

function model(extra = {}) {
  return new SessionDataModel({ entries, header: { cwd: '/x' }, leafId: 'leaf', ...extra });
}

describe('SessionDataModel', () => {
  it('hydrates raw data and view state from a plain payload', () => {
    const m = model();
    expect(m.entries).toHaveLength(4);
    expect(m.header.cwd).toBe('/x');
    expect(m.currentLeafId).toBe('leaf');
    expect(m.currentTargetId).toBe('leaf');
  });

  it('derives lookups (byId / toolCallMap / labelMap)', () => {
    const m = model();
    expect(m.byId.get('mid').parentId).toBe('root');
    expect([...m.byId.keys()]).toEqual(['root', 'old', 'mid', 'leaf']);
  });

  it('derives the tree from entries', () => {
    const m = model();
    expect(m.tree.map((n) => n.entry.id)).toEqual(['root']);
    expect(m.tree[0].children.map((n) => n.entry.id)).toEqual(['old', 'mid']);
  });

  it('derives the active path from the current leaf', () => {
    const m = model();
    expect([...m.activePathIds].sort()).toEqual(['leaf', 'mid', 'root']);
    // 'old' is on the other branch, so it is not on the active path.
    expect(m.activePathIds.has('old')).toBe(false);
  });

  it('recomputes the active path when navigating', () => {
    const m = model();
    m.navigateTo('old');
    expect(m.currentLeafId).toBe('old');
    expect([...m.activePathIds].sort()).toEqual(['old', 'root']);
    expect(m.activePathIds.has('leaf')).toBe(false);
  });

  it('reactively recomputes derived state when entries change (live update)', () => {
    const m = model();
    expect(m.byId.has('leaf2')).toBe(false);

    m.reconcile([
      ...entries,
      {
        id: 'leaf2',
        parentId: 'leaf',
        timestamp: '2026-01-01T00:04:00Z',
        type: 'message',
        message: { role: 'assistant', content: 'widgets are great' },
      },
    ]);

    expect(m.byId.has('leaf2')).toBe(true);
    expect(m.nodeMap.get('leaf').children.map((n) => n.entry.id)).toEqual(['leaf2']);
  });

  it('reconcile() merges new entries in place and advances the active leaf', () => {
    const m = model();
    m.navigateTo('leaf');
    m.reconcile([
      ...entries,
      {
        id: 'leaf2',
        parentId: 'leaf',
        timestamp: '2026-01-01T00:04:00Z',
        type: 'message',
        message: { role: 'assistant', content: 'more' },
      },
    ]);
    expect(m.byId.has('leaf2')).toBe(true);
    // active leaf follows to the newest descendant of where we were.
    expect(m.currentLeafId).toBe('leaf2');
    expect(m.leafId).toBe('leaf2');
  });

  // The reported bug: pi-web auto-titles each turn, appending a session_info
  // (with id + parentId since #152) under the user's message while pi's worker
  // keeps its own leaf. The worker's reply is then the title's sibling. A live
  // update that first saw the title parked the active leaf on it, and the
  // reply that landed next was never shown until a refresh.
  it('reconcile() follows a reply that lands beside a mid-run title (session_info)', () => {
    const base = [
      { type: 'session', id: 'hdr', timestamp: '2026-01-01T00:00:00Z' },
      {
        id: 'u1',
        parentId: null,
        timestamp: '2026-01-01T00:01:00Z',
        type: 'message',
        message: { role: 'user', content: 'hi' },
      },
      {
        id: 'a1',
        parentId: 'u1',
        timestamp: '2026-01-01T00:02:00Z',
        type: 'message',
        message: { role: 'assistant', content: 'yo' },
      },
    ];
    const user = {
      id: 'u2',
      parentId: 'a1',
      timestamp: '2026-01-01T00:03:00Z',
      type: 'message',
      message: { role: 'user', content: 'I will check.' },
    };
    const title = {
      id: 't2',
      parentId: 'u2',
      timestamp: '2026-01-01T00:03:01Z',
      type: 'session_info',
      name: 'Will Check',
    };
    const reply = {
      id: 'a2',
      parentId: 'u2',
      timestamp: '2026-01-01T00:03:05Z',
      type: 'message',
      message: { role: 'assistant', content: 'If anything looks wrong…' },
    };

    const m = new SessionDataModel();
    m.load({ entries: base, leafId: 'a1' });
    m.reconcile([...base, user, title]);
    m.reconcile([...base, user, title, reply]);

    expect(m.currentLeafId).toBe('a2');
    expect(m.activePath.map((e) => e.id)).toEqual(['u1', 'a1', 'u2', 'a2']);
  });

  it('reconcile() keeps going past several titles and labels to the newest reply', () => {
    const base = [
      {
        id: 'u1',
        parentId: null,
        timestamp: '2026-01-01T00:01:00Z',
        type: 'message',
        message: { role: 'user', content: 'go' },
      },
    ];
    const t1 = {
      id: 't1',
      parentId: 'u1',
      timestamp: '2026-01-01T00:01:01Z',
      type: 'session_info',
      name: 'Go',
    };
    const t2 = {
      id: 't2',
      parentId: 't1',
      timestamp: '2026-01-01T00:01:02Z',
      type: 'session_info',
      name: 'Go Again',
    };
    const lbl = {
      id: 'l1',
      parentId: 't2',
      timestamp: '2026-01-01T00:01:03Z',
      type: 'label',
      targetId: 'u1',
      label: 'x',
    };
    const reply = {
      id: 'a1',
      parentId: 'u1',
      timestamp: '2026-01-01T00:01:09Z',
      type: 'message',
      message: { role: 'assistant', content: 'done' },
    };

    const m = new SessionDataModel();
    m.load({ entries: base, leafId: 'u1' });
    m.reconcile([...base, t1, t2, lbl]);
    m.reconcile([...base, t1, t2, lbl, reply]);

    expect(m.currentLeafId).toBe('a1');
    expect(m.activePath.map((e) => e.id)).toEqual(['u1', 'a1']);
  });

  it("reconcile() still follows pi's own chain through a session_info pi wrote", () => {
    // pi's own /name appends session_info and moves its leaf onto it, so the
    // next message is the title's child: that path must still be followed.
    const base = [
      {
        id: 'u1',
        parentId: null,
        timestamp: '2026-01-01T00:01:00Z',
        type: 'message',
        message: { role: 'user', content: 'hi' },
      },
    ];
    const title = {
      id: 't1',
      parentId: 'u1',
      timestamp: '2026-01-01T00:01:01Z',
      type: 'session_info',
      name: 'Named',
    };
    const next = {
      id: 'u2',
      parentId: 't1',
      timestamp: '2026-01-01T00:01:05Z',
      type: 'message',
      message: { role: 'user', content: 'after the name' },
    };

    const m = new SessionDataModel();
    m.load({ entries: base, leafId: 'u1' });
    m.reconcile([...base, title, next]);

    expect(m.currentLeafId).toBe('u2');
    expect(m.activePath.map((e) => e.id)).toEqual(['u1', 't1', 'u2']);
  });

  it('reconcile() shows a message that goes on beside the open branch', () => {
    // A title linked past the last answer: pi loads the file and goes on from the title.
    const entry = (id, parentId, minute, type = 'message') => ({
      id,
      parentId,
      timestamp: `2026-01-01T00:0${minute}:00Z`,
      type,
      ...(type === 'message' && { message: { role: 'user', content: id } }),
    });
    const base = [entry('u1', null, 1), entry('a1', 'u1', 2), entry('t', 'u1', 3, 'session_info')];
    const next = [...base, entry('u2', 't', 4), entry('a2', 'u2', 5)];
    const m = new SessionDataModel();
    m.load({ entries: base, leafId: 'a1' });
    m.reconcile(next);
    expect(m.activePath.map((e) => e.id)).toEqual(['u1', 't', 'u2', 'a2']);

    // Not while the user reads another branch.
    const reading = new SessionDataModel();
    reading.load({ entries: next, leafId: 'a1' });
    reading.reconcile([...next, entry('u3', 'a2', 6)]);
    expect(reading.currentLeafId).toBe('a1');
  });

  it('reconcile() ignores non-array input', () => {
    const m = model();
    m.reconcile(undefined);
    expect(m.entries).toHaveLength(4);
  });

  it('reconcile() prepends earlier entries without moving the active leaf off-branch', () => {
    const m = model();
    m.navigateTo('old');
    m.reconcile(entries);
    // staying on 'old' (a leaf), the newest descendant is itself.
    expect(m.currentLeafId).toBe('old');
  });

  it('reconcile() advances off the session-header leaf when real entries arrive', () => {
    // A brand-new session's JSONL contains only the {type:'session'} header
    // line, so hydration parks currentLeafId on that id. When the user sends
    // the first message the real chain has its own parentId:null root, so the
    // session header has no children to walk to. Reconcile must still pick the
    // newest real entry as the active leaf or the content pane stays empty.
    const m = new SessionDataModel({
      entries: [{ type: 'session', id: 'sess-1', timestamp: '2026-01-01T00:00:00Z' }],
      header: { id: 'sess-1' },
      leafId: 'sess-1',
    });
    expect(m.currentLeafId).toBe('sess-1');
    m.reconcile([
      { type: 'session', id: 'sess-1', timestamp: '2026-01-01T00:00:00Z' },
      {
        type: 'model_change',
        id: 'mc',
        parentId: null,
        timestamp: '2026-01-01T00:00:01Z',
        provider: 'p',
        modelId: 'm',
      },
      {
        type: 'message',
        id: 'u1',
        parentId: 'mc',
        timestamp: '2026-01-01T00:00:02Z',
        message: { role: 'user', content: 'hello' },
      },
      {
        type: 'message',
        id: 'a1',
        parentId: 'u1',
        timestamp: '2026-01-01T00:00:03Z',
        message: { role: 'assistant', content: [{ type: 'text', text: 'hi' }] },
      },
    ]);
    expect(m.currentLeafId).toBe('a1');
    expect(m.activePath.map((e) => e.id)).toEqual(['mc', 'u1', 'a1']);
  });

  it('derives the ordered active path (root→leaf)', () => {
    const m = model();
    expect(m.activePath.map((e) => e.id)).toEqual(['root', 'mid', 'leaf']);
    m.navigateTo('old');
    expect(m.activePath.map((e) => e.id)).toEqual(['root', 'old']);
  });

  it('applies the search filter reactively', () => {
    const m = model();
    const unfiltered = m.filteredNodes.length;
    m.searchQuery = 'widgets';
    const filtered = m.filteredNodes.map((f) => f.node.entry.id);
    expect(filtered).toContain('leaf'); // matches "tell me about widgets"
    expect(m.filteredNodes.length).toBeLessThan(unfiltered);
  });

  it('builds a reactive model from an embedded payload via fromPayload', () => {
    const m = SessionDataModel.fromPayload(
      { header: {}, entries, leafId: 'leaf' },
      new URLSearchParams('targetId=mid'),
    );
    expect(m.currentLeafId).toBe('leaf');
    expect(m.currentTargetId).toBe('mid');
  });
});

describe('endsAtOlderMessage', () => {
  const entry = (id, parentId, type = 'message') => ({
    type,
    id,
    parentId,
    timestamp: `2026-01-01T00:00:0${id.length}Z`,
    ...(type === 'message' && { message: { role: 'user', content: id } }),
  });
  const file = [
    entry('a', null),
    entry('b', 'a'),
    entry('side', 'a'),
    entry('c', 'b'),
    entry('model', 'c', 'model_change'),
    entry('name', 'model', 'session_info'),
  ];

  it.each([
    ['the newest message of the branch', 'c', false],
    ['the last entry', 'model', false],
    ['the end of another branch', 'side', false],
    ['an older message', 'b', true],
    ['one that is not loaded', 'gone', true],
    ['nothing', '', false],
  ])('%s', (_name, leafId, want) => {
    const model = new SessionDataModel({ entries: file, header: {}, leafId });
    expect(model.endsAtOlderMessage()).toBe(want);
  });

  it.each([
    ['the newest message, with a title and a model change after it', 'c', 'name', false],
    ['the newest message', 'c', 'c', false],
    ['an older message', 'b', 'name', true],
    ['a message that is not loaded', 'gone', 'name', true],
    ['no message', null, 'name', false],
  ])('a link to %s', (_name, urlTargetId, leafId, want) => {
    const model = new SessionDataModel({ entries: file, header: {}, leafId, urlTargetId });
    expect(model.isLinkedToOlderMessage()).toBe(want);
  });

  it('entries that the chat does not show are no newer message', () => {
    const hidden = [
      { ...entry('system', 'c'), message: { role: 'system', content: 'x' } },
      { ...entry('note', 'system', 'custom_message'), display: false },
    ];
    const entries = [...file.slice(0, 4), ...hidden];
    const at = (extra) => new SessionDataModel({ entries, header: {}, leafId: 'note', ...extra });
    expect(at({ leafId: 'c' }).endsAtOlderMessage()).toBe(false);
    expect(at({ urlTargetId: 'c' }).isLinkedToOlderMessage()).toBe(false);
    entries.push({ ...entry('shown', 'note', 'custom_message'), display: true });
    expect(at({ leafId: 'c' }).endsAtOlderMessage()).toBe(true);
  });
});
