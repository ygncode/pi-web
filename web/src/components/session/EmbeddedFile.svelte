<script>
  // What ![](file) in a message shows, in its place.
  import { t } from '../../shared/i18n.js';
  import { findFile } from '../../session/files/file-info.js';
  import { baseName, candidates } from '../../session/files/file-names.js';
  import { nearScreen } from '../../session/files/near-screen.js';
  import { keepAtBottom } from '../../session/files/keep-at-bottom.js';
  import { problemText } from '../../session/files/file-words.js';
  import FileMedia from './FileMedia.svelte';

  let { name, label = '', sessionId, machineId, folders = [], gallery = undefined } = $props();

  let info = $state.raw(null);
  let problem = $state('');

  async function load() {
    const found = await findFile({ machineId, sessionId, paths: candidates(name, folders) });
    keepAtBottom();
    if (found?.state === 'ok') info = found;
    else problem = found?.state || 'unknown';
  }
</script>

<span class="embedded-file-place" use:nearScreen={load}>
  {#if problem}
    {@const text = problemText(problem, baseName(name))}
    <!-- Drawn from the attribute: text here would move the notes on this message. -->
    <span class="file-problem" role="img" aria-label={text} data-text={text}></span>
  {:else if info}
    <FileMedia
      {info}
      {label}
      {sessionId}
      {machineId}
      {gallery}
      onFail={() => (problem = 'failed')}
    />
  {:else}
    <span class="file-loading" role="img" aria-label={t('files.loading')}></span>
  {/if}
</span>
