import { describe, expect, it } from 'vitest';
import { applyTheme, toggleTheme } from './theme.js';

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

  it('cycles from christmas-2026 to custom', () => {
    const storage = fakeStorage();
    const documentImpl = fakeDocument();
    const windowImpl = { localStorage: storage, navigator: {} };
    documentImpl.documentElement.dataset.theme = 'christmas-2026';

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
});
