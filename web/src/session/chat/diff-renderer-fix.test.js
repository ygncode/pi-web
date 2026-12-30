import { expect, it } from 'vitest';
import { FileDiff } from '@pierre/diffs';
import { hasRowBelow, keepRowsBelowLastLine } from './diff-renderer-fix.js';

const line = '<div data-line-index="0,0"></div>';
const comment = '<div data-line-annotation="0,1"></div>';
const fold = '<div data-separator="line-info-basic"></div>';
const space = '<div data-content-buffer data-buffer-size="2"></div>';
const rows = (...html) => {
  const content = document.createElement('div');
  content.innerHTML = html.join('');
  return content;
};

it.each([
  ['a comment below the last line that stays', [line, line, comment, line], 2, true],
  ['the last fold', [line, line, fold], 2, true],
  ['a comment further down', [line, line, line, comment], 2, false],
  ['a comment further up', [line, comment, line, line], 2, false],
  ['a comment after empty space', [space, comment, line], 2, true],
  ['only lines', [line, line, line], 2, false],
])('finds %s', (_, html, count, expected) => {
  expect(hasRowBelow(rows(...html), count)).toBe(expected);
});

it('has nothing to find in a column that is not there', () => {
  expect(hasRowBelow(undefined, 2)).toBe(false);
});

it('the renderer still has the method that is changed, and is changed only once', () => {
  const original = FileDiff.prototype.applyPartialRender;
  expect(original).toBeTypeOf('function');
  keepRowsBelowLastLine({ FileDiff });
  const changed = FileDiff.prototype.applyPartialRender;
  expect(changed).not.toBe(original);
  keepRowsBelowLastLine({ FileDiff });
  expect(FileDiff.prototype.applyPartialRender).toBe(changed);
  FileDiff.prototype.applyPartialRender = original;
});
