import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';

// All CSS lives in internal/ui/embedded/styles/*.css. Svelte-scoped <style>
// blocks are not supported: the export bundle compiles with emitCss:false, so
// scoped styles would silently diverge between the live app and the export.
const srcRoot = path.dirname(fileURLToPath(import.meta.url));

function svelteFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return svelteFiles(full);
    return entry.name.endsWith('.svelte') ? [full] : [];
  });
}

function hasStyleBlock(source) {
  return parse(source, { modern: true }).css !== null;
}

describe('Svelte components', () => {
  it('detects real <style> blocks but ignores comments mentioning them', () => {
    expect(hasStyleBlock('<div></div>\n<style>div { color: red; }</style>')).toBe(true);
    expect(hasStyleBlock('<div></div>\n<!-- no <style> blocks here -->')).toBe(false);
  });

  it('carry no scoped <style> blocks', () => {
    const files = svelteFiles(srcRoot);
    expect(files.length).toBeGreaterThan(0);
    const offenders = files
      .filter((file) => hasStyleBlock(fs.readFileSync(file, 'utf8')))
      .map((file) => path.relative(srcRoot, file));
    expect(offenders).toEqual([]);
  });
});
