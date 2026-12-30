<script>
  // The message pane: renders the active root→leaf path from the reactive model
  // as <SessionEntry> components, replacing the navigator's imperative #messages
  // build. Keyed by entry id so navigation and live reload add/update/remove
  // entries reactively. `afterRender(container)` runs after each (re)render to
  // re-apply toggle state, lazy-highlight pending code, and scroll — concerns the
  // imperative layer still owns.
  import { getSessionModel } from '../../session/session-context.js';
  import ActivityLine from './ActivityLine.svelte';
  import PreviewButton from './PreviewButton.svelte';
  import SessionEntry from './SessionEntry.svelte';

  // With an enabled `activity`, thoughts and tool calls show as one line per run.
  let { model = getSessionModel(), activity = null, afterRender = null, live = false } = $props();

  let containerEl = $state(null);

  // Re-run post-render side effects whenever the rendered path changes.
  $effect(() => {
    if (activity?.enabled) activity.rows;
    else model.activePath;
    if (containerEl && typeof afterRender === 'function') {
      afterRender(containerEl);
    }
  });
</script>

<div id="messages-list" class="messages-list" bind:this={containerEl}>
  {#if activity?.enabled}
    {#each activity.rows as row (row.id)}
      {#if row.kind === 'activity'}
        <ActivityLine
          run={row}
          isOpen={activity.openRun === row}
          onToggle={(run) => activity.toggleRun(run)}
        />
      {:else if row.kind === 'preview'}
        <PreviewButton appPort={row.appPort} title={row.title} path={row.path} />
      {:else}
        <SessionEntry entry={row.entry} {model} {live} hidesSteps />
      {/if}
    {/each}
  {:else}
    {#each model.activePath as entry (entry.id)}
      <SessionEntry {entry} {model} {live} />
    {/each}
  {/if}
</div>
