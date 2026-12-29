<script>
  // The changed files beside the diff: important ones by folder, then the ones
  // that are probably less important.
  import { icon, Check, MessageSquare } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';

  let { files, currentPath, commentCounts, draftFiles, truncated, isSeen, onSelect, onToggleSeen } =
    $props();

  let listEl = $state(null);

  const important = $derived(files.filter((file) => !file.isLessImportant));
  const lessImportant = $derived(files.filter((file) => file.isLessImportant));
  const seenCount = $derived(files.filter(isSeen).length);

  $effect(() => {
    if (!currentPath) return;
    listEl?.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'nearest' });
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#snippet row(file, showFolder)}
  <li class="diff-files-row" class:active={file.path === currentPath} class:seen={isSeen(file)}>
    <button
      type="button"
      class="diff-files-open"
      title={file.path}
      aria-current={file.path === currentPath ? 'true' : undefined}
      onclick={() => onSelect(file.path)}
    >
      <span class="diff-files-name" class:deleted={file.type === 'deleted'}>{file.name}</span>
      {#if showFolder}<span class="diff-files-folder">{file.folder}</span>{/if}
      <span class="diff-files-numbers">
        {#if draftFiles.has(file.path)}<span class="diff-files-draft">{t('diff.draft')}</span>{/if}
        {#if commentCounts.get(file.path)}<span
            class="diff-files-comments"
            title={t('diff.commentCount', { count: commentCounts.get(file.path) })}
            >{@html icon(MessageSquare, { size: 12 })}{commentCounts.get(file.path)}</span
          >{/if}
        {#if file.added}<span class="diff-added">+{file.added}</span>{/if}
        {#if file.removed}<span class="diff-removed">-{file.removed}</span>{/if}
      </span>
    </button>
    <button
      type="button"
      class="diff-files-seen"
      aria-label={t('diff.markSeen', { file: file.path })}
      aria-pressed={isSeen(file)}
      onclick={() => onToggleSeen(file)}
      ><span class="diff-files-tick">{@html icon(Check, { size: 12, strokeWidth: 3 })}</span
      ></button
    >
  </li>
{/snippet}

<nav class="diff-files" aria-label={t('diff.files')} bind:this={listEl}>
  <p class="diff-files-progress">
    {t('diff.seenCount', { seen: seenCount, total: files.length })}
  </p>
  {#if truncated}<p class="diff-notice">{t('diff.truncated')}</p>{/if}
  <ul>
    {#each important as file, i (file.path)}
      {#if file.folder && file.folder !== important[i - 1]?.folder}
        <li class="diff-files-heading" title={file.folder}>{file.folder}</li>
      {/if}
      {@render row(file, false)}
    {/each}
  </ul>
  {#if lessImportant.length}
    <h3 class="diff-files-heading diff-files-less-heading">{t('diff.lessImportant')}</h3>
    <ul class="diff-files-less">
      {#each lessImportant as file (file.path)}{@render row(file, true)}{/each}
    </ul>
  {/if}
</nav>
