<script>
  import { onMount, untrack } from 'svelte';
  import FullScreenSheet from './FullScreenSheet.svelte';
  import FileCode from './FileCode.svelte';
  import FileFrameBar from './FileFrameBar.svelte';
  import FileMarkdown from './FileMarkdown.svelte';
  import FileDiff from './FileDiff.svelte';
  import { parseJSONResponse } from '../../shared/api.js';
  import { t } from '../../shared/i18n.js';
  import { icon, X } from '../../shared/icons.js';
  import { storeFileDraft } from '../../session/project-file-draft.js';
  import { isMarkdown } from '../../session/files/code-prefs.svelte.js';

  let { path, url, initial, draft, draftKey, sessionId, machineId, onSaved, onClose } = $props();
  let open = $state(true);
  let disk = $state.raw(untrack(() => initial));
  let revision = $state(untrack(() => draft?.revision ?? initial?.revision));
  // The editor's text as it was when it last changed. Read from the editor at
  // most once in a while, so that typing in a long file stays quick.
  const startText = untrack(() => (draft?.text ?? initial?.content ?? '').replaceAll('\r\n', '\n'));
  let text = $state.raw(startText);
  let crlf = $state(untrack(() => (draft?.text ?? initial?.content ?? '').includes('\r\n')));
  let message = $state(
    untrack(() =>
      !initial?.revision
        ? 'projectFiles.editUnavailable'
        : draft?.revision === initial.revision
          ? 'projectFiles.draftRestored'
          : '',
    ),
  );
  let draftStored = $state(true);
  let saving = $state(false);
  let unavailable = $state(false);
  let tab = $state('edit');
  const keys = {
    '{focus}': ['Ctrl', 'Shift', 'M'],
    '{esc}': ['Esc'],
    '{tab}': ['Tab'],
    '{save}': [/Mac|iP(hone|ad)/.test(navigator.platform) ? '⌘' : 'Ctrl', 'S'],
  };
  let code = null;
  let syncTimer;
  let escapeArmed = $state(false);
  let escapeTimer;
  let recheckTimer;
  let recheckController;
  const prepared = $derived(crlf ? text.replaceAll('\n', '\r\n') : text);
  const dirty = $derived(disk?.kind === 'text' ? prepared !== (disk.content ?? '') : true);
  const canSave = $derived(!!disk?.revision && !unavailable);
  const conflict = $derived(canSave && dirty && revision !== disk.revision);
  const diskText = $derived((disk?.kind === 'text' && disk.content) || '');
  const tabs = $derived(isMarkdown(path) ? ['edit', 'preview', 'changes'] : ['edit', 'changes']);

  function persistDraft() {
    if (dirty) draftStored = storeFileDraft(draftKey, { text: prepared, revision });
    else draftStored = storeFileDraft(draftKey, null);
  }

  function takeText() {
    clearTimeout(syncTimer);
    syncTimer = undefined;
    if (!code) return;
    text = code.view.state.doc.toString();
    message = canSave ? '' : 'projectFiles.editUnavailable';
    if (!dirty && disk?.revision) revision = disk.revision;
    persistDraft();
  }

  let pendingSince = 0;
  function changed() {
    // Short files at once; a long one when typing pauses, and at least once a second
    // while it goes on, so that the stored draft is never far behind.
    if (code.view.state.doc.length < 100_000) return takeText();
    if (!syncTimer) pendingSince = Date.now();
    else if (Date.now() - pendingSince >= 1000) return takeText();
    clearTimeout(syncTimer);
    syncTimer = setTimeout(takeText, 250);
  }

  // The sheet can close without a button of ours (the back gesture): the last text
  // is stored before Files reads the draft back.
  function closed() {
    if (syncTimer) takeText();
    onClose();
  }

  function cancelRecheck() {
    clearTimeout(recheckTimer);
    recheckController?.abort();
  }

  function recheckAfterSave(saved) {
    cancelRecheck();
    recheckController = new AbortController();
    const { signal } = recheckController;
    recheckTimer = setTimeout(async () => {
      try {
        const response = await fetch(url, { cache: 'no-store', signal });
        if (!response.ok && response.status !== 404) return;
        const latest = response.ok ? await response.json() : null;
        if (
          !signal.aborted &&
          !dirty &&
          disk === saved &&
          (latest?.kind !== 'text' || (latest.content ?? '') !== (saved.content ?? ''))
        ) {
          message = 'projectFiles.changedAfterSave';
        }
      } catch {
        // Saving already succeeded; this one follow-up read is best effort.
      }
    }, 1500);
  }

  onMount(() => () => {
    cancelRecheck();
    if (syncTimer) takeText();
    clearTimeout(escapeTimer);
  });

  function cancel() {
    if (syncTimer) takeText();
    if (dirty && !window.confirm(t('projectFiles.confirmDiscard'))) return;
    storeFileDraft(draftKey, null);
    open = false;
  }

  // Closing keeps the draft in this tab; only a draft the browser could not keep is asked about.
  function close() {
    if (syncTimer) takeText();
    if (saving) return;
    if (dirty && !draftStored && !window.confirm(t('projectFiles.confirmDiscard'))) return;
    open = false;
  }

  function warnOnUnload(event) {
    if (syncTimer) takeText();
    if (!dirty || draftStored) return;
    event.preventDefault();
    event.returnValue = '';
  }

  async function save(overwrite = false) {
    if (syncTimer) takeText();
    const composing = code?.view.composing;
    if (!canSave || !dirty || saving || composing || conflict !== overwrite) return;
    if (new TextEncoder().encode(prepared).length > 1024 * 1024) {
      message = 'projectFiles.editTooLarge';
      return;
    }
    const submitted = prepared;
    cancelRecheck();
    saving = true;
    message = '';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'If-Match': `"${disk.revision}"` },
        body: submitted,
        signal: controller.signal,
      });
      if (response.status === 412) {
        const fresh = await fetch(url, { cache: 'no-store', signal: controller.signal });
        if (fresh.status === 404) unavailable = true;
        else disk = await parseJSONResponse(fresh);
        if (!disk?.revision || unavailable) message = 'projectFiles.editUnavailable';
        else if (!dirty) {
          // A previous save may have reached the server without its reply reaching us.
          revision = disk.revision;
          persistDraft();
          onSaved(disk);
          message = 'projectFiles.editSaved';
          recheckAfterSave(disk);
        }
      } else if (response.status === 403 || response.status === 422) {
        unavailable = true;
        message = 'projectFiles.editUnavailable';
      } else if (response.status === 413) {
        message = 'projectFiles.editTooLarge';
      } else {
        disk = await parseJSONResponse(response);
        revision = disk.revision;
        persistDraft();
        onSaved(disk);
        if (!dirty) {
          message = 'projectFiles.editSaved';
          recheckAfterSave(disk);
        }
      }
    } catch {
      message = 'projectFiles.saveError';
    } finally {
      clearTimeout(timer);
      saving = false;
    }
  }

  function onKeydown(event) {
    if (event.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      save();
    } else if (event.key === 'Escape' && !event.defaultPrevented) {
      // Dialogs opened over the editor close first.
      if (document.querySelector('.image-modal.open, .label-modal-backdrop')) return;
      event.preventDefault();
      // GitHub's way out of the text: Esc, then Tab. A second Esc closes.
      if (event.target.closest?.('.cm-content') && !escapeArmed) {
        escapeArmed = true;
        clearTimeout(escapeTimer);
        escapeTimer = setTimeout(() => (escapeArmed = false), 2000);
        return;
      }
      close();
    }
  }

  function showTab(next) {
    if (syncTimer) takeText();
    tab = next;
  }

  const status = $derived(
    saving
      ? 'projectFiles.saving'
      : message ||
          (conflict ? 'projectFiles.editConflict' : dirty ? 'projectFiles.unsavedDraft' : ''),
  );
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<svelte:window onbeforeunload={warnOnUnload} onkeydown={onKeydown} />

