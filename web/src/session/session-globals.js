// Page-global wiring for the live session view. Called once by <SessionPage>
// after the model + navigateTo are ready.
//
// Covers: done-notifier, keyboard navigation, global keyboard shortcuts, and
// the mobile visual-viewport / scroll-lock handlers.

import * as doneNotifier from './chat/done-notifier.js';
import { setupDoneCue } from './done-cue.js';
import * as sidebarApi from './ui/sidebar.js';
import { openSessionPalette } from '../shared/command-palette-runtime.js';
import { setupKeyboardNav } from '../shared/keyboard-nav.js';
import { pageUrl } from '../shared/machine.js';
import { currentMachineName } from '../shared/machines-store.svelte.js';
import { navigate } from '../shared/navigation.js';
import { machineSessions } from '../index/machine-sessions.svelte.js';
import { confirmRequest } from '../shared/confirm-dialog.svelte.js';
import { matchesAction } from '../shared/keybindings.js';
import { openShortcuts, toggleProjects } from './session-modals.svelte.js';
import { sessionRuntime } from './session-runtime.js';
import { toggleFlow } from './swarm-flow.svelte.js';
import { terminalAvailable, toggleTerminalPanel } from './terminal/terminal-panel.svelte.js';
import { toggleTheme, syncThemeIcons } from '../shared/theme.js';

// The bar iPadOS shows for a hardware keyboard is about 55px high. Anything much
// smaller is rounding in what the browser reports while zoomed.
const MIN_KEYBOARD_HEIGHT_PX = 20;

