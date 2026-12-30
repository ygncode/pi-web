import { expect, it } from 'vitest';
import { parsePatchFiles } from '@pierre/diffs';
import { diffExcerpt } from './diff-explain.js';

const [diff] = parsePatchFiles(`diff --git a/trails.js b/trails.js
--- a/trails.js
+++ b/trails.js
@@ -10,3 +10,3 @@
 keep this
-old
+new
 common
@@ -40 +40 @@
-old second hunk
+new second hunk
`)[0].files;

it('extracts only the requested side and line numbers across separated hunks', () => {
  expect(diffExcerpt(diff, { start: 11, end: 40, side: 'deletions' })).toEqual({
    code: '-11: old\n 12: common\n-40: old second hunk',
  });
  expect(diffExcerpt(diff, { start: 11, endSide: 'additions' })).toEqual({ code: '+11: new' });
  expect(diffExcerpt(diff, { start: 14 })).toBeNull();
});

it('explains the entire patch, not generated context from another file', () => {
  expect(diffExcerpt(diff)).toEqual({
    code: ' 10: keep this\n-11: old\n+11: new\n 12: common\n-40: old second hunk\n+40: new second hunk',
  });
});

it('does not count long context twice, and marks context correctly after shifted lines', () => {
  const line = 'long context'.repeat(11);
  const [file] = parsePatchFiles(`diff --git a/file b/file
--- a/file
+++ b/file
@@ -1,100 +1,101 @@
+new first line
${` ${line}\n`.repeat(100)}`)[0].files;
  const { code } = diffExcerpt(file);
  expect(code.split('\n')).toHaveLength(101);
  expect(code).toContain(` 1/2: ${line}`);
  expect(code).toContain(` 100/101: ${line}`);
  expect(diffExcerpt(file, { start: 100, side: 'deletions' })).toEqual({ code: ` 100: ${line}` });
  expect(diffExcerpt(file, { start: 101, side: 'additions' })).toEqual({ code: ` 101: ${line}` });
});

it('counts UTF-8 bytes in the excerpt limit', () => {
  expect(diffExcerpt({ ...diff, additionLines: ['漢'.repeat(9000)] })).toEqual({ tooLarge: true });
});

it('has nothing to explain when the server does not show the content', () => {
  for (const text of ['file too large to display', 'file with sign-in data, not shown']) {
    const [file] = parsePatchFiles(`diff --git a/env b/env
--- a/env
+++ b/env
@@ -0,0 +1 @@
+[${text}]
`)[0].files;
    expect(file.name).toBe('env');
    expect(diffExcerpt(file)).toBeNull();
  }
});
