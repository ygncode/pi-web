import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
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

it('keeps the stand-in for a file with sign-in data', () => {
  const patch = `${header('b.js')}@@ -0,0 +1 @@\n+[file with sign-in data, not shown]\n`;
  const diff = whole(patch, patch);
  expect(diff.additionLines).toEqual(['[file with sign-in data, not shown]\n']);
  expect(diff.deletionLines).toEqual([]);
  expect(diffExcerpt(diff)).toBeNull();
  // The file became private after the window was opened.
  expect(whole(patch, short('b.js'))).toBeNull();
});

describe('a file that is edited after the window was opened', () => {
  let dir;
  let patch;
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' });
  const write = (text) => writeFileSync(join(dir, 'b.js'), text.join('\n') + '\n');
  const opened = lines(1, 60);
  opened[9] = 'TEN';
  opened[39] = 'FORTY';

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'pi-web-unfold-'));
    git('init', '-q');
    write(lines(1, 60));
    git('add', '.');
    git('-c', 'user.name=T', '-c', 'user.email=t@t.t', 'commit', '-qm', 'start');
    write(opened);
    patch = git('diff', 'HEAD');
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const unfoldAfter = (edit) => {
    const text = [...opened];
    edit(text);
    write(text);
    return whole(git('diff', '--unified=100000', 'HEAD'), patch);
  };

  // With diff.context=0 in git's settings. The renderer counts one line wrong there,
  // so that unfolded lines would not fit.
  it('refuses a change without old lines and without lines around it', () => {
    const text = [...lines(1, 20), 'NEW', ...lines(21, 60)];
    write(text);
    const diff = whole(git('diff', '--unified=100000', 'HEAD'), git('diff', '--unified=0', 'HEAD'));
    expect(diff).toBeNull();
  });

  it('unfolds when nothing was edited', () => {
    expect(unfoldAfter(() => {}).additionLines).toHaveLength(60);
  });

  it.each([
    ['a line before the first change', (text) => (text[1] = 'LATER')],
    ['a line between the changes', (text) => (text[24] = 'LATER')],
    ['a line after the last change', (text) => (text[54] = 'LATER')],
    ['a new line between the changes', (text) => text.splice(24, 0, 'LATER')],
    ['a new line at the end', (text) => text.push('LATER')],
    ['a removed line after the last change', (text) => text.splice(54, 1)],
    ['a removed last line', (text) => text.pop()],
    ['a line that is shown', (text) => (text[10] = 'LATER')],
    ['a change that was undone', (text) => (text[39] = 'line 40')],
  ])('refuses: %s', (_, edit) => {
    expect(unfoldAfter(edit)).toBeNull();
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
