import { expect, it } from 'vitest';
import { applyLazyHighlighting } from './lazy-highlight.js';

// With the real highlight.js, and in a file of its own: here it is not loaded yet.
it('colors a rare language once, in that language, when the page changes meanwhile', async () => {
  const dockerfile = 'FROM node:24\nRUN npm ci\nCMD ["node", "main.js"]';
  document.body.innerHTML =
    '<code data-highlight-pending data-lang="dockerfile"></code>' +
    '<code data-highlight-pending data-lang="no-language">plain words</code>';
  const [block, unknown] = document.querySelectorAll('code');
  block.textContent = dockerfile;
  await Promise.all([applyLazyHighlighting(document), applyLazyHighlighting(document)]);
  expect(block.textContent).toBe(dockerfile);
  const keywords = [...block.querySelectorAll('.hljs-keyword')].map((word) => word.textContent);
  expect(keywords).toEqual(['FROM', 'RUN', 'CMD']);
  expect(unknown.textContent).toBe('plain words');
  expect(document.querySelector('[data-highlight-pending], [data-lang]')).toBeNull();
});
