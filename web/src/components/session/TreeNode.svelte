<script>
  // One row in the session tree sidebar. Pure presentational + live-safe (no
  // SSE/fetch/live-only imports) so it can be used by BOTH the live app and the
  // static export. Keeps the established tree-node markup so existing CSS and
  // e2e selectors keep working:
  //
  //   <div class="tree-node [in-path] [active]" data-id=…>
  //     <span class="tree-prefix">…</span>
  //     <span class="tree-marker">• | ' '</span>
  //     <span class="tree-content">…html…</span>
  //   </div>
  //
  // `loading` (live only: the entry's full content is being fetched) swaps the
  // marker for a spinner; the export never sets it.
  import { icon, Loader } from '../../shared/icons.js';

  let {
    id,
    prefix = '',
    displayHtml = '',
    onPath = false,
    active = false,
    loading = false,
    onnavigate,
  } = $props();

  function activate() {
    // Ignore clicks that are really the end of a text selection.
    if (typeof window !== 'undefined' && window.getSelection?.().toString()) return;
    onnavigate?.(id);
  }

  function onKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate();
    }
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<div
  class="tree-node"
  class:in-path={onPath}
  class:active
  class:loading
  data-id={id}
  role="treeitem"
  aria-selected={active}
  aria-busy={loading ? 'true' : undefined}
  tabindex="-1"
  onclick={activate}
  onkeydown={onKeydown}
>
  <span class="tree-prefix">{prefix}</span><span class="tree-marker"
    >{#if loading}{@html icon(Loader, { size: 10, class: 'spinner' })}{:else}{onPath
        ? '•'
        : ' '}{/if}</span
  ><span class="tree-content">{@html displayHtml}</span>
</div>
