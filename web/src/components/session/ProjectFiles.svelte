<script>
  import { tick } from 'svelte';
  import { getJSON } from '../../shared/api.js';
  import { icon, ChevronLeft, Folder, FileText, Pencil, RefreshCw } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { apiUrl } from '../../shared/machine.js';
  import { loadJSON, saveJSON } from '../../shared/storage.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { openDiff } from '../../session/session-modals.svelte.js';
  import {
    fileDraftKey,
    listFileDrafts,
    readFileDraft,
    storeFileDraft,
  } from '../../session/project-file-draft.js';
  import ProjectFileActions from './ProjectFileActions.svelte';
  import FileCode from './FileCode.svelte';
  import FileFrameBar from './FileFrameBar.svelte';
  import FileMarkdown from './FileMarkdown.svelte';
  import {
    MAX_PREVIEWED_BYTES,
    isMarkdown,
    loadCodeView,
  } from '../../session/files/code-prefs.svelte.js';

  let { sessionId, active = false } = $props();
  const machineId = viewMachine();
  const TOLD_KEY = 'pi-web:v1:service:files-told';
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
  let editButton = $state(null);
  let draft = $state.raw(null);
  let draftPaths = $state.raw([]);
  let editing = $state(false);
  let manageable = $state.raw(null);
  let managing = $state.raw(null);
  let manageButton = $state(null);
  let inspectAgain = $state(0);
  let actionNotice = $state.raw(null);
  let viewTab = $state('code');
  let previewPicked = false;
  // Loaded when first opened: most visits only read files.
  let ProjectFileEditor = $state.raw(null);
  let editorFailed = $state(false);
  let editorLoading = $state(false);
  // On the website, said once in each browser before anything can be changed there.
  let told = $state(!isServiceMode() || loadJSON(TOLD_KEY, false) === true);
  const draftKey = $derived(selected && fileDraftKey(machineId, sessionId, selected.path));
  const actionPath = $derived(
    selected?.kind === 'deleted'
      ? null
      : (selected?.path ?? (mode === 'all' && !query.trim() ? folder || '.' : null)),
  );
  const actionUrl = $derived(
    apiUrl(`/api/project-file-actions?${new URLSearchParams({ id: sessionId })}`, machineId),
  );

  function projectFilesUrl(params) {
    return apiUrl(`/api/project-files?${new URLSearchParams(params)}`, machineId);
  }

  function read(params, signal) {
    return getJSON(projectFilesUrl(params), {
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
    draft = draftKey && readFileDraft(draftKey);
  });

  $effect(() => {
    if (active && sessionId) draftPaths = listFileDrafts(machineId, sessionId);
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
        if (controller.signal.aborted) return;
        // Some older machines send a revision for Edit although nothing can be saved
        // on them through the website.
        preview = isServiceMode() && !data.websiteSaves ? { ...data, revision: '' } : data;
        // A long markdown file opens as code: drawing it as a page takes seconds.
        // Preview stays one click away.
        if (!previewPicked && data.path === selected?.path) {
          previewPicked = true;
          if (isMarkdown(data.path) && (data.content ?? '').length <= MAX_PREVIEWED_BYTES)
            viewTab = 'preview';
        }
      },
      () => {
        if (!controller.signal.aborted) previewFailed = true;
      },
    );
    return () => controller.abort();
  });

  $effect(() => {
    manageable = null;
    if (!active || !sessionId || !actionPath) return;
    reload;
    inspectAgain;
    const controller = new AbortController();
    getJSON(`${actionUrl}&${new URLSearchParams({ path: actionPath })}`, {
      fetchImpl: (url, options) =>
        fetch(url, { ...options, signal: controller.signal, cache: 'no-store' }),
    }).then(
      (entry) => {
        if (!controller.signal.aborted) manageable = entry;
      },
      () => {},
    );
    return () => controller.abort();
  });

  async function focusHeading() {
    await tick();
    heading?.focus();
  }

  function openEntry(entry) {
    actionNotice = null;
    if (entry.isDir) {
      query = '';
      folder = entry.path;
    } else {
      preview = null;
      previewFailed = false;
      // Preview for markdown, once its size is known (see below).
      viewTab = 'code';
      previewPicked = false;
      editorFailed = false;
      selected = entry;
      // Fetched while the file is read, so that it shows with its lines at once.
      loadCodeView().catch(() => {});
    }
    focusHeading();
  }

  function openLinked({ path, isDir }) {
    if (isDir) {
      selected = null;
      query = '';
      mode = 'all';
      folder = path;
      focusHeading();
    } else openEntry({ path });
  }

  async function openEditor() {
    if (editorLoading) return;
    if (draft && preview?.kind === 'text' && draft.text === (preview.content ?? '')) {
      storeFileDraft(draftKey, null);
      draft = null;
    }
    editorFailed = false;
    if (!ProjectFileEditor) {
      // Both parts, so that a page left open through an update says so here, and
      // the next Edit tries again.
      editorLoading = true;
      try {
        const [editor] = await Promise.all([import('./ProjectFileEditor.svelte'), loadCodeView()]);
        ProjectFileEditor = editor.default;
      } catch {
        editorFailed = true;
        return;
      } finally {
        editorLoading = false;
      }
    }
    editing = true;
  }

  function showSaved(saved) {
    preview = saved;
    // Manage names the version it was offered for.
    inspectAgain++;
  }

  async function closeEditor() {
    editing = false;
    draft = readFileDraft(draftKey);
    draftPaths = listFileDrafts(machineId, sessionId);
    await tick();
    (editButton ?? heading)?.focus();
  }

  async function closeActions() {
    managing = null;
    await tick();
    (manageButton ?? heading)?.focus();
    inspectAgain++;
  }

  function appliedAction(action, entry) {
    if (action === 'delete') {
      if (selected) selected = null;
      else folder = folder.slice(0, Math.max(0, folder.lastIndexOf('/')));
    } else {
      openEntry(entry);
    }
    actionNotice = { key: `projectFiles.action-${action}`, path: entry.path };
    reload++;
  }

  // Shows what is there now instead of guessing what became of it.
  function unconfirmedAction(action) {
    const isCreating = action.startsWith('create-');
    actionNotice = { key: 'projectFiles.actionUnconfirmed', path: '', isUnconfirmed: true };
    if (!isCreating) {
      if (selected) folder = selected.path.slice(0, Math.max(0, selected.path.lastIndexOf('/')));
      else folder = folder.slice(0, Math.max(0, folder.lastIndexOf('/')));
    }
    selected = null;
    query = '';
    mode = 'all';
    reload++;
  }

  function confirmTold() {
    saveJSON(TOLD_KEY, true);
    told = true;
  }

  function goBack() {
    actionNotice = null;
    if (selected) selected = null;
    else folder = folder.slice(0, Math.max(0, folder.lastIndexOf('/')));
    focusHeading();
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#snippet manage()}
  {#if told && manageable?.path === actionPath}
    <button
      type="button"
      class="project-files-action"
      bind:this={manageButton}
      onclick={() => (managing = manageable)}>{t('projectFiles.manage')}</button
    >
  {/if}
{/snippet}

<div class="project-files">
  {#if !told && (manageable || preview?.revision)}
    <section class="project-files-told" aria-labelledby="project-files-told-title">
      <h3 id="project-files-told-title">{t('service.filesTitle')}</h3>
      <p>{t('service.files')}</p>
      <button type="button" class="btn-primary" onclick={confirmTold}
        >{t('service.namesConfirm')}</button
      >
    </section>
  {/if}
  {#if actionNotice}
    <p class="project-files-status" role="status">
      {t(actionNotice.key, { path: actionNotice.path })}
      {#if actionNotice.isUnconfirmed && listing && !selected}
        {t('projectFiles.actionUnconfirmedList')}
      {/if}
    </p>
  {/if}
  {#if selected}
    <div class="project-files-bar">
      <button
        type="button"
        class="project-files-action"
        aria-label={t('common.back')}
        onclick={goBack}>{@html icon(ChevronLeft)}</button
      >
      <h3 tabindex="-1" bind:this={heading} class="project-files-file-path" title={selected.path}>
        {selected.path}
      </h3>
      {@render manage()}
      {#if selected.kind !== 'deleted'}
        <button
          type="button"
          class="project-files-action"
          aria-label={t('projectFiles.refresh')}
          title={t('projectFiles.refresh')}
          onclick={() => reload++}>{@html icon(RefreshCw)}</button
        >
      {/if}
    </div>
    {#if editorFailed}
      <p class="project-files-status" role="alert">{t('projectFiles.editorLoadError')}</p>
    {/if}
    {#snippet editAction()}
      {#if told && (preview?.revision || (draft && (preview || previewFailed || selected.kind === 'deleted')))}
        <button
          type="button"
          class="file-button file-frame-edit"
          bind:this={editButton}
          aria-busy={editorLoading}
          onclick={openEditor}
          >{@html icon(Pencil, { size: 14 })}<span
            >{t(draft ? 'projectFiles.resumeEdit' : 'projectFiles.edit')}</span
          ></button
        >
      {/if}
    {/snippet}
    {#if preview?.kind === 'text' && preview.content}
      <div class="file-frame project-files-frame">
        <FileFrameBar
          tabs={isMarkdown(selected.path) ? ['preview', 'code'] : ['code']}
          tab={viewTab}
          onTab={(next) => (viewTab = next)}
        >
          {@render editAction()}
        </FileFrameBar>
        <div class="file-frame-body">
          {#if viewTab === 'preview'}
            <FileMarkdown
              text={preview.content}
              path={selected.path}
              {sessionId}
              {machineId}
              onOpenFile={openLinked}
            />
          {:else}
            {#key selected.path}
              <FileCode
                text={preview.content}
                path={selected.path}
                label={t('projectFiles.preview')}
              />
            {/key}
          {/if}
        </div>
      </div>
    {:else}
      {#if draft || preview?.revision}<div class="project-files-bar">
          {@render editAction()}
        </div>{/if}
      {#if selected.kind === 'deleted'}
        <p class="project-files-status">{t('projectFiles.deleted')}</p>
      {:else if previewFailed}
        <p class="project-files-status" role="status">{t('projectFiles.previewError')}</p>
      {:else if !preview}
        <p class="project-files-status" role="status">{t('projectFiles.loading')}</p>
      {:else if preview.kind === 'text'}
        <p class="project-files-status">{t('projectFiles.emptyFile')}</p>
      {:else if previewLabels[preview.kind]}
        <p class="project-files-status">{t(previewLabels[preview.kind])}</p>
      {/if}
    {/if}
  {:else}
    <div class="project-files-bar">
      <button
        type="button"
        class="project-files-action"
        aria-pressed={mode === 'all'}
        onclick={() => (mode = 'all')}>{t('projectFiles.all')}</button
      >
      <button
        type="button"
        class="project-files-action"
        aria-pressed={mode === 'changes'}
        onclick={() => (mode = 'changes')}>{t('projectFiles.changes')}</button
      >
      <button
        type="button"
        class="project-files-action project-files-refresh"
        aria-label={t('projectFiles.refresh')}
        title={t('projectFiles.refresh')}
        onclick={() => reload++}>{@html icon(RefreshCw)}</button
      >
    </div>
    {#if mode === 'all'}
      <div class="project-files-filters">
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
    <div class="project-files-bar">
      {#if mode === 'all' && folder && !query.trim()}
        <button
          type="button"
          class="project-files-action"
          aria-label={t('common.back')}
          onclick={goBack}>{@html icon(ChevronLeft)}</button
        >
      {/if}
      <h3 tabindex="-1" bind:this={heading}>
        {mode === 'changes'
          ? t('projectFiles.changedFiles')
          : query.trim()
            ? t('projectFiles.results')
            : folder || t('projectFiles.root')}
      </h3>
      {@render manage()}
      {#if mode === 'changes' && listing?.isRepo}
        <button type="button" class="project-files-action" onclick={() => openDiff({ sessionId })}
          >{t('projectFiles.review')}</button
        >
      {/if}
    </div>
    <div class="project-files-entries">
      {#if mode === 'all' && !query.trim() && !folder && draftPaths.length}
        <div class="project-files-bar"><h3>{t('projectFiles.drafts')}</h3></div>
        <ul>
          {#each draftPaths as path (path)}
            <li>
              <button type="button" class="project-files-entry" onclick={() => openEntry({ path })}>
                {@html icon(FileText, { size: 15 })}
                <span class="project-files-path">{path}</span>
                <span class="project-files-kind">{t('projectFiles.unsavedDraft')}</span>
              </button>
            </li>
          {/each}
        </ul>
        <div class="project-files-bar"><h3>{t('projectFiles.all')}</h3></div>
      {/if}
      {#if listingFailed}
        <p class="project-files-status" role="status">{t('projectFiles.listError')}</p>
      {:else if !listing}
        <p class="project-files-status" role="status">{t('projectFiles.loading')}</p>
      {:else if mode === 'changes' && !listing.isRepo}
        <p class="project-files-status">{t('diff.notRepo')}</p>
      {:else if !listing.files.length}
        <p class="project-files-status">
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
              <button type="button" class="project-files-entry" onclick={() => openEntry(entry)}>
                {@html icon(entry.isDir ? Folder : FileText, { size: 15 })}
                <span class="project-files-path"
                  >{mode === 'all' && !query.trim()
                    ? entry.path.split('/').at(-1)
                    : entry.path}</span
                >
                {#if changeLabels[entry.kind]}<span class="project-files-kind"
                    >{t(changeLabels[entry.kind])}</span
                  >{/if}
              </button>
            </li>
          {/each}
        </ul>
      {/if}
      {#if listing?.truncated}<p class="project-files-status">{t('projectFiles.limited')}</p>{/if}
    </div>
  {/if}
</div>

{#if selected && editing && ProjectFileEditor}
  <ProjectFileEditor
    path={selected.path}
    url={projectFilesUrl({ id: sessionId, file: selected.path })}
    initial={preview}
    {draft}
    {draftKey}
    onSaved={showSaved}
    onClose={closeEditor}
  />
{/if}

{#if managing}
  <ProjectFileActions
    entry={managing}
    url={actionUrl}
    hasDraft={draftPaths.some(
      (path) => path === managing.path || path.startsWith(`${managing.path}/`),
    )}
    onDone={appliedAction}
    onUnconfirmed={unconfirmedAction}
    onClose={closeActions}
  />
{/if}
