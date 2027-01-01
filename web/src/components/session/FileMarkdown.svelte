<script>
  // A markdown file as it reads, drawn with the session's safe renderer. Its pictures
  // show as in the chat, found from the file's own folder; a link to another file of
  // the session opens it in Files instead of leaving the page.
  import { marked } from 'marked';
  import { t } from '../../shared/i18n.js';
  import { applyLazyHighlighting } from '../../session/lazy-highlight.js';
  import { safeMarkedParse } from '../../session/render/markdown.js';
  import { embedFiles } from '../../session/files/embed-files.js';
  import { linkedFile } from '../../session/files/code-prefs.svelte.js';

  let { text = '', path = '', sessionId = '', machineId = '', onOpenFile = null } = $props();
  const html = $derived(safeMarkedParse(text, { marked }));
  const folder = $derived(path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '');

  $effect(() => {
    void html;
    applyLazyHighlighting(document);
  });

  function onClick(event) {
    const link = event.target.closest?.('a[href]');
    if (!link || !onOpenFile || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const target = linkedFile(link.getAttribute('href'), folder);
    if (target === null) return;
    event.preventDefault();
    onOpenFile(target);
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_click_events_have_key_events (It scrolls; links inside are the keyboard's way.) -->
<div
  class="file-markdown"
  role="region"
  aria-label={t('projectFiles.tabPreview')}
  tabindex="0"
  onclick={onClick}
>
  <div
    class="markdown-content"
    use:embedFiles={{ html, sessionId, machineId, folders: folder ? [folder] : [] }}
  >
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- the session's markdown renderer escapes HTML -->
    {@html html}
  </div>
</div>
