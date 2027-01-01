import { expect, it } from 'vitest';
import { linkedFile } from './code-prefs.svelte.js';

it.each([
  ['other.md', 'docs', { path: 'docs/other.md', isDir: false }],
  ['./a/b.md#part', '', { path: 'a/b.md', isDir: false }],
  ['../README.md', 'docs/dev', { path: 'docs/README.md', isDir: false }],
  ['architecture/', 'docs', { path: 'docs/architecture', isDir: true }],
  ['my%20notes.md', '', { path: 'my notes.md', isDir: false }],
  ['../../out.md', 'docs', null],
  ['https://example.com/a.md', '', null],
  ['mailto:x@y', '', null],
  ['#top', 'docs', null],
  ['/etc/passwd', '', null],
  ['', '', null],
])('the link %s from %s opens %o', (href, folder, expected) => {
  expect(linkedFile(href, folder)).toEqual(expected);
});
