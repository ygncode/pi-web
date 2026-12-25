// Client-side SPA navigation. App.svelte (the root router) wraps
// history.pushState to emit a 'pi:locationchange' event and swaps the active
// page whenever window.location.pathname changes, so pushing a URL here
// navigates between SPA routes (e.g. the sessions index → a session view)
// without a full page reload.

import { currentMachineId, routePath } from './machine.js';

function resolveWindow(windowImpl) {
  if (windowImpl) return windowImpl;
  return typeof window !== 'undefined' ? window : undefined;
}

// `state` is stored on the history entry. Pages that can be reached from more
// than one place (e.g. /schedules) push `{ back: <origin url> }` so their back
// button returns to the actual origin instead of a hardcoded route.
export function navigate(url, { windowImpl, state } = {}) {
  const win = resolveWindow(windowImpl);
  if (!url || !win) return;
  if (win.location?.href) {
    const target = new URL(url, win.location.href);
    if (
      target.origin !== win.location.origin ||
      currentMachineId({ windowImpl: { location: target } }) !==
        currentMachineId({ windowImpl: win })
    ) {
      win.location.assign(url);
      return;
    }
  }
  win.history.pushState(state || {}, '', url);
}

// Click handler for <a> elements that point at an internal SPA route. Defers to
// the browser's default navigation for modified clicks (open in new tab/window),
// non-primary mouse buttons, and already-handled events, so the usual link
// affordances keep working; otherwise it intercepts and navigates client-side.
export function handleNavClick(event, url, { windowImpl, state } = {}) {
  if (!url || !event) return;
  if (event.defaultPrevented) return;
  if (typeof event.button === 'number' && event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(url, { windowImpl, state });
}

// History state for a link into a page (e.g. /schedules) that should offer a
// back button returning to wherever it was opened from.
export function backState({ windowImpl } = {}) {
  const win = resolveWindow(windowImpl);
  if (!win) return {};
  return { back: win.location.pathname + win.location.search };
}

// Pathnames rendered by the SPA router in App.svelte. Anything else (/share,
// /metrics, /api/…, static assets) is server-handled and needs a real load.
const SPA_ROUTES = new Set(['/', '/session', '/settings', '/schedules']);

// Whether clicking `anchor` should stay inside the SPA: a same-origin link to
// an SPA route that doesn't ask for a new browsing context, a download, or an
// external hand-off. Same-page hash links keep their native jump.
export function isSpaRouteLink(anchor, { origin, currentUrl } = {}) {
  if (!anchor || typeof anchor.getAttribute !== 'function') return false;
  const href = anchor.getAttribute('href');
  if (!href || href.startsWith('#')) return false;
  const target = anchor.getAttribute('target');
  if (target && target !== '_self') return false;
  if (anchor.hasAttribute('download')) return false;
  if ((anchor.getAttribute('rel') || '').split(/\s+/).includes('external')) return false;
  let url;
  try {
    url = new URL(href, currentUrl || origin);
  } catch {
    return false;
  }
  if (url.origin !== origin || !SPA_ROUTES.has(routePath(url.pathname))) return false;
  if (currentUrl) {
    const here = new URL(currentUrl);
    if (
      currentMachineId({ windowImpl: { location: here } }) !==
      currentMachineId({ windowImpl: { location: url } })
    )
      return false;
    if (url.hash && here.pathname === url.pathname && here.search === url.search) return false;
  }
  return true;
}

// Delegated document click listener: routes plain clicks on SPA links (e.g.
// a bare <a href="/"> or one inside {@html} content) through navigate()
// instead of a full page load. Links whose own handler already called
// preventDefault (handleNavClick) are left alone.
export function interceptSpaLinkClick(event, { windowImpl } = {}) {
  const win = resolveWindow(windowImpl);
  if (!event || !win || event.defaultPrevented) return;
  if (typeof event.button === 'number' && event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = event.target?.closest?.('a[href]');
  const { origin, href: currentUrl } = win.location;
  if (!isSpaRouteLink(anchor, { origin, currentUrl })) return;
  const url = new URL(anchor.getAttribute('href'), currentUrl);
  event.preventDefault();
  navigate(url.pathname + url.search + url.hash, { windowImpl: win });
}

// Identifies the view a URL renders: the pathname, plus the session id on
// /session. Navigations that keep it (query-only replaceState, FullScreenSheet's
// same-URL push) neither animate nor touch the scroll position.
export function routeViewKey(pathname, search) {
  if (routePath(pathname) !== '/session') return pathname;
  return `${pathname}?id=${new URLSearchParams(search).get('id') || ''}`;
}
