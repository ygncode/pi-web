<script>
  // One assistant tool call. Dispatches on the tool name to a declarative
  // rendering of its arguments + (looked-up) result. Mirrors the former
  // renderToolCall(). {@html} is used only for pre-rendered (ANSI) custom-tool
  // HTML; everything else is escaped Svelte template. The result element keeps
  // the `entry-<resultId>` anchor so annotations + scroll still work.
  import { shortenPath } from '../../session/render/session-format.js';
  import { getLanguageFromPath, str } from '../../session/render/entry-format.js';
  import { isQuestionTool, PREVIEW_TOOL } from '../../session/activity/activity-rows.js';
  import { resultImage } from '../../session/render/result-image.js';
  import { t } from '../../shared/i18n.js';
  import ToolOutput, { toggleExpanded } from './ToolOutput.svelte';
  import AskQuestion from './AskQuestion.svelte';
  import PreviewButton from './PreviewButton.svelte';

  let { call, model } = $props();

  const resultEntry = $derived.by(() => {
    for (const entry of model?.entries || []) {
      if (
        entry.type === 'message' &&
        entry.message.role === 'toolResult' &&
        entry.message.toolCallId === call.id
      )
        return entry;
    }
    return null;
  });
  const result = $derived(resultEntry?.message || null);
  const statusClass = $derived(result ? (result.isError ? 'error' : 'success') : 'pending');
  const args = $derived(call.arguments || {});

  const resultText = $derived(
    result
      ? result.content
          .filter((c) => c.type === 'text')
          .map((c) => c.text)
          .join('\n')
      : '',
  );
  const resultImages = $derived(result ? result.content.filter((c) => c.type === 'image') : []);
  const rendered = $derived(model?.renderedTools?.[call.id] || null);

  // read/write/edit/ls share a file-path arg; compute it once.
  const filePath = $derived(str(args.file_path ?? args.path));
  const isAskQuestion = $derived(isQuestionTool(call.name));
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<!--
  The .tool-call-collapsed sibling mirrors the .thinking-collapsed pattern:
  applyToggleStateToNode (web/src/session/ui/toggle-state.js) shows it whenever
  state.toolsVisible is false so an assistant message whose only content is a
  tool call doesn't render as a stranded timestamp. Question cards need the
  user's answer, so they stay visible when tool calls are hidden and get no
  placeholder (.ask-question-tool is exempt in applyToggleStateToNode).
