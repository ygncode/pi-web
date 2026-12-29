// The look of the code in the diff. The renderer (@pierre/diffs) draws in shadow
// DOM and colors code with a theme it is given. This one holds only references to
// pi-web's CSS variables, so that the code follows every theme, also the user's
// own, and a theme that is edited while the diff is open.

const NAME = 'pi-web';

// A theme's full colors are not always readable, least of all on a changed line, so
// some of the text color is mixed in. The colors then get back the strength they lost.
const syntax = (variable, share = 'var(--diff-syntax, 83%)') =>
  `oklch(from color-mix(in oklab, var(${variable}) ${share}, var(--text)) l calc(c * var(--diff-vivid, 1.25)) h)`;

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
        foreground: syntax('--syntaxComment', 'var(--diff-comment, 72%)'),
      },
    },
  ],
};

export const diffTheme = { dark: NAME, light: NAME };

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
export const diffItemMetrics = {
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
  }
  [data-selected-line] {
    --mix-selection-light: 86%;
    --mix-selection-dark: 86%;
    --diff-syntax: 30%;
    --diff-comment: 25%;
    --diff-vivid: 2.6;
  }
  [data-selected-line]:is([data-gutter-buffer], [data-column-number]) { color: var(--text); }
  [data-line-type='change-addition']::before {
    color: color-mix(in srgb, var(--toolDiffAdded) 62%, var(--text)) !important;
    font-weight: 700;
  }
  [data-line-type='change-deletion']::before {
    color: color-mix(in srgb, var(--toolDiffRemoved) 56%, var(--text)) !important;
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
  [data-separator] [data-separator-content] {
    color: var(--text-quiet);
    font-size: 12px;
  }
`;
