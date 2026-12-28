<script>
  // One run of agent work as a line in the chat. Clicking it shows its steps.
  import { icon, ChevronRight, CircleAlert, Image } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import {
    currentStep,
    formatDuration,
    formatElapsed,
    imagesText,
    runIcon,
    runSummary,
    stepTitle,
  } from '../../session/activity/step-words.js';
  import { getSpinnerConfig } from '../../session/live/chat-preview.js';

  let { run, isOpen = false, onToggle = () => {} } = $props();

  const step = $derived(currentStep(run));
  const summary = $derived(run.live || step ? null : runSummary(run));
  const onlyThoughts = $derived(run.steps.every(({ kind }) => kind === 'thought'));
  const images = $derived(imagesText(run.steps));
  const title = $derived(step && stepTitle(step));
  const thought = $derived(
    run.live ? run.steps.findLast(({ kind }) => kind === 'thought')?.text.trim() : '',
  );

  const spinner = getSpinnerConfig();
  let frame = $state(0);
  let elapsed = $state('');

  $effect(() => {
    if (!run.live) return;
    const { startedAt } = run;
    const tick = () => (elapsed = startedAt ? formatElapsed(Date.now() - startedAt) : '');
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  });

  $effect(() => {
    if (!run.live || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(
      () => (frame = (frame + 1) % spinner.frames.length),
      spinner.interval,
    );
    return () => clearInterval(timer);
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#snippet imagesIcon()}<span class="activity-images" role="img" aria-label={images}
    >{@html icon(Image, { size: 14 })}</span
  >{/snippet}

<div
  class="activity"
  id={`activity-${run.id}`}
  data-entry-id={run.steps[0].entryId}
  data-live={run.live || undefined}
  data-only-thoughts={onlyThoughts || undefined}
>
  <button
    type="button"
    class="activity-line"
    data-run-id={run.id}
    aria-expanded={isOpen}
    onclick={() => onToggle(run)}
  >
    {#if summary}
      <span class="activity-icon">{@html icon(runIcon(run), { size: 14 })}</span>
      <span class="activity-summary"
        ><span class="activity-work">{summary.work}</span>{#if summary.steps}&nbsp;· <span
            class="activity-part"
            >{summary.steps}{#if images}&nbsp;{@render imagesIcon()}{/if}</span
          >{/if}{#if summary.failed}&nbsp;·
          <span class="activity-failed"
            >{@html icon(CircleAlert, { size: 12 })}{summary.failed}</span
          >{/if}</span
      >
    {:else}
      {#if run.live}<span
          class="activity-spinner"
          aria-hidden="true"
          style:font-family={spinner.fontFamily}
          style:width={spinner.width}>{spinner.frames[frame]}</span
        >{/if}
      <span class="activity-summary"
        >{#if title}{title.before}<bdi class="activity-object">{title.object}</bdi
          >{title.after}{:else}{t('activity.working')}{/if}</span
      >
      {#if images}{@render imagesIcon()}{/if}
    {/if}
    <span class="activity-time"
      >{run.live
        ? elapsed
        : run.durationMs === undefined || step
          ? ''
          : formatDuration(run.durationMs)}</span
    >
    <span class="activity-chevron">{@html icon(ChevronRight, { size: 14 })}</span>
  </button>
  {#if thought}<div class="activity-thought">{thought}</div>{/if}
</div>
