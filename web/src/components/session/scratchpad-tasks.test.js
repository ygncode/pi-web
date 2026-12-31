import { describe, expect, it } from 'vitest';
import { marked } from 'marked';
import { taskToggle } from './scratchpad-tasks.js';

const render = (text) => marked.parse(text);
const toggled = (text, index) => {
  const change = taskToggle(text, index, render);
  return change && text.slice(0, change.at) + change.mark + text.slice(change.at + 1);
};

describe('taskToggle', () => {
  it.each([
    ['ticks', '- [ ] a\n- [ ] b', 1, '- [ ] a\n- [x] b'],
    ['unticks', '* [X] a\n* [x] b', 0, '* [ ] a\n* [x] b'],
    ['numbered and nested', '1. [ ] a\n   - [ ] b\n2. [ ] c', 1, '1. [ ] a\n   - [x] b\n2. [ ] c'],
    ['in a quote', '> - [ ] a', 0, '> - [x] a'],
    ['two of the same', '- [ ] a\n\ntext\n\n- [ ] a', 1, '- [ ] a\n\ntext\n\n- [x] a'],
    ['after code', '```\n- [ ] a\n```\n\n- [ ] a', 0, '```\n- [ ] a\n```\n\n- [x] a'],
    ['after a box in a line', 'see - [ ] this\n\n- [ ] a', 0, 'see - [ ] this\n\n- [x] a'],
    ['next to a link', '- [ ] [x](y) - [ ] z\n- [ ] b', 1, '- [ ] [x](y) - [ ] z\n- [x] b'],
  ])('%s', (_, text, index, expected) => {
    expect(toggled(text, index)).toBe(expected);
  });

  it('gives up when it finds no place for the box', () => {
    const html = '<input disabled="" type="checkbox">';
    expect(taskToggle('- [ ] a', 0, () => html)).toBeNull();
  });
});
