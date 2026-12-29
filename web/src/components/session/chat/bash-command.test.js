import { describe, expect, it } from 'vitest';
import { parseBashCommand } from './bash-command.js';

describe('parseBashCommand', () => {
  it.each([
    ['!git status', { command: 'git status', excludeFromContext: false }],
    ['  ! git status \n', { command: 'git status', excludeFromContext: false }],
    ['!!cat .env', { command: 'cat .env', excludeFromContext: true }],
    ['!cd web\nnpm test', { command: 'cd web\nnpm test', excludeFromContext: false }],
    ['!', null],
    ['!!', null],
    ['hello !ls', null],
    ['> quote\n\n!ls', null],
    ['', null],
    [undefined, null],
  ])('%j', (typed, want) => {
    expect(parseBashCommand(typed)).toEqual(want);
  });
});
