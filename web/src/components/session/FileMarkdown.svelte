<script>
  // A markdown file as it reads, drawn with the session's safe renderer. Its pictures
  // show as in the chat, found from the file's own folder. No link here changes the
  // page's address: a new address would also close a sheet on a phone, which takes it
  // for the back gesture. A link to a heading scrolls to it, one to another file of the
  // session opens it in Files (`onOpenFile`, or nothing while a draft is open), and one
  // to the web opens in a new tab.
  import { marked } from 'marked';
  import { t } from '../../shared/i18n.js';
  import { applyLazyHighlighting } from '../../session/lazy-highlight.js';
  import { safeMarkedParse } from '../../session/render/markdown.js';
  import { embedFiles } from '../../session/files/embed-files.js';
  import { headingSlug, linkedFile } from '../../session/files/code-prefs.svelte.js';

  let { text = '', path = '', sessionId = '', machineId = '', onOpenFile = null } = $props();
  const html = $derived(safeMarkedParse(text, { marked }));
  const folder = $derived(path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '');

  $effect(() => {
    void html;
    applyLazyHighlighting(document);
  });

  let content = $state(null);

  function scrollToHeading(id) {
    const heading = [...content.querySelectorAll('h1, h2, h3, h4, h5, h6')].find(
      (node) => headingSlug(node.textContent) === id,
    );
    heading?.scrollIntoView({ block: 'start' });
  }

  function onClick(event) {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const href = link.getAttribute('href');
    event.preventDefault();
    if (href.startsWith('#')) {
      let id = href.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Kept as written.
      }
      return scrollToHeading(id.toLowerCase());
    }
    const target = linkedFile(href, folder);
    if (target) return onOpenFile?.(target);
    if (/^https?:/i.test(href)) window.open(link.href, '_blank', 'noopener');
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
    bind:this={content}
    use:embedFiles={{ html, sessionId, machineId, folders: folder ? [folder] : [] }}
  >
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- the session's markdown renderer escapes HTML -->
    {@html html}
  </div>
</div>
