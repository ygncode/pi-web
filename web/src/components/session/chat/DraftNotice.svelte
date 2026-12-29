<script>
  import { CircleAlert, icon } from '../../../shared/icons.js';

  // What the user must know about a text that came back into the box.
  let { notices } = $props();
</script>

{#if notices.length}
  <div class="pi-chat-draft-notice" role="status">
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- trusted: Lucide icon SVG -->
    <span class="pi-chat-draft-notice-icon">{@html icon(CircleAlert, { size: 16 })}</span>
    <div>
      {#each notices as notice (notice)}<p>{notice}</p>{/each}
    </div>
  </div>
{/if}
