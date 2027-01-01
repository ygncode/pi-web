// Code colors. The file with every language is five times as big as the one with the
// common ones, and is loaded only for a block that names one of the others.

let commonLanguages;

/**
 * Loads what is needed for blocks in `languages` (names as written in a message, which
 * can be anything). `knows(language)` tells whether a name is understood so far, and
 * `color(code, language)` returns HTML. Code without a known name is taken for the
 * common language it looks like: trying all of them takes five times as long, and finds
 * languages nobody meant.
 */
export async function loadHighlighter(languages = []) {
  const { default: hljs } = await import('highlight.js/lib/common');
  commonLanguages ??= hljs.listLanguages();
  const knows = (language) => Boolean(hljs.getLanguage(language));
  if (languages.some((language) => language && !knows(language))) {
    // It adds its languages to the same object.
    await import('highlight.js').catch(() => {});
  }
  return {
    knows,
    color: (code, language) =>
      language && knows(language)
        ? hljs.highlight(code, { language }).value
        : hljs.highlightAuto(code, commonLanguages).value,
  };
}
