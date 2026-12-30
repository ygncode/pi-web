<script>
  import FullScreenSheet from './FullScreenSheet.svelte';
  import { postJSON } from '../../shared/api.js';
  import { t } from '../../shared/i18n.js';

  let { entry, url, hasDraft, onDone, onUnconfirmed, onClose } = $props();
  let open = $state(true);
  let action = $state('');
  let name = $state('');
  let busy = $state(false);
  let error = $state('');
  const actionLabels = {
    'create-file': 'projectFiles.newFile',
    'create-folder': 'projectFiles.newFolder',
    rename: 'projectFiles.renameEntry',
  };
  const errorLabels = {
    exists: 'projectFiles.nameExists',
    not_empty: 'projectFiles.folderNotEmpty',
    changed: 'projectFiles.entryChanged',
    missing: 'projectFiles.entryChanged',
    protected_tree: 'projectFiles.protectedFolder',
    refused: 'projectFiles.nameRefused',
    unsupported: 'projectFiles.actionUnsupported',
    off: 'projectFiles.actionsOff',
  };

  function choose(next) {
    action = next;
    name = next === 'rename' ? entry.path.split('/').at(-1) : '';
    error = '';
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || !action || (action !== 'delete' && !name.trim())) return;
    busy = true;
    error = '';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      const result = await postJSON(
        url,
        { action, name, path: entry.path, revision: entry.revision },
        { fetchImpl: (url, options) => fetch(url, { ...options, signal: controller.signal }) },
      );
      onDone(action, result);
      open = false;
    } catch (err) {
      error = errorLabels[err.code] ?? '';
      if (!error) {
        // No answer, or one that does not say what happened: it can have been done.
        onUnconfirmed(action);
        open = false;
      }
    } finally {
      clearTimeout(timer);
      busy = false;
    }
  }
</script>

<FullScreenSheet
  bind:open
  title={t('projectFiles.manage')}
  panelClass="project-files-sheet-panel"
  backdropClass="project-files-sheet-backdrop"
  locked={busy}
  closeOnBackdrop={false}
  {onClose}
>
  <div class="file-action-form">
    {#if !action}
      <p class="file-action-path">{entry.path === '.' ? t('projectFiles.root') : entry.path}</p>
      <div class="file-action-buttons">
        {#if entry.isDir}
          <button type="button" onclick={() => choose('create-file')}
            >{t('projectFiles.newFile')}</button
          >
          <button type="button" onclick={() => choose('create-folder')}
            >{t('projectFiles.newFolder')}</button
          >
        {/if}
        {#if entry.path !== '.'}
          <button type="button" disabled={hasDraft} onclick={() => choose('rename')}
            >{t('projectFiles.renameEntry')}</button
          >
          <button type="button" disabled={hasDraft} onclick={() => choose('delete')}
            >{t('projectFiles.deleteEntry')}</button
          >
        {/if}
      </div>
      {#if hasDraft}<p>{t('projectFiles.finishEntryDraft')}</p>{/if}
    {:else}
      <form class="file-action-form" onsubmit={submit}>
        {#if action === 'delete'}
          <p>
            {t(entry.isDir ? 'projectFiles.deleteFolderConfirm' : 'projectFiles.deleteFileConfirm')}
          </p>
          <p class="file-action-path">{entry.path}</p>
          {#if entry.isDir}<p>{t('projectFiles.deleteEmptyOnly')}</p>{/if}
        {:else}
          <label class="file-action-form">
            {t(actionLabels[action])}
            <input
              type="text"
              bind:value={name}
              maxlength="255"
              required
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              disabled={busy}
            />
          </label>
        {/if}
        {#if error}<p role="alert">{t(error)}</p>{/if}
        <div class="file-action-buttons">
          <button type="button" disabled={busy} onclick={() => choose('')}
            >{t('common.cancel')}</button
          >
          <button
            type="submit"
            class:delete-confirm={action === 'delete'}
            disabled={busy || (action !== 'delete' && !name.trim())}
            >{t(
              action === 'delete'
                ? entry.isDir
                  ? 'projectFiles.deleteFolder'
                  : 'projectFiles.deleteFile'
                : actionLabels[action],
            )}</button
          >
        </div>
      </form>
    {/if}
  </div>
</FullScreenSheet>
