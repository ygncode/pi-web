<script module>
  const PREVIEW_LINES = 10;
  const PREVIEW_CHARACTERS = 1200;

  // The end of the output, as in pi's terminal: that is where a command says how
  // it went.
  export function outputPreview(output) {
    const lines = output.split('\n');
    const lastLines = lines.slice(-PREVIEW_LINES).join('\n');
    return {
      text: lastLines.slice(-PREVIEW_CHARACTERS),
      hiddenLines: Math.max(0, lines.length - PREVIEW_LINES),
      isCut: lines.length > PREVIEW_LINES || lastLines.length > PREVIEW_CHARACTERS,
    };
  }
</script>

<script>
  import { icon, CircleAlert, Loader, Square } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { replaceTabs } from '../../session/render/entry-format.js';

  // A shell command the user ran with "!". `state` is 'running', 'done',
  // 'cancelled', 'not_started' (stopped before it ran) or 'failed' (pi could not run it).
  let {
    id = undefined,
    timestamp = '',
    command = '',
    output = '',
    state: commandState = 'done',
    exitCode = undefined,
    error = '',
    excludeFromContext = false,
    truncated = false,
    fullOutputPath = '',
    fullOutputError = '',
    isStopping = false,
    onStop = null,
  } = $props();

  let isExpanded = $state(false);
  const text = $derived(replaceTabs(output || '').trimEnd());
  const preview = $derived(outputPreview(text));
  const isRunning = $derived(commandState === 'running');
  const hasFailed = $derived(commandState === 'failed' || (exitCode ?? 0) !== 0);
  const tone = $derived(
    isRunning ? 'pending' : hasFailed || commandState !== 'done' ? 'error' : 'success',
  );
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->
<div class="user-command {tone}" {id} data-command-state={commandState}>
  {#if timestamp}<div class="message-timestamp">{timestamp}</div>{/if}
  <div class="user-command-head">
    <div class="user-command-line">{command}</div>
    {#if isRunning && onStop}
      <button
        type="button"
        class="user-command-stop"
        aria-label={t('command.stop')}
        disabled={isStopping}
        onclick={onStop}
      >
        <span
          >{@html icon(Square, { size: 10, strokeWidth: 3 })}{isStopping
            ? t('command.stopping')
            : t('command.stopShort')}</span
        >
      </button>
    {/if}
  </div>
  {#if text}
    {#if preview.isCut && !isRunning}
      <button
        type="button"
        class="user-command-more"
        aria-expanded={isExpanded}
        onclick={() => (isExpanded = !isExpanded)}
        >{isExpanded
          ? t('command.showLess')
          : preview.hiddenLines
            ? t('command.showEarlier', { count: preview.hiddenLines })
            : t('command.showAll')}</button
      >
    {/if}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre
      class="user-command-output"
      class:expanded={isExpanded}
      tabindex={isExpanded ? 0 : undefined}>{isExpanded ? text : preview.text}</pre>
  {/if}
  <div class="user-command-notes" role={isRunning ? 'status' : undefined}>
    {#if isRunning}
      <span class="user-command-running"
        >{@html icon(Loader, { size: 12 })}{t('command.running')}</span
      >
    {:else if commandState === 'cancelled'}
      <span class="user-command-stopped">{t('command.stopped')}</span>
    {:else if commandState === 'not_started'}
      <span class="user-command-stopped">{t('command.stoppedBeforeStart')}</span>
    {:else if commandState === 'failed'}
      <span class="user-command-failed"
        >{@html icon(CircleAlert, { size: 12 })}{t('command.failed', { error })}</span
      >
    {:else if hasFailed}
      <span class="user-command-failed"
        >{@html icon(CircleAlert, { size: 12 })}{t('command.exitCode', { code: exitCode })}</span
      >
    {:else if !text}
      <span>{t('command.noOutput')}</span>
    {/if}
    {#if excludeFromContext}<span>{t('command.notShared')}</span>{/if}
    {#if truncated}
      <span
        >{fullOutputPath
          ? t('command.truncatedWithPath', { path: fullOutputPath })
          : fullOutputError
            ? t('command.truncatedWithError', { error: fullOutputError })
            : t('command.truncated')}</span
      >
    {/if}
  </div>
</div>
