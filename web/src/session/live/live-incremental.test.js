import { describe, expect, it } from 'vitest';
import {
  incrementalUrl,
  liveCursor,
  mergeIncrementalUpdate,
  planIncrementalUpdate,
} from './live-incremental.js';

const e = (id) => ({ type: 'message', id, parentId: null });
const stub = (id) => ({ ...e(id), stub: true });

describe('liveCursor', () => {
  it.each([
    [
      'full load',
      { entries: [e('a'), e('b')], from: 0, total: 2, hash: 'h' },
      { end: 2, hash: 'h' },
    ],
    ['tail load', { entries: [e('c')], from: 4, total: 5, hash: 'h' }, { end: 5, hash: 'h' }],
    ['empty file', { entries: [], from: 0, total: 0, hash: 'h0' }, { end: 0, hash: 'h0' }],
    ['no hash (old server)', { entries: [e('a')], from: 0, total: 1, hash: '' }, null],
    ['hash not a string', { entries: [e('a')], from: 0, total: 1, hash: 5 }, null],
    ['loaded short of total', { entries: [e('a')], from: 0, total: 2, hash: 'h' }, null],
    ['loaded past total', { entries: [e('a'), e('b')], from: 1, total: 2, hash: 'h' }, null],
    ['negative from', { entries: [e('a')], from: -1, total: 0, hash: 'h' }, null],
    ['non-integer from', { entries: [e('a')], from: 0.5, total: 1.5, hash: 'h' }, null],
    ['entries missing', { from: 0, total: 0, hash: 'h' }, null],
    ['nothing', undefined, null],
  ])('%s', (_name, loaded, want) => {
    expect(liveCursor(loaded)).toEqual(want);
  });
});

describe('incrementalUrl', () => {
  it('encodes the id and hash and asks for the outline only when held', () => {
    expect(incrementalUrl('a b.jsonl', { end: 7, hash: 'x/y' }, { machineId: '' })).toBe(
      '/api/session?id=a%20b.jsonl&since=7&hash=x%2Fy&images=later',
    );
    expect(incrementalUrl('s', { end: 0, hash: 'h' }, { machineId: '', withOutline: true })).toBe(
      '/api/session?id=s&since=0&hash=h&outline=1&images=later',
    );
  });
});

describe('planIncrementalUpdate', () => {
  const cursor = { end: 3, hash: 'h3' };
  const ok = (extra = {}) => ({ entries: [e('d')], total: 4, from: 3, hash: 'h4', ...extra });

  it.each([
    ['append one', ok(), true, ''],
    ['append many', ok({ entries: [e('d'), e('e'), e('f')], total: 6 }), true, ''],
    ['empty window', ok({ entries: [], total: 3, hash: 'h3' }), true, ''],
    [
      'duplicate ids in window are kept for the model to resolve',
      ok({ entries: [e('d'), e('d')], total: 5 }),
      true,
      '',
    ],
    ['server reset', { reset: true, total: 4, from: 3 }, false, 'reset'],
    ['null body', null, false, 'malformed'],
    ['string body', 'oops', false, 'malformed'],
    ['entries not an array', ok({ entries: {} }), false, 'malformed'],
    ['entry not an object', ok({ entries: [null] }), false, 'malformed'],
    ['total missing', ok({ total: undefined }), false, 'malformed'],
    ['from missing', ok({ from: undefined }), false, 'malformed'],
    ['hash missing', ok({ hash: undefined }), false, 'malformed'],
    ['hash empty', ok({ hash: '' }), false, 'malformed'],
    ['file shrank', ok({ entries: [], total: 2, from: 2 }), false, 'shrank'],
    [
      'window starts early (overlap)',
      ok({ entries: [e('c'), e('d')], from: 2 }),
      false,
      'misaligned',
    ],
    ['window starts late (gap)', ok({ entries: [], from: 4, total: 4 }), false, 'misaligned'],
    ['window stops short of total', ok({ total: 5 }), false, 'incomplete'],
    ['window overruns total', ok({ entries: [e('d'), e('e')] }), false, 'incomplete'],
  ])('%s', (_name, data, wantOk, reason) => {
    const plan = planIncrementalUpdate({ cursor, data });
    expect(plan.ok).toBe(wantOk);
    if (!wantOk) expect(plan.reason).toBe(reason);
  });

  it('refuses without a cursor', () => {
    expect(planIncrementalUpdate({ cursor: null, data: ok() })).toEqual({
      ok: false,
      reason: 'no-cursor',
    });
  });

  it('needs one outline stub per window entry when the page holds an outline', () => {
    const plan = (outline) =>
      planIncrementalUpdate({ cursor, data: ok({ outline }), withOutline: true });
    expect(plan([stub('d')]).ok).toBe(true);
    expect(plan([stub('d')]).windowOutline).toEqual([stub('d')]);
    expect(plan(undefined)).toMatchObject({ ok: false, reason: 'malformed' });
    expect(plan([])).toMatchObject({ ok: false, reason: 'malformed' });
    expect(plan([stub('d'), stub('e')])).toMatchObject({ ok: false, reason: 'malformed' });
  });
});

describe('mergeIncrementalUpdate', () => {
  const plan = (window, outline = null, total = 3 + window.length) => ({
    ok: true,
    window,
    windowOutline: outline,
    total,
    hash: `h${total}`,
  });

  it('appends the window after the loaded entries and moves the end', () => {
    const loaded = { entries: [e('a'), e('b'), e('c')], from: 0, outline: null };
    expect(mergeIncrementalUpdate(loaded, plan([e('d'), e('e')]))).toEqual({
      entries: [e('a'), e('b'), e('c'), e('d'), e('e')],
      outline: null,
      from: 0,
      total: 5,
      hash: 'h5',
    });
  });

  it('keeps a tail-only load tail-only and grows its outline', () => {
    const loaded = { entries: [e('c')], from: 2, outline: [stub('a'), stub('b'), stub('c')] };
    expect(mergeIncrementalUpdate(loaded, plan([e('d')], [stub('d')]))).toEqual({
      entries: [e('c'), e('d')],
      outline: [stub('a'), stub('b'), stub('c'), stub('d')],
      from: 2,
      total: 4,
      hash: 'h4',
    });
  });

  it('an empty window changes nothing but the fingerprint fields', () => {
    const loaded = { entries: [e('a')], from: 0, outline: null };
    expect(mergeIncrementalUpdate(loaded, plan([], null, 1))).toEqual({
      entries: [e('a')],
      outline: null,
      from: 0,
      total: 1,
      hash: 'h1',
    });
  });

  it('does not mutate its inputs', () => {
    const loaded = { entries: [e('a')], from: 0, outline: [stub('a')] };
    const before = structuredClone(loaded);
    mergeIncrementalUpdate(loaded, plan([e('b')], [stub('b')], 2));
    expect(loaded).toEqual(before);
  });
});
