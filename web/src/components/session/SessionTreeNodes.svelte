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

  // A long outline has thousands of rows, and building all of them at once blocks the
  // page. They are built in pieces: first around the active row, then to the end, then
  // to the start. Null until the outline is shown. A model has its own component.
  const PIECE = 150;
  let built = $state.raw(null);
  const rows = $derived(built ? model.filteredNodes.slice(built.from, built.to) : []);

  $effect.pre(() => {
    if (!shown || untrack(() => built)) return;
    const { filteredNodes, currentTargetId } = untrack(() => model);
    const active = filteredNodes.findIndex(({ node }) => node.entry.id === currentTargetId);
    const from = Math.max(0, active - PIECE / 2);
    built = { from, to: from + PIECE };
  });

  $effect(() => {
    if (!built || (built.from === 0 && built.to === Infinity)) return;
    const { from, to } = built;
    const timer = setTimeout(async () => {
      const count = model.filteredNodes.length;
      if (to < count) {
        built = { from, to: to + PIECE };
        return;
      }
      // Rows come in front: what is on screen stays where it is.
      const below = containerEl.scrollHeight - containerEl.scrollTop;
      built = { from: Math.max(0, from - PIECE), to: Infinity };
      await tick();
      if (containerEl) containerEl.scrollTop = containerEl.scrollHeight - below;
    });
    return () => clearTimeout(timer);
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

  // Keep the active node visible when the target changes. Depend on
  // currentTargetId so it re-runs on navigation.
  $effect(() => {
    void model.currentTargetId;
    if (!containerEl || !shown) return;
    const active = containerEl.querySelector('.tree-node.active');
    active?.scrollIntoView?.({ block: 'nearest' });
  });
</script>

<div class="tree-container" id="tree-container" bind:this={containerEl}>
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
<div class="tree-status" id="tree-status">
  <span>{model.filteredNodes.length} / {model.flatNodes.length} entries</span><MachineSwitcher />
</div>
