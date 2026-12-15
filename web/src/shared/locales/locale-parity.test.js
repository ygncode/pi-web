import { describe, expect, it } from 'vitest';
import en from './en.js';

// Every locale file next to en.js is covered automatically, so a newly added
// language is held to the same parity rules without editing this test.
const localeModules = import.meta.glob(['./*.js', '!./en.js', '!./*.test.js'], {
  eager: true,
  import: 'default',
});
const locales = Object.entries(localeModules)
  .map(([path, strings]) => ({ code: path.replace(/^\.\/|\.js$/g, ''), strings }))
  .sort((a, b) => a.code.localeCompare(b.code));

const FIX_HINT = 'run python3 scripts/sync_locales.py';
const enKeys = Object.keys(en);

// Same placeholder syntax that t() substitutes in i18n.js.
function placeholderNames(value) {
  return [...new Set([...String(value).matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
}

function report(code, problem, lines) {
  return `${code}.js ${problem} (${lines.length}) — ${FIX_HINT}:\n  ${lines.join('\n  ')}`;
}

describe('locale parity with en.js', () => {
  it('discovers the built-in locale files', () => {
    expect(locales.length).toBeGreaterThan(0);
    for (const { code, strings } of locales) {
      expect(strings, `${code}.js must default-export a key → string object`).toBeTypeOf('object');
    }
  });

  it('en.js values are non-empty strings', () => {
    const bad = enKeys.filter((key) => typeof en[key] !== 'string' || en[key].trim() === '');
    expect(bad, `en.js has empty or non-string values:\n  ${bad.join('\n  ')}`).toEqual([]);
  });

  describe.each(locales)('$code', ({ code, strings }) => {
    it('has every en.js key', () => {
      const missing = enKeys.filter((key) => !Object.hasOwn(strings, key));
      expect(missing, report(code, 'is missing en.js keys', missing)).toEqual([]);
    });

    it('has no keys that en.js lacks', () => {
      const stale = Object.keys(strings).filter((key) => !Object.hasOwn(en, key));
      expect(stale, report(code, 'has stale keys not in en.js', stale)).toEqual([]);
    });

    it('keeps the English {placeholder} names', () => {
      const mismatched = enKeys
        .filter((key) => Object.hasOwn(strings, key))
        .filter((key) => placeholderNames(strings[key]).join() !== placeholderNames(en[key]).join())
        .map((key) => `${key}: en ${JSON.stringify(en[key])} vs ${JSON.stringify(strings[key])}`);
      expect(mismatched, report(code, 'has placeholder mismatches', mismatched)).toEqual([]);
    });

    it('has only non-empty string values', () => {
      const empty = Object.keys(strings).filter(
        (key) => typeof strings[key] !== 'string' || strings[key].trim() === '',
      );
      expect(empty, report(code, 'has empty or non-string values', empty)).toEqual([]);
    });
  });
});
