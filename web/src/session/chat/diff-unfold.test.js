import { describe, expect, it } from 'vitest';
import { parsePatchFiles, processFile } from '@pierre/diffs';
import { diffExcerpt } from './diff-explain.js';
import { canHaveMoreLines, withAllLines } from './diff-unfold.js';

const lines = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => `line ${from + i}`);
const header = (name) => `diff --git a/${name} b/${name}\n--- a/${name}\n+++ b/${name}\n`;
const same = (from, to) =>
  lines(from, to)
    .map((line) => ` ${line}\n`)
    .join('');

// Line 10 changed, and one line was added after line 40, in a file of 60 lines.
const short = (name) =>
  `${header(name)}@@ -7,7 +7,7 @@\n${same(7, 9)}-line 10\n+changed\n${same(11, 13)}` +
  `@@ -38,6 +38,7 @@\n${same(38, 40)}+added\n${same(41, 43)}`;
const long = (name) =>
  `${header(name)}@@ -1,60 +1,61 @@\n${same(1, 9)}-line 10\n+changed\n${same(11, 40)}+added\n${same(41, 60)}`;

const renderer = { parsePatchFiles, processFile };
const partOf = (patch, name) =>
  parsePatchFiles(patch)
    .flatMap(({ files }) => files)
    .findLast((file) => file.name === name);
const whole = (wholePatch, patch = short('b.js')) =>
  withAllLines(renderer, { part: partOf(patch, 'b.js'), patch, wholePatch });

describe('withAllLines', () => {
  it('keeps the changes and adds the lines around them', () => {
    const patch = short('a.js') + short('b.js');
    const part = partOf(patch, 'b.js');
    const diff = whole(long('b.js'), patch);
    expect(diff.name).toBe('b.js');
    expect(diff.isPartial).toBe(false);
    expect(diff.hunks.map((hunk) => hunk.hunkSpecs)).toEqual(part.hunks.map((h) => h.hunkSpecs));
    expect(diff.hunks.map((hunk) => hunk.collapsedBefore)).toEqual([6, 24]);
    expect(diff.additionLines).toHaveLength(61);
    expect(diff.deletionLines).toHaveLength(60);
  });

  it.each([
    ['the file changed meanwhile', long('b.js').replace('+changed', '+changed again')],
    ['an older pi-web answers with the short diff', short('b.js')],
    ['the file is not in the answer', long('other.js')],
    ['the answer is empty', ''],
  ])('refuses when %s', (_, wholePatch) => {
    expect(whole(wholePatch)).toBeNull();
  });
});

it('new, deleted and only renamed files have no other lines', () => {
  const hunks = [{}];
  expect(canHaveMoreLines({ type: 'change', hunks })).toBe(true);
  expect(canHaveMoreLines({ type: 'rename-changed', hunks })).toBe(true);
  for (const type of ['new', 'deleted']) expect(canHaveMoreLines({ type, hunks })).toBe(false);
  expect(canHaveMoreLines({ type: 'rename-pure', hunks: [] })).toBe(false);
});

it('Explain can use unfolded lines, before, between and after the changes', () => {
  const diff = whole(long('b.js'));
  const code = (start, end, side = 'additions') =>
    diffExcerpt(diff, { start, end, side, endSide: side })?.code;
  expect(code(2, 3)).toBe(' 2: line 2\n 3: line 3');
  expect(code(13, 14)).toBe(' 13: line 13\n 14: line 14');
  expect(code(41, 42)).toBe('+41: added\n 42: line 41');
  expect(code(60, 61)).toBe(' 60: line 59\n 61: line 60');
  expect(code(60, 60, 'deletions')).toBe(' 60: line 60');
});
