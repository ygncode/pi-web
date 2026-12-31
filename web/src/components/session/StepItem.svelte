<script>
  // One step of the timeline: a thought or a tool call.
  import { icon, ChevronDown, GitFork, Image, Link2, Tag } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import {
    formatDuration,
    imagesText,
    stepFailure,
    stepIcon,
    stepPreview,
    stepTitle,
  } from '../../session/activity/step-words.js';
  import { stepImages, stepSections } from '../../session/activity/step-sections.js';
  import { resultImage } from '../../session/render/result-image.js';
  import StepCode from './StepCode.svelte';

  let { step, isExpanded = false, showsAll = false, onToggle = () => {} } = $props();

  const bodyId = $props.id();
  const title = $derived(stepTitle(step));
  const preview = $derived(stepPreview(step));
  const failure = $derived(stepFailure(step));
  const images = $derived(imagesText([step]));
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<li class="step" data-step-id={step.id} data-status={step.status}>
  <span class="step-icon">{@html icon(stepIcon(step), { size: 14 })}</span>
  <button
    type="button"
    class="step-toggle"
    aria-expanded={isExpanded}
    aria-controls={isExpanded ? bodyId : undefined}
    onclick={() => onToggle(step)}
  >
    <span class="step-title"
      >{title.before}<bdi class="step-object">{title.object}</bdi>{title.after}</span
    >
    {#if failure}<span class="step-failure">{failure}</span>{/if}
    {#if images}<span class="step-images" role="img" aria-label={images}
        >{@html icon(Image, { size: 14 })}</span
      >{/if}
    {#if step.durationMs !== undefined}<span class="step-time"
        >{formatDuration(step.durationMs)}</span
      >{/if}
    <span class="step-chevron">{@html icon(ChevronDown, { size: 14 })}</span>
    {#if preview}<span class="step-preview">{preview}</span>{/if}
  </button>
  {#if isExpanded}
    <div class="step-body" id={bodyId}>
      <div data-anchor-id={`entry-${step.resultEntryId || step.entryId}`}>
        {#if step.kind === 'thought'}
          <div class="step-thought">{step.text.trim()}</div>
        {:else}
          {#each stepSections(step) as section (section.name)}
            <StepCode {...section} {showsAll} />
          {/each}
          {#each stepImages(step) as image, index (index)}
            <button
              type="button"
              class="image-button"
              aria-label={t('files.enlarge', { name: t('files.picture', { number: index + 1 }) })}
              ><img
                class="step-image"
                use:resultImage={{ image, entryId: step.resultEntryId }}
                alt=""
              /></button
            >
          {/each}
        {/if}
      </div>
      <div class="step-actions">
        <button
          type="button"
          class="copy-link-btn"
          data-entry-id={step.resultEntryId || step.entryId}
          title={t('activity.copyLink')}
          aria-label={t('activity.copyLink')}>{@html icon(Link2, { size: 14 })}</button
        >
        <button
          type="button"
          class="label-btn"
          data-entry-id={step.entryId}
          title={t('session.labelEntry')}
          aria-label={t('session.labelEntry')}>{@html icon(Tag, { size: 13 })}</button
        >
        <button
          type="button"
          class="fork-btn"
          data-entry-id={step.entryId}
          title={t('activity.fork')}
          aria-label={t('activity.fork')}>{@html icon(GitFork, { size: 13 })}</button
        >
      </div>
    </div>
  {/if}
</li>
