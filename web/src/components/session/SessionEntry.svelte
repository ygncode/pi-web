<script>
  // One conversation entry in the message pane, rendered declaratively (the
  // decomposition of the former renderEntry()). {@html} is used only for markdown
  // (safeMarkedParse) — everything else is escaped Svelte template. The wrapper
  // keeps its `entry-<id>` anchor so annotation offsets + scroll/toggle survive.
  import { marked } from 'marked';
  import { icon, Copy, GitFork, Link2, Tag } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { safeMarkedParse } from '../../session/render/markdown.js';
  import { splitRules, splitSender } from '../../session/render/session-sender.js';
  import { embedFiles } from '../../session/files/embed-files.js';
  import { formatTimestamp } from '../../session/render/entry-format.js';
  import { isQuestionTool } from '../../session/activity/activity-rows.js';
  import ToolCall from './ToolCall.svelte';
  import UserCommand from './UserCommand.svelte';

  // `live` (passed from <SessionContent>) gates the fork/label/copy-message
  // buttons, whose click handlers only the live app wires; copy-link is always
  // shown. (Replaces the former renderForkButton/renderLabelButton isLive check —
  // a prop, not a DOM probe, since entries mount before the composer.)
  // `hidesSteps`: the activity view shows thoughts and tool calls elsewhere.
  // `files`: where the pictures of ![](file) come from, see embed-files.js.
  let { entry, model = null, live = false, hidesSteps = false, files = {} } = $props();

  const ts = $derived(formatTimestamp(entry?.timestamp));
  const md = (text) => safeMarkedParse(text, { marked });

  const msg = $derived(entry?.type === 'message' ? entry.message : null);
  const userText = $derived.by(() => {
    if (!msg || msg.role !== 'user') return '';
    const c = msg.content;
    return typeof c === 'string'
      ? c
      : c
          .filter((b) => b.type === 'text')
          .map((b) => b.text)
          .join('\n');
  });
  // Only the first message can have them. Folded anywhere else, they would hide a text.
  const isFirstMessage = $derived(
    !!model &&
      !model.isOutlineMissing &&
      model.mergedEntries?.find((one) => one.message?.role === 'user')?.id === entry?.id,
  );
  const split = $derived(isFirstMessage ? splitRules(userText) : { rules: '', text: userText });
  const fromSession = $derived(splitSender(split.text));
  const userImages = $derived(
    Array.isArray(msg?.content) ? msg.content.filter((b) => b.type === 'image') : [],
  );
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