<FullScreenSheet
  bind:open
  title={path}
  panelClass="project-file-editor-panel project-files-sheet-panel"
  bodyClass="project-file-editor-body"
  backdropClass="project-files-sheet-backdrop"
  showHeader={false}
  closeOnEscape={false}
  locked={saving || (dirty && !draftStored)}
  closeOnBackdrop={false}
  onClose={closed}
>
  <header class="file-editor-header">
    <h2 class="file-editor-path" title={path}>
      <!-- The folder is cut on its left; <bdi> keeps its text left to right there. -->
      {#if path.includes('/')}<span class="file-editor-dir"
          ><bdi>{path.slice(0, path.lastIndexOf('/') + 1)}</bdi></span
        >{/if}<span class="file-editor-name">{path.split('/').at(-1)}</span>
    </h2>
    <p
      class="file-editor-state"
      class:is-dirty={status === 'projectFiles.unsavedDraft'}
      title={status ? t(status) : undefined}
      role="status"
    >
      {#if status}{t(status)}{/if}
    </p>
    <div class="file-editor-buttons">
      <button class="file-button" type="button" disabled={saving} onclick={cancel}
        >{t('common.cancel')}</button
      >
      <button
        class="file-button file-button-primary"
        type="button"
        disabled={!canSave || conflict || !dirty || saving}
        onclick={() => save()}>{t('common.save')}</button
      >
      <button
        class="file-button file-button-icon"
        type="button"
        aria-label={t('common.close')}
        title={t('common.close')}
        disabled={saving}
        onclick={close}>{@html icon(X, { size: 16 })}</button
      >
    </div>
  </header>
  <div class="file-frame file-editor-frame">
    <FileFrameBar {tabs} {tab} onTab={showTab} editing />
    {#if !draftStored}<p class="file-frame-notice" role="alert">
        {t('projectFiles.draftUnavailable')}
      </p>{/if}
    {#if conflict}
      <div class="file-frame-notice is-warning">
        <details>
          <summary>{t('projectFiles.viewDisk')}</summary>
          <!-- svelte-ignore a11y_no_noninteractive_tabindex (The disk version can scroll.) -->
          <pre tabindex="0" aria-label={t('projectFiles.viewDisk')}>{disk.content ?? ''}</pre>
        </details>
        <button class="file-button" type="button" disabled={saving} onclick={() => save(true)}
          >{t('projectFiles.overwriteDisk')}</button
        >
      </div>
    {/if}
    <div class="file-frame-body">
      <div class="file-frame-pane" hidden={tab !== 'edit'}>
        <FileCode
          text={startText}
          {path}
          label={t('projectFiles.editorInput')}
          editable
          onChange={changed}
          onReady={(ready) => {
            code = ready;
            ready.view.focus();
          }}
        />
      </div>
      {#if tab === 'preview'}
        <div class="file-frame-pane">
          <!-- Links to files do nothing here: the draft is open. -->
          <FileMarkdown {text} {path} {sessionId} {machineId} />
        </div>
      {:else if tab === 'changes'}
        <div class="file-frame-pane">
          <FileDiff before={diskText.replaceAll('\r\n', '\n')} after={text} {path} />
        </div>
      {/if}
    </div>
    <p class="file-frame-hint" class:is-armed={escapeArmed} aria-live="polite">
      {#each t(escapeArmed ? 'projectFiles.escapeArmed' : 'projectFiles.keyHint').split(/(\{\w+\})/) as part, index (index)}
        {#if keys[part]}{#each keys[part] as key, at (at)}{#if at}+{/if}<kbd>{key}</kbd
            >{/each}{:else}{part}{/if}
      {/each}
    </p>
  </div>
</FullScreenSheet>
