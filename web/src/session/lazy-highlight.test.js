import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyLazyHighlighting } from './lazy-highlight.js';

const files = vi.hoisted(() => ({ loaded: [], known: [], tried: [] }));
vi.mock('highlight.js/lib/common', () => {
  files.loaded.push('common');
  files.known.push('js');
  return {
    default: {
      listLanguages: () => [...files.known],
      getLanguage: (lang) => files.known.includes(lang),
      highlight: (code, { language }) => ({ value: `<i>${language}: ${code}</i>` }),
      highlightAuto: (code, languages) => {
        files.tried = languages;
        return { value: `<b>${code}</b>` };
      },
    },
  };
});
vi.mock('highlight.js', () => {
  files.loaded.push('all');
  files.known.push('zig');
  return { default: {} };
});

describe('applyLazyHighlighting', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('loads only what the waiting code blocks need', async () => {
    document.body.innerHTML = '<code>plain</code>';
    await applyLazyHighlighting(document);
    expect(files.loaded).toEqual([]);

    document.body.innerHTML =
      '<code data-highlight-pending data-lang="js">a</code><code data-highlight-pending>b</code>';
    await applyLazyHighlighting(document);
    expect(document.body.innerHTML).toBe('<code><i>js: a</i></code><code><b>b</b></code>');
    expect(files.loaded).toEqual(['common']);

    document.body.innerHTML =
      '<code data-highlight-pending data-lang="zig">c</code>' +
      '<code data-highlight-pending data-lang="no-language">d</code>' +
      '<code data-highlight-pending data-lang="js">e</code>';
    await applyLazyHighlighting(document);
    expect(document.body.innerHTML).toBe(
      '<code><i>zig: c</i></code><code><b>d</b></code><code><i>js: e</i></code>',
    );
    expect(files.loaded).toEqual(['common', 'all']);
    // What a block without a name looks like is still looked for among the common ones.
    expect(files.tried).toEqual(['js']);
  });
});
