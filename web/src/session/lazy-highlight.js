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
    const colorNamed = (highlighter, others = []) => {
      // Looked up after each wait: another call may have colored some of them meanwhile.
      const isReady = ({ dataset: { lang } }) =>
        !lang || highlighter.knows(lang) || others.includes(lang);
      colorBlocks(pending().filter(isReady), highlighter);
    };
    colorNamed(await loadHighlighter());
    const others = pending().map(({ dataset }) => dataset.lang);
    if (others.length) colorNamed(await loadHighlighter(others), others);
  } catch {
    // The file did not arrive: the code stays plain until the next change of the page.
  }
}