export function setupSessionGlobals({ windowImpl, documentImpl, sessionId, machineId }) {
  const target = windowImpl;

  // Track the listeners we add directly so the SPA can tear them down on
  // unmount (and tests stay isolated). Helpers like the version checker /
  // palette manage their own lifecycles.
  const cleanups = [];
  const on = (host, type, handler, opts) => {
    host.addEventListener(type, handler, opts);
    cleanups.push(() => host.removeEventListener(type, handler, opts));
  };

  // Done-notifier (desktop notification + app badge when a worker finishes).
  doneNotifier.renewPushSubscription({ windowImpl: target });
  cleanups.push(doneNotifier.setupAppBadgeClearing({ documentImpl, windowImpl: target }));
  const doneCue = setupDoneCue({
    windowImpl: target,
    documentImpl,
    sessionId,
    machineId,
    announce: () =>
      doneNotifier.notifyDone({
        documentImpl,
        windowImpl: target,
        machineId,
        machineName: currentMachineName(machineId),
      }),
  });
  cleanups.push(doneCue.dispose);
  on(target, 'pi-worker-running', doneCue.runStarted);
  const isInSwarm = () => machineSessions(machineId).index.isInSwarm(sessionId);
  on(target, 'pi-worker-done', (event) => {
    const { detail } = event;
    if (detail.sessionId !== sessionId || detail.machineId !== machineId) return;
    if (detail.noResponse) return;
    // Sessions of a swarm are silent. The server says when there is news, see below.
    if (isInSwarm()) return;
    doneCue.runDone();
  });
  on(target, 'pi-swarm-news', () => isInSwarm() && doneCue.runDone());

  cleanups.push(
    setupKeyboardNav({
      windowImpl: target,
      documentImpl,
      openSettings: () => navigate(pageUrl('/settings', machineId), { windowImpl: target }),
    }),
  );

  // Session list palette (Cmd+K / "List Sessions" menu item). The Svelte
  // <CommandPalette> component owns the palette and registers its API in
  // command-palette-runtime.

  // ── Global keyboard shortcuts ──────────────────────────────────────────────
  // Cmd+K — session list palette
  on(target, 'keydown', (e) => {
    if (matchesAction('open-palette', e)) {
      e.preventDefault();
      openSessionPalette();
    }
  });

  // Cmd+B — toggle sidebar/tree
  on(target, 'keydown', (e) => {
    if (matchesAction('toggle-sidebar', e)) {
      e.preventDefault();
      const sidebar = documentImpl.getElementById('sidebar');
      if (sidebarApi.isMobileLayout({ windowImpl: target })) {
        const isOpen = sidebar?.classList.contains('open');
        sidebarApi.setSidebarOpen(!isOpen, { documentImpl });
      } else {
        const isCollapsed = documentImpl.body?.classList.contains('sidebar-collapsed');
        const next = !isCollapsed;
        sidebarApi.setSidebarCollapsed(next, { documentImpl });
        sidebarApi.saveSidebarCollapsed(next);
      }
    }
  });

  // Cmd+T — new session
  on(target, 'keydown', (e) => {
    if (matchesAction('new-session', e)) {
      e.preventDefault();
      const newBtn = documentImpl.getElementById('new-btn');
      if (newBtn) newBtn.click();
    }
  });

  // Cmd+Shift+L — system theme toggle. Capture phase so the browser doesn't
  // swallow it before we see it.
  on(
    target,
    'keydown',
    (e) => {
      // <ConfirmDialog> keeps the other shortcuts from firing, but it listens later.
      if (matchesAction('toggle-theme', e) && !confirmRequest.current) {
        e.preventDefault();
        e.stopPropagation();
        toggleTheme(target, documentImpl, () => syncThemeIcons(documentImpl));
      }
    },
    { capture: true },
  );

  // Cmd+Shift+N — toggle scratchpad (right sidebar)
  on(target, 'keydown', (e) => {
    if (matchesAction('toggle-scratchpad', e)) {
      e.preventDefault();
      sessionRuntime.rightSidebar?.toggle();
    }
  });

  // Ctrl+` — terminal panel, when it is turned on
  on(target, 'keydown', (e) => {
    if (matchesAction('toggle-terminal', e) && terminalAvailable(machineId)) {
      e.preventDefault();
      toggleTerminalPanel();
    }
  });

  // Cmd+Shift+E — the swarm as a picture, in a session that leads one
  on(target, 'keydown', (e) => {
    if (
      matchesAction('toggle-swarm-flow', e) &&
      machineSessions(machineId).index.leadsSwarm(sessionId)
    ) {
      e.preventDefault();
      if (!e.repeat) toggleFlow(machineId, sessionId);
    }
  });

  // Cmd+P — toggle the manage projects modal (replaces the browser's print dialog)
  on(target, 'keydown', (e) => {
    if (matchesAction('open-projects', e)) {
      e.preventDefault();
      toggleProjects();
    }
  });

  // Cmd+/ — keyboard shortcuts help modal (the <ShortcutsModal> Svelte
  // component, opened via the shared sessionModals store).
  on(target, 'keydown', (e) => {
    if (matchesAction('open-shortcuts-help', e)) {
      e.preventDefault();
      openShortcuts();
    }
  });

  const newSessionHeaderBtn = documentImpl.getElementById('new-session-header-btn');
  if (newSessionHeaderBtn) {
    on(newSessionHeaderBtn, 'click', (e) => {
      e.stopPropagation();
      documentImpl.getElementById('new-btn')?.click();
    });
  }

  // iOS lays the on-screen keyboard over the page: only the visual viewport
  // shrinks, and it can pan. Publish the part that stays visible, so the layout
  // fits above the keyboard (see "On-screen keyboard" in session.css).
  if (target.visualViewport) {
    const root = documentImpl.documentElement;
    const handleVisualViewportChange = () => {
      const { height, scale = 1, offsetTop } = target.visualViewport;
      // Pinch zoom divides the height by the scale; only a keyboard changes this.
      const visibleHeight = height * scale;
      const covered = root.clientHeight - visibleHeight;
      const keyboardOpen = covered >= MIN_KEYBOARD_HEIGHT_PX;
      // Zoomed in, the offset is where the user looks, not a shift of the page.
      const pan = keyboardOpen && scale < 1.01 ? Math.min(Math.max(0, offsetTop), covered) : 0;
      root.classList.toggle('pi-keyboard-open', keyboardOpen);
      root.style.setProperty('--viewport-height', `${visibleHeight}px`);
      root.style.setProperty('--viewport-offset-top', `${pan}px`);
      root.style.setProperty('--keyboard-inset', `${keyboardOpen ? covered - pan : 0}px`);
      const header = documentImpl.querySelector('.session-header-bar');
      if (header) header.style.transform = `translateY(${Math.max(0, offsetTop)}px)`;
    };
    on(target.visualViewport, 'resize', handleVisualViewportChange);
    on(target.visualViewport, 'scroll', handleVisualViewportChange);
    on(target, 'resize', handleVisualViewportChange);
    handleVisualViewportChange();
    cleanups.push(() => {
      if (!root.classList.contains('pi-keyboard-open')) return;
      root.classList.remove('pi-keyboard-open');
      for (const name of ['--viewport-height', '--viewport-offset-top', '--keyboard-inset'])
        root.style.removeProperty(name);
    });
  }

  // Prevent the mobile browser from auto-scrolling the layout viewport when the
  // keyboard opens.
  on(target, 'scroll', () => {
    if (target.scrollY !== 0 || target.scrollX !== 0) target.scrollTo(0, 0);
  });
  on(documentImpl, 'scroll', () => {
    if (
      documentImpl.documentElement.scrollTop !== 0 ||
      documentImpl.documentElement.scrollLeft !== 0
    ) {
      documentImpl.documentElement.scrollTop = 0;
      documentImpl.documentElement.scrollLeft = 0;
    }
    if (documentImpl.body.scrollTop !== 0 || documentImpl.body.scrollLeft !== 0) {
      documentImpl.body.scrollTop = 0;
      documentImpl.body.scrollLeft = 0;
    }
  });

  return () => {
    for (const fn of cleanups) fn();
    cleanups.length = 0;
  };
}
