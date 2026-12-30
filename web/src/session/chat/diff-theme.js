// The look of the code in the diff. The renderer (@pierre/diffs) draws in shadow
// DOM and colors code with a theme it is given. This one holds only references to
// pi-web's CSS variables, so that the code follows every theme, also the user's
// own, and a theme that is edited while the diff is open.

const NAME = 'pi-web';

const hasRelativeColors = !!globalThis.CSS?.supports?.('color', 'oklch(from red l c h)');

// A theme's full colors are not always readable, least of all on a changed line, so
// some of the text color is mixed in. The colors then get back the strength they lost.
// A user theme may set only backgrounds and text, and then has Dark's code colors, also
// on a light sheet. So there is a limit to how light or dark a color can be.
function syntax(variable, share = 'var(--diff-syntax, 83%)') {
  const mixed = `color-mix(in oklab, var(${variable}) ${share}, var(--text))`;
  if (!hasRelativeColors) return mixed;
  const limited = (lightness) =>
    `oklch(from ${mixed} ${lightness} calc(c * var(--diff-vivid, 1.25)) h)`;
  return `light-dark(${limited('min(l, var(--diff-darkest, 0.5))')}, ${limited('max(l, var(--diff-lightest, 0.68))')})`;
}

const theme = {
  name: NAME,
  type: 'dark',
  colors: {
    'editor.background': 'var(--sheet-bg)',
    'editor.foreground': 'var(--text)',
    'gitDecoration.addedResourceForeground': 'var(--toolDiffAdded)',
    'gitDecoration.deletedResourceForeground': 'var(--toolDiffRemoved)',
    'gitDecoration.modifiedResourceForeground': 'var(--accent)',
  },
  tokenColors: [
    { settings: { foreground: 'var(--text)', background: 'var(--sheet-bg)' } },
    {
      scope: ['punctuation', 'meta.brace', 'keyword.operator', 'storage.type.function.arrow'],
      settings: { foreground: syntax('--syntaxPunctuation') },
    },
    {
      scope: [
        'keyword',
        'storage',
        'variable.language',
        'keyword.operator.new',
        'keyword.operator.expression',
        'keyword.operator.word',
        'entity.name.tag',
      ],
      settings: { foreground: syntax('--syntaxKeyword') },
    },
    {
      scope: ['string', 'markup.inline.raw', 'punctuation.definition.string'],
      settings: { foreground: syntax('--syntaxString') },
    },
    {
      scope: ['constant.numeric', 'constant.language', 'constant.character.escape'],
      settings: { foreground: syntax('--syntaxNumber') },
    },
    {
      scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name'],
      settings: { foreground: syntax('--syntaxFunction') },
    },
    {
      scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'],
      settings: { foreground: syntax('--syntaxType') },
    },
    {
      scope: [
        'entity.other.attribute-name',
        'support.type.property-name',
        'punctuation.support.type.property-name',
      ],
      settings: { foreground: syntax('--syntaxVariable') },
    },
    // Without these the code inside a template string looks like the string.
    { scope: ['meta.template.expression'], settings: { foreground: 'var(--text)' } },
    {
      scope: ['markup.heading', 'markup.heading entity.name', 'markup.bold'],
      settings: { fontStyle: 'bold' },
    },
    { scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: {
        // Without relative colors nothing keeps the lightness readable.
        foreground: syntax(
          '--syntaxComment',
          `var(--diff-comment, ${hasRelativeColors ? 72 : 64}%)`,
        ),
      },
    },
  ],
};

export const diffTheme = { dark: NAME, light: NAME };

/** 'light' or 'dark' by the color of the sheet, because a user theme can be either. */
export function diffThemeType({ documentImpl = document, windowImpl = window } = {}) {
  const probe = documentImpl.createElement('span');
  probe.hidden = true;
  probe.style.color = 'var(--sheet-bg)';
  documentImpl.body.appendChild(probe);
  const { color } = windowImpl.getComputedStyle(probe);
  probe.remove();
  const canvas = documentImpl.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d');
  if (!context) return 'dark';
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((part) => (part / 255) ** 2.2);
  // The same limit as --sheet-is-dark in theme.css, which is 0.6 in OKLCH.
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ** 3 ? 'light' : 'dark';
}

// The renderer reports an error when a name is registered twice.
let isRegistered = false;
export function registerDiffTheme({ registerCustomTheme }) {
  if (isRegistered) return;
  isRegistered = true;
  registerCustomTheme(NAME, () => Promise.resolve(theme));
}

// The renderer computes heights before it draws, so these must match the CSS below.
const LINE_HEIGHT = 21;
const HEADER_HEIGHT = 44;
const isTouch = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
const FOLD_HEIGHT = isTouch ? 44 : 26;
export const diffItemMetrics = {
  hunkSeparatorHeight: FOLD_HEIGHT,
  lineHeight: LINE_HEIGHT,
  diffHeaderHeight: HEADER_HEIGHT,
  paddingTop: 0,
  paddingBottom: 0,
};
export const diffLayout = { paddingTop: 0, paddingBottom: 48, gap: 24 };

