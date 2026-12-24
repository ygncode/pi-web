import { getJSON, postJSON } from './api.js';

// User themes are stylesheets the user added: /themes/<name>.css, one <link>
// each, written into the page by the server (internal/ui/themes.go).
const ENDPOINT = '/api/themes';
const LINK_SELECTOR = 'link[data-user-theme]';

export const USER_THEME_NAME_PATTERN = '[a-z0-9][a-z0-9-]{0,31}';

export function fetchThemes(opts) {
  return getJSON(ENDPOINT, opts);
}

export function fetchThemeCss(name, opts) {
  return getJSON(`${ENDPOINT}?name=${encodeURIComponent(name)}`, opts);
}

export function saveTheme(name, css, { create = false, ...opts } = {}) {
  return postJSON(ENDPOINT, { action: 'save', name, css, create }, opts);
}

export function removeTheme(name, opts) {
  return postJSON(ENDPOINT, { action: 'remove', name }, opts);
}

export function listUserThemes(documentImpl) {
  const links = documentImpl?.querySelectorAll?.(LINK_SELECTOR) || [];
  return Array.from(links, (link) => link.dataset.userTheme);
}

let reloadCounter = 0;

function themeLink(documentImpl, name, href) {
  const link = documentImpl.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset.userTheme = name;
  return link;
}

/**
 * Make the page's user theme stylesheets match `names`. `changed` names a
 * theme whose CSS was just saved: its stylesheet is fetched again, and the old
 * one stays until the new one has loaded so the page never flashes unstyled.
 * `onLoad` runs once a stylesheet added or fetched again here has loaded.
 */
export function syncUserThemeLinks(documentImpl, names, { changed = '', onLoad = () => {} } = {}) {
  if (!documentImpl?.head || !Array.isArray(names)) return;
  const existing = new Map();
  for (const link of documentImpl.querySelectorAll(LINK_SELECTOR)) {
    const name = link.dataset.userTheme;
    if (!names.includes(name) || existing.has(name)) link.remove();
    else existing.set(name, link);
  }
  for (const name of names) {
    const current = existing.get(name);
    if (!current) {
      const added = themeLink(documentImpl, name, `/themes/${name}.css`);
      added.addEventListener('load', onLoad);
      documentImpl.head.appendChild(added);
    } else if (name === changed) {
      const fresh = themeLink(documentImpl, name, `/themes/${name}.css?v=${++reloadCounter}`);
      fresh.addEventListener('load', () => {
        current.remove();
        onLoad();
      });
      fresh.addEventListener('error', () => current.remove());
      current.after(fresh);
      // The replaced link must not count as a second copy of the theme.
      delete current.dataset.userTheme;
    }
  }
}

/** A starting point for a new theme. Tokens it leaves out keep Dark's values. */
export function starterThemeCss(name) {
  return `[data-theme="${name}"] {
  --body-bg: #1e1f24;
  --surface: #191a1e;
  --surface-2: #26282e;
  --text: #f2f2f2;
  --text-soft: #c8c8c8;
  --muted: #8f939c;
  --dim: #3a3d45;
  --accent: #7aa6da;
  --border-accent: #7aa6da;
  --danger: #e08080;
}
`;
}
