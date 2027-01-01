// Lazily highlight code blocks that the entry renderer emitted as plain text
// with `data-highlight-pending` (so the initial paint isn't blocked on
// highlight.js). Called after the message pane renders + re-renders. Live-only.

import { loadHighlighter } from './highlighter.js';

export async function applyLazyHighlighting(documentImpl) {
  const pending = () => [...documentImpl.querySelectorAll('code[data-highlight-pending]')];
  const colorBlocks = (blocks, { color }) => {
    for (const block of blocks) {
      try {
        block.innerHTML = color(block.textContent, block.dataset.lang);
      } catch {
        /* keep plain text */
      }
      block.removeAttribute('data-highlight-pending');
      block.removeAttribute('data-lang');
    }
  };
  if (!pending().length) return;
  try {
    const highlighter = await loadHighlighter();
    const isReady = ({ dataset: { lang } }) => !lang || highlighter.knows(lang);
    colorBlocks(pending().filter(isReady), highlighter);
    const others = pending().map(({ dataset }) => dataset.lang);
    if (others.length) colorBlocks(pending(), await loadHighlighter(others));
  } catch {
    // The file did not arrive: the code stays plain until the next change of the page.
  }
}
