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
/** The editor module, fetched once; called when Files opens so that it is ready. */
export function loadCodeView() {
  loading ??= import('./code-view.js');
  return loading;
}
