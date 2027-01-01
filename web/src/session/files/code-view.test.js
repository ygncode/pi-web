import { afterEach, expect, it } from 'vitest';
import { EditorState } from '@codemirror/state';
import { loadActiveLocale, resetI18n, seedLanguage } from '../../shared/i18n.js';
import { phrases } from './code-view.js';

afterEach(() => resetI18n());

it('gives the search panel and the diff their words in the user language', async () => {
  seedLanguage({ locale: 'de' });
  await loadActiveLocale();
  const state = EditorState.create({ extensions: [phrases()] });
  for (const english of ['Find', 'Replace', 'next', 'match case', 'replace all'])
    expect(state.phrase(english)).not.toBe(english);
  expect(state.phrase('$ unchanged lines', 17)).toMatch(/17/);
  expect(state.phrase('$ unchanged lines', 17)).not.toBe('17 unchanged lines');
});

it('keeps the English words in English', () => {
  seedLanguage({ locale: 'en' });
  const state = EditorState.create({ extensions: [phrases()] });
  expect(state.phrase('Find')).toBe('Find');
  expect(state.phrase('$ unchanged lines', 3)).toBe('3 unchanged lines');
});
