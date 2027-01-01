import { expect, it } from 'vitest';
import { loadHighlighter } from './highlighter.js';

// With the real highlight.js: its two files have to share one list of languages.
it('learns a rare language only when it is named, and never guesses it', async () => {
  const first = await loadHighlighter(['js', undefined, '']);
  expect(first.knows('js')).toBe(true);
  expect(first.knows('dockerfile')).toBe(false);
  expect(first.color('const a = 1;', 'js')).toContain('hljs-keyword');

  const { knows, color } = await loadHighlighter(['dockerfile', 'no-language']);
  expect(knows('dockerfile')).toBe(true);
  expect(color('FROM node', 'dockerfile')).toContain('hljs-keyword');
  expect(color('npm install\nnpm run build && ls -la dist', 'no-language')).toContain('npm');
});
