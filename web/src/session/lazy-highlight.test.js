import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyLazyHighlighting } from './lazy-highlight.js';

const loaded = vi.hoisted(() => vi.fn());
vi.mock('highlight.js', () => {
  loaded();
  return {
    default: {
      getLanguage: (lang) => lang === 'js',
      highlight: (code) => ({ value: `<i>${code}</i>` }),
      highlightAuto: (code) => ({ value: `<b>${code}</b>` }),
    },
  };
});

describe('applyLazyHighlighting', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('loads highlight.js only when a code block is waiting for it', async () => {
    document.body.innerHTML = '<code>plain</code>';
    applyLazyHighlighting(document);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(loaded).not.toHaveBeenCalled();

    document.body.innerHTML =
      '<code data-highlight-pending data-lang="js">a</code><code data-highlight-pending>b</code>';
    applyLazyHighlighting(document);
    await vi.waitFor(() =>
      expect(document.body.innerHTML).toBe('<code><i>a</i></code><code><b>b</b></code>'),
    );
    expect(loaded).toHaveBeenCalledTimes(1);
  });
});
