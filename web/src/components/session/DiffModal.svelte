<script>
  // Working-tree diff review modal. Lazy-loads @pierre/diffs (a large,
  // shadow-DOM diff renderer) only when opened, fetches the session's
  // uncommitted diff + any saved review comments, and renders a split/unified
  // CodeView. It shows one file at a time beside the list of changed files, or
  // all of them in one long page. Reviewers drag-select line ranges to attach
  // GitHub-style comments (persisted server-side); "Submit review" composes
  // them into a chat prompt.
  //
  // The CodeView and its annotation boxes live in shadow DOM, so annotation
  // elements are built imperatively with inline styles (CSS custom properties
  // pierce the shadow boundary, so app theme vars still apply).
  import { tick, onMount } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import DiffFileList from './DiffFileList.svelte';
  import DiffMenu from './DiffMenu.svelte';
  import FullScreenSheet from './FullScreenSheet.svelte';
  import { t } from '../../shared/i18n.js';
  import { newClientId } from '../../shared/client-id.js';
  import { showToast } from '../../shared/toast.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import {
    ArrowDown,
    ArrowRight,
    ArrowUp,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Columns2,
    icon,
    iconNode,
    Rows2,
    UnfoldVertical,
    X,
  } from '../../shared/icons.js';
  import { matchesAction } from '../../shared/keybindings.js';
  import { isEditableTarget } from '../../shared/keyboard-nav.js';
  import { loadJSON, saveJSON } from '../../shared/storage.js';
  import {
    getDiff,
    getFileDiff,
    explainDiff,
    getReviewComments,
    saveReviewComment,
    deleteReviewComment,
  } from '../../session/chat/diff-api.js';
  import { buildReviewPrompt } from '../../session/chat/diff-review.js';
  import {
    diffCSS,
    diffItemMetrics,
    diffLayout,
    diffTheme,
    diffThemeType,
    registerDiffTheme,
  } from '../../session/chat/diff-theme.js';
  import { keepRowsBelowLastLine } from '../../session/chat/diff-renderer-fix.js';
  import { canHaveMoreLines, hunkAfterFold, withAllLines } from '../../session/chat/diff-unfold.js';
  import { diffExcerpt } from '../../session/chat/diff-explain.js';
  import {
    fileIcon,
    fileStatus,
    isInDiff,
    listChanges,
    listDiffFiles,
    loadSeen,
    saveSeen,
  } from '../../session/chat/diff-files.js';

  let { open = $bindable(false), sessionId = '' } = $props();
  const machineId = viewMachine();

  let loading = $state(false);
  let errorMsg = $state('');
  let truncated = $state(false);
  let emptyState = $state(''); // '', 'empty', 'notrepo'
  let layout = $state('split');
  let comments = $state.raw([]);
  // Where the paths start, when the session works in a folder below it.
  let repoRoot = '';

  const VIEW_KEY = 'pi-web:v1:diff:view';
  let view = $state(loadJSON(VIEW_KEY, 'one') === 'all' ? 'all' : 'one');
  let files = $state.raw([]);
  let currentPath = $state('');
  // On a phone the list and the file each fill the screen.
  let isFileOpen = $state(false);
  let seen = $state.raw({});
  let paneEl = $state(null);
  let listWrapEl = $state(null);

  const currentIndex = $derived(files.findIndex((file) => file.path === currentPath));
  const current = $derived(files[currentIndex]);
  const isSeen = (file) => seen[file.path] === file.fingerprint;
  const commentCounts = $derived.by(() => {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- built anew each time
    const counts = new Map();
    for (const { file } of comments) counts.set(file, (counts.get(file) ?? 0) + 1);
    return counts;
  });
  let marked = $state.raw(null);
  let explanations = $state.raw({});
  let explanationPath = $state('');
  let explaining = $state('');
  let explainError = $state(null);
  let explanationRequest = null;
  let dismissedExplanation = $state('');
  const explainedPath = $derived(view === 'one' ? currentPath : explanationPath);
  const explanation = $derived(
    Object.hasOwn(explanations, explainedPath) ? explanations[explainedPath] : null,
  );
  const explanationIsStale = $derived(
    !!explanation &&
      files.find(({ path }) => path === explainedPath)?.fingerprint !== explanation.fingerprint,
  );
  const explanationStorageKey = () => `pi-web:v1:explanations:${machineId}:${sessionId}`;

  // Per-file collapse state. The Set holds collapsed file names; the count
  // mirrors its size as $state so the "Collapse all" toggle label is reactive
  // (a raw Set's mutations don't notify Svelte). fileCount is the total once
  // the diff has loaded — drives the "all collapsed?" check. Set is a plain,
  // non-reactive collection here: we don't iterate it in any template, only
  // call has()/add()/delete() imperatively from render callbacks.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- imperative storage; collapsedCount carries the reactivity
  let collapsedFiles = new Set();
  let collapsedCount = $state(0);
  let fileCount = $state(0);
  const allCollapsed = $derived(fileCount > 0 && collapsedCount >= fileCount);

  // The file of a saved comment may be unchanged again, or its lines moved away.
  const strandedComments = $derived(
    comments.filter((comment) => {
      const file = files.find(({ path }) => path === comment.file);
      return !file || !isInDiff(file.diff, comment);
    }),
  );
  const changes = $derived(
    (view === 'all' ? files : current ? [current] : []).flatMap((file) =>
      listChanges(file.diff).map((change) => ({ ...change, path: file.path })),
    ),
  );
  let changeIndex = $state(0);
  let isMenuOpen = $state(false);
  let menu = $state(null);
  let frameEl = $state(null);
  const menuItems = $derived([
    {
      label: t('diff.allInOne'),
      checked: view === 'all',
      onSelect: () => setView(view === 'all' ? 'one' : 'all'),
    },
    ...(view === 'all'
      ? [
          {
            label: allCollapsed ? t('diff.expandAll') : t('diff.collapseAll'),
            onSelect: toggleAllCollapsed,
          },
        ]
      : [
          {
            label: t(current && isSeen(current) ? 'diff.markAsNotSeen' : 'diff.markAsSeen'),
            action: 'diff-toggle-seen',
            onSelect: () => setSeen(current, !isSeen(current)),
          },
        ]),
    {
      label: t('diff.previousFile'),
      action: 'diff-previous-file',
      divider: true,
      disabled: currentIndex <= 0,
      onSelect: () => goToFile(-1),
    },
    {
      label: t('diff.nextFile'),
      action: 'diff-next-file',
      disabled: currentIndex >= files.length - 1,
      onSelect: () => goToFile(1),
    },
    ...(view === 'one' && current?.diff.hunks.length
      ? [
          {
            label: t('diff.explainFile'),
            divider: true,
            disabled: !!explaining,
            onSelect: () => requestExplanation(currentPath),
          },
        ]
      : []),
    ...(view === 'one' && explanation && dismissedExplanation === explainedPath
      ? [{ label: t('diff.showExplanation'), onSelect: () => showExplanation(explainedPath) }]
      : []),
  ]);
  // Matches FullScreenSheet's SHEET_BREAKPOINT.
  const MOBILE_QUERY = '(max-width: 900px)';
  let isMobile = $state(false);
  // Below this the list does not fit beside the file; same as in session.css.
  const PHONE_QUERY = '(max-width: 700px)';
  let isPhone = $state(false);

  // Imperative, non-reactive handles (DOM-heavy; kept out of $state).
  let viewport = null; // container node, owned by CodeView (via the action)
  let diffsMod = null;
  let codeView = null;
  // The full CodeView options. setOptions REPLACES (not merges), so every
  // setOptions call must pass the complete object — otherwise diffStyle/theme
  // changes would wipe enableLineSelection, the gutter "+", and renderAnnotation.
  let codeViewOptions = null;
  let fileDiffs = null; // Map<fileName, FileDiffMetadata>
  let patch = '';
  // Files that have all their lines, by name. A promise while they are loading.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- read by render callbacks only
  const wholeDiffs = new Map();
  // Open comment boxes with what was typed, so that nothing is lost while
  // another file is shown. Keyed by comment id, or draftKey() for a new comment.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- read by render callbacks only
  const composers = new Map(); // { file, startLine, endLine, side, text, body?, ... }
  const unsaved = new SvelteMap(); // composer key → file, only if there is text to keep
  const saving = new SvelteSet(); // composer keys
  const draftNote = $derived(
    [...unsaved.keys()].every((key) => saving.has(key))
      ? 'diff.savingComment'
      : 'diff.finishDrafts',
  );
  let commentsFailed = $state(false);
  const draftFiles = $derived(new Set(unsaved.values()));
  // On mobile one composer is on the screen, above the diff.
  let mobileComposer = '';
  let themeObserver = null;
  // CodeView.updateItem only re-renders when the item's `version` changes, so
  // every (re)built item gets a fresh monotonic version.
  let itemVersion = 0;

  onMount(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mobile = window.matchMedia(MOBILE_QUERY);
    const phone = window.matchMedia(PHONE_QUERY);
    const sync = () => {
      const wasMobile = isMobile;
      const wasPaneHidden = isPaneHidden();
      isMobile = mobile.matches;
      isPhone = phone.matches;
      if (wasPaneHidden !== isPaneHidden()) tick().then(() => codeView && showItems());
      if (isMobile === wasMobile) return;
      // A turned iPad: the comment box moves between the diff and the screen.
      hideMobileComposeSheet();
      for (const { file } of [...composers.values()]) refreshItem(file);
    };
    sync();
    // Two columns of code are too narrow there.
    if (isMobile) layout = 'unified';
    mobile.addEventListener('change', sync);
    phone.addEventListener('change', sync);
    return () => {
      mobile.removeEventListener('change', sync);
      phone.removeEventListener('change', sync);
    };
  });

  // The mount container is driven by an action rather than bind:this: the
  // action mounts when <FullScreenSheet> reveals its body (open) and is
  // destroyed when it tears down (close), which is exactly the diff lifecycle.
  // CodeView fully owns this node's subtree, so Svelte never reconciles it.
  function mountDiff(node) {
    viewport = node;
    init(node);
    return {
      destroy() {
        teardown();
      },
    };
  }

  // Resolve `promise` but reject with a stage-labelled timeout if it stalls, so
  // a hang surfaces (in the UI and the console) as a specific step rather than
  // an opaque "Loading diff…". The stage names are logged for support.
  function withStage(stage, promise, ms) {
    const started = performance.now();
    console.info(`[diff] ${stage}: start`);
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        const err = new Error(`__diff_timeout__:${stage}`);
        reject(err);
      }, ms);
    });
    return Promise.race([promise, timeout]).then(
      (value) => {
        clearTimeout(timer);
        console.info(`[diff] ${stage}: done in ${Math.round(performance.now() - started)}ms`);
        return value;
      },
      (err) => {
        clearTimeout(timer);
        console.error(
          `[diff] ${stage}: failed after ${Math.round(performance.now() - started)}ms`,
          err,
        );
        throw err;
      },
    );
  }

  // Best-effort: a failure here must not block the diff.
  const loadComments = () =>
    withStage('reviews', getReviewComments(sessionId, { machineId }), 15000)
      .then((r) => {
        commentsFailed = false;
        return r.comments || [];
      })
      .catch(() => {
        commentsFailed = true;
        return [];
      });

  async function retryComments() {
    const node = viewport;
    const savedComments = await loadComments();
    if (viewport !== node || commentsFailed) return;
    comments = savedComments;
    for (const file of new Set(comments.map((comment) => comment.file))) refreshItem(file);
  }

  async function init(node) {
    // Also true when the sheet was opened again meanwhile: that is another node.
    const isClosed = () => viewport !== node;
    loading = true;
    errorMsg = '';
    emptyState = '';
    try {
      // Load the (large, lazy) renderer and the diff in parallel; surface
      // whichever stalls. Saved comments are best-effort — a failure there must
      // not block the diff.
      const [mod, diffRes] = await Promise.all([
        withStage(
          'renderer',
          import('@pierre/diffs').catch((cause) => {
            throw new Error(t('diff.notLoaded'), { cause });
          }),
          30000,
        ),
        withStage('diff', getDiff(sessionId, { machineId }), 25000),
      ]);
      if (isClosed()) return;
      diffsMod = mod;
      const savedComments = await loadComments();
      if (isClosed()) return;
      comments = savedComments;
      repoRoot = diffRes.root || '';
      truncated = diffRes.truncated === true;
      if (!diffRes.isRepo) {
        emptyState = 'notrepo';
        loading = false;
        return;
      }
      patch = diffRes.diff || '';
      const diffs = mod.parsePatchFiles(patch).flatMap((p) => p.files);
      if (diffs.length === 0) {
        emptyState = 'empty';
        loading = false;
        return;
      }
      // A file that git no longer tracks but that is still there comes twice, as
      // deleted and then as new. The new one has its content.
      fileDiffs = new Map(diffs.map((f) => [f.name, f]));
      fileCount = fileDiffs.size;
      files = listDiffFiles([...fileDiffs.values()]);
      try {
        explanations = JSON.parse(sessionStorage.getItem(explanationStorageKey())) ?? {};
      } catch {
        explanations = {};
      }
      seen = loadSeen(sessionId, machineId);
      currentPath = (files.find((file) => !isSeen(file)) ?? files[0]).path;
      loading = false;
      // Let the container un-hide before CodeView measures its height.
      await tick();
      if (isClosed()) return;
      buildCodeView();
    } catch (err) {
      if (isClosed()) return;
      const savedComments = comments.length ? comments : await loadComments();
      if (isClosed()) return;
      comments = savedComments;
      const msg = String(err?.message || err);
      errorMsg = msg.startsWith('__diff_timeout__')
        ? `${t('diff.timeout')} (${msg.split(':')[1] || ''})`
        : msg;
      loading = false;
    }
  }

  function teardown() {
    cancelExplanation();
    explainError = null;
    explanations = {};
    explanationPath = '';
    dismissedExplanation = '';
    marked = null;
    hideMobileComposeSheet();
    themeObserver?.disconnect();
    themeObserver = null;
    try {
      codeView?.cleanUp();
    } catch {
      /* ignore */
    }
    viewport = null;
    codeView = null;
    codeViewOptions = null;
    fileDiffs = null;
    patch = '';
    wholeDiffs.clear();
    comments = [];
    repoRoot = '';
    files = [];
    currentPath = '';
    isFileOpen = false;
    composers.clear();
    unsaved.clear();
    saving.clear();
    commentsFailed = false;
    truncated = false;
    mobileComposer = '';
    loading = false;
    errorMsg = '';
    emptyState = '';
    collapsedFiles = new Set();
    collapsedCount = 0;
    fileCount = 0;
  }

  function buildCodeView() {
    const { CodeView } = diffsMod;
    registerDiffTheme(diffsMod);
    keepRowsBelowLastLine(diffsMod);
    codeViewOptions = {
      diffStyle: layout,
      themeType: diffThemeType(),
      theme: diffTheme,
      unsafeCSS: diffCSS,
      itemMetrics: diffItemMetrics,
      layout: diffLayout,
      overflow: 'wrap',
      diffIndicators: 'classic',
      hunkSeparators: 'line-info-basic',
      expansionLineCount: Infinity,
      // Otherwise a press is lost while the view scrolls and for 120 ms after it.
      pointerEventsOnScroll: true,
      enableLineSelection: true,
      enableGutterUtility: true,
      lineHoverHighlight: 'both',
      stickyHeaders: true,
      disableFileHeader: view === 'one',
      renderAnnotation: (annotation) => renderAnnotation(annotation),
      renderHeaderPrefix: (fileDiff) => buildCollapseToggle(fileDiff),
      renderHeaderMetadata: (fileDiff) => buildExplainButtons(fileDiff),
      onGutterUtilityClick: (range, context) => onGutterUtilityClick(range, context),
      onSelectedLinesChange: (selection) => (marked = selection),
      onPostRender: (node, { fileDiff }) => {
        markCurrentChange(node, fileDiff?.name);
        prepareFolds(node, fileDiff);
        if (isWritingOutOfView() && writingIn.checkVisibility()) {
          writingIn.focus({ preventScroll: true });
        }
      },
    };
    codeView = new CodeView(codeViewOptions);
    codeView.setup(viewport);
    showItems();

    // Live-follow the app theme: re-theme the diff when the user switches it.
    themeObserver = new MutationObserver(() => applyOptions({ themeType: diffThemeType() }));
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }

  // setOptions replaces the whole options object, so always merge into the
  // retained codeViewOptions and pass the complete object.
  function applyOptions(patch) {
    if (!codeView || !codeViewOptions) return;
    codeViewOptions = { ...codeViewOptions, ...patch };
    codeView.setOptions(codeViewOptions);
    codeView.render();
  }

  // The renderer keeps the heights it measures. While the list hides the file they
  // would all be 0, and the file would stay empty.
  const isPaneHidden = () => isPhone && !isFileOpen;

  function showItems() {
    const shown = isPaneHidden()
      ? []
      : view === 'all'
        ? files.map((file) => file.diff)
        : [fileDiffs.get(currentPath)];
    codeView.setItems(shown.map((file) => makeItem(file)));
    codeView.render();
    // Only then the renderer knows what is below the last change.
    if (view === 'one' && shown.length) loadAllLines(shown[0]);
  }

  // Resolves to true when the file has all its lines, else to the text that says why not.
  function loadAllLines(part) {
    if (!canHaveMoreLines(part)) return Promise.resolve(t('diff.unfoldFailed'));
    const loaded = wholeDiffs.get(part.name);
    if (loaded) return loaded.name ? Promise.resolve(true) : loaded;
    const node = viewport;
    const loading = (async () => {
      let result = t('diff.unfoldFailed');
      try {
        const { diff } = await getFileDiff(
          sessionId,
          { path: part.name, previous: part.prevName },
          { machineId },
        );
        if (viewport !== node || !codeView) return result;
        const whole = withAllLines(diffsMod, { part, patch, wholePatch: diff });
        if (whole) {
          wholeDiffs.set(part.name, whole);
          if (view === 'all' || currentPath === part.name) codeView.updateItem(makeItem(part));
          return true;
        }
        result = t('diff.unfoldChanged');
      } catch {
        // Too large, a file that may hold secrets, or no connection.
      }
      // A later click tries again.
      if (viewport === node) wholeDiffs.delete(part.name);
      return result;
    })();
    wholeDiffs.set(part.name, loading);
    return loading;
  }

  async function unfold(part, hunkIndex, isKeyboard) {
    const node = viewport;
    const result = await loadAllLines(part);
    if (viewport !== node || !codeView) return;
    if (result !== true) {
      showToast(result, { id: 'diff-toast', duration: 5000 });
      return;
    }
    const item = codeView.getRenderedItems().find(({ id }) => id === part.name);
    item?.instance.expandHunk(hunkIndex, 'both');
    // The fold that had the focus is gone.
    if (isKeyboard) viewport.focus({ preventScroll: true });
  }

  // The renderer writes English and gives the folds no way to use them by keyboard.
  function prepareFolds(node, shownDiff) {
    const part = fileDiffs?.get(shownDiff?.name);
    if (!part) return;
    for (const wrapper of node.shadowRoot?.querySelectorAll('[data-separator-wrapper]') ?? []) {
      const text = wrapper.querySelector('[data-unmodified-lines]');
      const count = parseInt(text?.textContent, 10);
      if (!count) continue;
      text.textContent =
        count === 1 ? t('diff.unchangedLine') : t('diff.unchangedLines', { count });
      if (!canHaveMoreLines(part)) continue;
      const separator = wrapper.parentElement;
      const isWhole = !shownDiff.isPartial;
      if (!isWhole && !wrapper.querySelector('[data-expand-button]')) {
        const place = document.createElement('div');
        place.dataset.expandButton = '';
        place.append(iconNode(UnfoldVertical, { size: 14 }));
        wrapper.prepend(place);
      } else if (isWhole) {
        const place = wrapper.querySelector('[data-expand-button]');
        place?.removeAttribute('role');
        place?.replaceChildren(iconNode(UnfoldVertical, { size: 14 }));
      }
      wrapper.setAttribute('role', 'button');
      wrapper.tabIndex = 0;
      wrapper.title = t('diff.unfold');
      const show = (event) => {
        event.preventDefault();
        event.stopPropagation();
        const hunkIndex = isWhole
          ? Number(separator.dataset.expandIndex)
          : hunkAfterFold(part, separator);
        if (hunkIndex >= 0) unfold(part, hunkIndex, event.type === 'keydown');
      };
      wrapper.onclick = show;
      wrapper.onkeydown = (event) => {
        if (event.key === 'Enter' || event.key === ' ') show(event);
      };
    }
  }

  function setView(next) {
    if (next === view) return;
    codeView?.clearSelectedLines?.();
    view = next;
    saveJSON(VIEW_KEY, next);
    if (!codeView) return;
    hideMobileComposeSheet();
    applyOptions({ disableFileHeader: next === 'one' });
    showItems();
    showStartOfFile();
  }

  function showStartOfFile() {
    changeIndex = Math.max(
      0,
      changes.findIndex(({ path }) => path === currentPath),
    );
    codeView.scrollTo(
      view === 'one'
        ? { type: 'position', position: 0, behavior: 'instant' }
        : { type: 'item', id: currentPath, align: 'start', behavior: 'instant' },
    );
    markCurrentChanges();
  }

  function goToChange(step) {
    if (!codeView || !changes.length || isPaneHidden()) return;
    changeIndex = (changeIndex + step + changes.length) % changes.length;
    const { path, oldStart, newStart, newEnd } = changes[changeIndex];
    if (view === 'all') {
      currentPath = path;
      if (collapsedFiles.has(path)) toggleFileCollapsed(path);
    }
    const isAddition = newEnd > newStart;
    codeView.scrollTo({
      type: 'line',
      id: path,
      lineNumber: isAddition ? newStart : oldStart,
      side: isAddition ? 'additions' : 'deletions',
      align: 'center',
      behavior: 'instant',
    });
    markCurrentChanges();
  }

  // The renderer only draws what is on the screen, so this runs again after it.
  function markCurrentChange(node, path) {
    const change = changes[changeIndex];
    for (const cell of node.shadowRoot?.querySelectorAll('[data-column-number]') ?? []) {
      const line = Number(cell.dataset.columnNumber);
      const isCurrent =
        change?.path === path &&
        ((cell.dataset.lineType === 'change-addition' &&
          line >= change.newStart &&
          line < change.newEnd) ||
          (cell.dataset.lineType === 'change-deletion' &&
            line >= change.oldStart &&
            line < change.oldEnd));
      cell.toggleAttribute('data-current-change', isCurrent);
    }
  }

  function markCurrentChanges() {
    for (const { id, element } of codeView?.getRenderedItems?.() ?? []) {
      markCurrentChange(element, id);
    }
  }

  function goToFile(step) {
    const file = files[currentIndex + step];
    if (file) showFile(file.path);
  }

  async function showFile(path) {
    if (!codeView) return;
    const wasList = isPhone && !isFileOpen;
    if (path !== currentPath) codeView.clearSelectedLines?.();
    hideMobileComposeSheet();
    currentPath = path;
    isFileOpen = true;
    mobileComposer = [...composers].find(([, composer]) => composer.file === path)?.[0] ?? '';
    // On a phone the diff has no size before it is on the screen.
    await tick();
    if (!codeView || currentPath !== path) return;
    if (view === 'one' || wasList) showItems();
    showStartOfFile();
    if (wasList) paneEl?.querySelector('.diff-file-back')?.focus();
  }

  // Also the back gesture, which closes the sheet when this returns false.
  function backToList() {
    if (!isPhone || !isFileOpen) return false;
    hideMobileComposeSheet();
    isFileOpen = false;
    if (codeView) showItems();
    tick().then(() => listWrapEl?.querySelector('[aria-current]')?.focus());
    return true;
  }

  function setSeen(file, isNowSeen) {
    const { [file.path]: _, ...others } = seen;
    seen = isNowSeen ? { ...others, [file.path]: file.fingerprint } : others;
    // Files that are no longer changed are forgotten.
    saveSeen(
      sessionId,
      machineId,
      Object.fromEntries(Object.entries(seen).filter(([path]) => fileDiffs.has(path))),
    );
  }

  function markSeenAndGoOn() {
    setSeen(current, true);
    if (currentIndex < files.length - 1) goToFile(1);
    else backToList();
  }

  const KEYS = {
    'diff-next-change': () => goToChange(1),
    'diff-previous-change': () => goToChange(-1),
    'diff-next-file': () => goToFile(1),
    'diff-previous-file': () => goToFile(-1),
    'diff-toggle-seen': () => setSeen(current, !isSeen(current)),
  };

  // Before the keys of the chat behind this window, which use the same letters.
  function onKeydown(event) {
    if (!files.length || event.metaKey || event.ctrlKey || event.altKey) return;
    // The target is the renderer's element for everything in its shadow DOM.
    const target = event.composedPath()[0];
    if (isEditableTarget(target) || isWritingOutOfView()) return;
    // Something else is open on top of this window.
    if (target !== document.body && !target.contains?.(frameEl) && !frameEl?.contains(event.target))
      return;
    const action = Object.keys(KEYS).find((id) => matchesAction(id, event));
    if (!action || (event.repeat && action === 'diff-toggle-seen')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!isMenuOpen) {
      KEYS[action]();
      return;
    }
    // Only what the open menu shows, and the focus stays at its button.
    const item = menuItems.find((entry) => entry.action === action);
    if (!item || item.disabled) return;
    menu.close();
    item.onSelect();
  }

  $effect(() => {
    if (!open) return;
    document.addEventListener('keydown', onKeydown, true);
    return () => document.removeEventListener('keydown', onKeydown, true);
  });

  function makeItem(file) {
    return {
      id: file.name,
      type: 'diff',
      fileDiff: wholeDiffs.get(file.name)?.name ? wholeDiffs.get(file.name) : file,
      annotations: annotationsFor(file.name),
      // Folding is for the long page; a file shown by itself has no header to unfold it.
      collapsed: view === 'all' && collapsedFiles.has(file.name),
      version: ++itemVersion,
    };
  }

  // Chevron rendered as the file-header prefix. Lives inside the diffs shadow
  // DOM but we attach a real click listener directly on the button; the
  // library calls renderHeaderPrefix again on each updateItem, so the chevron
  // icon stays in sync after toggleFileCollapsed.
  function buildCollapseToggle(fileDiff) {
    const collapsed = collapsedFiles.has(fileDiff.name);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', collapsed ? t('diff.expandFile') : t('diff.collapseFile'));
    btn.style.cssText =
      'display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;' +
      'background:transparent;border:0;cursor:pointer;color:var(--muted,#858a96);padding:0;' +
      'margin-right:2px;border-radius:3px;flex-shrink:0;';
    btn.appendChild(iconNode(collapsed ? ChevronRight : ChevronDown, { size: 14 }));
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleFileCollapsed(fileDiff.name);
    });
    return btn;
  }

  function buildExplainButtons(fileDiff) {
    const actions = document.createElement('span');
    if (fileDiff.hunks.length) {
      if (Object.hasOwn(explanations, fileDiff.name)) {
        actions.append(
          styledButton(t('diff.showExplanation'), () => showExplanation(fileDiff.name)),
        );
      }
      actions.append(styledButton(t('diff.explainFile'), () => requestExplanation(fileDiff.name)));
    }
    return actions;
  }

  function setFileCollapsed(fileName, collapsed) {
    if (collapsed) collapsedFiles.add(fileName);
    else collapsedFiles.delete(fileName);
    collapsedCount = collapsedFiles.size;
  }

  function toggleFileCollapsed(fileName) {
    setFileCollapsed(fileName, !collapsedFiles.has(fileName));
    refreshItem(fileName);
  }

  function toggleAllCollapsed() {
    if (!fileDiffs) return;
    const names = [...fileDiffs.keys()];
    const collapse = !names.every((n) => collapsedFiles.has(n));
    for (const name of names) setFileCollapsed(name, collapse);
    for (const name of names) refreshItem(name);
  }

  function annotationsFor(fileName) {
    const saved = comments
      .filter((c) => c.file === fileName)
      .map((c) => ({
        side: c.side === 'old' ? 'deletions' : 'additions',
        lineNumber: c.endLine,
        metadata: c,
      }));
    const key = draftKey(fileName);
    if (isComposerShown(key)) {
      const { side, endLine } = composers.get(key);
      saved.push({ side, lineNumber: endLine, metadata: { __draft: key } });
    }
    return saved;
  }

  const draftKey = (fileName) => `draft:${fileName}`;
  const isComposerShown = (key) => composers.has(key) && (!isMobile || key === mobileComposer);

  function openComposer(key, composer) {
    const previous = composers.get(mobileComposer);
    hideMobileComposeSheet();
    composers.set(key, composer);
    mobileComposer = key;
    // Turning the phone must not put the list in its place.
    isFileOpen = true;
    if (previous && previous.file !== composer.file) refreshItem(previous.file);
    refreshItem(composer.file);
  }

  function closeComposer(key) {
    composers.delete(key);
    unsaved.delete(key);
    if (key === mobileComposer) hideMobileComposeSheet();
  }

  function refreshItem(fileName) {
    const file = fileDiffs?.get(fileName);
    if (!file || !codeView || (view === 'one' && fileName !== currentPath)) return;
    if (isPaneHidden()) return;
    const becameEmpty = annotationsFor(fileName).length === 0;
    codeView.updateItem(makeItem(file));
    // CodeView's reconcileHeights stops re-measuring a file once it has zero
    // annotations, so removing the last comment/draft strands the height the
    // annotation reserved (a tall gap). Bumping unsafeCSS — the only option with
    // no visual effect that still resets the per-item layout cache — forces a
    // clean re-measure that reclaims it. Highlighting is cached, so no reflash.
    if (becameEmpty) forceRelayout();
  }

  let relayoutNonce = 0;
  function forceRelayout() {
    if (!codeView || !codeViewOptions) return;
    codeViewOptions = {
      ...codeViewOptions,
      unsafeCSS: `${diffCSS}/* relayout ${++relayoutNonce} */`,
    };
    codeView.setOptions(codeViewOptions);
    codeView.render();
  }

  // The gutter "+" button (shown on line hover / after a drag-selection) opens
  // a comment composer for the hovered line or the selected range. In a
  // CodeView the callback also receives the file item as context.
  function onGutterUtilityClick(range, context) {
    const id = context?.item?.id;
    if (!range || !id) return;
    const side = range.endSide || range.side || 'additions';
    const a = range.start;
    const b = range.end ?? range.start;
    codeView?.clearSelectedLines?.();
    const key = draftKey(id);
    const existing = unsaved.has(key) ? composers.get(key) : null;
    openComposer(
      key,
      existing ?? {
        // Kept by the server, so that saving again after a lost answer adds no second one.
        id: newClientId('rc'),
        file: id,
        startLine: Math.min(a, b),
        endLine: Math.max(a, b),
        side,
        text: '',
      },
    );
    if (existing && !isMobile) {
      codeView.scrollTo({
        type: 'line',
        id,
        lineNumber: existing.endLine,
        side: existing.side,
        align: 'nearest',
      });
    }
  }

  function setLayout(next) {
    if (next === layout) return;
    layout = next;
    applyOptions({ diffStyle: next });
  }

  async function persistComment(key, payload) {
    const composer = composers.get(key);
    if (!composer || composer.saving) return;
    composer.saving = true;
    saving.add(key);
    unsaved.set(key, composer.file);
    composer.syncFields?.();
    try {
      const { comment: saved } = await saveReviewComment(sessionId, payload, { machineId });
      if (!open || composers.get(key) !== composer) return;
      if (!saved?.id) throw new Error('missing saved comment');
      closeComposer(key);
      comments = comments.some((c) => c.id === saved.id)
        ? comments.map((c) => (c.id === saved.id ? saved : c))
        : [...comments, saved];
      refreshItem(composer.file);
    } catch {
      if (!open || composers.get(key) !== composer) return;
      composer.failed = true;
    } finally {
      composer.saving = false;
      saving.delete(key);
      composer.syncFields?.();
    }
  }

  async function removeComment(comment) {
    if (unsaved.has(comment.id) || composers.get(comment.id)?.saving) {
      showToast(t(saving.has(comment.id) ? 'diff.savingComment' : 'diff.finishDrafts'), {
        id: 'diff-toast',
      });
      return;
    }
    const node = viewport;
    try {
      await deleteReviewComment(sessionId, comment.id, { machineId });
      if (!open || viewport !== node) return;
      closeComposer(comment.id);
      comments = comments.filter((c) => c.id !== comment.id);
      refreshItem(comment.file);
    } catch {
      showToast(t('diff.saveFailed'), { id: 'diff-toast' });
    }
  }

  function submitReview() {
    const prompt = buildReviewPrompt(comments, { root: repoRoot });
    const textarea = document.getElementById('pi-chat-message');
    if (textarea) {
      textarea.value = prompt;
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.focus();
    }
    open = false;
    showToast(t('diff.reviewSubmitted'), { id: 'diff-toast' });
  }

  function showExplanation(path) {
    explanationPath = path;
    dismissedExplanation = '';
    explainError = null;
  }

  function cancelExplanation() {
    explanationRequest?.abort();
    explanationRequest = null;
    explaining = '';
  }

  async function requestExplanation(path, range) {
    if (explanationRequest) return;
    const file = files.find((file) => file.path === path);
    if (!file) return;
    showExplanation(path);
    // Marked lines can also be unfolded ones.
    const whole = range && wholeDiffs.get(path);
    const excerpt = diffExcerpt(whole?.name ? whole : file.diff, range);
    if (!excerpt || excerpt.tooLarge) {
      explainError = {
        path,
        key: excerpt?.tooLarge ? 'diff.explainTooLarge' : 'diff.explainUnavailable',
      };
      return;
    }
    const controller = new AbortController();
    explanationRequest = controller;
    explaining = path;
    try {
      const { text, model } = await explainDiff(
        sessionId,
        {
          file: path,
          previousFile: file.diff.prevName,
          scope: range ? 'lines' : 'file',
          code: excerpt.code,
          locale: document.documentElement.lang,
        },
        { machineId, signal: controller.signal },
      );
      if (explanationRequest !== controller || !open) return;
      const { [path]: _, ...other } = explanations;
      explanations = Object.fromEntries([
        ...Object.entries(other).slice(-19),
        [path, { text, model, range, fingerprint: file.fingerprint }],
      ]);
      if (view === 'all') refreshItem(path);
      try {
        sessionStorage.setItem(explanationStorageKey(), JSON.stringify(explanations));
      } catch {
        // Review still works without browser storage.
      }
    } catch (error) {
      if (explanationRequest === controller && open) {
        explainError = {
          path,
          key: error?.status === 400 ? 'diff.explainUnavailable' : 'diff.explainFailed',
        };
      }
    } finally {
      if (explanationRequest === controller) {
        explanationRequest = null;
        explaining = '';
      }
    }
  }

  // ── Imperative annotation DOM (rendered inside shadow DOM) ──

  const BOX_STYLE =
    'display:flex;flex-direction:column;gap:4px;margin:8px 16px 10px 2ch;padding:12px 12px 8px 16px;' +
    'max-width:560px;' +
    'border-radius:7px;background:color-mix(in srgb,var(--sheet-bg) 93%,var(--text));' +
    'color:var(--text);font-family:var(--font-interface);font-size:13px;line-height:1.55;';
  const SOFT = 'var(--text-quiet)';
  const META_STYLE = `color:${SOFT};font-size:12px;margin-right:auto;`;
  const ROW_STYLE = 'display:flex;gap:4px;align-items:center;justify-content:flex-end;';

  function styledButton(label, onClick, primary) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.style.cssText =
      `cursor:pointer;border:0;border-radius:7px;min-height:${isMobile ? 44 : 28}px;padding:0 10px;` +
      'background:transparent;font:inherit;font-size:12px;' +
      (primary
        ? 'color:color-mix(in srgb,var(--accent) 25%,var(--text));font-weight:600;'
        : `color:${SOFT};`);
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function rangeLabel(startLine, endLine) {
    return startLine === endLine
      ? t('diff.line', { line: startLine })
      : t('diff.lines', { start: startLine, end: endLine });
  }

  // A mobile composer is moved out of the shadow DOM so it can sit above
  // the keyboard. Keep the same fields when the renderer redraws.
  let mobileSheetEl = null;

  function hideMobileComposeSheet() {
    mobileSheetEl?.remove();
    mobileSheetEl = null;
  }

  // Chrome takes the focus from a comment box that is scrolled so far away that the
  // renderer no longer draws it. The user is still writing there.
  let writingIn = null;
  const isWritingOutOfView = () =>
    !!writingIn?.isConnected && document.activeElement === document.body;

  function composeBox(key, composer, onSave, onCancel) {
    const box = document.createElement('div');
    if (isMobile && mobileSheetEl) return box;
    box.style.cssText = BOX_STYLE;
    box.addEventListener('click', (e) => e.stopPropagation());
    if (isMobile) {
      box.style.cssText +=
        'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px) + var(--keyboard-inset,0px));' +
        'z-index:1000;max-width:none;margin:0;padding:12px;box-shadow:0 10px 30px rgba(0,0,0,.5);';
    }

    const meta = document.createElement('div');
    meta.style.cssText = META_STYLE;
    meta.textContent = rangeLabel(composer.startLine, composer.endLine);

    const textarea = document.createElement('textarea');
    textarea.rows = isMobile ? 4 : 3;
    textarea.value = composer.text;
    textarea.addEventListener('input', () => {
      composer.text = textarea.value;
      if (composer.text.trim() !== (composer.body ?? '').trim()) unsaved.set(key, composer.file);
      else unsaved.delete(key);
    });
    textarea.addEventListener('focus', () => (writingIn = textarea));
    textarea.addEventListener('blur', () => {
      if (textarea.checkVisibility()) writingIn = null;
    });
    textarea.placeholder = t('diff.commentPlaceholder');
    textarea.style.cssText =
      'width:100%;box-sizing:border-box;resize:vertical;border-radius:7px;padding:6px 8px;font:inherit;' +
      'background:var(--sheet-bg);color:var(--text);border:1px solid var(--sheet-line);outline-color:var(--accent);';
    if (isMobile) textarea.style.fontSize = '16px';

    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    status.style.color = 'var(--text-soft)';
    const row = document.createElement('div');
    row.style.cssText = ROW_STYLE;
    const cancel = styledButton(t('diff.cancel'), onCancel, false);
    const save = styledButton(
      t('diff.save'),
      () => {
        const body = textarea.value.trim();
        if (body) onSave(body);
      },
      true,
    );
    composer.syncFields = () => {
      cancel.disabled = save.disabled = textarea.readOnly = !!composer.saving;
      status.textContent = composer.saving
        ? t('diff.savingComment')
        : composer.failed
          ? t('diff.saveFailed')
          : '';
      status.hidden = !status.textContent;
    };
    composer.syncFields();
    row.append(cancel, save);
    box.append(meta, textarea, status, row);
    queueMicrotask(() => textarea.focus());
    if (!isMobile) return box;
    document.body.appendChild(box);
    mobileSheetEl = box;
    return document.createElement('div');
  }

  function renderAnnotation(annotation) {
    const meta = annotation.metadata || {};

    const comment = meta;
    const key = meta.__draft || comment.id;
    if (isComposerShown(key)) {
      const composer = composers.get(key);
      const { file, startLine, endLine, side } = composer;
      return composeBox(
        key,
        composer,
        (body) => {
          const payload = meta.__draft
            ? {
                id: composer.id,
                file,
                startLine,
                endLine,
                side: side === 'deletions' ? 'old' : 'new',
                body,
              }
            : { ...comment, body };
          persistComment(key, payload);
        },
        () => {
          closeComposer(key);
          refreshItem(file);
        },
      );
    }

    const box = document.createElement('div');
    box.style.cssText = BOX_STYLE;
    box.addEventListener('click', (e) => e.stopPropagation());

    const metaEl = document.createElement('div');
    metaEl.style.cssText = META_STYLE;
    metaEl.textContent =
      rangeLabel(comment.startLine, comment.endLine) +
      (comment.side === 'old' ? ` · ${t('diff.oldVersion')}` : '');

    const body = document.createElement('div');
    body.style.cssText = 'white-space:pre-wrap;word-break:break-word;';
    body.textContent = comment.body;

    const row = document.createElement('div');
    row.style.cssText = ROW_STYLE;
    row.append(
      styledButton(
        t('diff.edit'),
        () => {
          openComposer(comment.id, composers.get(comment.id) ?? { ...comment, text: comment.body });
        },
        false,
      ),
      styledButton(t('diff.delete'), () => removeComment(comment), false),
    );

    row.prepend(metaEl);
    box.append(body, row);
    return box;
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<FullScreenSheet
  bind:open
  title={t('diff.title')}
  showHeader={false}
  backdropClass="diff-sheet-backdrop"
  panelClass="diff-sheet-panel"
  bodyClass="diff-sheet-body"
  onBack={backToList}
>
  {#snippet iconButton(image, label, onclick, disabled = false)}
    <button
      type="button"
      class="diff-icon-button"
      aria-label={label}
      title={label}
      {disabled}
      {onclick}>{@html icon(image, { size: 16 })}</button
    >
  {/snippet}
  {#snippet commentList(list)}
    <ul class="diff-comment-list">
      {#each list as comment (comment.id)}
        <li>
          <strong>{comment.file}</strong>
          <span
            >{rangeLabel(comment.startLine, comment.endLine)}{comment.side === 'old'
              ? ` · ${t('diff.oldVersion')}`
              : ''}</span
          >
          <p>{comment.body}</p>
          <button type="button" class="diff-text-button" onclick={() => removeComment(comment)}
            >{t('diff.delete')}</button
          >
        </li>
      {/each}
    </ul>
  {/snippet}
  {#snippet commentsNotice()}
    <p class="diff-comments-failed" role="alert">
      {t('diff.commentsFailed')}
      <button type="button" class="diff-text-button" onclick={retryComments}
        >{t('start.retry')}</button
      >
    </p>
  {/snippet}
  {#snippet sendButton()}
    <button type="button" class="diff-submit" onclick={submitReview}
      >{comments.length === 1
        ? t('diff.sendOne')
        : t('diff.sendMany', { count: comments.length })}</button
    >
  {/snippet}
  {#snippet closeButton()}
    {@render iconButton(X, t('common.close'), () => (open = false))}
  {/snippet}
  {#snippet changeSteps()}
    <div class="diff-steps">
      {#if changes.length}
        {@render iconButton(ArrowUp, t('diff.previousChange'), () => goToChange(-1))}
        {@render iconButton(ArrowDown, t('diff.nextChange'), () => goToChange(1))}
      {/if}
      <span class="diff-position" aria-live="polite"
        >{changes.length
          ? t('diff.changePosition', { current: changeIndex + 1, total: changes.length })
          : current && t(fileStatus(current.type).label)}</span
      >
    </div>
  {/snippet}
  {#snippet nextButton()}
    {#if view === 'one'}
      <button
        type="button"
        class="diff-next"
        title={currentIndex < files.length - 1 ? t('diff.seenNext') : t('diff.markAsSeen')}
        onclick={markSeenAndGoOn}
        >{currentIndex < files.length - 1 ? t('diff.nextFile') : t('diff.done')}{@html icon(
          ArrowRight,
          { size: 15 },
        )}</button
      >
    {/if}
  {/snippet}

  <div
    class="diff-frame"
    class:has-files={files.length}
    class:file-open={isFileOpen}
    bind:this={frameEl}
  >
    {#if files.length}
      <aside class="diff-side" bind:this={listWrapEl}>
        <header class="diff-side-head">
          <h3>{t('diff.changes')}</h3>
          <span class="diff-files-progress"
            >{t('diff.seenCount', {
              seen: files.filter(isSeen).length,
              total: files.length,
            })}</span
          >
          {#if isPhone}{@render closeButton()}{/if}
        </header>
        <DiffFileList
          {files}
          {currentPath}
          {commentCounts}
          {draftFiles}
          {truncated}
          {isSeen}
          onSelect={showFile}
          onToggleSeen={(file) => setSeen(file, !isSeen(file))}
        />
        {#if comments.length || unsaved.size || commentsFailed}
          <footer class="diff-side-foot">
            {#if commentsFailed}{@render commentsNotice()}{/if}
            {#if strandedComments.length}
              <details class="diff-stranded">
                <summary>{t('diff.strandedComments', { count: strandedComments.length })}</summary>
                {@render commentList(strandedComments)}
              </details>
            {/if}
            {#if unsaved.size}
              <p class="diff-finish-draft" role="status">{t(draftNote)}</p>
            {:else if comments.length}
              {@render sendButton()}
            {/if}
          </footer>
        {/if}
      </aside>
    {/if}
    <section class="diff-pane" bind:this={paneEl}>
      <header class="diff-file-bar">
        {#if files.length && isPhone}
          <button
            type="button"
            class="diff-icon-button diff-file-back"
            aria-label={t('diff.backToList')}
            onclick={backToList}>{@html icon(ChevronLeft, { size: 20 })}</button
          >
        {/if}
        {#if view === 'one' && current}
          <h3 class="diff-file-title" title={current.path}>
            {#if !isPhone}{@html icon(fileIcon(current.name), { size: 15 })}{/if}
            <span class="diff-file-name">{current.name}</span>
            <span class="diff-file-folder">{current.folder.slice(0, -1)}</span>
          </h3>
        {:else}
          <h3 class="diff-file-title">
            <span class="diff-file-name">{t(files.length ? 'diff.files' : 'diff.title')}</span>
          </h3>
        {/if}
        {#if files.length}
          {#if !isPhone}
            {@render changeSteps()}
            {@render iconButton(
              layout === 'split' ? Columns2 : Rows2,
              t(layout === 'split' ? 'diff.unified' : 'diff.split'),
              () => setLayout(layout === 'split' ? 'unified' : 'split'),
            )}
          {/if}
          <DiffMenu
            items={menuItems}
            label={t('diff.more')}
            note={t('diff.explainHint')}
            bind:open={isMenuOpen}
            bind:this={menu}
          />
          {#if !isPhone}{@render nextButton()}{/if}
        {/if}
        {#if !isPhone || !files.length}{@render closeButton()}{/if}
      </header>

      {#if loading}
        <p class="diff-status">{t('diff.loading')}</p>
      {:else if errorMsg}
        <p class="diff-status diff-status-error">{errorMsg}</p>
      {:else if emptyState}
        <p class="diff-status">{t(emptyState === 'notrepo' ? 'diff.notRepo' : 'diff.empty')}</p>
        {#if truncated}<p class="diff-notice">{t('diff.truncated')}</p>{/if}
      {:else if view === 'one' && current?.diff.hunks.length === 0}
        <p class="diff-status">
          {#if current.type === 'rename-pure'}
            {t('diff.renamedOnly', { path: current.diff.prevName })}
          {:else if current.diff.prevMode && !current.diff.newObjectId}
            {current.diff.mode === '100755' ? t('diff.nowExecutable') : t('diff.notExecutable')}
          {:else}
            {t('diff.noText')}
          {/if}
        </p>
      {/if}
      {#if !loading && !files.length && commentsFailed}{@render commentsNotice()}{/if}
      {#if !loading && !files.length && comments.length}
        <!-- For example after everything was committed: the comments are still there. -->
        <section class="diff-kept-comments" aria-label={t('diff.savedComments')}>
          <h4>{t('diff.savedComments')}</h4>
          {@render commentList(comments)}
          {@render sendButton()}
        </section>
      {/if}
      {#if explainedPath && dismissedExplanation !== explainedPath && (explanation || explaining === explainedPath || explainError?.path === explainedPath)}
        <section class="diff-explanation" aria-label={t('diff.explanation')}>
          <header>
            <div class="diff-explanation-heading">
              <strong
                >{explanation?.range ? t('diff.lineExplanation') : t('diff.explanation')}</strong
              >
              {#if view === 'all'}<span>{explainedPath}</span>{/if}
              {#if explanation?.range}
                <span
                  >{rangeLabel(
                    Math.min(
                      explanation.range.start,
                      explanation.range.end ?? explanation.range.start,
                    ),
                    Math.max(
                      explanation.range.start,
                      explanation.range.end ?? explanation.range.start,
                    ),
                  )}</span
                >
              {/if}
              {#if explanation?.model}<span>{explanation.model}</span>{/if}
            </div>
            <button
              type="button"
              class="diff-text-button"
              onclick={explaining === explainedPath
                ? cancelExplanation
                : () => (dismissedExplanation = explainedPath)}
              >{t(explaining === explainedPath ? 'common.cancel' : 'common.close')}</button
            >
          </header>
          {#if explaining === explainedPath}
            <p role="status">{t('diff.explaining')}</p>
          {:else if explainError?.path === explainedPath}
            <p class="diff-explanation-error" role="alert">{t(explainError.key)}</p>
          {/if}
          {#if explanation && explaining !== explainedPath}
            {#if explanationIsStale}<p class="diff-explanation-stale">
                {t('diff.explanationStale')}
              </p>{/if}
            <p class="diff-explanation-text">{explanation.text}</p>
          {/if}
        </section>
      {/if}
      <div
        class="diff-codeview"
        tabindex="-1"
        class:two-columns={view === 'one' &&
          layout === 'split' &&
          !['new', 'deleted'].includes(current?.type)}
        use:mountDiff
        hidden={!files.length || (view === 'one' && current?.diff.hunks.length === 0)}
      ></div>
      {#if marked || (explaining && explaining !== explainedPath)}
        <div class="diff-explain-actions">
          {#if marked}
            <button
              type="button"
              class="diff-text-button diff-text-button-strong"
              disabled={!!explaining}
              onclick={() => requestExplanation(marked.id, marked.range)}
              >{t('diff.explainLines')}</button
            >
            <span>{t('diff.explainSends')}</span>
          {/if}
          {#if explaining && explaining !== explainedPath}
            <span role="status">{t('diff.explaining')}</span>
            <button type="button" class="diff-text-button" onclick={cancelExplanation}
              >{t('common.cancel')}</button
            >
          {/if}
        </div>
      {/if}
      {#if files.length && isPhone}
        <footer class="diff-file-foot">
          {@render changeSteps()}
          {@render nextButton()}
        </footer>
      {/if}
    </section>
  </div>
</FullScreenSheet>

<!-- Styles live in internal/ui/embedded/styles/session.css (the app loads global
     stylesheets, not Svelte-scoped <style> blocks — see ModelUsageModal). -->
