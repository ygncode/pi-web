<script>
  // A markdown file as it reads, drawn with the session's safe renderer.
  import { marked } from 'marked';
  import { t } from '../../shared/i18n.js';
  import { applyLazyHighlighting } from '../../session/lazy-highlight.js';
  import { safeMarkedParse } from '../../session/render/markdown.js';

  let { text = '' } = $props();
  const html = $derived(safeMarkedParse(text, { marked }));

  $effect(() => {
    void html;
    applyLazyHighlighting(document);
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (It scrolls.) -->
<div class="file-markdown" role="region" aria-label={t('projectFiles.tabPreview')} tabindex="0">
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- the session's markdown renderer escapes HTML -->
  <div class="markdown-content">{@html html}</div>
</div>
