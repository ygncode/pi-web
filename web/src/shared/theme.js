import { writeSetting } from './settings-store.js';
import { setThemeIconElement } from './icons.js';
import { listUserThemes } from './user-themes.js';

// Body/chrome background colors per theme, kept in sync with the inline boot
// scripts in internal/ui/live_page.go. The boot script sets an inline
// background-color on <html> before first paint; applyTheme must update that
// same inline style on a live theme switch, otherwise the page surround keeps
// the previous theme's color until the next reload.
const BODY_BGS = {
  dark: '#111116',
  light: '#f6f5f2',
  nord: '#2e3440',
  dracula: '#282a36',
  'christmas-2026': '#0f1f1a',
  '2027-new-year': '#0b0e23',
};
const CHROME_BGS = {
  dark: '#0f0f14',
  light: '#ddddda',
  nord: '#292f3a',
  dracula: '#242631',
  'christmas-2026': '#0f1f1a',
  '2027-new-year': '#0b0e23',
};

export const BUILTIN_THEMES = [
  'dark',
  'light',
  'nord',
  'dracula',
  'christmas-2026',
  '2027-new-year',
  'custom',
];

function readThemeBg(windowImpl, documentImpl) {
  try {
    const cs = windowImpl.getComputedStyle(documentImpl.documentElement);
    return cs.getPropertyValue('--body-bg').trim() || '';
  } catch (e) {
    return '';
  }
}

// The color of the top bar. Without its own --chrome-bg a theme gets one that is mixed
// from --body-bg, so the browser has to compute it, on <html>, which is painted
// right after this. theme-color takes a plain color only.
// The same as chromeColorJS in internal/ui/live_page.go.
function readChromeBg(windowImpl, documentImpl) {
  try {
    const root = documentImpl.documentElement;
    root.style.backgroundColor = 'var(--chrome-bg)';
    const color = windowImpl.getComputedStyle(root).backgroundColor;
    const mixed = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/.exec(color);
    if (mixed) return `rgb(${mixed.slice(1).map((part) => Math.round(part * 255))})`;
    return color === 'rgba(0, 0, 0, 0)' ? '' : color;
  } catch (e) {
    return '';
  }
}

/**
 * Paint the page surround (<html> background, theme-color) for the active
 * theme. Called again when a user theme's stylesheet finishes loading, since
 * its --body-bg is unknown until then.
 */
export function paintThemeBackground(windowImpl, documentImpl) {
  const theme = documentImpl.documentElement.dataset.theme || 'dark';
  const wco =
    !!windowImpl.matchMedia?.('(display-mode: window-controls-overlay)')?.matches ||
    !!windowImpl.navigator?.windowControlsOverlay?.visible;
  // Built-in themes have a hardcoded background; the custom theme
  // (/custom-themes.css) and user themes (/themes/<name>.css) instead expose
  // theirs through CSS variables, so read them back after the data-theme switch.
  const color =
    (wco ? CHROME_BGS : BODY_BGS)[theme] ||
    (wco && readChromeBg(windowImpl, documentImpl)) ||
    readThemeBg(windowImpl, documentImpl) ||
    BODY_BGS.dark;
  try {
    documentImpl.documentElement.style.backgroundColor = color;
  } catch (e) {}
  const meta = documentImpl.querySelector?.('meta[name="theme-color"]');
  if (meta) meta.content = color;
}

// Built-in themes that also decorate the page. Their stylesheets are heavy, so
// the page only has the active one: the server links it, and a switch to one
// fetches it here. Mirrors seasonalThemeCSS in internal/ui/themes.go.
const SEASONAL_THEMES = ['christmas-2026', '2027-new-year'];

// The theme each document was last asked to show. A stylesheet that finishes
// loading after the user moved on to another theme must not switch back to it.
const wantedThemes = new WeakMap();

/**
 * Switch the page to `theme`. A seasonal theme whose stylesheet is not in the
 * document yet is fetched first and applied once it has loaded, so the page
 * never shows the theme half-styled; until then the current theme stays.
 * `onApplied` runs once the theme is on the page.
 */
export function showTheme(windowImpl, documentImpl, theme, onApplied = () => {}) {
  wantedThemes.set(documentImpl, theme);
  const apply = () => {
    if (wantedThemes.get(documentImpl) !== theme) return;
    documentImpl.documentElement.dataset.theme = theme;
    paintThemeBackground(windowImpl, documentImpl);
    onApplied();
  };
  if (!SEASONAL_THEMES.includes(theme) || !documentImpl.head) {
    apply();
    return;
  }
  let stylesheet = documentImpl.querySelector(`[data-builtin-theme="${theme}"]`);
  if (!stylesheet) {
    stylesheet = documentImpl.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = `/themes/${theme}.css`;
    stylesheet.dataset.builtinTheme = theme;
    // Marks a stylesheet that is in the document but has no rules yet. The
    // one the server links blocks rendering, so it never carries this.
    stylesheet.dataset.loading = '';
    const loading = stylesheet;
    loading.addEventListener('load', () => delete loading.dataset.loading);
    // Without its stylesheet the theme would fall back to Dark's colors.
    loading.addEventListener('error', () => loading.remove());
    // Before the user's themes: a later stylesheet wins, as it did when this
    // CSS was inlined in the shell.
    const firstUserStylesheet = documentImpl.querySelector(
      'link[href="/custom-themes.css"], link[data-user-theme]',
    );
    documentImpl.head.insertBefore(loading, firstUserStylesheet);
  }
  if ('loading' in stylesheet.dataset) stylesheet.addEventListener('load', apply);
  else apply();
}

export function applyTheme(windowImpl, documentImpl, next, onApplied) {
  next = next || 'dark';
  writeSetting('pi-web-theme', next, { storage: windowImpl.localStorage });
  switchToTheme(windowImpl, documentImpl, next, onApplied);
}

/** applyTheme for a caller that saves the setting itself. */
export function switchToTheme(windowImpl, documentImpl, next, onApplied) {
  try {
    documentImpl.cookie = 'pi-web-theme=' + next + ';path=/;SameSite=Lax;max-age=31536000';
  } catch (e) {}
  showTheme(windowImpl, documentImpl, next, onApplied);
}

export function toggleTheme(windowImpl, documentImpl, onApplied) {
  const themes = [...BUILTIN_THEMES, ...listUserThemes(documentImpl)];
  const current = documentImpl.documentElement.dataset.theme || 'dark';
  let idx = themes.indexOf(current);
  if (idx === -1) idx = 0;
  const next = themes[(idx + 1) % themes.length];
  applyTheme(windowImpl, documentImpl, next, onApplied);
}

export function syncThemeIcons(documentImpl) {
  const current = documentImpl.documentElement.dataset.theme || 'dark';
  documentImpl.querySelectorAll('[data-command-theme-icon]').forEach((el) => {
    setThemeIconElement(el, current, { documentImpl });
  });
  documentImpl.querySelectorAll('[data-theme-icon]').forEach((el) => {
    setThemeIconElement(el, current, { documentImpl });
  });
}
