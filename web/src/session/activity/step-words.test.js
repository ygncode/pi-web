import { afterEach, describe, expect, it } from 'vitest';
import { LOCALE_KEY, resetI18n } from '../../shared/i18n.js';
import { Search, Terminal } from '../../shared/icons.js';
import {
  currentStep,
  formatDuration,
  formatElapsed,
  imagesText,
  runIcon,
  runSummary,
  stepFailure,
  stepIcon,
  stepPreview,
  stepTitle,
} from './step-words.js';

const step = (name, args = {}, { output = '', status = 'done' } = {}) => ({
  kind: 'call',
  status,
  call: { name, arguments: args },
  result: { content: [{ type: 'text', text: output }] },
});
const thought = { kind: 'thought', status: 'done', text: '**Checking** the login\nmore' };
const bash = (command = 'npm test', options) => step('bash', { command }, options);
const line = (...steps) => Object.values(runSummary({ steps })).filter(Boolean).join(' · ');
const titleOf = (each) => {
  const { before, object, after } = stepTitle(each);
  return before + object + after;
};

afterEach(() => {
  localStorage.clear();
  resetI18n();
});

describe('images', () => {
  const image = { type: 'image', data: 'AAAA', mimeType: 'image/png' };
  const withImages = (count) => ({
    ...step('read'),
    result: { content: [{ type: 'text', text: 'Read image file' }, ...Array(count).fill(image)] },
  });

  it('counts those of all steps', () => {
    expect(imagesText([thought, withImages(1), bash()])).toBe('1 image');
    expect(imagesText([withImages(1), withImages(2)])).toBe('3 images');
  });

  it('says nothing without any, or without a result', () => {
    const running = { ...step('read', { path: 'a.png' }), result: undefined, status: 'running' };
    expect(imagesText([thought, bash(), running])).toBe('');
  });

  it('leaves the summary as it is', () => {
    expect(line(withImages(2))).toBe('Read 1 file · 1 step');
  });
});

describe('summary', () => {
  it('counts per tool in order of first use', () => {
    const steps = [
      thought,
      bash(),
      step('read', { path: '/a' }),
      bash(),
      step('read', { path: '/b' }),
      bash('x', { status: 'failed' }),
    ];
    expect(line(...steps)).toBe('Ran 3 commands, read 2 files · 6 steps · 1 failed');
  });

  it('uses the singular', () => {
    expect(line(bash())).toBe('Ran 1 command · 1 step');
  });

  it('counts a file once, however often it was edited', () => {
    const edit = step('edit', { path: '/a' });
    expect(line(edit, edit, edit)).toBe('Edited 1 file · 3 steps');
  });

  it('names a tool it does not know', () => {
    const fetchPage = step('web_fetch');
    expect(line(fetchPage)).toBe('Used web_fetch · 1 step');
    expect(line(fetchPage, fetchPage, fetchPage)).toBe('Used web_fetch 3 times · 3 steps');
    expect(line(step('constructor'))).toBe('Used constructor · 1 step');
  });

  it('says "Thought" for a run without calls', () => {
    expect(line(thought)).toBe('Thought');
    expect(line(thought, thought)).toBe('Thought · 2 steps');
  });

  it('counts interrupted calls as failed, cancelled ones not', () => {
    expect(line(bash('a', { status: 'interrupted' }), bash('b', { status: 'cancelled' }))).toBe(
      'Ran 2 commands · 2 steps · 1 failed',
    );
  });

  it('does not capitalize a tool name that starts the line', () => {
    const strings = { 'activity.toolUsesOne': '{tool} used' };
    localStorage.setItem(
      'pi-web:v1:custom-languages',
      JSON.stringify([{ code: 'xx', label: 'xx', strings }]),
    );
    localStorage.setItem(LOCALE_KEY, 'xx');
    resetI18n();
    expect(runSummary({ steps: [step('web_fetch')] }).work).toBe('web_fetch used');
  });
});

