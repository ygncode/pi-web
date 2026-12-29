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
    code: '-11: old\n-12: common\n-40: old second hunk',
  });
  expect(diffExcerpt(diff, { start: 11, endSide: 'additions' })).toEqual({ code: '+11: new' });
  expect(diffExcerpt(diff, { start: 14 })).toBeNull();
});

it('explains the entire patch, not generated context from another file', () => {
  const { code } = diffExcerpt(diff);
  expect(code).toContain('-11: old');
  expect(code).toContain('+40: new second hunk');
});

it('blocks sensitive new or old paths and oversized excerpts', () => {
  expect(diffExcerpt({ ...diff, name: 'db/.ENV.local' })).toBeNull();
  expect(diffExcerpt({ ...diff, prevName: 'private.pem' })).toBeNull();
  expect(diffExcerpt({ ...diff, additionLines: ['漢'.repeat(9000)] })).toEqual({ tooLarge: true });
});
