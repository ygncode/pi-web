<script>
  // The in-content session header card (#header-container). Markup
  // mirrors the old session-header-renderer.js so CSS + the toggle controller
  // (which binds the data-action buttons) keep working. See
  // docs/dev/svelte-migration-plan.md (Phase 2).
  import { getSessionModel } from '../../session/session-context.js';
  import {
    computeSessionStats,
    summarizeSessionStats,
  } from '../../session/render/session-stats.js';
  import { t } from '../../shared/i18n.js';
  import { shortcutLabel } from '../../shared/keybindings.js';
  import { icon, Download } from '../../shared/icons.js';
  import { SvelteSet } from 'svelte/reactivity';

  let { model = getSessionModel() } = $props();

  const SYSTEM_PROMPT_PREVIEW_LINES = 10;

  // Counts of only the loaded part would be wrong, so they wait for the outline.
  const stats = $derived(
    model.isOutlineMissing
      ? null
      : summarizeSessionStats(computeSessionStats(model.mergedEntries ?? model.entries)),
  );
  const sessionIdText = $derived(model.header?.id || t('sessionInfo.unknown'));
  const dateText = $derived(
    model.header?.timestamp
      ? new Date(model.header.timestamp).toLocaleString()
      : t('sessionInfo.unknown'),
  );
  const systemPrompt = $derived(model.systemPrompt || '');
  const promptLines = $derived(systemPrompt ? systemPrompt.split('\n') : []);
  const promptIsLong = $derived(promptLines.length > SYSTEM_PROMPT_PREVIEW_LINES);
  const promptPreview = $derived(promptLines.slice(0, SYSTEM_PROMPT_PREVIEW_LINES).join('\n'));
  const tools = $derived(Array.isArray(model.tools) ? model.tools : []);

  let promptExpanded = $state(false);
  let expandedTools = new SvelteSet();

  function hasSelection() {
    return typeof window !== 'undefined' && !!window.getSelection?.().toString();
  }
  function togglePrompt() {
    if (hasSelection()) return;
    promptExpanded = !promptExpanded;
  }
  function toggleTool(i) {
    if (hasSelection()) return;
    if (expandedTools.has(i)) expandedTools.delete(i);
    else expandedTools.add(i);
  }
  function toolParams(tool) {
    const params = tool.parameters;
    const hasParams =
      params &&
      typeof params === 'object' &&
      params.properties &&
      Object.keys(params.properties).length > 0;
    if (!hasParams) return null;
    const required = params.required || [];
    return Object.entries(params.properties).map(([name, prop]) => ({
      name,
      type: prop.type || 'any',
      required: required.includes(name),
      description: prop.description || '',
    }));
  }
  function downloadJson() {
    window.downloadSessionJson?.();
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<div class="header">
  <h1>{t('sessionInfo.session', { id: sessionIdText })}</h1>
  <div class="help-bar">
    <span class="help-hint"
      >{t('session.activityViewHelp', { key: shortcutLabel('toggle-activity') })}
      <span class="help-hint-other-toggles"
        >{t('sessionInfo.keys', {
          thinking: shortcutLabel('toggle-thinking'),
          tools: shortcutLabel('toggle-tools'),
          output: shortcutLabel('toggle-tool-outputs'),
        })}</span
      ></span
    >
    <div class="help-actions">
      <button
        type="button"
        class="header-toggle-btn"
        data-action="toggle-activity"
        title={t('session.activityViewTitle', { key: shortcutLabel('toggle-activity') })}
        >{t('session.activityView')}</button
      >
      <button
        type="button"
        class="header-toggle-btn"
        data-action="toggle-thinking"
        title={t('sessionInfo.thinkingTitle', { key: shortcutLabel('toggle-thinking') })}
        >{t('session.thinking')}</button
      >
      <button
        type="button"
        class="header-toggle-btn"
        data-action="toggle-tools"
        title={t('sessionInfo.toolsTitle', { key: shortcutLabel('toggle-tools') })}
        >{t('sessionInfo.tools')}</button
      >
      <button
        type="button"
        class="header-toggle-btn"
        data-action="toggle-tool-output"
        title={t('sessionInfo.toolOutputTitle', {
          key: shortcutLabel('toggle-tool-outputs'),
        })}>{t('sessionInfo.toolOutput')}</button
      >
      <button
        type="button"
        class="download-json-btn"
        onclick={downloadJson}
        title={t('sessionInfo.download')}>{@html icon(Download, { size: 13 })} JSONL</button
      >
    </div>
  </div>
  <div class="header-info">
    <div class="info-item">
      <span class="info-label">{t('sessionInfo.date')}</span><span class="info-value"
        >{dateText}</span
      >
    </div>
    <div class="info-item">
      <span class="info-label">{t('sessionInfo.models')}</span><span class="info-value"
        >{stats?.modelsText ?? '…'}</span
      >
    </div>
    <div class="info-item">
      <span class="info-label">{t('sessionInfo.messages')}</span><span class="info-value"
        >{stats?.messagesText ?? '…'}</span
      >
    </div>
    <div class="info-item">
      <span class="info-label">{t('sessionInfo.toolCalls')}</span><span class="info-value"
        >{stats?.toolCalls ?? '…'}</span
      >
    </div>
    <div class="info-item">
      <span class="info-label">{t('sessionInfo.tokens')}</span><span class="info-value"
        >{stats?.tokensText ?? '…'}</span
      >
    </div>
    <div class="info-item">
      <span class="info-label">{t('sessionInfo.cost')}</span><span class="info-value"
        >{stats?.costText ?? '…'}</span
      >
    </div>
  </div>
</div>

{#if systemPrompt}
  {#if promptIsLong}
    <div
      class="system-prompt expandable"
      class:expanded={promptExpanded}
      onclick={togglePrompt}
      role="button"
      tabindex="0"
      onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && togglePrompt()}
    >
      <div class="system-prompt-header">{t('sessionInfo.systemPrompt')}</div>
      <div class="system-prompt-preview">{promptPreview}</div>
      <div class="system-prompt-expand-hint">
        {t('sessionInfo.moreLines', {
          count: promptLines.length - SYSTEM_PROMPT_PREVIEW_LINES,
        })}
      </div>
      <div class="system-prompt-full">{systemPrompt}</div>
    </div>
  {:else}
    <div class="system-prompt">
      <div class="system-prompt-header">{t('sessionInfo.systemPrompt')}</div>
      <div class="system-prompt-full" style="display: block">{systemPrompt}</div>
    </div>
  {/if}
{/if}

{#if tools.length > 0}
  <div class="tools-list">
    <div class="tools-header">{t('sessionInfo.availableTools')}</div>
    <div class="tools-content">
      {#each tools as tool, i (tool.name)}
        {@const params = toolParams(tool)}
        {#if !params}
          <div class="tool-item">
            <span class="tool-item-name">{tool.name}</span> -
            <span class="tool-item-desc">{tool.description}</span>
          </div>
        {:else}
          <div
            class="tool-item"
            class:params-expanded={expandedTools.has(i)}
            onclick={() => toggleTool(i)}
            role="button"
            tabindex="0"
            onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleTool(i)}
          >
            <span class="tool-item-name">{tool.name}</span> -
            <span class="tool-item-desc">{tool.description}</span>
            <span class="tool-params-hint"></span>
            <div class="tool-params-content">
              {#each params as p (p.name)}
                <div class="tool-param">
                  <span class="tool-param-name">{p.name}</span>
                  <span class="tool-param-type">{p.type}</span>
                  {#if p.required}<span class="tool-param-required"
                      >{t('sessionInfo.required')}</span
                    >{:else}<span class="tool-param-optional">{t('sessionInfo.optional')}</span
                    >{/if}
                  {#if p.description}<div class="tool-param-desc">{p.description}</div>{/if}
                </div>
              {/each}
            </div>
          </div>
        {/if}
      {/each}
    </div>
  </div>
{/if}
