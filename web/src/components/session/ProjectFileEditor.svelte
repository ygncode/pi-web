<script>
  import { onMount, untrack } from 'svelte';
  import FullScreenSheet from './FullScreenSheet.svelte';
  import { parseJSONResponse } from '../../shared/api.js';
  import { t } from '../../shared/i18n.js';
  import { keepCaretInView } from '../../session/keep-caret-in-view.js';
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
  let field = $state(null);
  let recheckTimer;
  let recheckController;
  const prepared = $derived(crlf ? text.replaceAll('\n', '\r\n') : text);
  const dirty = $derived(disk?.kind === 'text' ? prepared !== (disk.content ?? '') : true);
  const canSave = $derived(!!disk?.revision && !unavailable);
  const conflict = $derived(canSave && dirty && revision !== disk.revision);

  function persistDraft() {
    if (dirty) draftStored = storeFileDraft(draftKey, { text: prepared, revision });
    else draftStored = storeFileDraft(draftKey, null);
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

  $effect(() => {
    if (field) return keepCaretInView(field);
  });

  onMount(() => cancelRecheck);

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
    if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      save();
    }
  }
</script>

<svelte:window onbeforeunload={warnOnUnload} onkeydown={onKeydown} />

{#snippet header()}
  <button
    class="project-file-editor-button project-file-save"
    type="button"
    disabled={!canSave || conflict || !dirty || saving || composing}
    onclick={() => save()}>{t('common.save')}</button
  >
{/snippet}

<FullScreenSheet
  bind:open
  title={path}
  panelClass="project-file-editor-panel project-files-sheet-panel"
  bodyClass="project-file-editor-body"
  backdropClass="project-files-sheet-backdrop"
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
        <!-- svelte-ignore a11y_no_noninteractive_tabindex (The disk version can scroll.) -->
        <pre tabindex="0" aria-label={t('projectFiles.viewDisk')}>{disk.content ?? ''}</pre>
      </details>
    {/if}
    {#if dirty}
      <div class="project-file-editor-actions">
        {#if conflict}
          <button
            class="project-file-editor-button project-file-save"
            type="button"
            disabled={saving || composing}
            onclick={() => save(true)}>{t('projectFiles.overwriteDisk')}</button
          >
        {/if}
        <button class="project-file-editor-button" type="button" disabled={saving} onclick={discard}
          >{t('projectFiles.discardDraft')}</button
        >
      </div>
    {/if}
  </div>
  <textarea
    class="project-file-editor-input"
    bind:this={field}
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
