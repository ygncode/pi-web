import { loadJSON, saveJSON } from '../../shared/storage.js';

// How files show in Files and its editor, the same in both and kept in this browser.
const KEY = 'pi-web:v1:files:code-prefs';
const saved = loadJSON(KEY, {});

export const codePrefs = $state({
  wrap: saved.wrap !== false,
  tabs: saved.tabs === true,
  size: [2, 4, 8].includes(saved.size) ? saved.size : 4,
});

export function setCodePrefs(change) {
  Object.assign(codePrefs, change);
  saveJSON(KEY, { ...codePrefs });
}

/** Markdown has a preview; the rest shows as code. */
export const isMarkdown = (path) => /\.(md|markdown|mdx)$/i.test(path ?? '');

let loading;
/** The editor module, fetched once; called when Files opens so that it is ready. A
 * failed fetch is not kept, so that the next call tries again. */
export function loadCodeView() {
  loading ??= import('./code-view.js').catch((error) => {
    loading = undefined;
    throw error;
  });
  return loading;
}

/**
 * The session-relative path a link in a markdown file leads to, or null when it leads
 * to the web, only to a place on the same page, or out of the session's folder. As on
 * GitHub, a link from the root ("/docs/a.md") counts from the session's folder.
 */
export function linkedFile(href, folder) {
  const address = String(href ?? '').trim();
  if (!address || address.startsWith('#') || /^[a-z][a-z0-9+.-]*:|^[\\/]{2}/i.test(address))
    return null;
  let name = address.replace(/[?#].*$/s, '');
  try {
    name = decodeURIComponent(name);
  } catch {
    // Kept as written.
  }
  const fromRoot = /^[\\/]/.test(name);
  const parts = [];
  for (const part of `${folder && !fromRoot ? `${folder}/` : ''}${name}`.split(/[\\/]/)) {
    if (part === '..') {
      if (!parts.length) return null;
      parts.pop();
    } else if (part && part !== '.') parts.push(part);
  }
  return parts.length ? { path: parts.join('/'), isDir: /[\\/]$/.test(name) } : null;
}

/** The id GitHub gives a heading, which "#..." links name. */
export function headingSlug(text) {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/** Markdown larger than this opens as code: drawing it as a page takes seconds. */
export const MAX_PREVIEWED_BYTES = 200 * 1024;
