import { describe, expect, it, vi } from 'vitest';
import { applyTheme, showTheme, toggleTheme } from './theme.js';

function fakeStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
}

function fakeDocument({ userThemes = [] } = {}) {
  const root = { dataset: {}, style: {} };
  const meta = { content: '' };
  return {
    documentElement: root,
    cookie: '',
    querySelector: (selector) => (selector === 'meta[name="theme-color"]' ? meta : null),
    querySelectorAll: (selector) =>
      selector === 'link[data-user-theme]'
        ? userThemes.map((name) => ({ dataset: { userTheme: name } }))
        : [],
    _meta: meta,
  };
}

describe('theme helpers', () => {
  it('applies and persists the custom theme selection', () => {
    const storage = fakeStorage();
    const documentImpl = fakeDocument();
    const windowImpl = { localStorage: storage, navigator: {} };

    applyTheme(windowImpl, documentImpl, 'custom');

    expect(documentImpl.documentElement.dataset.theme).toBe('custom');
    expect(storage.getItem('pi-web-theme')).toBe('custom');
    expect(documentImpl.cookie).toContain('pi-web-theme=custom');
  });

  it('uses the custom theme --body-bg for the page surround', () => {
    const storage = fakeStorage();
    const documentImpl = fakeDocument();
    const windowImpl = {
      localStorage: storage,
      navigator: {},
      getComputedStyle: () => ({ getPropertyValue: () => '  #1a1b26  ' }),
    };

    applyTheme(windowImpl, documentImpl, 'custom');

    expect(documentImpl.documentElement.style.backgroundColor).toBe('#1a1b26');
    expect(documentImpl._meta.content).toBe('#1a1b26');
  });

  it.each([
    ['rgb(128, 48, 16)', 'rgb(128, 48, 16)'],
    ['color(srgb 0.112941 0.22549 0.338824)', 'rgb(29,57,86)'],
    ['rgba(0, 0, 0, 0)', '#204060'],
  ])('gives the title bar of the app the color of the top bar, %s', (computed, expected) => {
    const documentImpl = fakeDocument();
    const windowImpl = {
      localStorage: fakeStorage(),
      navigator: { windowControlsOverlay: { visible: true } },
      getComputedStyle: () => ({
        backgroundColor: computed,
        getPropertyValue: () => '#204060',
      }),
    };

    applyTheme(windowImpl, documentImpl, 'ghosty');

    expect(documentImpl._meta.content).toBe(expected);
    expect(documentImpl.documentElement.style.backgroundColor).toBe(expected);
  });

  it('falls back to the dark background when custom defines no --body-bg', () => {
    const storage = fakeStorage();
    const documentImpl = fakeDocument();
    const windowImpl = {
      localStorage: storage,
      navigator: {},
      getComputedStyle: () => ({ getPropertyValue: () => '' }),
    };

    applyTheme(windowImpl, documentImpl, 'custom');

    expect(documentImpl.documentElement.style.backgroundColor).toBe('#111116');
  });

  it('cycles from 2027-new-year to custom', () => {
    const storage = fakeStorage();
    const documentImpl = fakeDocument();
    const windowImpl = { localStorage: storage, navigator: {} };
    documentImpl.documentElement.dataset.theme = '2027-new-year';

    toggleTheme(windowImpl, documentImpl);

    expect(documentImpl.documentElement.dataset.theme).toBe('custom');
    expect(storage.getItem('pi-web-theme')).toBe('custom');
  });

  it('cycles through user themes after custom, then back to dark', () => {
    const documentImpl = fakeDocument({ userThemes: ['ghosty', 'paper'] });
    const windowImpl = { localStorage: fakeStorage(), navigator: {} };
    documentImpl.documentElement.dataset.theme = 'custom';

    const seen = [];
    for (let i = 0; i < 3; i++) {
      toggleTheme(windowImpl, documentImpl);
      seen.push(documentImpl.documentElement.dataset.theme);
    }

    expect(seen).toEqual(['ghosty', 'paper', 'dark']);
  });

  it('wraps from custom to dark when there are no user themes', () => {
    const documentImpl = fakeDocument();
    const windowImpl = { localStorage: fakeStorage(), navigator: {} };
    documentImpl.documentElement.dataset.theme = 'custom';

    toggleTheme(windowImpl, documentImpl);

    expect(documentImpl.documentElement.dataset.theme).toBe('dark');
  });

  it('paints a user theme background from its --body-bg', () => {
    const documentImpl = fakeDocument({ userThemes: ['ghosty'] });
    const windowImpl = {
      localStorage: fakeStorage(),
      navigator: {},
      getComputedStyle: () => ({ getPropertyValue: () => '#282c34' }),
    };

    applyTheme(windowImpl, documentImpl, 'ghosty');

    expect(documentImpl.documentElement.style.backgroundColor).toBe('#282c34');
    expect(documentImpl._meta.content).toBe('#282c34');
  });

  it('restarts the cycle at dark from a theme that no longer exists', () => {
    const documentImpl = fakeDocument();
    const windowImpl = { localStorage: fakeStorage(), navigator: {} };
    documentImpl.documentElement.dataset.theme = 'removed';

    toggleTheme(windowImpl, documentImpl);

    expect(documentImpl.documentElement.dataset.theme).toBe('light');
  });

  // A real document, as served on Dark: built-in styles, then the user's.
  function liveDocument() {
    const doc = document.implementation.createHTMLDocument('live');
    doc.head.innerHTML =
      '<style>/* built-in */</style>' +
      '<link rel="stylesheet" href="/custom-themes.css">' +
      '<link rel="stylesheet" href="/themes/ghosty.css" data-user-theme="ghosty">';
    doc.documentElement.dataset.theme = 'dark';
    return doc;
  }
  const liveWindow = () => ({ localStorage: fakeStorage(), navigator: {} });
  const seasonalLinks = (doc) => [...doc.querySelectorAll('link[data-builtin-theme]')];

  describe('seasonal themes', () => {
    it('fetches the stylesheet and switches only once it has loaded', () => {
      const doc = liveDocument();
      const windowImpl = liveWindow();
      const onApplied = vi.fn();

      applyTheme(windowImpl, doc, '2027-new-year', onApplied);

      const [link] = seasonalLinks(doc);
      expect(link.getAttribute('href')).toBe('/themes/2027-new-year.css');
      expect(link.dataset.builtinTheme).toBe('2027-new-year');
      // The choice is saved at once; the page keeps the old theme meanwhile.
      expect(windowImpl.localStorage.getItem('pi-web-theme')).toBe('2027-new-year');
      expect(doc.documentElement.dataset.theme).toBe('dark');
      expect(onApplied).not.toHaveBeenCalled();

      link.dispatchEvent(new Event('load'));

      expect(doc.documentElement.dataset.theme).toBe('2027-new-year');
      expect(doc.documentElement.style.backgroundColor).toBe('rgb(11, 14, 35)');
      expect(onApplied).toHaveBeenCalledTimes(1);
    });

    it('puts the stylesheet after the built-in styles and before the user stylesheets', () => {
      const doc = liveDocument();
      showTheme(liveWindow(), doc, 'christmas-2026');
      const order = [...doc.head.children].map(
        (el) =>
          el.dataset.builtinTheme || el.dataset.userTheme || el.getAttribute('href') || 'style',
      );
      expect(order).toEqual(['style', 'christmas-2026', '/custom-themes.css', 'ghosty']);
    });

    it('switches at once when the stylesheet is already in the document', () => {
      const doc = liveDocument();
      showTheme(liveWindow(), doc, 'christmas-2026');
      seasonalLinks(doc)[0].dispatchEvent(new Event('load'));
      showTheme(liveWindow(), doc, 'dark');

      showTheme(liveWindow(), doc, 'christmas-2026');

      expect(doc.documentElement.dataset.theme).toBe('christmas-2026');
      expect(seasonalLinks(doc)).toHaveLength(1);
    });

    it('fetches nothing for themes that are not seasonal', () => {
      const doc = liveDocument();
      for (const theme of ['light', 'nord', 'dracula', 'custom', 'ghosty', 'dark']) {
        showTheme(liveWindow(), doc, theme);
        expect(doc.documentElement.dataset.theme).toBe(theme);
      }
      expect(seasonalLinks(doc)).toEqual([]);
    });

    // Saving the theme makes the server echo it back over SSE, so the same
    // theme is asked for twice while its stylesheet is still on the way.
    it('waits for the stylesheet when the same theme is asked for again while it loads', () => {
      const doc = liveDocument();
      const windowImpl = liveWindow();
      const first = vi.fn();
      const second = vi.fn();
      applyTheme(windowImpl, doc, '2027-new-year', first);

      showTheme(windowImpl, doc, '2027-new-year', second);

      expect(seasonalLinks(doc)).toHaveLength(1);
      expect(doc.documentElement.dataset.theme).toBe('dark');
      expect(doc.documentElement.style.backgroundColor).toBe('');
      expect(second).not.toHaveBeenCalled();

      seasonalLinks(doc)[0].dispatchEvent(new Event('load'));

      expect(doc.documentElement.dataset.theme).toBe('2027-new-year');
      expect(first).toHaveBeenCalledTimes(1);
      expect(second).toHaveBeenCalledTimes(1);
    });

    it('lets a later switch win over a stylesheet that is still loading', () => {
      const doc = liveDocument();
      const windowImpl = liveWindow();
      applyTheme(windowImpl, doc, '2027-new-year');
      const [link] = seasonalLinks(doc);

      applyTheme(windowImpl, doc, 'nord');
      link.dispatchEvent(new Event('load'));

      expect(doc.documentElement.dataset.theme).toBe('nord');
    });

    it('keeps the current theme when the stylesheet fails to load', () => {
      const doc = liveDocument();
      const onApplied = vi.fn();
      showTheme(liveWindow(), doc, '2027-new-year', onApplied);

      seasonalLinks(doc)[0].dispatchEvent(new Event('error'));

      expect(doc.documentElement.dataset.theme).toBe('dark');
      expect(seasonalLinks(doc)).toEqual([]);
      expect(onApplied).not.toHaveBeenCalled();
    });

    it('cycles from dracula into the seasonal themes and on to custom', () => {
      const doc = liveDocument();
      const windowImpl = liveWindow();
      doc.documentElement.dataset.theme = 'dracula';

      const seen = [];
      for (let i = 0; i < 3; i++) {
        toggleTheme(windowImpl, doc);
        seasonalLinks(doc).at(-1)?.dispatchEvent(new Event('load'));
        seen.push(doc.documentElement.dataset.theme);
      }

      expect(seen).toEqual(['christmas-2026', '2027-new-year', 'custom']);
    });
  });
});
