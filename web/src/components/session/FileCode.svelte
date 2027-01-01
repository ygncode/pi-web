<script>
  // A file's text with line numbers and syntax colours, to read or to edit.
  import { onMount, untrack } from 'svelte';
  import { codePrefs, loadCodeView } from '../../session/files/code-prefs.svelte.js';

  let { text, path, label, editable = false, onChange = null, onReady = null } = $props();
  let host = $state(null);
  let code = $state.raw(null);
  let failed = $state(false);

  onMount(() => {
    let gone = false;
    loadCodeView().then(
      ({ createCodeView }) => {
        if (gone) return;
        code = createCodeView(host, {
          text: untrack(() => text),
          path: untrack(() => path),
          label: untrack(() => label),
          editable,
          wrap: codePrefs.wrap,
          indent: { tabs: codePrefs.tabs, size: codePrefs.size },
          onChange,
        });
        onReady?.(code);
      },
      () => !gone && (failed = true),
    );
    return () => {
      gone = true;
      code?.destroy();
    };
  });

  $effect(() => code?.setWrap(codePrefs.wrap));
  $effect(() => code?.setIndent({ tabs: codePrefs.tabs, size: codePrefs.size }));
  // Shown text that changed on disk; the editor's own text only changes by typing.
  $effect(() => {
    if (!editable) code?.setText(text);
  });
</script>

<div class="file-code" class:file-code-wrap={codePrefs.wrap} bind:this={host}>
  {#if !code}
    <!-- Until the editor has loaded, or if it cannot: the plain text. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (It can scroll.) -->
    <pre
      class="file-code-plain"
      class:file-code-pending={!failed}
      tabindex="0"
      aria-label={label}>{text}</pre>
  {/if}
</div>
