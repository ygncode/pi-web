import { expect, it } from 'vitest';
import { stepImages, stepSections } from './step-sections.js';

const sectionsOf = (name, args, text, { status = 'done', details } = {}) =>
  stepSections({
    status,
    call: { name, arguments: args },
    result: text === undefined ? undefined : { content: [{ type: 'text', text }], details },
  }).map(({ name: label, text: shown, language }) => [label, shown, language]);

it('shows the command and its output', () => {
  expect(sectionsOf('bash', { command: 'ls\npwd' }, '\n  a\nb\n')).toEqual([
    ['Command', 'ls\npwd', 'bash'],
    ['Output', '  a\nb', undefined],
  ]);
  expect(sectionsOf('bash', { command: 'ls' })).toHaveLength(1);
});

it('shows a powershell command in its language', () => {
  expect(sectionsOf('powershell', { command: 'Get-Date' })).toEqual([
    ['Command', 'Get-Date', 'powershell'],
  ]);
});

it('shows files in their language, and errors as plain output', () => {
  expect(sectionsOf('read', { path: 'a.js' }, 'let a')).toEqual([
    ['Output', 'let a', 'javascript'],
  ]);
  expect(sectionsOf('read', { path: 'a.js' }, 'ENOENT', { status: 'failed' })).toEqual([
    ['Output', 'ENOENT', undefined],
  ]);
  expect(sectionsOf('write', { path: 'a.py', content: 'x = 1' }, 'Wrote it')).toEqual([
    ['Content', 'x = 1', 'python'],
  ]);
});

it('shows the changes of an edit, or what was asked for when it failed', () => {
  const args = { path: 'a.js', edits: [] };
  const details = { diff: '-1 a\n+1 b' };
  expect(sectionsOf('edit', args, 'ok', { details })).toEqual([
    ['Changes', details.diff, undefined],
  ]);
  const failed = sectionsOf('edit', args, 'No match', { status: 'failed' });
  expect(failed.map(([label]) => label)).toEqual(['Input', 'Output']);
});

it('shows the arguments of a tool it does not know', () => {
  expect(sectionsOf('web_fetch', { url: 'x' }, 'page')).toEqual([
    ['Input', '{\n  "url": "x"\n}', 'json'],
    ['Output', 'page', undefined],
  ]);
  expect(sectionsOf('toString', {}, 'x')).toEqual([['Output', 'x', undefined]]);
});

it('finds images in the result of any tool', () => {
  const image = { type: 'image', data: 'x' };
  expect(stepImages({ result: { content: [{ type: 'text', text: '' }, image] } })).toEqual([image]);
  expect(stepImages({})).toEqual([]);
});
