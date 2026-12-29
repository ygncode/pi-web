// The look of the code in the diff. The renderer (@pierre/diffs) draws in shadow
// DOM and colors code with a theme it is given. This one holds only references to
// pi-web's CSS variables, so that the code follows every theme, also the user's
// own, and a theme that is edited while the diff is open.

const NAME = 'pi-web';

// Full colors are too weak on the background of a changed line, so there more of
// the text color is mixed in (--diff-syntax below).
const syntax = (variable) =>
  `color-mix(in srgb, var(${variable}) var(--diff-syntax, 84%), var(--text))`;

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
        foreground:
          'color-mix(in srgb, var(--syntaxComment) var(--diff-comment, 72%), var(--text))',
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
export const diffItemMetrics = { lineHeight: LINE_HEIGHT, paddingTop: 0, paddingBottom: 0 };
export const diffLayout = { paddingTop: 0, paddingBottom: 48, gap: 24 };

// The renderer puts this into its last cascade layer. It mixes colors separately
// for light and dark; here both are the same, as the colors come from the theme.
export const diffCSS = `
  :host {
    --diffs-font-family: var(--font-code);
    --diffs-header-font-family: var(--font-sans);
    --diffs-font-size: 13px;
    --diffs-line-height: ${LINE_HEIGHT}px;
    --diffs-gap-block: 0px;
    --diffs-gap-style: 0;
    --diffs-min-number-column-width: 4ch;
    --diffs-mixer: var(--text);
    --diffs-fg-number-override: color-mix(in srgb, var(--text) 78%, var(--body-bg));
    --diffs-fg-number-addition-override: var(--diffs-fg-number-override);
    --diffs-fg-number-deletion-override: var(--diffs-fg-number-override);
    --diffs-bg-context-override: var(--diffs-bg);
    --diffs-bg-context-gutter-override: var(--diffs-bg);
    --diffs-bg-separator-override: color-mix(in srgb, var(--text) 3%, var(--diffs-bg));
    --diffs-bg-addition-emphasis-override: color-mix(in srgb, var(--toolDiffAdded) 10%, transparent);
    --diffs-bg-deletion-emphasis-override: color-mix(in srgb, var(--toolDiffRemoved) 12%, transparent);
  }
  pre, code { font-variant-ligatures: none; }
  [data-line-type='change-addition'], [data-line-type='change-deletion'] {
    --mix-light: 89%;
    --mix-dark: 89%;
    --diff-syntax: 36%;
    --diff-comment: 30%;
  }
  [data-selected-line] {
    --mix-selection-light: 86%;
    --mix-selection-dark: 86%;
    --diff-syntax: 36%;
    --diff-comment: 30%;
  }
  [data-selected-line]:is([data-gutter-buffer], [data-column-number]) { color: var(--text); }
  [data-line-type='change-addition']::before {
    color: color-mix(in srgb, var(--toolDiffAdded) 62%, var(--text)) !important;
  }
  [data-line-type='change-deletion']::before {
    color: color-mix(in srgb, var(--toolDiffRemoved) 56%, var(--text)) !important;
  }
  @media (max-width: 700px) {
    :host { --diffs-min-number-column-width: 3ch; }
    [data-column-number], [data-gutter-buffer] { padding-inline: 0.5ch; font-size: 11px; }
  }
  [data-content-buffer] {
    background: color-mix(in srgb, var(--text) 3%, var(--diffs-bg));
  }
  [data-diff-type='split'] [data-additions] [data-gutter] {
    border-left: 1px solid var(--sheet-line);
  }
  [data-separator] [data-separator-content] {
    color: color-mix(in srgb, var(--text) 78%, var(--body-bg));
    font-size: 12px;
  }
`;
