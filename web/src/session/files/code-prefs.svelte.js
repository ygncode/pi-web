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
 * out of the session's folder, to the web, or only to a place on the same page.
 */
export function linkedFile(href, folder) {
  const address = String(href ?? '').trim();
  if (!address || address.startsWith('#') || /^[a-z][a-z0-9+.-]*:|^[\\/]/i.test(address))
    return null;
  let name = address.replace(/[?#].*$/s, '');
  try {
    name = decodeURIComponent(name);
  } catch {
    // Kept as written.
  }
  const parts = [];
  for (const part of `${folder ? `${folder}/` : ''}${name}`.split('/')) {
    if (part === '..') {
      if (!parts.length) return null;
      parts.pop();
    } else if (part && part !== '.') parts.push(part);
  }
  return parts.length ? { path: parts.join('/'), isDir: name.endsWith('/') } : null;
}
