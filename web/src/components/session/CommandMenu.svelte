<script>
  // Session actions menu — Svelte port of live/command-menu.js. Renders the
  // desktop popover + mobile panel (+ the session-list <CommandPalette>) and, in
  // onMount, wires open/close + the action dispatch. Several actions delegate to
  // shared live runtime helpers or click hidden relay buttons (new/terminal).
  import { onMount } from 'svelte';
  import CommandPalette from '../shared/CommandPalette.svelte';
  import { t } from '../../shared/i18n.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { shortcutLabel } from '../../shared/keybindings.js';
  import {
    icon,
    AppWindow,
    Search,
    Pencil,
    GitFork,
    Copy,
    Terminal,
    SquareTerminal,
    ListTree,
    FileDiff,
    ChartColumn,
    BookOpen,
    Keyboard,
    Send,
    CalendarClock,
    Settings,
    Tag,
    TrendingUp,
  } from '../../shared/icons.js';
  import { isMobileLayout } from '../../session/ui/sidebar.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { previewAvailable } from '../../session/preview/preview-panel.svelte.js';
  import { applyVersionStatus, openVersionModal } from '../../shared/version.js';
  import { navigate, handleNavClick, backState } from '../../shared/navigation.js';
  import { pageUrl } from '../../shared/machine.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { openSessionPalette } from '../../shared/command-palette-runtime.js';
  import {
    openModelUsage,
    openFork,
    openDiff,
    openShortcuts,
  } from '../../session/session-modals.svelte.js';
  import { showToast } from '../../shared/toast.js';
  import { addressNamesSession } from '../../session/session-address.js';
  import { askAndRenameSession } from '../../session/sidebar-actions.svelte.js';
  import {
    openTerminalPanel,
    terminalAvailable,
  } from '../../session/terminal/terminal-panel.svelte.js';
  import { sessionTitle } from '../../session/session-title.svelte.js';
  import { USER_DOCS_URL, TELEGRAM_INVITE_URL } from '../../shared/links.js';
  import {
    cloneSession,
    forkSession,
    loadForkEntries,
  } from '../../session/session-menu-actions.js';

  let { sessionId = '', runningSessionIds = null, onOpenPreview = () => {} } = $props();
  const machineId = viewMachine();

  // Close animations must outlast the matching CSS transitions before the panel
  // is display:none'd (see command-menu styles).
  const MOBILE_PANEL_CLOSE_MS = 260;
  const DESKTOP_POPOVER_CLOSE_MS = 160;

  // Primary actions shared by the desktop popover and mobile panel. kbd hints
  // render on desktop only.
  const primaryItems = [
    {
      action: 'list-sessions',
      icon: Search,
      label: 'menu.searchSessions',
      shortcut: 'open-palette',
    },
    { action: 'rename', icon: Pencil, label: 'menu.rename' },
    { action: 'fork', icon: GitFork, label: 'menu.fork' },
    { action: 'clone', icon: Copy, label: 'menu.clone' },
    { action: 'terminal', icon: Terminal, label: 'menu.resumeTerminal' },
    {
      action: 'open-terminal',
      icon: SquareTerminal,
      label: 'terminal.title',
      shortcut: 'toggle-terminal',
    },
    { action: 'open-preview', icon: AppWindow, label: 'previews.title' },
    { action: 'outline', icon: ListTree, label: 'session.outlineTab' },
    { action: 'diff', icon: FileDiff, label: 'menu.diff' },
    { action: 'model-usage', icon: ChartColumn, label: 'menu.modelUsage' },
  ];

  const isAvailable = ({ action }) =>
    (action !== 'open-terminal' || terminalAvailable(machineId)) &&
    (action !== 'open-preview' || previewAvailable(machineId));

  // Footer links/rows.
  const footerItems = [
    {
      kind: 'link',
      href: pageUrl('/schedules', machineId),
      hasBackButton: true,
      icon: CalendarClock,
      label: 'schedules.navTitle',
    },
    // It is about this computer only; other machines do not answer for theirs.
    !machineId &&
      !isServiceMode() && {
        kind: 'link',
        href: pageUrl('/insights', machineId),
        hasBackButton: true,
        icon: TrendingUp,
        label: 'insights.title',
      },
    { kind: 'action', action: 'user-docs', icon: BookOpen, label: 'common.userDocs' },
    {
      kind: 'action',
      action: 'shortcuts',
      icon: Keyboard,
      label: 'shortcuts.title',
      shortcut: 'open-shortcuts-help',
      desktopOnly: true,
    },
    {
      kind: 'link',
      href: TELEGRAM_INVITE_URL,
      external: true,
      icon: Send,
      label: 'common.telegram',
    },
    {
      kind: 'link',
      href: pageUrl('/settings', machineId),
      icon: Settings,
      label: 'common.settings',
      shortcut: 'open-settings',
    },
    // The website has no version of its own to update.
    !isServiceMode() && {
      kind: 'version',
      action: 'version',
      icon: Tag,
      label: 'common.version',
    },
  ].filter(Boolean);

  const toast = (message) => showToast(message, { id: 'command-menu-toast' });

  const clickHidden = (id) => document.getElementById(id)?.click();
  const isMobile = () => isMobileLayout();

  // Filled in onMount. Footer links call this before SPA navigation so the
  // popover does not linger if the session page ever stops unmounting
  // (HomeMenu closes the same way).
  let closeMenu = () => {};

  onMount(() => {
    // The app-wide version controller fills [data-version-status] when it
    // fetches; this menu may mount afterwards (e.g. on in-app navigation).
    applyVersionStatus();
    const menuBtn = document.getElementById('command-menu-btn');
    const desktopPopover = document.getElementById('command-menu-popover');
    const mobileBackdrop = document.getElementById('mobile-command-backdrop');
    const mobilePanel = document.getElementById('mobile-command-panel');
    if (!menuBtn) return;

    // The frames and timers below ask this, because the menu may be opened or closed
    // again before they run.
    let open = false;
    let unmounted = false;
    const isStillHere = () => !unmounted && addressNamesSession({ sessionId, machineId });
    const openCreatedSession = (id) => {
      if (isStillHere()) navigate(pageUrl('/session?id=' + encodeURIComponent(id), machineId));
    };

    const openMobilePanel = () => {
      if (!mobileBackdrop || !mobilePanel) return;
      mobileBackdrop.style.display = '';
      mobilePanel.style.display = '';
      requestAnimationFrame(() => {
        if (!open) return;
        mobileBackdrop.classList.add('open');
        mobilePanel.classList.add('open');
      });
    };
    const closeMobilePanel = () => {
      if (!mobileBackdrop || !mobilePanel) return;
      mobileBackdrop.classList.remove('open');
      mobilePanel.classList.remove('open');
      setTimeout(() => {
        if (!open) {
          mobileBackdrop.style.display = 'none';
          mobilePanel.style.display = 'none';
        }
      }, MOBILE_PANEL_CLOSE_MS);
    };
    const openDesktopPopover = () => {
      if (!desktopPopover) return;
      desktopPopover.style.display = '';
      requestAnimationFrame(() => desktopPopover.classList.toggle('open', open));
    };
    const closeDesktopPopover = () => {
      if (!desktopPopover) return;
      desktopPopover.classList.remove('open');
      setTimeout(() => {
        if (!open) desktopPopover.style.display = 'none';
      }, DESKTOP_POPOVER_CLOSE_MS);
    };

    const openMenu = () => {
      open = true;
      menuBtn.setAttribute('aria-expanded', 'true');
      if (isMobile()) openMobilePanel();
      else openDesktopPopover();
    };
    const hideMenu = () => {
      open = false;
      menuBtn.setAttribute('aria-expanded', 'false');
      closeMobilePanel();
      closeDesktopPopover();
    };
    closeMenu = hideMenu;

    function handleAction(action) {
      switch (action) {
        case 'list-sessions':
          closeMenu();
          openSessionPalette();
          break;
        case 'new-session':
          clickHidden('new-btn');
          closeMenu();
          break;
        case 'terminal':
          clickHidden('resume-btn');
          closeMenu();
          break;
        case 'open-terminal':
          closeMenu();
          openTerminalPanel();
          break;
        case 'open-preview':
          closeMenu();
          onOpenPreview();
          break;
        case 'outline':
          closeMenu();
          sessionRuntime.sidebar?.showOutline();
          break;
        case 'model-usage':
          openModelUsage();
          closeMenu();
          break;
        case 'rename':
          closeMenu();
          // The dialog gives the focus back to what had it.
          menuBtn.focus();
          askAndRenameSession({ id: sessionId, name: sessionTitle.name }, { machineId });
          break;
        case 'fork': {
          closeMenu();
          loadForkEntries(sessionId, { machineId })
            .then((entries) => {
              if (!isStillHere()) return;
              const onSelect = (entryId) => {
                forkSession(sessionId, entryId, { machineId })
                  .then((data) => {
                    if (data.id) openCreatedSession(data.id);
                    else toast(data.error || t('menu.forkFailed'));
                  })
                  .catch(() => toast(t('menu.forkFailed')));
              };
              const opened = openFork({ entries, onSelect });
              if (opened === false) toast(t('menu.noUserMessagesToFork'));
            })
            .catch(() => {
              if (isStillHere()) toast(t('menu.loadMessagesFailed'));
            });
          break;
        }
        case 'clone': {
          closeMenu();
          cloneSession(sessionId, { machineId })
            .then((data) => {
              if (data.id) openCreatedSession(data.id);
              else toast(data.error || t('menu.cloneFailed'));
            })
            .catch(() => toast(t('menu.cloneFailed')));
          break;
        }
        case 'version':
          closeMenu();
          openVersionModal();
          break;
        case 'user-docs':
          closeMenu();
          window.open(USER_DOCS_URL, '_blank', 'noreferrer');
          break;
        case 'shortcuts':
          closeMenu();
          // The sheet gives the focus back to what had it.
          menuBtn.focus();
          openShortcuts();
          break;
        case 'diff':
          closeMenu();
          openDiff({ sessionId });
          break;
        default:
          break;
      }
    }

    const onMenuBtnClick = (e) => {
      e.stopPropagation();
      if (open) closeMenu();
      else openMenu();
    };
    const onDocClick = (e) => {
      if (!open) return;
      if (desktopPopover && desktopPopover.contains(e.target)) return;
      if (menuBtn.contains(e.target)) return;
      closeMenu();
    };
    const onKey = (e) => {
      if (e.key === 'Escape' && open) {
        e.preventDefault();
        e.stopPropagation();
        closeMenu();
      }
    };
    const onContainerClick = (e) => {
      const item =
        e.target.closest('.mobile-command-item') || e.target.closest('.command-menu-item');
      if (!item?.dataset.action) return;
      // The item is about to be hidden, so a mobile sheet that opens hands the focus back here.
      if (isMobile()) menuBtn.focus();
      handleAction(item.dataset.action);
    };
    const containers = [mobilePanel, desktopPopover].filter(Boolean);

    menuBtn.addEventListener('click', onMenuBtnClick);
    mobileBackdrop?.addEventListener('click', hideMenu);
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    containers.forEach((c) => c.addEventListener('click', onContainerClick));

    return () => {
      unmounted = true;
      closeMenu = () => {};
      menuBtn.removeEventListener('click', onMenuBtnClick);
      mobileBackdrop?.removeEventListener('click', hideMenu);
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
      containers.forEach((c) => c.removeEventListener('click', onContainerClick));
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

{#snippet label(item)}
  <span class="menu-item-label">{@html icon(item.icon, { size: 15 })}{t(item.label)}</span>
{/snippet}

{#snippet menuBody(itemClass, sectionClass, desktop)}
  <div class={sectionClass}>
    {#each primaryItems.filter(isAvailable) as item (item.action)}
      <button class={itemClass} type="button" data-action={item.action}
        >{@render label(item)}{#if desktop && item.shortcut}<kbd>{shortcutLabel(item.shortcut)}</kbd
          >{/if}</button
      >
    {/each}
  </div>
  <div class={sectionClass}>
    {#each footerItems.filter((item) => desktop || !item.desktopOnly) as item (item.label)}
      {#if item.kind === 'link'}
        <a
          class={itemClass}
          href={item.href}
          role="menuitem"
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noreferrer' : undefined}
          onclick={(event) => {
            if (item.external) return;
            closeMenu();
            handleNavClick(event, item.href, item.hasBackButton ? { state: backState() } : {});
          }}
          >{@render label(item)}{#if desktop && item.shortcut}<kbd
              >{shortcutLabel(item.shortcut)}</kbd
            >{/if}</a
        >
      {:else if item.kind === 'version'}
        <button
          class={itemClass}
          type="button"
          data-action={item.action}
          data-version-row
          role="menuitem"
          >{@render label(item)}<span class="version-status" data-version-status>…</span></button
        >
      {:else}
        <button class={itemClass} type="button" data-action={item.action}
          >{@render label(item)}{#if desktop && item.shortcut}<kbd
              >{shortcutLabel(item.shortcut)}</kbd
            >{/if}</button
        >
      {/if}
    {/each}
  </div>
{/snippet}

<div
  id="command-menu-popover"
  class="command-menu-popover"
  role="menu"
  aria-labelledby="command-menu-btn"
  style="display: none;"
>
  <div class="command-menu-body">
    {@render menuBody('command-menu-item', 'command-menu-section', true)}
  </div>
</div>
<div id="mobile-command-backdrop" class="mobile-command-backdrop" style="display: none;"></div>
<div id="mobile-command-panel" class="mobile-command-panel" style="display: none;">
  <div class="mobile-command-body">
    {@render menuBody('mobile-command-item', 'mobile-command-section', false)}
  </div>
</div>

<CommandPalette {runningSessionIds} />
