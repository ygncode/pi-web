import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const LOCALES = resolve(__dirname, 'src/shared/locales');

// The sign-in page is no part of the app and is written by Go (internal/ui/signin_page.go),
// which gets its texts in all languages from here.
const signInTexts = {
  name: 'signin-texts',
  async generateBundle() {
    const texts = {};
    for (const file of readdirSync(LOCALES).filter((name) => /^[a-z]+\.js$/.test(name))) {
      const { default: strings } = await import(pathToFileURL(resolve(LOCALES, file)).href);
      texts[file.slice(0, -3)] = Object.fromEntries(
        Object.entries(strings).filter(([key]) => key.startsWith('signIn.')),
      );
    }
    this.emitFile({ type: 'asset', fileName: 'signin-texts.json', source: JSON.stringify(texts) });
  },
};

export default defineConfig({
  // The Go server serves built assets under /static/. Without this, the chunk
  // loader resolves dynamic imports against /assets/ and they 404.
  base: '/static/',
  plugins: [svelte(), signInTexts],
  build: {
    manifest: true,
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: {
        app: resolve(__dirname, 'src/main.js'),
      },
      // No manualChunks: naming a chunk for a lazily imported package (highlight.js,
      // @pierre/diffs, shiki) can pull shared helpers into it, and then every page
      // loads the whole chunk before it renders. import() already splits them.
    },
  },
});
