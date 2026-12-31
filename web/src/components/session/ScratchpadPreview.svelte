<script>
  import { marked } from 'marked';
  import { t } from '../../shared/i18n.js';
  import { applyLazyHighlighting } from '../../session/lazy-highlight.js';
  import { safeMarkedParse } from '../../session/render/markdown.js';
  import { taskToggle } from './scratchpad-tasks.js';

  // `onToggleTask` gets the text shown here and the change { at, mark } to make in it. It
  // returns whether it made it.
  let { text = '', onToggleTask = () => false } = $props();

  const render = (markdown) => safeMarkedParse(markdown, { marked });
  const html = $derived(render(text));
  let content;
  // Ticking draws the notes again, which would lose the focus.
  let refocus = -1;

  const boxes = () => [...content.querySelectorAll('input[type="checkbox"]')];

  $effect(() => {
    void html;
    for (const [index, box] of boxes().entries()) {
      box.disabled = false;
      const label = [...box.parentElement.childNodes].filter(
        (node) => !['UL', 'OL'].includes(node.nodeName),
      );
      box.setAttribute(
        'aria-label',
        label
          .map((node) => (node.nodeName === 'BR' ? ' ' : node.textContent))
          .join('')
          .trim(),
      );
      if (index === refocus) box.focus({ preventScroll: true });
    }
    refocus = -1;
    applyLazyHighlighting(document);
  });

  function onChange({ target }) {
    const index = boxes().indexOf(target);
    if (index < 0) return;
    const change = taskToggle(text, index, render);
    if (change && onToggleTask(text, change)) refocus = index;
    else target.checked = !target.checked;
  }
</script>

<!-- It scrolls, and Safari scrolls with the keys only what can get the focus. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  id="scratchpad-preview"
  class="scratchpad-preview"
  role="region"
  aria-label={t('scratchpad.preview')}
  tabindex="0"
  onchange={onChange}
>
  <div class="markdown-content" bind:this={content}>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- the session's markdown renderer escapes HTML -->
    {@html html}
  </div>
</div>
