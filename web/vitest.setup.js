// Global vitest setup. Registers @testing-library/jest-dom matchers
// (toBeInTheDocument, toHaveTextContent, …) and auto-cleans rendered
// components between tests so the Svelte migration's component tests stay
// isolated. See docs/dev/svelte-migration-plan.md (Phase 1, testing).
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/svelte';
import { resetRouteCacheForTests } from './src/shared/route-cache.js';
import { resetSessionPrefetch } from './src/routes/session-prefetch.js';

// The route cache and the session prefetches are module state that outlives a
// test; reset them so a page cached by one test never renders from the cache
// in the next, and a request one test left in flight is never handed to it.
afterEach(() => {
  cleanup();
  resetRouteCacheForTests();
  resetSessionPrefetch();
});
