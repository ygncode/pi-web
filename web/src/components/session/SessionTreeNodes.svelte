<script>
  // Renders the session tree node list + status line from the reactive
  // SessionDataModel. Live-safe (no SSE/fetch) → usable by live and export.
  // The {#each model.filteredNodes} block recomputes automatically whenever the
  // model's entries / filter / active path change.
  import { untrack } from 'svelte';
  import { getSessionModel } from '../../session/session-context.js';
  import { buildTreePrefix } from '../../session/tree/session-tree.js';
  import { getTreeNodeDisplayHtml } from '../../session/render/session-format.js';
  import { extractContent } from '../../session/tree/session-filter.js';
  import MachineSwitcher from '../machines/MachineSwitcher.svelte';
  import TreeNode from './TreeNode.svelte';

  // `model` falls back to context; tests/export inject it directly.
  // `onNavigate(id)` lets the host route a node click through its own navigator
  // (which renders content); when omitted we just move the model's view state.
  // `loadingId` marks the node whose full entries the live host is fetching.
  // `shown`: whether the outline is on screen. It has no rows while it is not.
  let { model = getSessionModel(), onNavigate, loadingId = '', shown = true } = $props();

  let containerEl = $state(null);

  // A long outline has thousands of rows. Only those on screen are in the page, and some
  // above and below, so that none is missing while scrolling. All have the height
  // --tree-row, so the empty space for the others is known.
  const SPARE = 20;
  let view = $state.raw({ top: 0, height: 0, rowHeight: 22 });
  const count = $derived(model.filteredNodes.length);
  const from = $derived.by(() => {
    const { top, height, rowHeight } = view;
    const lastTop = Math.max(0, count - Math.ceil(height / rowHeight));
    return Math.max(0, Math.min(lastTop, Math.floor(top / rowHeight)) - SPARE);
  });
  const to = $derived(from + Math.ceil(view.height / view.rowHeight) + 2 * SPARE + 1);
  const rows = $derived(shown ? model.filteredNodes.slice(from, to) : []);

  function look() {
    const row = containerEl.querySelector('.tree-node');
    view = {
      top: containerEl.scrollTop,
      height: containerEl.clientHeight,
      rowHeight: row?.offsetHeight || view.rowHeight,
    };
  }

  $effect(() => {
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(look);
    observer.observe(containerEl);
    return () => observer.disconnect();
  });

  // A row that leaves the page would take the focus along to nowhere. The list keeps it.
  $effect.pre(() => {
    const ids = new Set(rows.map(({ node }) => node.entry.id));
    const focused = document.activeElement;
    if (!containerEl?.contains(focused) || focused === containerEl) return;
    if (!ids.has(focused.dataset.id)) containerEl.focus({ preventScroll: true });
  });

  const displayHtml = (flatNode) =>
    getTreeNodeDisplayHtml(flatNode.node.entry, flatNode.node.label, {
      extractContent,
      toolCallMap: model.toolCallMap,
    });

  // Clicking a node navigates to the NEWEST leaf under it, while the clicked
  // node becomes the scroll target.
  function navigate(id) {
    if (onNavigate) {
      onNavigate(id);
      return;
    }
    model.navigateTo(model.newestLeaf(id) || id, id);
  }

  // Keep the active node visible when the target changes, and when the outline is shown.
  // Its row may not be in the page, so its place is calculated.
  $effect(() => {
    const id = model.currentTargetId;
    if (!shown) return;
    untrack(() => {
      look();
      const index = model.filteredNodes.findIndex(({ node }) => node.entry.id === id);
      if (index < 0) return;
      const { top, height, rowHeight } = view;
      const start = containerEl.firstElementChild.offsetTop + index * rowHeight;
      if (start < top) containerEl.scrollTop = start;
      else if (start + rowHeight > top + height) containerEl.scrollTop = start + rowHeight - height;
      look();
    });
  });
</script>

<!-- In the Tab order, as browsers do by themselves with a list that scrolls. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="tree-container"
  id="tree-container"
  tabindex="0"
  bind:this={containerEl}
  onscroll={look}
>
  <div
    class="tree-rows"
    style:height="calc(var(--tree-row) * {count})"
    style:padding-top="calc(var(--tree-row) * {from})"
  >
    {#each rows as flatNode (flatNode.node.entry.id)}
      <TreeNode
        id={flatNode.node.entry.id}
        prefix={buildTreePrefix(flatNode)}
        displayHtml={displayHtml(flatNode)}
        onPath={model.activePathIds.has(flatNode.node.entry.id)}
        active={flatNode.node.entry.id === model.currentTargetId}
        loading={flatNode.node.entry.id === loadingId}
        onnavigate={navigate}
      />
    {/each}
  </div>
</div>
<div class="tree-status" id="tree-status">
  <span>{model.filteredNodes.length} / {model.flatNodes.length} entries</span><MachineSwitcher />
</div>
