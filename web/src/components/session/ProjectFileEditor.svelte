<script>
  import { untrack } from 'svelte';
  import FullScreenSheet from './FullScreenSheet.svelte';
  import { parseJSONResponse } from '../../shared/api.js';
  import { t } from '../../shared/i18n.js';
  import { storeFileDraft } from '../../session/project-file-draft.js';

  let { path, url, initial, draft, draftKey, onSaved, onClose } = $props();
  let open = $state(true);
  let disk = $state.raw(untrack(() => initial));
  let revision = $state(untrack(() => draft?.revision ?? initial?.revision));
  let text = $state(
    untrack(() => (draft?.text ?? initial?.content ?? '').replaceAll('\r\n', '\n')),
  );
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
  let composing = $state(false);
  let unavailable = $state(false);
  const prepared = $derived(crlf ? text.replaceAll('\n', '\r\n') : text);
  const dirty = $derived(disk?.kind === 'text' ? prepared !== (disk.content ?? '') : true);
  const canSave = $derived(!!disk?.revision && !unavailable);
  const conflict = $derived(canSave && dirty && revision !== disk.revision);

  function persistDraft() {
    if (dirty) draftStored = storeFileDraft(draftKey, { text: prepared, revision });
    else draftStored = storeFileDraft(draftKey, null);
  }

  function edit(next) {
    text = next;
    message = canSave ? '' : 'projectFiles.editUnavailable';
    if (!dirty && disk?.revision) revision = disk.revision;
    persistDraft();
  }

  function discard() {
    if (!window.confirm(t('projectFiles.confirmDiscard'))) return;
    storeFileDraft(draftKey, null);
    open = false;
  }

  function warnOnUnload(event) {
    if (!dirty || draftStored) return;
    event.preventDefault();
    event.returnValue = '';
  }

  async function save(overwrite = false) {
    if (!canSave || !dirty || saving || composing || conflict !== overwrite) return;
    if (new TextEncoder().encode(prepared).length > 1024 * 1024) {
      message = 'projectFiles.editTooLarge';
      return;
    }
    const submitted = prepared;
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
        if (!dirty) message = 'projectFiles.editSaved';
      }
    } catch {
      message = 'projectFiles.saveError';
    } finally {
      clearTimeout(timer);
      saving = false;
    }
  }

  function onKeydown(event) {
    if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      save();
    }
  }
</script>

<svelte:window onbeforeunload={warnOnUnload} onkeydown={onKeydown} />

{#snippet header()}
  <button
    class="project-file-save"
    type="button"
    disabled={!canSave || conflict || !dirty || saving || composing}
    onclick={() => save()}>{t('common.save')}</button
  >
{/snippet}

<FullScreenSheet
  bind:open
  title={path}
  panelClass="project-file-editor-panel"
  bodyClass="project-file-editor-body"
  backdropClass="project-file-editor-backdrop"
  headerExtra={header}
  locked={saving || (dirty && !draftStored)}
  closeOnBackdrop={false}
  {onClose}
>
  <div class="project-file-editor-info">
    <p role="status">
      {t(
        saving
          ? 'projectFiles.saving'
          : message ||
              (conflict
                ? 'projectFiles.editConflict'
                : dirty
                  ? 'projectFiles.unsavedDraft'
                  : 'projectFiles.editUnchanged'),
      )}
    </p>
    {#if !draftStored}<p role="alert">{t('projectFiles.draftUnavailable')}</p>{/if}
    {#if conflict}
      <details>
        <summary>{t('projectFiles.viewDisk')}</summary>
        <pre tabindex="0" aria-label={t('projectFiles.viewDisk')}>{disk.content ?? ''}</pre>
      </details>
    {/if}
    {#if dirty}
      <div class="project-file-editor-actions">
        {#if conflict}
          <button
            class="project-file-save"
            type="button"
            disabled={saving || composing}
            onclick={() => save(true)}>{t('projectFiles.overwriteDisk')}</button
          >
        {/if}
        <button type="button" disabled={saving} onclick={discard}
          >{t('projectFiles.discardDraft')}</button
        >
      </div>
    {/if}
  </div>
  <textarea
    class="project-file-editor-input"
    aria-label={t('projectFiles.editorInput')}
    value={text}
    oninput={(event) => edit(event.currentTarget.value)}
    oncompositionstart={() => (composing = true)}
    oncompositionend={() => (composing = false)}
    spellcheck="false"
    autocapitalize="off"
    autocorrect="off"
    autocomplete="off"
    wrap="soft"
  ></textarea>
</FullScreenSheet>

<style>
  :global(.pi-sheet-panel.project-file-editor-panel:not(.pi-sheet-mobile)) {
    width: min(calc(100% - 32px), 760px);
    max-width: none;
    height: min(72vh, 720px);
  }
  :global(.pi-sheet-panel.pi-sheet-mobile.project-file-editor-panel) {
    height: 100%;
    max-height: none;
  }
  :global(.right-sidebar .pi-sheet-backdrop.pi-sheet-mobile.project-file-editor-backdrop) {
    /* The narrow Files drawer is already positioned against the visual viewport. */
    position: absolute;
    inset: 0;
  }
  :global(.pi-sheet-panel.project-file-editor-panel .project-file-editor-body) {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-inline: 12px;
  }
  :global(.pi-sheet-panel.pi-sheet-mobile.project-file-editor-panel .pi-sheet-close-x) {
    width: 44px;
    height: 44px;
  }
  .project-file-editor-info {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 12px;
    color: var(--text-soft);
  }
  .project-file-editor-info p {
    margin: 0;
  }
  .project-file-editor-info details {
    width: 100%;
    overflow: auto;
  }
  .project-file-editor-info pre {
    max-height: min(20vh, 144px);
    overflow: auto;
    margin: 4px 0 0;
    padding: 8px;
    background: var(--code-bg);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .project-file-editor-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  button {
    min-height: 44px;
    padding: 4px 8px;
    color: var(--text);
    background: var(--surface);
    border: 1px solid var(--dim);
    border-radius: 6px;
    font: inherit;
    cursor: pointer;
  }
  button.project-file-save {
    min-width: 64px;
    color: var(--body-bg);
    background: var(--accent);
    border-color: var(--accent);
    font-weight: 600;
  }
  button:disabled {
    color: var(--text-soft);
    background: var(--surface-2);
    border-color: var(--dim);
    cursor: default;
  }
  .project-file-editor-input {
    box-sizing: border-box;
    flex: 1;
    min-height: 72px;
    width: 100%;
    resize: none;
    padding: 12px;
    border: 1px solid var(--dim);
    border-radius: 6px;
    background: var(--input-bg, var(--surface));
    color: var(--text);
    font-family: var(--font-code, ui-monospace, monospace);
    font-size: 16px;
    line-height: 1.5;
    tab-size: 4;
  }
</style>
