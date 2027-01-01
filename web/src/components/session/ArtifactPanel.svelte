<script>
  import { onMount, untrack } from 'svelte';
  import { marked } from 'marked';
  import { safeMarkedParse } from '../../session/render/markdown.js';
  import { getSessionModel } from '../../session/session-context.js';
  import { collectArtifacts } from '../../session/artifacts/artifact-registry.js';
  import {
    filterArtifacts,
    readArtifactSettings,
    ARTIFACT_SETTING_KEYS,
  } from '../../session/artifacts/artifact-filter.js';
  import { t } from '../../shared/i18n.js';
  import { pageUrl } from '../../shared/machine.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { copyToClipboard } from '../../shared/clipboard.js';
  import { icon, RefreshCw } from '../../shared/icons.js';
  import { postJSON } from '../../shared/api.js';
  import { showToast } from '../../shared/toast.js';
  import { embedFiles } from '../../session/files/embed-files.js';
  import { fileText, findFile } from '../../session/files/file-info.js';
  import {
    absolutePath,
    baseName,
    candidates,
    fileKind,
    fileOfAddress,
    folderOf,
  } from '../../session/files/file-names.js';
  import { problemText } from '../../session/files/file-words.js';
  import { sessionRuntime } from '../../session/session-runtime.js';

  // `highlight`/`renderMarkdown` are injectable for tests; in the live app the
  // component lazy-loads highlight.js itself and renders markdown via marked.
  // `onWantsRoom`: a preview the user opened needs more than the width of a list.
  let {
    highlight = null,
    renderMarkdown = null,
    sessionId = '',
    cwd = '',
    onWantsRoom = () => {},
  } = $props();
  const machineId = viewMachine();

  // The panel collects artifacts straight from the shared reactive model: on
  // mount and whenever entries change (live reload), it re-runs collection +
  // filtering. Standalone (tests, no context) the model is undefined and the
  // panel is driven imperatively via the sessionRuntime.artifacts.setArtifacts
  // handle instead.
  const model = getSessionModel();
  const COPIED_RESET_MS = 1500;
  // Bumped by the cross-tab `storage` listener so `collected` re-reads the
  // artifact settings (enable/include filter) without a reload.
  let settingsTick = $state(0);

  // Standalone/imperative mode (tests, no shared model): artifacts pushed in via
  // sessionRuntime.artifacts.setArtifacts. In live mode `collected` drives them.
  let imperative = $state(null);
  let pickedId = $state('');
  // 'preview', 'source', or '' while the user chose nothing. Then Markdown is rendered,
  // but no page runs by itself.
  let view = $state('');
  // Files opened from the chat: those on the disk that no tool call wrote, and those
  // the filter of the settings hides.
  let opened = $state.raw([]);
  let revealedIds = $state.raw([]);
  let reloads = $state(0);
  let lastSelectedId = '';
  let loadedHljs = $state(null);

  // Collected artifacts from the shared model (live only; null standalone).
  // Recomputes when entries change (live reload) or the settings tick bumps.
  const collected = $derived.by(() => {
    if (!model) return null;
    settingsTick;
    const all = collectArtifacts(model.entries);
    const settings = readArtifactSettings(window.localStorage);
    const { visible, hiddenCount: hidden } = filterArtifacts(all, settings);
    const revealed = all.filter((a) => revealedIds.includes(a.id) && !visible.includes(a));
    return { all, visible, revealed, hiddenCount: hidden, enabled: settings.enabled };
  });

  const artifacts = $derived(
    collected
      ? [...collected.visible, ...collected.revealed, ...opened]
      : [...(imperative?.visible ?? []), ...opened],
  );
  const hiddenCount = $derived(collected ? collected.hiddenCount : (imperative?.hiddenCount ?? 0));
  // Keep the user's pick while it's still in the list; otherwise default to first.
  const selectedId = $derived(
    artifacts.some((a) => a.id === pickedId) ? pickedId : (artifacts[0]?.id ?? ''),
  );

  const selected = $derived(artifacts.find((a) => a.id === selectedId) || null);
  const previewing = $derived(
    selected?.kind === 'preview' &&
      (view === 'preview' || (view === '' && selected.previewType === 'markdown')),
  );
  const noun = $derived(hiddenCount === 1 ? t('artifact.nounOne') : t('artifact.nounMany'));

  // The file as it is now. What the session wrote may be older, or missing.
  let onDisk = $state.raw(null);
  const readsDisk = $derived(
    Boolean(sessionId && selected?.kind === 'preview' && fileKind(selected.filePath || '')),
  );
  const diskPath = $derived(readsDisk ? selected.filePath : '');
  const written = $derived(selected?.content);
  $effect(() => {
    if (!diskPath) return undefined;
    void written;
    void reloads;
    const path = diskPath;
    let isWanted = true;
    if (untrack(() => onDisk?.path) !== path) onDisk = null;
    fileText({ machineId, sessionId, path }).then(
      (text) => isWanted && (onDisk = { path, text }),
      () => isWanted && (onDisk = { path, text: null }),
    );
    return () => (isWanted = false);
  });
  const diskText = $derived(onDisk?.path === diskPath ? onDisk?.text : undefined);
  const content = $derived(diskText ?? written ?? '');
  const isMissing = $derived(diskText === null && written === undefined);

  // A page runs from its place on the disk, with what lies beside it. Without one (it
  // is gone, or the server is older) its text runs alone in the locked frame.
  let page = $state.raw(null);
  const pagePath = $derived(previewing && selected.previewType === 'html' ? diskPath : '');
  $effect(() => {
    if (!pagePath) return undefined;
    void written;
    void reloads;
    const path = pagePath;
    let isWanted = true;
    if (untrack(() => page?.path) !== path) page = null;
    postJSON('/api/page-preview', { machine: machineId, id: sessionId, path }).then(
      ({ url }) => isWanted && (page = { path, url }),
      () => isWanted && (page = { path, url: '' }),
    );
    return () => (isWanted = false);
  });
  // The address ends soon after the last renewal, so that nobody else can use it later.
  const RENEW_MS = 5 * 60 * 1000;
  const openAddress = $derived(page?.url || '');
  let endedAddress = $state('');
  $effect(() => {
    if (!pagePath || !openAddress) return undefined;
    const address = openAddress;
    const renew = async () => {
      try {
        const response = await fetch('/api/page-preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ machine: machineId, renew: address }),
        });
        // Only this says that it ended. The page stays, with what the user did in it.
        if (response.status === 404) endedAddress = address;
      } catch {
        // No connection now; the next try tells.
      }
    };
    const onVisible = () => document.visibilityState === 'visible' && renew();
    const timer = setInterval(renew, RENEW_MS);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  });
  const pageAddress = $derived(pagePath && (page?.path === pagePath ? page.url : null));

  const effectiveHighlight = $derived(
    highlight ||
      (loadedHljs
        ? (code, lang) => {
            try {
              return lang && loadedHljs.getLanguage(lang)
                ? loadedHljs.highlight(code, { language: lang }).value
                : loadedHljs.highlightAuto(code).value;
            } catch {
              return null;
            }
          }
        : null),
  );

  // Highlighted HTML for the selected artifact's source, or null (→ plain text +
  // data-highlight-pending so the session's lazy highlighter can finish later).
  const codeHtml = $derived.by(() => {
    const a = selected;
    if (!a || !effectiveHighlight) return null;
    try {
      return effectiveHighlight(content, a.lang);
    } catch {
      return null;
    }
  });

  const renderMd = (text) =>
    renderMarkdown ? renderMarkdown(text) : safeMarkedParse(text, { marked });

  // Gives the file to the preview frame, each time its page asks. The page and
  // the policy that locks it down are internal/server/artifact_preview.go.
  function fillPreview(frame, content) {
    const onMessage = (event) => {
      if (event.source !== frame.contentWindow || event.data !== 'pi-artifact-preview-ready') {
        return;
      }
      frame.contentWindow.postMessage(
        `<!doctype html><html><head><meta charset="utf-8"></head><body>${content}</body></html>`,
        '*',
      );
    };
    window.addEventListener('message', onMessage);
    return {
      update: (next) => {
        // Also called for a live update that did not change this file.
        if (next === content) return;
        content = next;
        frame.src = '/artifact-preview';
      },
      destroy: () => window.removeEventListener('message', onMessage),
    };
  }

  const previewLabel = $derived.by(() => {
    if (previewing) return t('artifact.showSource');
    return selected?.previewType === 'markdown' ? t('artifact.preview') : t('artifact.runPreview');
  });

  async function copyArtifactSource(textValue, button) {
    const ok = await copyToClipboard(textValue);
    if (ok && button) {
      const original = button.textContent;
      button.textContent = t('common.copied');
      button.classList.add('copied');
      window.setTimeout(() => {
        button.textContent = original;
        button.classList.remove('copied');
      }, COPIED_RESET_MS);
    }
    return ok;
  }

  function download(a) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = a.filePath ? a.title : `${a.id}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  function setArtifacts(next, { hiddenCount: hidden = 0 } = {}) {
    imperative = {
      visible: Array.isArray(next) ? next : [],
      hiddenCount: Number.isFinite(hidden) && hidden > 0 ? hidden : 0,
    };
  }

  function selectArtifact(id, { preview = false } = {}) {
    if (!artifacts.some((a) => a.id === id)) return;
    if (preview || id !== pickedId) view = preview ? 'preview' : 'source';
    pickedId = id;
    lastSelectedId = id;
    if (preview && selected?.kind === 'preview') onWantsRoom();
  }

  function toggleView() {
    view = previewing ? 'source' : 'preview';
    // The source keeps the room: giving it back moves the chat's text, also while the
    // user presses something in it, and that click is lost.
    if (view === 'preview') onWantsRoom();
  }

  /** Shows the first of `paths` that is there. */
  async function openFile(...paths) {
    const info = await findFile({ machineId, sessionId, paths });
    if (info?.state !== 'ok') {
      showToast(problemText(info?.state, baseName(paths.at(-1))), { id: 'command-menu-toast' });
      return;
    }
    const path = info.fullPath;
    const isIt = (a) => a.filePath && absolutePath(a.filePath, cwd) === absolutePath(path, cwd);
    const known = [...(collected?.all ?? artifacts), ...opened].findLast(isIt);
    if (!known) {
      opened = [
        ...opened,
        {
          id: `file-${path}`,
          kind: 'preview',
          previewType: info.kind,
          title: baseName(path),
          lang: info.kind,
          filePath: path,
          source: 'disk',
        },
      ];
    } else if (!revealedIds.includes(known.id)) revealedIds = [...revealedIds, known.id];
    selectArtifact(known?.id ?? `file-${path}`, { preview: true });
  }

  function onMarkdownClick(event) {
    const link = event.target.closest('a[href]');
    const name = link && fileOfAddress(link.getAttribute('href'));
    if (!['html', 'markdown', 'svg'].includes(fileKind(name || '')) || !diskPath) return;
    event.preventDefault();
    void openFile(...candidates(name, [folderOf(diskPath)]));
  }

  // Hide the Artifacts tab entirely when the feature is disabled; if it was the
  // active tab, fall back to Scratchpad so the user isn't left on a blank pane.
  function applyArtifactsEnabled(enabled) {
    const tab = document.getElementById('right-tab-artifacts');
    if (!tab) return;
    tab.hidden = !enabled;
    if (!enabled && tab.classList.contains('active')) {
      document.getElementById('right-tab-scratchpad')?.click();
    }
  }

  // Whenever the resolved selection changes (user pick or a list change that
  // re-defaults it), forget which view was chosen.
  $effect(() => {
    if (selectedId !== lastSelectedId) {
      lastSelectedId = selectedId;
      view = '';
    }
  });

  // Live-only tab chrome: reflect enabled state + the artifact count badge.
  // Writes DOM only, so it depends purely on `collected`.
  $effect(() => {
    const c = collected;
    if (!c) return;
    applyArtifactsEnabled(c.enabled);
    const countEl = document.getElementById('artifact-tab-count');
    if (countEl) {
      countEl.textContent = String(c.visible.length);
      countEl.hidden = c.visible.length === 0;
    }
  });

  onMount(() => {
    if (!highlight) {
      import('highlight.js')
        .then(({ default: loaded }) => {
          loadedHljs = loaded;
        })
        .catch(() => {});
    }
    // Reflect artifact-setting changes made on the /settings page (in another
    // tab) without a reload. The `storage` event fires only in other documents,
    // so this won't double-fire for changes originating in this same tab. A null
    // key means storage was cleared — re-read defaults.
    const onStorage = (e) => {
      if (e.key === null || ARTIFACT_SETTING_KEYS.includes(e.key)) settingsTick += 1;
    };
    if (model) window.addEventListener('storage', onStorage);
    sessionRuntime.artifacts = {
      setArtifacts,
      selectArtifact,
      openFile,
      render: () => {},
      getSelectedId: () => selectedId,
      getArtifact: (id) => artifacts.find((a) => a.id === id) || null,
      getCount: () => artifacts.length,
    };
    return () => {
      if (model) window.removeEventListener('storage', onStorage);
      sessionRuntime.artifacts = null;
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<div id="artifact-panel-host" class="artifact-panel-host">
  <div class="artifact-panel">
    {#if artifacts.length === 0}
      {#if hiddenCount > 0}
        <div class="artifact-empty">
          {@html t('artifact.emptyHidden', { count: hiddenCount, noun }).replace(
            'href="/settings"',
            `href="${pageUrl('/settings', machineId)}"`,
          )}
        </div>
      {:else}
        <div class="artifact-empty">{t('artifact.emptyNone')}</div>
      {/if}
    {:else}
      <div class="artifact-list" role="tablist">
        {#each artifacts as a (a.id)}
          <button
            type="button"
            class="artifact-list-item"
            class:active={a.id === selectedId}
            role="tab"
            aria-selected={a.id === selectedId}
            data-artifact-id={a.id}
            title={a.filePath}
            onclick={() => selectArtifact(a.id, { preview: true })}
          >
            <span class="artifact-item-title">{a.title}</span>
            {#if a.lang}<span class="artifact-item-lang">{a.lang}</span>{/if}
            {#if a.kind === 'preview'}<span class="artifact-badge">preview</span>{/if}
          </button>
        {/each}
      </div>
    {/if}

    <div class="artifact-view">
      {#if selected}
        <div class="artifact-view-header">
          <span class="artifact-view-title">{selected.title}</span>
          <div class="artifact-view-actions">
            {#if selected.kind === 'preview'}
              <button
                type="button"
                class="artifact-action"
                class:active={previewing}
                data-action="toggle-preview"
                onclick={toggleView}>{previewLabel}</button
              >
            {/if}
            {#if readsDisk}
              <button
                type="button"
                class="artifact-action"
                data-action="reload"
                title={t('artifact.reload')}
                aria-label={t('artifact.reload')}
                onclick={() => (reloads += 1)}>{@html icon(RefreshCw, { size: 13 })}</button
              >
            {/if}
            <button
              type="button"
              class="artifact-action"
              data-action="copy"
              title={t('artifact.copySource')}
              onclick={(e) => copyArtifactSource(content, e.currentTarget)}
              >{t('artifact.copy')}</button
            >
            <button
              type="button"
              class="artifact-action"
              data-action="download"
              title={t('artifact.download')}
              onclick={() => download(selected)}>{t('artifact.download')}</button
            >
          </div>
        </div>
        {#if isMissing}
          <div class="artifact-empty" role="status">
            {problemText('missing', selected.title)}
          </div>
        {:else if previewing}
          {#if selected.previewType === 'markdown'}
            {@const html = renderMd(content)}
            {@const folders = diskPath ? [folderOf(diskPath)] : []}
            <div class="artifact-view-body">
              <div
                class="artifact-markdown markdown-content"
                use:embedFiles={{ html, sessionId, machineId, folders, gallery: selected.id }}
                onclick={onMarkdownClick}
                role="presentation"
              >
                {@html html}
              </div>
            </div>
          {:else if pageAddress === null}
            <div class="artifact-empty" role="status">{t('files.loading')}</div>
          {:else if pageAddress}
            <div class="artifact-view-body">
              {#if endedAddress === pageAddress}
                <div class="artifact-ended" role="status">
                  <span>{t('artifact.pageEnded')}</span>
                  <button type="button" class="artifact-action" onclick={() => (reloads += 1)}
                    >{t('artifact.openAgain')}</button
                  >
                </div>
              {/if}
              {#key pageAddress}
                <!-- It has an origin of its own: no allow-same-origin here. -->
                <iframe
                  class="artifact-preview"
                  sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads"
                  referrerpolicy="no-referrer"
                  title={`Preview: ${selected.title}`}
                  src={pageAddress}
                ></iframe>
              {/key}
            </div>
          {:else}
            <div class="artifact-view-body">
              <iframe
                class="artifact-preview"
                sandbox="allow-scripts"
                referrerpolicy="no-referrer"
                title={`Preview: ${selected.title}`}
                src="/artifact-preview"
                use:fillPreview={content}
              ></iframe>
            </div>
          {/if}
        {:else}
          <div class="artifact-view-body">
            <pre class="artifact-source" id={`artifact-${selected.id}`}>{#if codeHtml !== null}<code
                  class="hljs">{@html codeHtml}</code
                >{:else}<code
                  class="hljs"
                  data-highlight-pending
                  data-lang={selected.lang || undefined}>{content}</code
                >{/if}</pre>
          </div>
        {/if}
      {/if}
    </div>
  </div>
</div>