{#snippet actions(id)}
  {#if live}<button class="fork-btn" data-entry-id={id} title={t('session.forkHere')}
      >{@html icon(GitFork, { size: 13 })}</button
    >{/if}
  {#if live}<button
      class="label-btn"
      data-entry-id={id}
      title={t('session.labelEntry')}
      aria-label={t('session.labelEntry')}>{@html icon(Tag, { size: 13 })}</button
    >{/if}
  {#if live}<button
      class="copy-message-btn"
      data-entry-id={id}
      title={t('session.copyMessage')}
      aria-label={t('session.copyMessage')}>{@html icon(Copy, { size: 13 })}</button
    >{/if}
  <button class="copy-link-btn" data-entry-id={id} title={t('session.copyLink')}
    >{@html icon(Link2, { size: 14 })}</button
  >
{/snippet}
{#snippet markdown(text, name = '')}
  {@const html = md(text)}
  <div class="{name} markdown-content" use:embedFiles={{ html, ...files }}>
    {@html html}
  </div>
{/snippet}
{#snippet timestamp()}{#if ts}<div class="message-timestamp">{ts}</div>{/if}{/snippet}

{#if msg && msg.role === 'user'}
  <div class="user-message" class:from-session={fromSession.sender} id={`entry-${entry.id}`}>
    {@render actions(entry.id)}{@render timestamp()}
    {#if fromSession.sender}<div class="message-sender">
        {t('session.fromSession', { name: fromSession.sender })}
      </div>{/if}
    {#if split.rules}<details class="swarm-rules">
        <summary>{t('swarm.rules')}</summary>
        <p>{split.rules}</p>
      </details>{/if}
    {#if userImages.length > 0}<div class="message-images">
        {#each userImages as img, imgIndex (imgIndex)}<button
            type="button"
            class="image-button"
            aria-label={t('files.enlarge', {
              name: t('files.picture', { number: imgIndex + 1 }),
            })}
            ><img
              src={`data:${img.mimeType || 'image/png'};base64,${img.data}`}
              class="message-image"
              alt=""
            /></button
          >{/each}
      </div>{/if}
    {#if fromSession.text.trim()}{@render markdown(fromSession.text)}{/if}
  </div>
{:else if msg && msg.role === 'assistant'}
  <div
    class="assistant-message"
    id={`entry-${entry.id}`}
    data-hides-steps={hidesSteps || undefined}
  >
    {@render actions(entry.id)}{@render timestamp()}
    {#each msg.content as block, blockIndex (blockIndex)}
      {#if block.type === 'text' && block.text.trim()}{@render markdown(
          block.text,
          'assistant-text',
        )}{:else if !hidesSteps && block.type === 'thinking' && block.thinking.trim()}<div
          class="thinking-block"
        >
          <div class="thinking-text" data-label={t('session.thinking')}>{block.thinking}</div>
          <div class="thinking-collapsed">{t('session.thinkingHidden')}</div>
        </div>{/if}
    {/each}
    {#each msg.content as block, toolBlockIndex (toolBlockIndex)}{#if block.type === 'toolCall' && (!hidesSteps || isQuestionTool(block.name))}<ToolCall
          call={block}
          {model}
        />{/if}{/each}
    {#if msg.stopReason === 'aborted'}<div class="error-text">
        {t('session.aborted')}
      </div>{:else if msg.stopReason === 'error'}<div class="error-text">
        {t('session.answerError', { error: msg.errorMessage || t('session.unknownError') })}
      </div>{/if}
  </div>
{:else if msg && msg.role === 'bashExecution'}
  <UserCommand
    id={`entry-${entry.id}`}
    timestamp={ts}
    command={msg.command}
    output={msg.output}
    state={msg.cancelled ? 'cancelled' : 'done'}
    exitCode={msg.exitCode}
    excludeFromContext={msg.excludeFromContext}
    truncated={msg.truncated}
    fullOutputPath={msg.fullOutputPath}
    fullOutputError={msg.fullOutputError}
  />
{:else if entry?.type === 'model_change' && !entry.implicit}
  <div class="model-change" id={`entry-${entry.id}`}>
    {@render timestamp()}{t('session.switchedModel')}
    <span class="model-name">{entry.provider}/{entry.modelId}</span>
  </div>
{:else if entry?.type === 'compaction'}
  <div
    class="compaction"
    id={`entry-${entry.id}`}
    onclick={(e) => {
      if (window.getSelection && window.getSelection().toString()) return;
      e.currentTarget.classList.toggle('expanded');
    }}
    role="presentation"
  >
    <div class="compaction-label">{t('session.compaction')}</div>
    <div class="compaction-collapsed">
      {t('session.compactedFrom', { count: entry.tokensBefore.toLocaleString() })}
    </div>
    <div class="compaction-content">
      <strong>{t('session.compactedFrom', { count: entry.tokensBefore.toLocaleString() })}</strong
      >{'\n\n'}{entry.summary}
    </div>
  </div>
{:else if entry?.type === 'branch_summary'}
  <div class="branch-summary" id={`entry-${entry.id}`}>
    {@render timestamp()}
    <div class="branch-summary-header">{t('session.branchSummary')}</div>
    {@render markdown(entry.summary)}
  </div>
{:else if entry?.type === 'custom_message' && entry.display}
  <div class="hook-message" id={`entry-${entry.id}`}>
    {@render timestamp()}
    <div class="hook-type">[{entry.customType}]</div>
    {@render markdown(
      typeof entry.content === 'string' ? entry.content : JSON.stringify(entry.content),
    )}
  </div>
{/if}
