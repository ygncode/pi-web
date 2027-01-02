<script>
  // The message pane: renders the active root→leaf path from the reactive model
  // as <SessionEntry> components, replacing the navigator's imperative #messages
  // build. Keyed by entry id so navigation and live reload add/update/remove
  // entries reactively. `afterRender(container)` runs after each (re)render to
  // re-apply toggle state, lazy-highlight pending code, and scroll — concerns the
  // imperative layer still owns.
  import { getSessionModel } from '../../session/session-context.js';
  import ActivityLine from './ActivityLine.svelte';
  import ChatFiles from './ChatFiles.svelte';
  import PreviewButton from './PreviewButton.svelte';
  import SessionEntry from './SessionEntry.svelte';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { baseName, candidates, fileKind, fileOfAddress } from '../../session/files/file-names.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { skipOffscreen } from '../../session/skip-offscreen.js';
  import { chatFiles, keepUnchangedGroups, placeGroups } from '../../session/files/chat-files.js';

  // With an enabled `activity`, thoughts and tool calls show as one line per run.
  let {
    model = getSessionModel(),
    activity = null,
    afterRender = null,
    live = false,
    sessionId = '',
  } = $props();
  const machineId = viewMachine();

  // Without the activity view, the calls show the pictures of their results themselves.
  const shownFiles = $derived(
    sessionId
      ? chatFiles(model.activePath, { withResultPictures: Boolean(activity?.enabled) })
      : { groups: [], folders: new Map(), turns: new Map() },
  );
  const rows = $derived(
    activity?.enabled ? activity.rows : model.activePath.map((entry) => ({ id: entry.id, entry })),
  );
  let previousGroups = [];
  const filesByRow = $derived.by(() => {
    previousGroups = keepUnchangedGroups(previousGroups, shownFiles.groups);
    return placeGroups(rows, previousGroups);
  });
  const filesOf = (entry) =>
    sessionId
      ? {
          sessionId,
          machineId,
          folders: shownFiles.folders.get(entry.id),
          gallery: shownFiles.turns.get(entry.id),
        }
      : {};

  let containerEl = $state(null);

  // A link to a file leads nowhere as an address, so it shows the file.
  function onLinkClick(event) {
    if (!sessionId || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('.markdown-content a[href]');
    const name = link && fileOfAddress(link.getAttribute('href'));
    const kind = fileKind(name || '');
    if (!kind) return;
    event.preventDefault();
    const entryId = link.closest('[id^="entry-"]')?.id.slice('entry-'.length);
    if (kind === 'html' || kind === 'markdown') {
      void sessionRuntime.showArtifact?.(...candidates(name, shownFiles.folders.get(entryId)));
      return;
    }
    const isIt = (element) => element.title === baseName(name);
    const place = [...containerEl.querySelectorAll('.image-button, video, audio')].find(isIt);
    place?.scrollIntoView({ block: 'nearest' });
    if (place?.matches('.image-button')) place.click();
  }

  // Re-run post-render side effects whenever the rendered path changes.
  $effect(() => {
    if (activity?.enabled) activity.rows;
    else model.activePath;
    if (containerEl && typeof afterRender === 'function') {
      afterRender(containerEl);
    }
  });
</script>

<div
  id="messages-list"
  class="messages-list"
  bind:this={containerEl}
  use:skipOffscreen={rows}
  onclick={onLinkClick}
  role="presentation"
>
  {#snippet files(row)}
    {#each filesByRow.get(row.id) || [] as group (group.id)}<ChatFiles {group} {sessionId} />{/each}
  {/snippet}
  {#if activity?.enabled}
    {#each rows as row (row.id)}
      {#if row.kind === 'activity'}
        <ActivityLine
          run={row}
          isOpen={activity.openRun === row}
          onToggle={(run) => activity.toggleRun(run)}
        />
      {:else if row.kind === 'preview'}
        <PreviewButton appPort={row.appPort} title={row.title} path={row.path} />
      {:else}
        <SessionEntry entry={row.entry} {model} {live} hidesSteps files={filesOf(row.entry)} />
      {/if}
      {@render files(row)}
    {/each}
  {:else}
    {#each rows as row (row.id)}
      <SessionEntry entry={row.entry} {model} {live} files={filesOf(row.entry)} />
      {@render files(row)}
    {/each}
  {/if}
</div>
