import { beforeEach, describe, expect, it } from 'vitest';
import {
  fileTree,
  isInDiff,
  listChanges,
  listDiffFiles,
  loadSeen,
  saveSeen,
} from './diff-files.js';

const diffOf = (name, { added = 1, removed = 0, ...more } = {}) => ({
  name,
  type: 'change',
  hunks: [{ additionLines: added, deletionLines: removed, hunkSpecs: '@@ -1 +1 @@' }],
  additionLines: ['x\n'],
  deletionLines: [],
  ...more,
});
const paths = (files) => files.map((file) => file.path);

describe('listDiffFiles', () => {
  it('puts source first, then tests, documents, generated and deleted files', () => {
    const files = listDiffFiles([
      diffOf('src/old.js', { type: 'deleted' }),
      diffOf('package-lock.json'),
      diffOf('README.md'),
      diffOf('src/trails.test.js'),
      diffOf('src/trails.js'),
      diffOf('app.js'),
      diffOf('lib/geo.js'),
    ]);
    expect(paths(files)).toEqual([
      'lib/geo.js',
      'src/trails.js',
      'app.js',
      'src/trails.test.js',
      'README.md',
      'package-lock.json',
      'src/old.js',
    ]);
    expect(paths(files.filter((file) => file.isLessImportant))).toEqual(paths(files).slice(3));
  });

  it.each([
    'internal/git/git_test.go',
    'tests/install.sh',
    'test_app.py',
    'e2e/a.ts',
    'docs/a.png',
    'go.sum',
    'Cargo.lock',
    'web/dist/app.js',
    'app.min.js',
  ])('calls %s less important', (name) => {
    const files = listDiffFiles([diffOf('main.go'), diffOf(name)]);
    expect(files.find((file) => file.path === name).isLessImportant).toBe(true);
  });

  it.each(['requirements.txt', 'src/latest.js', 'src/contest/a.js', 'locksmith.js', 'map.js'])(
    'keeps %s among the important files',
    (name) => {
      const files = listDiffFiles([diffOf('main.go'), diffOf(name)]);
      expect(files.every((file) => !file.isLessImportant)).toBe(true);
    },
  );

  it('calls nothing less important when only documents changed', () => {
    const files = listDiffFiles([diffOf('README.md'), diffOf('docs/a.md')]);
    expect(files.some((file) => file.isLessImportant)).toBe(false);
  });

  it('splits the path and adds up the lines', () => {
    const [file] = listDiffFiles([
      diffOf('src/lib/a.js', {
        hunks: [
          { additionLines: 2, deletionLines: 1 },
          { additionLines: 3, deletionLines: 0 },
        ],
      }),
    ]);
    expect(file).toMatchObject({ name: 'a.js', folder: 'src/lib/', added: 5, removed: 1 });
  });

  it('has a new fingerprint when the diff of the file changes, and only then', () => {
    const print = (more) => listDiffFiles([diffOf('a.js', more)])[0].fingerprint;
    expect(print()).toBe(print());
    expect(print({ additionLines: ['y\n'] })).not.toBe(print());
    expect(print({ type: 'new' })).not.toBe(print());
    // A binary file has no lines, only the id of its content.
    const binary = (newObjectId) => print({ hunks: [], additionLines: [], newObjectId });
    expect(binary('aaa')).not.toBe(binary('bbb'));
  });
});

describe('fileTree', () => {
  const treeOf = (...names) =>
    fileTree(listDiffFiles(names.map((name) => diffOf(name)))).map(
      ({ label, file, depth }) => `${' '.repeat(depth)}${label ?? file.name}`,
    );

  it('lists folders before files and joins folders that hold only one folder', () => {
    expect(treeOf('run.sh', 'src/list.js', 'src/ui/filters/Trail.svelte', 'src/api.js')).toEqual([
      'src',
      ' ui/filters',
      '  Trail.svelte',
      ' api.js',
      ' list.js',
      'run.sh',
    ]);
  });

  it('has the files in the order in which the window goes through them', () => {
    const files = listDiffFiles(['b/x/1.js', 'b/2.js', 'a.js', 'b/x/y/3.js'].map((n) => diffOf(n)));
    expect(fileTree(files).flatMap(({ file }) => file?.path ?? [])).toEqual(paths(files));
  });
});

describe('listChanges', () => {
  const hunk = (deletionStart, additionStart, hunkContent) => ({
    deletionStart,
    additionStart,
    deletionCount: hunkContent.reduce((n, p) => n + (p.lines ?? p.deletions), 0),
    additionCount: hunkContent.reduce((n, p) => n + (p.lines ?? p.additions), 0),
    hunkContent,
  });
  const diff = {
    hunks: [
      hunk(1, 1, [
        { type: 'context', lines: 3 },
        { type: 'change', deletions: 2, additions: 4 },
        { type: 'context', lines: 1 },
        { type: 'change', deletions: 1, additions: 0 },
      ]),
      hunk(20, 21, [{ type: 'change', deletions: 0, additions: 2 }]),
    ],
  };

  it('finds each change, also several in one hunk', () => {
    expect(listChanges(diff)).toEqual([
      { oldStart: 4, oldEnd: 6, newStart: 4, newEnd: 8 },
      { oldStart: 7, oldEnd: 8, newStart: 9, newEnd: 9 },
      { oldStart: 20, oldEnd: 20, newStart: 21, newEnd: 23 },
    ]);
  });

  it('knows which commented lines are still in the diff', () => {
    expect(isInDiff(diff, { side: 'new', endLine: 8 })).toBe(true);
    expect(isInDiff(diff, { side: 'new', endLine: 9 })).toBe(false);
    expect(isInDiff(diff, { side: 'old', endLine: 7 })).toBe(true);
    expect(isInDiff(diff, { side: 'old', endLine: 20 })).toBe(false);
  });
});

describe('seen files', () => {
  beforeEach(() => localStorage.clear());

  it('are kept per session and machine', () => {
    saveSeen('s.jsonl', 'mini', { 'a.js': 'f1' });
    expect(loadSeen('s.jsonl', 'mini')).toEqual({ 'a.js': 'f1' });
    expect(loadSeen('s.jsonl', '')).toEqual({});
    expect(loadSeen('other.jsonl', 'mini')).toEqual({});
  });

  it('forgets the sessions that were reviewed longest ago', () => {
    for (let i = 0; i < 31; i++) saveSeen(`s${i}.jsonl`, '', { 'a.js': 'f' });
    expect(loadSeen('s0.jsonl', '')).toEqual({});
    expect(loadSeen('s1.jsonl', '')).toEqual({ 'a.js': 'f' });
    expect(loadSeen('s30.jsonl', '')).toEqual({ 'a.js': 'f' });
  });
});
