<script>
  // A labelled block of a step's input or output. Always plain text; code is
  // coloured afterwards by applyLazyHighlighting().
  import { icon, Check, Copy } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { copyToClipboard } from '../../shared/clipboard.js';
  import { applyLazyHighlighting } from '../../session/lazy-highlight.js';

  const SHOWN_LINES = 20;
  const SHOWN_CHARACTERS = 3000;
  const HIGHLIGHTED_CHARACTERS = 50_000;

  let { name, text, language = undefined, isDiff = false, showsAll = false } = $props();

  const lineCount = $derived(text.split('\n').length);
  const isLong = $derived(lineCount > SHOWN_LINES || text.length > SHOWN_CHARACTERS);
  const highlighted = $derived(language && text.length <= HIGHLIGHTED_CHARACTERS);
  let isWhole = $derived(showsAll);
  let copied = $state(false);

  $effect(() => {
    if (highlighted && text) applyLazyHighlighting(document);
  });

  async function copy() {
    copied = await copyToClipboard(text);
    if (copied) setTimeout(() => (copied = false), 1500);
  }

  const diffClass = (line) =>
    line.startsWith('+') ? 'diff-added' : line.startsWith('-') ? 'diff-removed' : 'diff-context';
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div class="step-section">
  <div class="step-section-header">
    <span>{name}</span>
    <button
      type="button"
      class="step-copy"
      title={t('activity.copyBlock', { name })}
      aria-label={t('activity.copyBlock', { name })}
      onclick={copy}>{@html icon(copied ? Check : Copy, { size: 13 })}</button
    >
  </div>
  {#key text}
    <pre
      class="step-code"
      class:clipped={isLong &&
        !isWhole}>{#if isDiff}{#each text.split('\n') as line, index (index)}<span
            class={diffClass(line)}>{line}{'\n'}</span
          >{/each}{:else if highlighted}<code
          class="hljs"
          data-highlight-pending
          data-lang={language}>{text}</code
        >{:else}{text}{/if}</pre>
  {/key}
  {#if isLong}
    <button
      type="button"
      class="step-show-all"
      aria-expanded={isWhole}
      onclick={() => (isWhole = !isWhole)}
      >{isWhole
        ? t('activity.showLess')
        : lineCount > SHOWN_LINES
          ? t('activity.showAllLines', { count: lineCount.toLocaleString() })
          : t('activity.showAll')}</button
    >
  {/if}
</div>
