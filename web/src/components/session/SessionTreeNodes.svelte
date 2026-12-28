<script>
  // Renders the session tree node list + status line from the reactive
  // SessionDataModel. Live-safe (no SSE/fetch) → usable by live and export.
  // The {#each model.filteredNodes} block recomputes automatically whenever the
  // model's entries / filter / active path change.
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
  let { model = getSessionModel(), onNavigate, loadingId = '' } = $props();

  let containerEl = $state(null);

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
    if (!containerEl) return;
    const active = containerEl.querySelector('.tree-node.active');
    active?.scrollIntoView?.({ block: 'nearest' });
  });
</script>

<div class="tree-container" id="tree-container" bind:this={containerEl}>
  {#each model.filteredNodes as flatNode (flatNode.node.entry.id)}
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
