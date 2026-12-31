import { describe, expect, it } from 'vitest';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import { escapeHtml } from './session-format.js';
import { configureSessionMarkdown, safeMarkedParse, strictStrikethroughRegex } from './markdown.js';

describe('session markdown', () => {
  it('matches only strict strikethrough markers', () => {
    expect(strictStrikethroughRegex.test('~~gone~~')).toBe(true);
    expect(strictStrikethroughRegex.test('~~ spaced ~~')).toBe(false);
  });

  it('sanitizes unsafe links and treats html as text', () => {
    const instance = new Marked();
    configureSessionMarkdown({
      marked: instance,
      hljs,
      escapeHtml: (text) =>
        String(text).replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;'),
    });

    expect(safeMarkedParse('[x](javascript:alert(1))', { marked: instance })).not.toContain(
      'href=',
    );
    expect(safeMarkedParse('<script>alert(1)</script>', { marked: instance })).toContain(
      '&lt;script&gt;',
    );
  });

  it.each([
    ['raw HTML', '<img src=x onerror="alert(1)">'],
    ['an image URL', '![x](</nope" onerror="alert(1)>)'],
    ['an image alt text', '![x" onerror="alert(1)](/nope)'],
    ['a link URL', '[x](</nope" onclick="alert(1)>)'],
    ['a link title', `[x](/nope '" onclick="alert(1)')`],
    ['a code language', '```x"onclick="alert(1)\ncode\n```'],
    ['a tab in the scheme', '[x](<java\tscript:alert(1)>)'],
    ['a control character before the scheme', '[x](<\u0001javascript:alert(1)>)'],
    ['an encoded scheme', '[x](&#106;avascript:alert(1))'],
  ])('cannot run script through %s', (_, text) => {
    const instance = new Marked();
    configureSessionMarkdown({ marked: instance, hljs: null, escapeHtml });
    const host = document.createElement('div');
    host.innerHTML = safeMarkedParse(text, { marked: instance });
    for (const element of host.querySelectorAll('*')) {
      expect(element.getAttributeNames().filter((name) => name.startsWith('on'))).toEqual([]);
      expect(element.protocol).not.toBe('javascript:');
    }
  });

  it('loads no picture by itself: one from the web is a link, a file is put in later', () => {
    const instance = new Marked();
    configureSessionMarkdown({ marked: instance, hljs: null, escapeHtml });
    const host = document.createElement('div');
    host.innerHTML = safeMarkedParse(
      '![pixel](https://spy.example/a.png?u=1) ![](//spy.example/b.png) ' +
        '![](/\\spy.example/c.png) ![shot](out/a%20b.png) ![page](r.html)',
      { marked: instance },
    );
    expect(host.querySelector('img')).toBeNull();
    expect([...host.querySelectorAll('a')].map((a) => a.textContent)).toEqual([
      'pixel (spy.example)',
      expect.stringContaining('(spy.example)'),
      expect.stringContaining('(spy.example)'),
      'page',
    ]);
    const embedded = [...host.querySelectorAll('.embedded-file')];
    expect(embedded.map(({ dataset }) => [dataset.file, dataset.label])).toEqual([
      ['out/a b.png', 'shot'],
    ]);
  });

  it('keeps ordinary links', () => {
    const instance = new Marked();
    configureSessionMarkdown({ marked: instance, hljs: null, escapeHtml });
    const html = safeMarkedParse('[a](https://x.dev/?a=1&b=2) [b](docs/a.md)', {
      marked: instance,
    });
    const host = document.createElement('div');
    host.innerHTML = html;
    expect([...host.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
      'https://x.dev/?a=1&b=2',
      'docs/a.md',
    ]);
  });

  it('renders code blocks through highlight.js wrapper', () => {
    const instance = new Marked();
    configureSessionMarkdown({ marked: instance, hljs, escapeHtml: (text) => String(text) });
    expect(safeMarkedParse('```js\nconst x = 1;\n```', { marked: instance })).toContain(
      'class="hljs"',
    );
  });
});
