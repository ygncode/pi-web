<script>
  // The steps of the open run on a timeline. Follows a live run while the end is
  // in view.
  import { untrack } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import StepItem from './StepItem.svelte';

  const AT_END_PX = 40;

  let { activity } = $props();

  const run = $derived(activity.openRun);
  let element = $state(null);
  let atEnd = false;
  let shownRunId = '';

  $effect(() => {
    const own = element;
    activity.panelElement = own;
    // A closing sheet goes only after the tab has taken over.
    return () => {
      if (untrack(() => activity.panelElement) === own) activity.panelElement = null;
    };
  });

  $effect(() => {
    if (!run || !element) return;
    if (run.id !== shownRunId) {
      shownRunId = run.id;
      atEnd = run.live;
      element.scrollTop = 0;
    }
    if (atEnd) element.scrollTop = element.scrollHeight;
  });

  $effect(() => {
    const { requested } = activity;
    if (!requested || !element) return;
    atEnd = false;
    element
      .querySelector(`[data-step-id="${CSS.escape(requested.id)}"]`)
      ?.scrollIntoView?.({ block: 'nearest' });
  });

  const onscroll = () =>
    (atEnd = element.scrollHeight - element.scrollTop - element.clientHeight < AT_END_PX);
</script>

<div class="steps-panel" data-run-id={run?.id} bind:this={element} {onscroll}>
  {#if run}
    <ol class="steps">
      {#each run.steps as step (step.id)}
        <StepItem
          {step}
          isExpanded={activity.expanded.has(step.id)}
          showsAll={activity.requested?.showsAll && activity.requested.id === step.id}
          onToggle={() => activity.toggleStep(step)}
        />
      {/each}
    </ol>
  {:else}
    <div class="steps-empty">{t('activity.stepsEmpty')}</div>
  {/if}
</div>
