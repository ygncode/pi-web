import { describe, expect, it, vi } from 'vitest';
import {
  FONT_KEYWORDS,
  resolveFontStack,
  sanitizeFontFamily,
  clampSize,
  applyFonts,
  themeFontsLoaded,
} from './fonts.js';

describe('resolveFontStack', () => {
  it('resolves known keywords to their stacks', () => {
    expect(resolveFontStack('serif')).toBe(FONT_KEYWORDS.serif);
    expect(resolveFontStack('system')).toBe(FONT_KEYWORDS.system);
  });

  it('quotes a raw family name and appends the mono fallback', () => {
    expect(resolveFontStack('Fira Code')).toBe(`'Fira Code', ${FONT_KEYWORDS.mono}`);
  });

  it('falls back to mono for empty/garbage values', () => {
    expect(resolveFontStack('')).toBe(FONT_KEYWORDS.mono);
    expect(resolveFontStack('<<<>>>')).toBe(FONT_KEYWORDS.mono);
  });
});

describe('sanitizeFontFamily', () => {
  it('strips unsafe characters but keeps letters, digits, spaces, hyphens', () => {
    expect(sanitizeFontFamily('JetBrains Mono')).toBe('JetBrains Mono');
    expect(sanitizeFontFamily('Comic Sans <>{};"')).toBe('Comic Sans');
    expect(sanitizeFontFamily('SF-Pro 3')).toBe('SF-Pro 3');
  });
});

describe('clampSize', () => {
  it('clamps to the 8..32 range and rounds', () => {
    expect(clampSize(4)).toBe(8);
    expect(clampSize(99)).toBe(32);
    expect(clampSize('13')).toBe(13);
    expect(clampSize('abc', 12)).toBe(12);
  });
});

describe('applyFonts', () => {
  function fakeDoc() {
    const props = {};
    return {
      _props: props,
      documentElement: {
        style: {
          setProperty: (n, v) => {
            props[n] = v;
          },
        },
      },
    };
  }

  it('sets font-family and size custom properties', () => {
    const doc = fakeDoc();
    applyFonts(doc, { ui: 'serif', uiSize: '16' });
    expect(doc._props['--font-sans']).toBe(FONT_KEYWORDS.serif);
    expect(doc._props['--font-size-ui']).toBe('16px');
    expect(doc._props['--font-content']).toBeUndefined();
  });

  it('uses the interface font on the new screens too', () => {
    const doc = fakeDoc();
    applyFonts(doc, { ui: 'mono' });
    expect(doc._props['--font-interface']).toBe(FONT_KEYWORDS.mono);
  });

  it('gives the theme its font back, also in place of one the server put into the page', () => {
    document.head.innerHTML =
      '<style id="pi-web-fonts">:root{--font-sans:serif;--font-interface:serif;--font-code:serif;--font-size-ui:12px;}</style>';
    applyFonts(document, { ui: 'sans', code: 'sans' });
    applyFonts(document, { ui: 'theme' });
    const { style } = document.getElementById('pi-web-fonts').sheet.cssRules[0];
    for (const name of ['--font-sans', '--font-interface']) {
      expect(document.documentElement.style.getPropertyValue(name)).toBe('');
      expect(style.getPropertyValue(name)).toBe('');
    }
    expect(document.documentElement.style.getPropertyValue('--font-code')).toBe(FONT_KEYWORDS.sans);
    expect(style.getPropertyValue('--font-size-ui')).toBe('12px');
  });

  it('sets the code font custom property independently', () => {
    const doc = fakeDoc();
    applyFonts(doc, { code: 'Fira Code' });
    expect(doc._props['--font-code']).toBe(`'Fira Code', ${FONT_KEYWORDS.mono}`);
    expect(doc._props['--font-sans']).toBeUndefined();
    expect(doc._props['--font-content']).toBeUndefined();
  });

  it('clamps sizes when applied', () => {
    const doc = fakeDoc();
    applyFonts(doc, { contentSize: '999' });
    expect(doc._props['--font-content-size']).toBe('32px');
  });

  it('no-ops without a usable document', () => {
    expect(() => applyFonts(null, { ui: 'serif' })).not.toThrow();
    expect(() => applyFonts({}, { ui: 'serif' })).not.toThrow();
  });
});

describe('themeFontsLoaded', () => {
  const page = (stack, load) => ({
    documentImpl: { documentElement: {}, fonts: { load } },
    windowImpl: {
      getComputedStyle: () => ({ getPropertyValue: () => stack }),
      setTimeout: (...args) => setTimeout(...args),
    },
  });

  it('waits for nothing when no font comes from the theme', () => {
    const load = vi.fn();
    expect(themeFontsLoaded(page("'Fira Code', monospace", load))).toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it('goes on when a font cannot be loaded, and when it takes too long', async () => {
    const stack = "'pi-web JetBrains Mono', monospace";
    await themeFontsLoaded(page(stack, () => Promise.reject(new Error('offline'))));
    vi.useFakeTimers();
    try {
      const done = vi.fn();
      themeFontsLoaded(page(stack, () => new Promise(() => {}))).then(done);
      await vi.advanceTimersByTimeAsync(2900);
      expect(done).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(200);
      expect(done).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
