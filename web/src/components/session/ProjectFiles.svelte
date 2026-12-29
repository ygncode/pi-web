<script>
  import { tick } from 'svelte';
  import { getJSON } from '../../shared/api.js';
  import { icon, ChevronLeft, Folder, FileText, RefreshCw } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { apiUrl } from '../../shared/machine.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { openDiff } from '../../session/session-modals.svelte.js';

  let { sessionId, active = false } = $props();
  const machineId = viewMachine();
  const changeLabels = {
    new: 'diff.typeNew',
    deleted: 'diff.typeDeleted',
    renamed: 'diff.typeRenamed',
    modified: 'projectFiles.modified',
    conflict: 'projectFiles.conflict',
  };
  const previewLabels = {
    large: 'projectFiles.large',
    binary: 'projectFiles.binary',
    sensitive: 'projectFiles.sensitive',
  };

  let mode = $state('all');
  let folder = $state('');
  let query = $state('');
  let showIgnored = $state(false);
  let selected = $state(null);
  let reload = $state(0);
  let listing = $state.raw(null);
  let preview = $state.raw(null);
  let listingFailed = $state(false);
  let previewFailed = $state(false);
  let heading = $state(null);

  function read(params, signal) {
    return getJSON(apiUrl(`/api/project-files?${new URLSearchParams(params)}`, machineId), {
      fetchImpl: (url, options) => fetch(url, { ...options, signal, cache: 'no-store' }),
    });
  }

  $effect(() => {
    if (!active || !sessionId) return;
    reload;
    const params = { id: sessionId };
    let delay = 0;
    if (mode === 'changes') {
      params.changes = '1';
    } else {
      const term = query.trim();
      if (term) {
        params.q = term;
        delay = 180;
      } else if (folder) params.dir = folder;
      if (showIgnored) params.ignored = '1';
    }
    const controller = new AbortController();
    listing = null;
    listingFailed = false;
    const timer = setTimeout(async () => {
      try {
        const data = await read(params, controller.signal);
        if (!controller.signal.aborted) listing = data;
      } catch {
        if (!controller.signal.aborted) listingFailed = true;
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  });

  $effect(() => {
    if (!active || !sessionId || !selected || selected.kind === 'deleted') return;
    reload;
    const params = { id: sessionId, file: selected.path };
    const controller = new AbortController();
    preview = null;
    previewFailed = false;
    read(params, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) preview = data;
      },
      () => {
        if (!controller.signal.aborted) previewFailed = true;
      },
    );
    return () => controller.abort();
  });

  async function focusHeading() {
    await tick();
    heading?.focus();
  }

  function openEntry(entry) {
    if (entry.isDir) {
      query = '';
      folder = entry.path;
    } else selected = entry;
    focusHeading();
  }

  function goBack() {
    if (selected) selected = null;
    else folder = folder.slice(0, Math.max(0, folder.lastIndexOf('/')));
    focusHeading();
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div class="files">
  {#if selected}
    <div class="bar">
      <button type="button" class="action" aria-label={t('common.back')} onclick={goBack}
        >{@html icon(ChevronLeft)}</button
      >
      <h3 tabindex="-1" bind:this={heading}>{selected.path}</h3>
      {#if selected.kind !== 'deleted'}
        <button
          type="button"
          class="action"
          aria-label={t('projectFiles.refresh')}
          title={t('projectFiles.refresh')}
          onclick={() => reload++}>{@html icon(RefreshCw)}</button
        >
      {/if}
    </div>
    {#if selected.kind === 'deleted'}
      <p class="status">{t('projectFiles.deleted')}</p>
    {:else if previewFailed}
      <p class="status" role="status">{t('projectFiles.previewError')}</p>
    {:else if !preview}
      <p class="status" role="status">{t('projectFiles.loading')}</p>
    {:else if preview.kind === 'text'}
      {#if preview.content}
        <pre tabindex="0" aria-label={t('projectFiles.preview')}>{preview.content}</pre>
      {:else}
        <p class="status">{t('projectFiles.emptyFile')}</p>
      {/if}
    {:else if previewLabels[preview.kind]}
      <p class="status">{t(previewLabels[preview.kind])}</p>
    {/if}
  {:else}
    <div class="bar">
      <button
        type="button"
        class="action"
        aria-pressed={mode === 'all'}
        onclick={() => (mode = 'all')}>{t('projectFiles.all')}</button
      >
      <button
        type="button"
        class="action"
        aria-pressed={mode === 'changes'}
        onclick={() => (mode = 'changes')}>{t('projectFiles.changes')}</button
      >
      <button
        type="button"
        class="action refresh"
        aria-label={t('projectFiles.refresh')}
        title={t('projectFiles.refresh')}
        onclick={() => reload++}>{@html icon(RefreshCw)}</button
      >
    </div>
    {#if mode === 'all'}
      <div class="filters">
        <input
          type="search"
          maxlength="128"
          placeholder={t('projectFiles.search')}
          aria-label={t('projectFiles.search')}
          bind:value={query}
        />
        <label
          ><input type="checkbox" bind:checked={showIgnored} /> {t('projectFiles.ignored')}</label
        >
      </div>
    {/if}
    <div class="bar">
      {#if mode === 'all' && folder && !query.trim()}
        <button type="button" class="action" aria-label={t('common.back')} onclick={goBack}
          >{@html icon(ChevronLeft)}</button
        >
      {/if}
      <h3 tabindex="-1" bind:this={heading}>
        {mode === 'changes'
          ? t('projectFiles.changedFiles')
          : query.trim()
            ? t('projectFiles.results')
            : folder || t('projectFiles.root')}
      </h3>
      {#if mode === 'changes' && listing?.isRepo}
        <button type="button" class="action" onclick={() => openDiff({ sessionId })}
          >{t('projectFiles.review')}</button
        >
      {/if}
    </div>
    <div class="entries">
      {#if listingFailed}
        <p class="status" role="status">{t('projectFiles.listError')}</p>
      {:else if !listing}
        <p class="status" role="status">{t('projectFiles.loading')}</p>
      {:else if mode === 'changes' && !listing.isRepo}
        <p class="status">{t('diff.notRepo')}</p>
      {:else if !listing.files.length}
        <p class="status">
          {t(
            mode === 'changes'
              ? 'diff.empty'
              : query.trim()
                ? 'projectFiles.noMatches'
                : 'projectFiles.emptyFolder',
          )}
        </p>
      {:else}
        <ul>
          {#each listing.files as entry (entry.path)}
            <li>
              <button type="button" class="entry" onclick={() => openEntry(entry)}>
                {@html icon(entry.isDir ? Folder : FileText, { size: 15 })}
                <span class="path"
                  >{mode === 'all' && !query.trim()
                    ? entry.path.split('/').at(-1)
                    : entry.path}</span
                >
                {#if changeLabels[entry.kind]}<span class="kind">{t(changeLabels[entry.kind])}</span
                  >{/if}
              </button>
            </li>
          {/each}
        </ul>
      {/if}
      {#if listing?.truncated}<p class="status">{t('projectFiles.limited')}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .files {
    display: flex;
    flex: 1;
    min-height: 0;
    min-width: 0;
    flex-direction: column;
    font-size: 13px;
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 4px 8px;
    align-items: center;
  }
  h3 {
    flex: 1 1 9ch;
    min-width: 0;
    margin: 0 4px;
    font-size: inherit;
    overflow-wrap: anywhere;
  }
  button {
    color: var(--text);
    font: inherit;
    background: transparent;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
    overflow-wrap: anywhere;
  }
  button[aria-pressed='true'] {
    font-weight: 600;
    background: var(--selectedBg);
  }
  @media (hover: hover) {
    button:hover:not([aria-pressed='true']) {
      background: var(--hover);
    }
  }
  .action {
    display: inline-grid;
    place-items: center;
    min-width: 32px;
    min-height: 32px;
    padding: 3px 8px;
  }
  .refresh {
    margin-inline-start: auto;
  }
  .filters {
    display: grid;
    gap: 4px;
    padding: 0 12px;
  }
  .filters input[type='search'] {
    box-sizing: border-box;
    width: 100%;
    min-height: 32px;
    color: var(--text);
    background: var(--input-bg);
    border: 1px solid var(--dim);
    border-radius: 4px;
    padding: 4px 8px;
    font: inherit;
  }
  .filters label {
    display: flex;
    gap: 6px;
    align-items: center;
    width: fit-content;
    min-height: 32px;
    color: var(--text-soft);
  }
  .entries,
  pre {
    overflow: auto;
    overscroll-behavior: contain;
  }
  ul {
    margin: 0;
    padding: 0 8px;
    list-style: none;
  }
  .entry {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 8px;
    width: 100%;
    min-height: 32px;
    padding: 6px 4px;
    text-align: start;
  }
  .entry :global(svg) {
    align-self: center;
    color: var(--text-soft);
  }
  .kind {
    color: var(--text-soft);
    font-size: 11px;
  }
  .status {
    margin: 8px 12px;
    color: var(--text-soft);
  }
  pre {
    margin: 0;
    padding: 8px 12px;
    flex: 1;
    background: var(--code-bg);
    color: var(--text);
    white-space: pre;
    tab-size: 4;
  }
  @media (pointer: coarse) {
    .action,
    .entry,
    .filters label,
    .filters input[type='search'] {
      min-height: 44px;
    }
    .action {
      min-width: 44px;
    }
    .filters input[type='search'] {
      font-size: 16px;
    }
  }
</style>
