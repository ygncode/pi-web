<script>
  // What the draft changes in the file on disk, in one column.
  import { onMount, untrack } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { codePrefs } from '../../session/files/code-prefs.svelte.js';

  let { before, after, path } = $props();
  let host = $state(null);
  let failed = $state(false);
  const same = untrack(() => before === after);
  const loadDiffView = () => import('../../session/files/diff-view.js');

  onMount(() => {
    if (same) return;
    let gone = false;
    let diff;
    loadDiffView()
      .then(({ createDiffView }) =>
        createDiffView(host, {
          before,
          after,
          path,
          label: t('projectFiles.tabChanges'),
          wrap: codePrefs.wrap,
        }),
      )
      .then(
        (made) => (gone ? made.destroy() : (diff = made)),
        () => !gone && (failed = true),
      );
    return () => {
      gone = true;
      diff?.destroy();
    };
  });
</script>

{#if same}
  <p class="file-frame-empty">{t('projectFiles.editUnchanged')}</p>
{:else if failed}
  <p class="file-frame-empty">{t('projectFiles.diffError')}</p>
{/if}
<div class="file-code file-code-diff" class:file-code-wrap={codePrefs.wrap} bind:this={host}></div>
