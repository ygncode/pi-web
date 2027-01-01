<script>
  // Renders the session tree node list + status line from the reactive
  // SessionDataModel. Live-safe (no SSE/fetch) → usable by live and export.
  // The {#each model.filteredNodes} block recomputes automatically whenever the
  // model's entries / filter / active path change.
  import { tick, untrack } from 'svelte';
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
  // `shown`: whether the outline is on screen. Its rows are built the first time it is.
  let { model = getSessionModel(), onNavigate, loadingId = '', shown = true } = $props();

  let containerEl = $state(null);

  // A long outline has thousands of rows, each of which makes the page slower. Only those
  // around the visible part are there, with empty space for the others. All rows have the
  // same height. None are there until the outline is shown.
  const MAX_ROWS = 300;
  const STEP = 50;
  let rowHeight = $state(22);
  let firstNear = $state(0);
  let hasBeenShown = $state(false);
  const nodes = $derived(hasBeenShown ? model.filteredNodes : []);
  const from = $derived(Math.max(0, Math.min(firstNear, nodes.length - MAX_ROWS)));
  const rows = $derived(nodes.slice(from, from + MAX_ROWS));

  $effect.pre(() => {
    if (shown) hasBeenShown = true;
  });

  function measureRow() {
    rowHeight = containerEl.querySelector('.tree-node')?.offsetHeight || rowHeight;
  }

  function followScroll() {
    measureRow();
    const firstVisible = Math.floor(containerEl.scrollTop / rowHeight);
    // In steps, so that most scroll events change nothing.
    firstNear = Math.max(0, (Math.floor(firstVisible / STEP) - 1) * STEP);
  }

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

  // Keep the active node visible when the target changes. Depend on
  // currentTargetId so it re-runs on navigation.
  $effect(() => {
    const target = model.currentTargetId;
    if (!containerEl || !shown) return;
    const index = untrack(() => nodes.findIndex(({ node }) => node.entry.id === target));
    if (index < 0) return;
    untrack(measureRow);
    if (untrack(() => index < from || index >= from + MAX_ROWS)) {
      firstNear = Math.max(0, index - MAX_ROWS / 2);
    }
    void tick().then(() => {
      containerEl?.querySelector('.tree-node.active')?.scrollIntoView?.({ block: 'nearest' });
    });
  });
</script>

<div class="tree-container" id="tree-container" bind:this={containerEl} onscroll={followScroll}>
  <div style:height="{from * rowHeight}px"></div>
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
  <div style:height="{(nodes.length - from - rows.length) * rowHeight}px"></div>
</div>
<div class="tree-status" id="tree-status">
  <span>{model.filteredNodes.length} / {model.flatNodes.length} entries</span><MachineSwitcher />
</div>
