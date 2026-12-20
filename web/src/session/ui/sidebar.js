export const SIDEBAR_WIDTH_STORAGE_KEY = 'pi-share:v1:sidebar-width';
export const SIDEBAR_COLLAPSED_STORAGE_KEY = 'pi-share:v1:sidebar-collapsed';
export const MIN_CONTENT_WIDTH = 320;

// Width at/below which the session UI switches to the mobile layout (drawer
// sidebars instead of inline panels). Shared so the media query lives in one
// place; see isMobileLayout.
export const MOBILE_BREAKPOINT_PX = 900;
export const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_BREAKPOINT_PX}px)`;

export function isMobileLayout({ windowImpl = window } = {}) {
  if (!windowImpl || typeof windowImpl.matchMedia !== 'function') {
    return false;
  }
  return windowImpl.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

export function getSidebarBounds({ documentImpl = document, windowImpl = window } = {}) {
  const rootStyles = windowImpl.getComputedStyle(documentImpl.documentElement);
  const minWidth = parseFloat(rootStyles.getPropertyValue('--sidebar-min-width')) || 240;
  const maxWidth = parseFloat(rootStyles.getPropertyValue('--sidebar-max-width')) || 720;
  const viewportMaxWidth = windowImpl.innerWidth - MIN_CONTENT_WIDTH;
  return {
    minWidth,
    maxWidth: Math.max(minWidth, Math.min(maxWidth, viewportMaxWidth)),
  };
}

export function clampSidebarWidth(width, env = {}) {
  const { minWidth, maxWidth } = getSidebarBounds(env);
  return Math.max(minWidth, Math.min(maxWidth, width));
}

export function applySidebarWidth(width, env = {}) {
  const { documentImpl = document } = env;
  documentImpl.documentElement.style.setProperty(
    '--sidebar-width',
    `${Math.round(clampSidebarWidth(width, env))}px`,
  );
}

export function loadSidebarWidth({ storage = globalThis.localStorage } = {}) {
  try {
    const raw = storage?.getItem(SIDEBAR_WIDTH_STORAGE_KEY);
    if (raw === null || raw === undefined) return null;
    const width = Number(raw);
    return Number.isFinite(width) ? width : null;
  } catch {
    return null;
  }
}

export function saveSidebarWidth(width, env = {}) {
  const { storage = globalThis.localStorage } = env;
  try {
    storage?.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(Math.round(clampSidebarWidth(width, env))));
  } catch {
    // Ignore storage failures.
  }
}

export function setSidebarOpen(open, { documentImpl = document } = {}) {
  const sidebar = documentImpl.getElementById('sidebar');
  const overlay = documentImpl.getElementById('sidebar-overlay');
  const hamburger = documentImpl.getElementById('hamburger');
  sidebar?.classList.toggle('open', open);
  overlay?.classList.toggle('open', open);
  documentImpl.body?.classList.toggle('sidebar-open', open);
  if (hamburger) hamburger.style.display = open ? 'none' : '';
}

// Tapping the dimmed backdrop behind the mobile drawer closes it.
export function setupSidebarOverlay({ documentImpl = document, onClose } = {}) {
  const overlay = documentImpl.getElementById('sidebar-overlay');
  if (!overlay) return () => {};
  const onTouchStart = (e) => {
    e.preventDefault();
    onClose();
  };
  overlay.addEventListener('click', onClose);
  overlay.addEventListener('touchstart', onTouchStart, { passive: false });
  return () => {
    overlay.removeEventListener('click', onClose);
    overlay.removeEventListener('touchstart', onTouchStart, { passive: false });
  };
}

export function loadSidebarCollapsed({ storage = globalThis.localStorage } = {}) {
  try {
    const raw = storage?.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY);
    return raw === 'true';
  } catch {
    return false;
  }
}

export function saveSidebarCollapsed(collapsed, { storage = globalThis.localStorage } = {}) {
  try {
    storage?.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(collapsed));
  } catch {
    // Ignore storage failures.
  }
}

export function setSidebarCollapsed(
  collapsed,
  { documentImpl = document, windowImpl = window } = {},
) {
  const hamburger = documentImpl.getElementById('hamburger');
  documentImpl.body?.classList.toggle('sidebar-collapsed', collapsed);
  if (hamburger) {
    if (isMobileLayout({ windowImpl })) {
      hamburger.style.display = '';
    } else {
      hamburger.style.display = collapsed ? '' : 'none';
    }
  }
}

// Reflect the desktop collapsed state on the header's #tree-toggle. Looked up
// lazily because the toggle lives in the per-session header, which is rebuilt
// on every session switch while the sidebar itself stays mounted.
export function syncTreeToggle({ documentImpl = document } = {}) {
  const treeToggle = documentImpl.getElementById('tree-toggle');
  if (!treeToggle) return;
  const isCollapsed = !!documentImpl.body?.classList.contains('sidebar-collapsed');
  treeToggle.setAttribute('aria-pressed', isCollapsed ? 'false' : 'true');
}

// Hamburger: open the mobile drawer, or expand the collapsed desktop sidebar.
export function showSidebar({
  documentImpl = document,
  windowImpl = window,
  storage = globalThis.localStorage,
} = {}) {
  if (isMobileLayout({ windowImpl })) {
    setSidebarOpen(true, { documentImpl });
    return;
  }
  setSidebarCollapsed(false, { documentImpl, windowImpl });
  saveSidebarCollapsed(false, { storage });
  syncTreeToggle({ documentImpl });
}

// #hide-sidebar: close the mobile drawer, or collapse the desktop sidebar.
export function hideSidebar({
  documentImpl = document,
  windowImpl = window,
  storage = globalThis.localStorage,
} = {}) {
  if (isMobileLayout({ windowImpl })) {
    setSidebarOpen(false, { documentImpl });
    return;
  }
  setSidebarCollapsed(true, { documentImpl, windowImpl });
  saveSidebarCollapsed(true, { storage });
  syncTreeToggle({ documentImpl });
}

// #tree-toggle: open the mobile drawer, or flip the desktop collapsed state.
export function toggleSidebar({
  documentImpl = document,
  windowImpl = window,
  storage = globalThis.localStorage,
} = {}) {
  if (isMobileLayout({ windowImpl })) {
    setSidebarOpen(true, { documentImpl });
    return;
  }
  const next = !documentImpl.body?.classList.contains('sidebar-collapsed');
  setSidebarCollapsed(next, { documentImpl, windowImpl });
  saveSidebarCollapsed(next, { storage });
  syncTreeToggle({ documentImpl });
}

export function setupSidebarCollapse({
  documentImpl = document,
  windowImpl = window,
  storage = globalThis.localStorage,
} = {}) {
  const env = { documentImpl, windowImpl, storage };
  const collapsed = loadSidebarCollapsed({ storage });
  if (!isMobileLayout({ windowImpl })) {
    setSidebarCollapsed(collapsed, { documentImpl, windowImpl });
  }

  const onHamburger = () => showSidebar(env);
  const onHide = () => hideSidebar(env);
  const onClose = () => setSidebarOpen(false, { documentImpl });
  const onTreeToggle = () => toggleSidebar(env);
  const listeners = [
    [documentImpl.getElementById('hamburger'), onHamburger],
    [documentImpl.getElementById('hide-sidebar'), onHide],
    [documentImpl.getElementById('sidebar-close'), onClose],
    [documentImpl.getElementById('tree-toggle'), onTreeToggle],
  ].filter(([element]) => element);
  for (const [element, handler] of listeners) element.addEventListener('click', handler);

  syncTreeToggle({ documentImpl });

  return () => {
    for (const [element, handler] of listeners) element.removeEventListener('click', handler);
  };
}

export function setupSidebarResize({
  documentImpl = document,
  windowImpl = window,
  storage = globalThis.localStorage,
} = {}) {
  const sidebar = documentImpl.getElementById('sidebar');
  const sidebarResizer = documentImpl.getElementById('sidebar-resizer');
  const env = { documentImpl, windowImpl, storage };
  const savedWidth = loadSidebarWidth({ storage });
  if (savedWidth !== null) applySidebarWidth(savedWidth, env);
  if (!sidebar || !sidebarResizer) return () => {};

  let cleanupDrag = null;

  const stopDrag = (pointerId) => {
    if (cleanupDrag) {
      cleanupDrag(pointerId);
      cleanupDrag = null;
    }
  };

  const onPointerDown = (e) => {
    if (isMobileLayout({ windowImpl })) return;
    if (e.button !== 0) return;

    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebar.getBoundingClientRect().width;
    documentImpl.body.classList.add('sidebar-resizing');
    sidebarResizer.setPointerCapture?.(e.pointerId);

    const onPointerMove = (event) => {
      applySidebarWidth(startWidth + (event.clientX - startX), env);
    };

    const onPointerUp = (event) => stopDrag(event.pointerId);
    const onPointerCancel = (event) => stopDrag(event.pointerId);

    cleanupDrag = (pointerIdToRelease) => {
      documentImpl.body.classList.remove('sidebar-resizing');
      sidebarResizer.releasePointerCapture?.(pointerIdToRelease);
      windowImpl.removeEventListener('pointermove', onPointerMove);
      windowImpl.removeEventListener('pointerup', onPointerUp);
      windowImpl.removeEventListener('pointercancel', onPointerCancel);
      saveSidebarWidth(sidebar.getBoundingClientRect().width, env);
    };

    windowImpl.addEventListener('pointermove', onPointerMove);
    windowImpl.addEventListener('pointerup', onPointerUp);
    windowImpl.addEventListener('pointercancel', onPointerCancel);
  };

  const onDblClick = () => {
    if (isMobileLayout({ windowImpl })) return;
    applySidebarWidth(400, env);
    saveSidebarWidth(400, env);
  };

  const onWindowResize = () => {
    if (isMobileLayout({ windowImpl })) {
      documentImpl.body?.classList.remove('sidebar-collapsed');
      const hamburger = documentImpl.getElementById('hamburger');
      if (hamburger) hamburger.style.display = '';
    } else {
      applySidebarWidth(sidebar.getBoundingClientRect().width, env);
      const collapsed = loadSidebarCollapsed({ storage });
      setSidebarCollapsed(collapsed, { documentImpl, windowImpl });
    }
  };

  sidebarResizer.addEventListener('pointerdown', onPointerDown);
  sidebarResizer.addEventListener('dblclick', onDblClick);
  windowImpl.addEventListener('resize', onWindowResize);

  return () => {
    stopDrag();
    sidebarResizer.removeEventListener('pointerdown', onPointerDown);
    sidebarResizer.removeEventListener('dblclick', onDblClick);
    windowImpl.removeEventListener('resize', onWindowResize);
  };
}