// The renderer puts this into its last cascade layer. It mixes colors separately
// for light and dark; here both are the same, as the colors come from the theme.
export const diffCSS = `
  :host {
    --diffs-font-family: var(--font-code);
    --diffs-header-font-family: var(--font-interface);
    --diffs-font-size: 13px;
    --diffs-line-height: ${LINE_HEIGHT}px;
    --diffs-gap-block: 0px;
    --diffs-gap-style: 0;
    --diffs-min-number-column-width: 4ch;
    --diffs-mixer: var(--text);
    --diffs-fg-number-override: var(--text-quiet);
    --diffs-fg-number-addition-override: var(--diffs-fg-number-override);
    --diffs-fg-number-deletion-override: var(--diffs-fg-number-override);
    --diffs-bg-context-override: var(--diffs-bg);
    --diffs-bg-context-gutter-override: var(--diffs-bg);
    --diffs-bg-separator-override: color-mix(in srgb, var(--text) 3%, var(--diffs-bg));
    --diffs-bg-addition-override: var(--diff-added-bg);
    --diffs-bg-addition-number-override: var(--diff-added-bg);
    --diffs-bg-addition-emphasis-override: var(--diff-added-word-bg);
    --diffs-bg-deletion-override: var(--diff-removed-bg);
    --diffs-bg-deletion-number-override: var(--diff-removed-bg);
    --diffs-bg-deletion-emphasis-override: var(--diff-removed-word-bg);
  }
  [data-diffs-header] { height: ${HEADER_HEIGHT}px; }
  pre, code { font-variant-ligatures: none; }
  [data-line-type='change-addition'], [data-line-type='change-deletion'] {
    --mix-light: 0%;
    --mix-dark: 0%;
    --diff-syntax: 30%;
    --diff-comment: 25%;
    --diff-vivid: 2.6;
    --diff-darkest: 0.42;
    --diff-lightest: 0.8;
  }
  [data-selected-line] {
    --mix-selection-light: 86%;
    --mix-selection-dark: 86%;
    --diff-syntax: 30%;
    --diff-comment: 25%;
    --diff-vivid: 2.6;
    --diff-darkest: 0.42;
    --diff-lightest: 0.8;
  }
  [data-selected-line]:is([data-gutter-buffer], [data-column-number]) { color: var(--text); }
  [data-line-type='change-addition']::before {
    color: ${syntax('--toolDiffAdded', '56%')} !important;
    font-weight: 700;
  }
  [data-line-type='change-deletion']::before {
    color: ${syntax('--toolDiffRemoved', '56%')} !important;
    font-weight: 700;
  }
  @media (max-width: 700px) {
    :host { --diffs-min-number-column-width: 3ch; }
    [data-column-number], [data-gutter-buffer] { padding-inline: 0.5ch; font-size: 11px; }
  }
  [data-current-change] { box-shadow: inset 2px 0 var(--toolDiffAdded); }
  [data-current-change][data-line-type='change-deletion'] {
    box-shadow: inset 2px 0 var(--toolDiffRemoved);
  }
  [data-content-buffer] {
    background: color-mix(in srgb, var(--text) 3%, var(--diffs-bg));
  }
  [data-diff-type='split'] [data-additions] [data-gutter] {
    border-left: 1px solid var(--sheet-line);
  }
  [data-separator='line-info-basic'] { height: ${FOLD_HEIGHT}px; }
  [data-diff] { container-type: inline-size; }
  /* In two columns the left line numbers hold the button, so they are above the right ones. */
  [data-deletions] [data-gutter] { z-index: 4; }
  /* One button over the whole width: icon below the line numbers, text below the code. */
  [data-separator] [data-separator-wrapper][data-separator-wrapper] {
    display: grid;
    right: auto;
    width: 100cqi;
    grid-template-columns: var(--fold-icon-width, 55px) minmax(0, 1fr);
    background: var(--diffs-bg-separator);
  }
  :is([data-content], [data-additions]:not([data-unified]) [data-gutter]) [data-separator-wrapper][data-separator-wrapper] {
    display: none;
  }
  [data-separator-wrapper][role='button'] { cursor: pointer; }
  [data-separator-wrapper][role='button']:hover [data-separator-content] {
    color: var(--text);
    text-decoration: none !important;
  }
  [data-separator-wrapper]:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
  [data-expand-button] { border: 0 !important; justify-content: flex-end !important; padding-right: 8px; }
  [data-separator-content] { grid-column: 2; padding-left: 16px !important; }
  @media (max-width: 700px) {
    :host { --fold-icon-width: 27px; }
    [data-expand-button] { padding-right: 0; min-width: 0 !important; justify-content: center !important; }
  }
  [data-separator] [data-separator-content] {
    color: var(--text-quiet);
    font-size: 12px;
  }
`;
