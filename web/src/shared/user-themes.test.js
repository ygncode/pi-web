import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  listUserThemes,
  starterThemeCss,
  syncUserThemeLinks,
  USER_THEME_NAME_PATTERN,
} from './user-themes.js';

afterEach(() => {
  document.head.querySelectorAll('link').forEach((link) => link.remove());
});

function seedLink(name) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `/themes/${name}.css`;
  link.dataset.userTheme = name;
  document.head.appendChild(link);
  return link;
}

const hrefs = () =>
  Array.from(document.head.querySelectorAll('link'), (link) => link.getAttribute('href'));

describe('user theme stylesheets', () => {
  it('lists the themes the server linked', () => {
    seedLink('ghosty');
    seedLink('paper');
    expect(listUserThemes(document)).toEqual(['ghosty', 'paper']);
  });

  it('lists nothing without a document', () => {
    expect(listUserThemes(undefined)).toEqual([]);
  });

  it('adds a stylesheet for a new theme and removes one for a deleted theme', () => {
    const kept = seedLink('ghosty');
    seedLink('gone');

    syncUserThemeLinks(document, ['ghosty', 'fresh']);

    expect(listUserThemes(document)).toEqual(['ghosty', 'fresh']);
    expect(hrefs()).toEqual(['/themes/ghosty.css', '/themes/fresh.css']);
    expect(document.head.contains(kept)).toBe(true);
  });

  it('keeps the old stylesheet of an edited theme until the new one loads', () => {
    const old = seedLink('ghosty');
    const onLoad = vi.fn();

    syncUserThemeLinks(document, ['ghosty'], { changed: 'ghosty', onLoad });

    expect(document.head.contains(old)).toBe(true);
    expect(listUserThemes(document)).toEqual(['ghosty']);
    const fresh = document.head.querySelector('link[data-user-theme="ghosty"]');
    expect(fresh).not.toBe(old);
    expect(fresh.getAttribute('href')).toMatch(/^\/themes\/ghosty\.css\?v=\d+$/);

    fresh.dispatchEvent(new Event('load'));

    expect(document.head.contains(old)).toBe(false);
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it('drops the old stylesheet when the edited one fails to load', () => {
    const old = seedLink('ghosty');
    syncUserThemeLinks(document, ['ghosty'], { changed: 'ghosty' });
    document.head.querySelector('link[data-user-theme="ghosty"]').dispatchEvent(new Event('error'));
    expect(document.head.contains(old)).toBe(false);
  });

  it('does not refetch themes that did not change', () => {
    const ghosty = seedLink('ghosty');
    const paper = seedLink('paper');
    syncUserThemeLinks(document, ['ghosty', 'paper'], { changed: 'paper' });
    expect(document.head.contains(ghosty)).toBe(true);
    expect(ghosty.getAttribute('href')).toBe('/themes/ghosty.css');
    expect(document.head.contains(paper)).toBe(true);
  });

  it('ignores a payload without a theme list', () => {
    seedLink('ghosty');
    syncUserThemeLinks(document, undefined);
    expect(listUserThemes(document)).toEqual(['ghosty']);
  });
});

describe('user theme names and starter CSS', () => {
  it('matches the names the server accepts', () => {
    const re = new RegExp(`^(?:${USER_THEME_NAME_PATTERN})$`);
    for (const ok of ['ghosty', 'solarized-dark', '9lives', 'a'.repeat(32)]) {
      expect(re.test(ok), ok).toBe(true);
    }
    for (const bad of ['', 'Ghosty', '-lead', 'a b', 'a.b', '../x', 'a'.repeat(33)]) {
      expect(re.test(bad), bad).toBe(false);
    }
  });

  it('starts a theme on its own selector with color tokens only', () => {
    const css = starterThemeCss('ghosty');
    expect(css).toContain('[data-theme="ghosty"] {');
    expect(css).toContain('--body-bg:');
    expect(css).not.toContain('--line-height');
  });
});
