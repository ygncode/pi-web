import { expect, it } from 'vitest';
import { arrowKey, withModifiers } from './terminal-keys.js';

it.each([
  ['c', { ctrl: true }, '\x03'],
  ['C', { ctrl: true }, '\x03'],
  ['[', { ctrl: true }, '\x1b'],
  [' ', { ctrl: true }, '\x00'],
  ['1', { ctrl: true }, '1'],
  ['b', { alt: true }, '\x1bb'],
  ['c', { ctrl: true, alt: true }, '\x1b\x03'],
  ['c', {}, 'c'],
  ['pasted text', { ctrl: true }, 'pasted text'],
])('%j with %j sends %j', (data, modifiers, sent) => {
  expect(withModifiers(data, modifiers)).toBe(sent);
});

it('sends arrows the way the program asked for', () => {
  expect(arrowKey('up')).toBe('\x1b[A');
  expect(arrowKey('up', { applicationMode: true })).toBe('\x1bOA');
  expect(arrowKey('left', { ctrl: true, applicationMode: true })).toBe('\x1b[1;5D');
  expect(arrowKey('right', { alt: true })).toBe('\x1b[1;3C');
});
