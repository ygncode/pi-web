/**
 * Font registry + helpers shared by the settings UI.
 *
 * A stored font value is THEME_FONT (the default: whatever the theme brings), a
 * curated keyword ("mono"/"system"/"sans"/"serif") or a raw family name the user typed or picked from their installed
 * fonts (via the Local Font Access API). Keywords resolve to a full CSS stack;
 * raw families are sanitized, quoted, and given the monospace stack as a
 * fallback. Kept in sync with the Go side in internal/server/settings.go (the
 * server injects the same resolved values into the HTML shell so pages paint
 * with the chosen fonts/sizes before any JS runs).
 */

export const FONT_UI_KEY = 'pi-web:v1:font-ui';
export const FONT_CONTENT_KEY = 'pi-web:v1:font-content';
export const FONT_CODE_KEY = 'pi-web:v1:font-code';
export const FONT_UI_SIZE_KEY = 'pi-web:v1:font-ui-size';
export const FONT_CONTENT_SIZE_KEY = 'pi-web:v1:font-content-size';

export const THEME_FONT = 'theme';

export const FONT_MIN_SIZE = 8;
export const FONT_MAX_SIZE = 32;

export const FONT_KEYWORDS = {
  mono: "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, 'DejaVu Sans Mono', monospace",
  system: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  sans: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
};

// Strip a raw family name to a safe subset (letters, digits, spaces, hyphens).
export function sanitizeFontFamily(value) {
  return String(value || '')
    .replace(/[^A-Za-z0-9 -]/g, '')
    .trim()
    .slice(0, 64);
}

export function resolveFontStack(value) {
  if (FONT_KEYWORDS[value]) return FONT_KEYWORDS[value];
  const family = sanitizeFontFamily(value);
  if (!family) return FONT_KEYWORDS.mono;
  return `'${family}', ${FONT_KEYWORDS.mono}`;
}

export function clampSize(value, fallback = 12) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(FONT_MAX_SIZE, Math.max(FONT_MIN_SIZE, n));
}

/**
 * Apply font choices live by setting CSS custom properties on the root element
 * (inline element-level styles win over any stylesheet rule). Any field may be
 * omitted. For THEME_FONT the font picked before goes, also the one the server
 * put into the page, so that the theme's own shows.
 */
export function applyFonts(documentImpl, { ui, content, code, uiSize, contentSize } = {}) {
  const root = documentImpl?.documentElement;
  if (!root || !root.style) return;
  const served = documentImpl.getElementById?.('pi-web-fonts')?.sheet?.cssRules[0]?.style;
  for (const [name, value] of [
    ['--font-sans', ui],
    ['--font-interface', ui],
    ['--font-content', content],
    ['--font-code', code],
  ]) {
    if (value === THEME_FONT) {
      root.style.removeProperty(name);
      served?.removeProperty(name);
    } else if (value) {
      root.style.setProperty(name, resolveFontStack(value));
    }
  }
  if (uiSize != null && uiSize !== '')
    root.style.setProperty('--font-size-ui', `${clampSize(uiSize)}px`);
  if (contentSize != null && contentSize !== '')
    root.style.setProperty('--font-content-size', `${clampSize(contentSize)}px`);
}

const FONT_VARIABLES = ['--font-sans', '--font-interface', '--font-content', '--font-code'];
const MAX_FONT_WAIT_MS = 3000;

/**
 * Resolves when the fonts that the theme brings (fonts.css) are there, or null when it
 * brings none. A session opens at a message, and a font that arrives later would wrap
 * the text above anew and move that message away. A slow line waits only so long.
 */
export function themeFontsLoaded({ documentImpl = document, windowImpl = window } = {}) {
  const styles = windowImpl.getComputedStyle(documentImpl.documentElement);
  const stacks = FONT_VARIABLES.map((name) => styles.getPropertyValue(name)).filter((stack) =>
    stack.includes('pi-web '),
  );
  if (!stacks.length || !documentImpl.fonts) return null;
  // A letter, because the files for other languages have the space too.
  const fonts = stacks.flatMap((stack) =>
    [400, 500, 600, 700].map((weight) => documentImpl.fonts.load(`${weight} 1em ${stack}`, 'a')),
  );
  return Promise.race([
    Promise.allSettled(fonts),
    new Promise((resolve) => windowImpl.setTimeout(resolve, MAX_FONT_WAIT_MS)),
  ]);
}
