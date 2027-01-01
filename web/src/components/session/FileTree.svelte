<script>
  import { icon, ChevronRight, FileText, Folder, FolderOpen } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';

  // `onOpen` gets the entry of a row that was chosen, `onToggle` a folder to open or close.
  let { tree, onOpen, onToggle } = $props();

  const notes = {
    loading: 'projectFiles.loading',
    failed: 'projectFiles.listError',
    empty: 'projectFiles.emptyFolder',
    limited: 'projectFiles.limited',
  };
  let list;
  const focusable = $derived(
    Math.max(
      0,
      tree.rows.findIndex(({ entry }) => entry?.path === tree.focused),
    ),
  );

  $effect(() => {
    if (!tree.wantsFocus) return;
    const row = tree.rows[focusable];
    // The user went somewhere else before the answer came.
    if (!document.activeElement?.matches('body, .project-files h3')) tree.wantsFocus = false;
    else if (row?.entry?.path === tree.focused) list.children[focusable].focus();
    else if (tree.isCurrent) tree.focused = '';
  });

  function rowOf(target) {
    const item = target.closest('[role="treeitem"]');
    return item ? [...list.children].indexOf(item) : -1;
  }

  function choose({ entry }) {
    if (entry.isDir) onToggle(entry);
    else onOpen(entry);
  }

  function click(event) {
    const row = tree.rows[rowOf(event.target)];
    if (row) choose(row);
  }

  function nextRow(from, step) {
    let index = from + step;
    while (tree.rows[index]?.note) index += step;
    return index;
  }

  function parentRow(from) {
    let index = from;
    while (index >= 0 && !(tree.rows[index].level < tree.rows[from].level)) index--;
    return index;
  }

  function keydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const index = rowOf(event.target);
    const row = tree.rows[index];
    if (!row) return;
    let to = -1;
    switch (event.key) {
      case 'ArrowDown':
        to = nextRow(index, 1);
        break;
      case 'ArrowUp':
        to = nextRow(index, -1);
        break;
      case 'Home':
        to = nextRow(-1, 1);
        break;
      case 'End':
        to = nextRow(tree.rows.length, -1);
        break;
      case 'ArrowRight':
        if (row.entry.isDir && !row.isOpen) onToggle(row.entry);
        else if (row.isOpen && tree.rows[index + 1].entry) to = index + 1;
        break;
      case 'ArrowLeft':
        if (row.isOpen) onToggle(row.entry);
        else to = parentRow(index);
        break;
      case 'Enter':
      case ' ':
        choose(row);
        break;
      default:
        return;
    }
    event.preventDefault();
    list.children[to]?.focus();
  }

  function focusin(event) {
    const row = tree.rows[rowOf(event.target)];
    if (row) tree.focused = row.entry.path;
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<ul
  bind:this={list}
  class="file-tree"
  role="tree"
  tabindex="-1"
  aria-label={t('projectFiles.all')}
  onclick={click}
  onkeydown={keydown}
  onfocusin={focusin}
>
  {#each tree.rows as row, index (row.key)}
    {#if row.note}
      <li
        role="none"
        class="file-tree-note"
        class:is-loading={row.note === 'loading'}
        style:--level={row.level}
      >
        {t(notes[row.note])}
      </li>
    {:else}
      <li
        role="treeitem"
        class="project-files-entry file-tree-row"
        tabindex={index === focusable ? 0 : -1}
        aria-level={row.level}
        aria-posinset={row.position}
        aria-setsize={row.siblings}
        aria-expanded={row.entry.isDir ? row.isOpen : undefined}
        aria-selected="false"
        style:--level={row.level}
      >
        <span class="file-tree-icons"
          >{#if row.entry.isDir}{@html icon(ChevronRight, { size: 14 })}{/if}{@html icon(
            row.isOpen ? FolderOpen : row.entry.isDir ? Folder : FileText,
            { size: 15 },
          )}</span
        >
        <span class="project-files-path">{row.name}</span>
      </li>
    {/if}
  {/each}
</ul>
