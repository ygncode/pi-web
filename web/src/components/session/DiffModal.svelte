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
  import { SvelteMap } from 'svelte/reactivity';
  import DiffFileList from './DiffFileList.svelte';
  import FullScreenSheet from './FullScreenSheet.svelte';
  import { t } from '../../shared/i18n.js';
  import { newClientId } from '../../shared/client-id.js';
  import { showToast } from '../../shared/toast.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import {
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    icon,
    iconNode,
  } from '../../shared/icons.js';
  import { loadJSON, saveJSON } from '../../shared/storage.js';
  import {
    getDiff,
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
  import { diffExcerpt } from '../../session/chat/diff-explain.js';
  import { listDiffFiles, loadSeen, saveSeen } from '../../session/chat/diff-files.js';

  let { open = $bindable(false), sessionId = '' } = $props();
  const machineId = viewMachine();

  let loading = $state(false);
  let errorMsg = $state('');
  let truncated = $state(false);
  let submitBlocked = $state(false);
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

  const typeLabel = $derived(
    current?.type === 'new'
      ? t('diff.typeNew')
      : current?.type === 'deleted'
        ? t('diff.typeDeleted')
        : current?.type.startsWith('rename')
          ? t('diff.typeRenamed')
          : '',
  );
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

  // Matches FullScreenSheet's SHEET_BREAKPOINT. Drives where the toolbar
  // renders (header on desktop, second row in body on mobile) and feeds the
  // mobile-only CSS pumped into the shadow DOM via unsafeCSS.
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
  // Open comment boxes with what was typed, so that nothing is lost while
  // another file is shown. Keyed by comment id, or draftKey() for a new comment.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- read by render callbacks only
  const composers = new Map(); // { file, startLine, endLine, side, text, body?, ... }
  const unsaved = new SvelteMap(); // composer key → file, only if there is text to keep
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
        withStage('renderer', import('@pierre/diffs'), 30000),
        withStage('diff', getDiff(sessionId, { machineId }), 25000),
      ]);
      if (isClosed()) return;
      diffsMod = mod;
      const savedComments = await withStage(
        'reviews',
        getReviewComments(sessionId, { machineId }),
        15000,
      )
        .then((r) => r.comments || [])
        .catch(() => []);
      if (isClosed()) return;
      comments = savedComments;
      repoRoot = diffRes.root || '';
      truncated = diffRes.truncated === true;
      if (!diffRes.isRepo) {
        emptyState = 'notrepo';
        loading = false;
        return;
      }
      const diffs = mod.parsePatchFiles(diffRes.diff || '').flatMap((p) => p.files);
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
    comments = [];
    repoRoot = '';
    files = [];
    currentPath = '';
    isFileOpen = false;
    composers.clear();
    unsaved.clear();
    submitBlocked = false;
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
      enableLineSelection: true,
      enableGutterUtility: true,
      lineHoverHighlight: 'both',
      stickyHeaders: true,
      disableFileHeader: view === 'one',
      renderAnnotation: (annotation) => renderAnnotation(annotation),
      renderHeaderPrefix: (fileDiff) => buildCollapseToggle(fileDiff),
      onGutterUtilityClick: (range, context) => onGutterUtilityClick(range, context),
      onSelectedLinesChange: (selection) => (marked = selection),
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
  const isPaneHidden = () => isPhone && view === 'one' && !isFileOpen;

  function showItems() {
    const shown =
      view === 'all' ? [...fileDiffs.values()] : isPaneHidden() ? [] : [fileDiffs.get(currentPath)];
    codeView.setItems(shown.map((file) => makeItem(file)));
    codeView.render();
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
    codeView.scrollTo(
      next === 'one'
        ? { type: 'position', position: 0, behavior: 'instant' }
        : { type: 'item', id: currentPath, align: 'start', behavior: 'instant' },
    );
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
    showItems();
    codeView.scrollTo({ type: 'position', position: 0, behavior: 'instant' });
    if (wasList) paneEl?.querySelector('.diff-file-back')?.focus();
  }

  // Also the back gesture, which closes the sheet when this returns false.
  function backToList() {
    if (!isPhone || view !== 'one' || !isFileOpen) return false;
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
    const next = files[currentIndex + 1];
    if (next) showFile(next.path);
  }

  function makeItem(file) {
    return {
      id: file.name,
      type: 'diff',
      fileDiff: file,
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
    const actions = document.createElement('span');
    actions.append(btn);
    if (fileDiff.hunks.length) {
      actions.append(styledButton(t('diff.explainFile'), () => requestExplanation(fileDiff.name)));
      if (Object.hasOwn(explanations, fileDiff.name)) {
        actions.append(
          styledButton(t('diff.showExplanation'), () => showExplanation(fileDiff.name)),
        );
      }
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
    if (!unsaved.size) submitBlocked = false;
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
      composer.syncFields?.();
    }
  }

  async function removeComment(comment) {
    if (unsaved.has(comment.id) || composers.get(comment.id)?.saving) {
      submitBlocked = true;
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
    if (unsaved.size) {
      submitBlocked = true;
      return;
    }
    const prompt = buildReviewPrompt(comments, { root: repoRoot });
    if (!prompt) {
      showToast(t('diff.noComments'), { id: 'diff-toast' });
      return;
    }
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
    const excerpt = diffExcerpt(file.diff, range);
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
    'color:var(--text);font-family:var(--font-sans);font-size:13px;line-height:1.55;';
  const SOFT = 'color-mix(in srgb,var(--text) 78%,var(--body-bg))';
  const META_STYLE = `color:${SOFT};font-size:12px;margin-right:auto;`;
  const ROW_STYLE = 'display:flex;gap:4px;align-items:center;justify-content:flex-end;';

  function styledButton(label, onClick, primary) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.style.cssText =
      `cursor:pointer;border:0;border-radius:7px;min-height:${isMobile ? 44 : 28}px;padding:0 10px;` +
      'background:transparent;font:inherit;font-size:12px;' +
      (primary ? 'color:var(--accent);font-weight:600;' : `color:${SOFT};`);
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function rangeLabel(startLine, endLine) {
    return startLine === endLine ? `Line ${startLine}` : `Lines ${startLine}-${endLine}`;
  }

  // A mobile composer is moved out of the shadow DOM so it can sit above
  // the keyboard. Keep the same fields when the renderer redraws.
  let mobileSheetEl = null;

  function hideMobileComposeSheet() {
    mobileSheetEl?.remove();
    mobileSheetEl = null;
  }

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
      if (!unsaved.size) submitBlocked = false;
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
      rangeLabel(comment.startLine, comment.endLine) + (comment.side === 'old' ? ' · old' : '');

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
  backdropClass="diff-sheet-backdrop"
  panelClass="diff-sheet-panel"
  bodyClass="diff-sheet-body"
  headerExtra={isMobile ? null : toolbar}
  onBack={backToList}
>
  {#snippet toolbar()}
    <!-- Lives in the sheet header on desktop and as a second row in the body
         on mobile (a phone-width header can't hold "← Diff" plus the choices
         and Submit review without crushing the back button). e2e selectors
         still target .diff-toolbar / .diff-submit. -->
    <div class="diff-toolbar" class:diff-toolbar-file={view === 'one' && isFileOpen}>
      <div class="diff-toggle" role="group" aria-label={t('diff.howToShow')}>
        <button
          type="button"
          class="diff-toggle-btn"
          class:active={view === 'one'}
          aria-pressed={view === 'one'}
          onclick={() => setView('one')}>{t('diff.oneByOne')}</button
        >
        <button
          type="button"
          class="diff-toggle-btn"
          class:active={view === 'all'}
          aria-pressed={view === 'all'}
          onclick={() => setView('all')}>{t('diff.allInOne')}</button
        >
      </div>
      {#if view === 'all' || !isPhone}
        <div class="diff-toggle" role="group" aria-label={t('diff.title')}>
          <button
            type="button"
            class="diff-toggle-btn"
            class:active={layout === 'split'}
            aria-pressed={layout === 'split'}
            onclick={() => setLayout('split')}>{t('diff.split')}</button
          >
          <button
            type="button"
            class="diff-toggle-btn"
            class:active={layout === 'unified'}
            aria-pressed={layout === 'unified'}
            onclick={() => setLayout('unified')}>{t('diff.unified')}</button
          >
        </div>
      {/if}
      {#if view === 'all'}
        <button
          type="button"
          class="diff-toolbar-btn"
          disabled={fileCount === 0}
          onclick={toggleAllCollapsed}
        >
          {allCollapsed ? t('diff.expandAll') : t('diff.collapseAll')}
        </button>
      {/if}
      <button
        type="button"
        class="diff-submit"
        disabled={comments.length === 0}
        onclick={submitReview}
      >
        {t('diff.submitReview')}{comments.length > 0 ? ` (${comments.length})` : ''}
      </button>
    </div>
  {/snippet}

  {#if isMobile}
    {@render toolbar()}
  {/if}

  {#if comments.length}
    <details class="diff-review-comments">
      <summary>{t('diff.savedComments', { count: comments.length })}</summary>
      <ul>
        {#each comments as comment (comment.id)}
          <li>
            <div class="diff-review-comment">
              <strong>{comment.file}</strong>
              <span
                >{rangeLabel(comment.startLine, comment.endLine)}{comment.side === 'old'
                  ? ' · old'
                  : ''}</span
              >
              <p>{comment.body}</p>
            </div>
            <button type="button" class="diff-toolbar-btn" onclick={() => removeComment(comment)}
              >{t('diff.delete')}</button
            >
          </li>
        {/each}
      </ul>
    </details>
  {/if}
  {#if submitBlocked && unsaved.size}
    <p class="diff-notice" role="alert">{t('diff.finishDrafts')}</p>
  {/if}
  {#if truncated && (view === 'all' || !files.length || (isPhone && isFileOpen))}
    <p class="diff-notice">{t('diff.truncated')}</p>
  {/if}

  {#if loading}
    <div class="diff-status">{t('diff.loading')}</div>
  {:else if errorMsg}
    <div class="diff-status diff-status-error">{errorMsg}</div>
  {:else if emptyState === 'notrepo'}
    <div class="diff-status">{t('diff.notRepo')}</div>
  {:else if emptyState === 'empty'}
    <div class="diff-status">{t('diff.empty')}</div>
  {/if}

  <div
    class="diff-main"
    class:one-by-one={view === 'one'}
    class:file-open={isFileOpen}
    hidden={loading || !!errorMsg || !!emptyState}
  >
    {#if view === 'one' && files.length}
      <div class="diff-files-wrap" bind:this={listWrapEl}>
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
      </div>
    {/if}
    <div class="diff-pane" bind:this={paneEl}>
      {#if view === 'one' && current}
        <div class="diff-file-bar">
          <button
            type="button"
            class="diff-file-back"
            aria-label={t('diff.backToList')}
            onclick={backToList}>{@html icon(ChevronLeft, { size: 20 })}</button
          >
          <h3 class="diff-file-title" title={current.path}>
            <span class="diff-file-name">{current.name}</span>
            <span class="diff-file-folder">{current.folder}</span>
          </h3>
          {#if typeLabel}<span class="diff-file-type" title={current.diff.prevName}
              >{typeLabel}</span
            >{/if}
          <span class="diff-file-position"
            >{t('diff.position', { current: currentIndex + 1, total: files.length })}</span
          >
        </div>
        {#if current.diff.hunks.length === 0}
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
      {/if}
      {#if files.length && (view === 'all' || current?.diff.hunks.length)}
        <div class="diff-explain-actions">
          {#if view === 'one' && current?.diff.hunks.length}
            <button
              type="button"
              class="diff-toolbar-btn"
              disabled={!!explaining}
              onclick={() => requestExplanation(currentPath)}>{t('diff.explainFile')}</button
            >
          {/if}
          {#if marked}
            <button
              type="button"
              class="diff-toolbar-btn"
              disabled={!!explaining}
              onclick={() => requestExplanation(marked.id, marked.range)}
              >{t('diff.explainLines')}</button
            >
          {/if}
          {#if view === 'one' && explanation && dismissedExplanation === explainedPath}
            <button
              type="button"
              class="diff-toolbar-btn"
              onclick={() => showExplanation(explainedPath)}>{t('diff.showExplanation')}</button
            >
          {/if}
          {#if explaining && explaining !== explainedPath}
            <button type="button" class="diff-toolbar-btn" onclick={cancelExplanation}
              >{t('common.cancel')}</button
            >
          {/if}
          <span>{t('diff.explainHint')}</span>
        </div>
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
              class="diff-toolbar-btn"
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
        class:two-columns={view === 'one' &&
          layout === 'split' &&
          !['new', 'deleted'].includes(current?.type)}
        use:mountDiff
        hidden={view === 'one' && current?.diff.hunks.length === 0}
      ></div>
      {#if view === 'one' && current}
        <div class="diff-file-footer">
          <button
            type="button"
            class="diff-toolbar-btn"
            disabled={currentIndex === 0}
            onclick={() => showFile(files[currentIndex - 1].path)}>{t('diff.previousFile')}</button
          >
          {#if isSeen(current)}
            <span class="diff-file-is-seen">{@html icon(Check, { size: 14 })}{t('diff.seen')}</span>
            <button
              type="button"
              class="diff-toolbar-btn diff-file-next"
              disabled={currentIndex === files.length - 1}
              onclick={() => showFile(files[currentIndex + 1].path)}>{t('diff.nextFile')}</button
            >
          {:else}
            <button type="button" class="diff-toolbar-btn diff-file-next" onclick={markSeenAndGoOn}
              >{currentIndex === files.length - 1 ? t('diff.seen') : t('diff.seenNext')}</button
            >
          {/if}
        </div>
      {/if}
    </div>
  </div>
</FullScreenSheet>

<!-- Styles live in internal/ui/embedded/styles/session.css (the app loads global
     stylesheets, not Svelte-scoped <style> blocks — see ModelUsageModal). -->