-->
{#if !isAskQuestion}<div class="tool-call-collapsed">
    {t('session.toolHidden', { name: call.name })}
  </div>{/if}
<div
  class="tool-execution {statusClass}"
  class:ask-question-tool={isAskQuestion}
  id={resultEntry ? `entry-${resultEntry.id}` : undefined}
>
  {#if call.name === 'bash'}
    {@const command = str(args.command)}
    <div class="tool-command">
      $ {#if command === null}<span class="tool-error">[invalid arg]</span>{:else}{command ||
          '...'}{/if}
    </div>
    {#if result && resultText.trim()}<ToolOutput text={resultText.trim()} maxLines={5} />{/if}
  {:else if call.name === 'read'}
    <div class="tool-header">
      <span class="tool-name">read</span>
      <span class="tool-path"
        >{#if filePath === null}<span class="tool-error">[invalid arg]</span>{:else}{shortenPath(
            filePath || '',
          )}{#if args.offset !== undefined || args.limit !== undefined}<span class="line-numbers"
              >:{args.offset ?? 1}{args.limit !== undefined
                ? '-' + ((args.offset ?? 1) + args.limit - 1)
                : ''}</span
            >{/if}{/if}</span
      >
    </div>
    {#if result && resultText}<ToolOutput
        text={resultText}
        maxLines={10}
        lang={filePath ? getLanguageFromPath(filePath) : null}
      />{/if}
  {:else if call.name === 'write'}
    {@const content = str(args.content)}
    {@const lineCount = content ? content.split('\n').length : 0}
    <div class="tool-header">
      <span class="tool-name">write</span>
      <span class="tool-path"
        >{#if filePath === null}<span class="tool-error">[invalid arg]</span>{:else}{shortenPath(
            filePath || '',
          )}{/if}</span
      >{#if content !== null && content && lineCount > 10}
        <span class="line-count">{t('session.lineCount', { count: lineCount })}</span>{/if}
    </div>
    {#if content === null}<div class="tool-error">
        {t('session.invalidContent')}
      </div>{:else if content}<ToolOutput
        text={content}
        maxLines={10}
        lang={filePath ? getLanguageFromPath(filePath) : null}
      />{/if}
    {#if result && resultText.trim()}<div class="tool-output">
        <div>{resultText.trim()}</div>
      </div>{/if}
  {:else if call.name === 'edit'}
    <div class="tool-header">
      <span class="tool-name">edit</span>
      <span class="tool-path"
        >{#if filePath === null}<span class="tool-error">[invalid arg]</span>{:else}{shortenPath(
            filePath || '',
          )}{/if}</span
      >
    </div>
    {#if result?.details?.diff}
      <div class="tool-diff">
        {#each result.details.diff.split('\n') as line, lineIndex (lineIndex)}<div
            class={line.match(/^\+/)
              ? 'diff-added'
              : line.match(/^-/)
                ? 'diff-removed'
                : 'diff-context'}
          >
            {line.replace(/\t/g, '   ')}
          </div>{/each}
      </div>
    {:else if result && resultText.trim()}<div class="tool-output">
        <pre>{resultText.trim()}</pre>
      </div>{/if}
  {:else if call.name === 'ls'}
    <div class="tool-header">
      <span class="tool-name">ls</span>
      <span class="tool-path"
        >{#if str(args.path) === null}<span class="tool-error">[invalid arg]</span
          >{:else}{shortenPath(str(args.path) || '.')}{/if}{#if args.limit !== undefined}
          <span class="line-count">(limit {args.limit})</span>{/if}</span
      >
    </div>
    {#if result && resultText.trim()}<ToolOutput text={resultText.trim()} maxLines={20} />{/if}
  {:else if isAskQuestion}
    <AskQuestion {args} {result} />
  {:else if rendered && (rendered.callHtml || rendered.resultHtmlCollapsed || rendered.resultHtmlExpanded)}
    {#if rendered.callHtml}<div class="tool-header ansi-rendered">
        {@html rendered.callHtml}
      </div>{:else}<div class="tool-header"><span class="tool-name">{call.name}</span></div>{/if}
    {#if rendered.resultHtmlCollapsed && rendered.resultHtmlExpanded && rendered.resultHtmlCollapsed !== rendered.resultHtmlExpanded}
      <div
        class="tool-output expandable ansi-rendered"
        onclick={toggleExpanded}
        role="presentation"
      >
        <div class="output-preview">{@html rendered.resultHtmlCollapsed}</div>
        <div class="output-full">{@html rendered.resultHtmlExpanded}</div>
      </div>
    {:else if rendered.resultHtmlExpanded}
      <div class="tool-output ansi-rendered">{@html rendered.resultHtmlExpanded}</div>
    {:else if result && resultText}<ToolOutput text={resultText} maxLines={10} />{/if}
  {:else}
    <div class="tool-header"><span class="tool-name">{call.name}</span></div>
    <div class="tool-output"><pre>{JSON.stringify(args, null, 2)}</pre></div>
    {#if result && resultText}<ToolOutput text={resultText} maxLines={10} />{/if}
  {/if}
  {#if resultImages.length > 0}<div class="tool-images">
      {#each resultImages as img, imgIndex (imgIndex)}<button
          type="button"
          class="image-button"
          aria-label={t('files.enlarge', { name: t('files.picture', { number: imgIndex + 1 }) })}
          ><img
            use:resultImage={{ image: img, entryId: resultEntry.id }}
            class="tool-image zoomable"
            alt=""
          /></button
        >{/each}
    </div>{/if}
</div>
<!-- With the activity view on, the button comes after pi's answer instead. -->
{#if call.name === PREVIEW_TOOL && result && !result.isError}
  <PreviewButton appPort={args.port} title={str(args.title) || ''} path={str(args.path) || '/'} />
{/if}
