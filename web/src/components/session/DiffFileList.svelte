<script>
  // The changed files as a tree, then the ones that are probably less important,
  // which are folded until one of them is opened.
  import { untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { icon, Check, ChevronDown, ChevronRight, MessageSquare } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { fileIcon, fileStatus, fileTree } from '../../session/chat/diff-files.js';

  let { files, currentPath, commentCounts, draftFiles, truncated, isSeen, onSelect, onToggleSeen } =
    $props();

  let listEl = $state(null);
  const foldedFolders = new SvelteSet();
  let isLessShown = $state(false);

  const lessImportant = $derived(files.filter((file) => file.isLessImportant));
  const rows = $derived(
    fileTree(files.filter((file) => !file.isLessImportant)).filter(({ folder, file }) => {
      const path = folder ?? file.path;
      return ![...foldedFolders].some((folded) => path !== folded && path.startsWith(folded));
    }),
  );

  function toggleFolder(folder) {
    if (!foldedFolders.delete(folder)) foldedFolders.add(folder);
  }

  // The current file is always in the list when it changes; it can be folded again.
  $effect.pre(() => {
    if (!currentPath) return;
    if (lessImportant.some((file) => file.path === currentPath)) isLessShown = true;
    untrack(() => {
      for (const folder of [...foldedFolders]) {
        if (currentPath.startsWith(folder)) foldedFolders.delete(folder);
      }
    });
  });
  $effect(() => {
    if (!currentPath) return;
    listEl?.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'nearest' });
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<!-- Of one file, or of all files in something folded. -->
{#snippet marks(ofFiles)}
  {@const count = ofFiles.reduce((sum, file) => sum + (commentCounts.get(file.path) ?? 0), 0)}
  {#if ofFiles.some((file) => draftFiles.has(file.path))}<span
      class="diff-files-mark diff-files-draft">{t('diff.draft')}</span
    >{/if}
  {#if count}<span
      class="diff-files-mark diff-files-comments"
      title={t('diff.commentCount', { count })}
      >{@html icon(MessageSquare, { size: 13 })}{count}</span
    >{/if}
{/snippet}

{#snippet row(file, depth, showFolder)}
  {@const status = fileStatus(file.type)}
  <li
    class="diff-files-row"
    class:active={file.path === currentPath}
    class:seen={isSeen(file)}
    class:less={file.isLessImportant}
    style:--depth={depth}
  >
    <button
      type="button"
      class="diff-files-open"
      title={file.path}
      aria-current={file.path === currentPath ? 'true' : undefined}
      onclick={() => onSelect(file.path)}
    >
      {@html icon(fileIcon(file.name), { size: 15 })}
      <span class="diff-files-name">{file.name}</span>
      {#if showFolder && file.folder}<span class="diff-files-folder"
          >{file.folder.slice(0, -1)}</span
        >{/if}
      <span class="sr-only">{t(status.label)}</span>
      {@render marks([file])}
      {#if file.added || file.removed}<span class="diff-files-mark diff-files-size"
          >{#if file.added}<span class="diff-files-new">+{file.added}</span
            >{/if}{#if file.removed}<span class="diff-files-deleted">−{file.removed}</span
            >{/if}</span
        >{/if}
    </button>
    <button
      type="button"
      class="diff-files-seen diff-files-{file.type}"
      aria-label={t('diff.markSeen', { file: file.path })}
      aria-pressed={isSeen(file)}
      title={`${t(status.label)} +${file.added} −${file.removed}\n${t(isSeen(file) ? 'diff.markAsNotSeen' : 'diff.markAsSeen')}`}
      onclick={() => onToggleSeen(file)}
      ><span class="diff-files-status" aria-hidden="true">{status.letter}</span><span
        class="diff-files-tick">{@html icon(Check, { size: 14 })}</span
      ></button
    >
  </li>
{/snippet}

<nav class="diff-files" aria-label={t('diff.files')} bind:this={listEl}>
  {#if truncated}<p class="diff-notice">{t('diff.truncated')}</p>{/if}
  <ul>
    {#each rows as { folder, label, file, depth } (folder ?? file.path)}
      {#if file}
        {@render row(file, depth, false)}
      {:else}
        <li class="diff-files-row" style:--depth={depth}>
          <button
            type="button"
            class="diff-files-open diff-files-fold"
            title={folder}
            aria-expanded={!foldedFolders.has(folder)}
            onclick={() => toggleFolder(folder)}
            >{@html icon(foldedFolders.has(folder) ? ChevronRight : ChevronDown, { size: 14 })}<span
              class="diff-files-name">{label}</span
            >{#if foldedFolders.has(folder)}{@render marks(
                files.filter((file) => !file.isLessImportant && file.path.startsWith(folder)),
              )}{/if}</button
          >
        </li>
      {/if}
    {/each}
  </ul>
  {#if lessImportant.length}
    <button
      type="button"
      class="diff-files-less"
      aria-expanded={isLessShown}
      onclick={() => (isLessShown = !isLessShown)}
      >{@html icon(isLessShown ? ChevronDown : ChevronRight, { size: 14 })}<span
        >{t('diff.lessImportant')}</span
      >{#if !isLessShown}{@render marks(lessImportant)}{/if}<span class="diff-files-less-count"
        >{lessImportant.length}</span
      ></button
    >
    {#if isLessShown}
      <ul>
        {#each lessImportant as file (file.path)}{@render row(file, 0, true)}{/each}
      </ul>
    {/if}
  {/if}
</nav>