describe('steps', () => {
  it('words a command by its first line, running and done', () => {
    expect(titleOf(bash('\nnpm test\necho'))).toBe('Ran npm test');
    expect(titleOf(bash('npm test', { status: 'running' }))).toBe('Running npm test');
    expect(titleOf(step('bash', {}))).toBe('Ran a command');
    expect(titleOf(step('bash', { command: 7 }))).toBe('Ran a command');
  });

  it.each([
    ['rg -n x', true],
    ['git grep x', true],
    ['find . -name x', true],
    ['find . -name x -delete', false],
    ['find . -exec rm {} +', false],
    ['findmnt x', false],
    ['cat x | grep y', false],
  ])('%s is a search: %s', (command, isSearch) => {
    expect(titleOf(bash(command))).toBe(`${isSearch ? 'Searched' : 'Ran'} ${command}`);
    expect(stepIcon(bash(command))).toBe(isSearch ? Search : Terminal);
  });

  it('words powershell like bash', () => {
    const failed = { output: 'no\n\nCommand exited with code 3', status: 'failed' };
    const list = step('powershell', { command: 'Get-ChildItem' }, failed);
    expect(titleOf(list)).toBe('Ran Get-ChildItem');
    expect(stepFailure(list)).toBe('exit 3');
    expect(line(list)).toBe('Ran 1 command · 1 step · 1 failed');
  });

  it('names a file and previews its path', () => {
    const edit = step('edit', { path: '/home/me/app/auth.js' });
    expect(titleOf(edit)).toBe('Edited auth.js');
    expect(stepPreview(edit)).toBe('~/app/auth.js');
    expect(titleOf(step('read', { file_path: 'a/b.md' }))).toBe('Read b.md');
  });

  it('previews the last line of a success and the first of a failure', () => {
    const output = '\nfirst\nlast\n\n';
    expect(stepPreview(bash('x', { output }))).toBe('last');
    expect(stepPreview(bash('x', { output, status: 'failed' }))).toBe('first');
    const silent = 'Command exited with code 1';
    expect(stepPreview(bash('x', { output: silent, status: 'failed' }))).toBe('');
    expect(stepPreview(thought)).toBe('Checking the login');
  });

  it('leaves terminal codes out of a preview', () => {
    const output = '\x1b]0;title\x07\x1b[1;32m✓ 12 passed\x1b[0m\x1b[K';
    expect(stepPreview(bash('x', { output }))).toBe('✓ 12 passed');
    expect(stepPreview(bash('x', { output: 'a[0] [32m' }))).toBe('a[0] [32m');
  });

  it.each([
    [{}, 'a.js'],
    [{ limit: null, offset: null }, 'a.js'],
    [{ offset: 5, limit: null }, 'a.js:5'],
    [{ limit: 20 }, 'a.js:1-20'],
    [{ offset: 0, limit: 20 }, 'a.js:1-20'],
    [{ offset: 0 }, 'a.js'],
    [{ offset: 5, limit: 20 }, 'a.js:5-24'],
  ])('previews a read with %o as %s', (range, preview) => {
    expect(stepPreview(step('read', { path: 'a.js', ...range }))).toBe(preview);
  });

  it('says how a step failed', () => {
    const failed = (output) => stepFailure(bash('x', { output, status: 'failed' }));
    expect(failed('no\n\nCommand exited with code 127')).toBe('exit 127');
    expect(failed('no\n\nCommand timed out after 30 seconds')).toBe('timed out');
    expect(failed('Command exited with code 1\nbut went on')).toBe('failed');
    expect(stepFailure(bash('x', { status: 'cancelled' }))).toBe('cancelled');
    expect(stepFailure(bash('x', { status: 'interrupted' }))).toBe('interrupted');
    expect(stepFailure(bash('x', { status: 'unknown' }))).toBe('no result');
    expect(line(bash('x', { status: 'unknown' }))).toBe('Ran 1 command · 1 step');
    expect(stepFailure(bash())).toBe('');
  });

  it('finds the step a run is at', () => {
    const running = bash('a', { status: 'running' });
    expect(currentStep({ steps: [bash(), running] })).toBe(running);
    expect(currentStep({ steps: [bash()] })).toBeUndefined();
  });
});

it('formats times', () => {
  expect([41, 999, 1000, 3140, 14_400, 65_000, 3_720_000].map(formatDuration)).toEqual([
    '41ms',
    '999ms',
    '1s',
    '3.1s',
    '14s',
    '1m 5s',
    '1h 2m',
  ]);
  expect(formatElapsed(-5)).toBe('0s');
});

it('gives a run the icon of its first phrase', () => {
  expect(runIcon({ steps: [thought, bash('rg x'), step('read')] })).toBe(Terminal);
  expect(runIcon({ steps: [thought] })).toBe(stepIcon(thought));
});
