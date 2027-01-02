import { fileKind, fileOfAddress } from '../files/file-names.js';

export const strictStrikethroughRegex =
  /^(~~)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/;

// Browsers ignore control characters and whitespace around and inside a scheme,
// so "java\tscript:" still runs.
function isScriptUrl(href) {
  // eslint-disable-next-line no-control-regex
  return /^(javascript|vbscript|data):/i.test(href.replace(/[\u0000-\u0020\u007f-\u00a0]/g, ''));
}

export function configureSessionMarkdown({ marked, hljs, escapeHtml }) {
  marked.use({
    breaks: true,
    gfm: true,
    tokenizer: {
      html() {
        return undefined;
      },
      tag() {
        return undefined;
      },
      del(src) {
        const match = strictStrikethroughRegex.exec(src);
        if (!match) return undefined;
        return {
          type: 'del',
          raw: match[0],
          text: match[2],
          tokens: this.lexer.inlineTokens(match[2]),
        };
      },
    },
    renderer: {
      link(token) {
        const href = (token.href || '').trim();
        if (isScriptUrl(href)) {
          return this.parser.parseInline(token.tokens);
        }
        let out = '<a href="' + escapeHtml(href) + '"';
        if (token.title) {
          out += ' title="' + escapeHtml(token.title) + '"';
        }
        out += '>' + this.parser.parseInline(token.tokens) + '</a>';
        return out;
      },
      image(token) {
        const href = (token.href || '').trim();
        if (isScriptUrl(href)) {
          return escapeHtml(token.text || '');
        }
        const name = fileOfAddress(href);
        const kind = fileKind(name);
        // The page puts the file in its place, see embed-files.js.
        if (kind && kind !== 'html' && kind !== 'markdown') {
          return (
            '<span class="embedded-file" data-file="' +
            escapeHtml(name) +
            '" data-label="' +
            escapeHtml(token.text || name) +
            '"></span>'
          );
        }
        // A picture from the web would tell its server that and when the user reads
        // this, so it is only a link.
        let label = token.text || href;
        if (!name) {
          try {
            label += ` (${new URL(href, 'https://unknown').host})`;
          } catch {
            // Not an address.
          }
        }
        return '<a href="' + escapeHtml(href) + '">' + escapeHtml(label) + '</a>';
      },
      code(token) {
        const code = token.text;
        const lang = token.lang;
        if (hljs) {
          let highlighted;
          if (lang && hljs.getLanguage(lang)) {
            try {
              highlighted = hljs.highlight(code, { language: lang }).value;
            } catch {
              highlighted = escapeHtml(code);
            }
          } else {
            try {
              highlighted = hljs.highlightAuto(code).value;
            } catch {
              highlighted = escapeHtml(code);
            }
          }
          return `<pre><code class="hljs">${highlighted}</code></pre>`;
        }
        // hljs not yet loaded: plain text, marked for lazy highlighting
        const dataLang = lang ? ` data-lang="${escapeHtml(lang)}"` : '';
        return `<pre><code class="hljs" data-highlight-pending${dataLang}>${escapeHtml(code)}</code></pre>`;
      },
      codespan(token) {
        const long = token.text.length > 24 ? ' class="long-code"' : '';
        return `<code${long}>${escapeHtml(token.text)}</code>`;
      },
    },
  });
}

export function safeMarkedParse(text, { marked }) {
  return marked.parse(text);
}
