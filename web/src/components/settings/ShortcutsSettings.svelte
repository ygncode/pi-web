<script>
  import { tick } from 'svelte';
  import { hasSeveralMachines } from '../machines/machine-entries.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { RotateCcw, icon } from '../../shared/icons.js';
  import {
    KEY_ACTIONS,
    SHORTCUTS_KEY,
    actionUsing,
    comboFromEvent,
    comboLabel,
    comboProblem,
    defaultCombo,
    shortcutCombo,
    withShortcut,
  } from '../../shared/keybindings.js';
  import { shortcuts } from '../../shared/shortcut-overrides.svelte.js';

  // `load`: 'loading', 'done' or 'failed'. Only when it is done are the shortcuts known.
  let { load, onRetry = () => {}, onSave = () => {} } = $props();

  const GROUPS = [
    { title: 'shortcuts.catGeneral', categories: ['general', 'palette'] },
    { title: 'shortcuts.catComposer', categories: ['composer'], note: 'shortcuts.noteInsideInput' },
    { title: 'shortcuts.catVim', categories: ['navigation'], note: 'shortcuts.vimNote' },
    { title: 'shortcuts.catToggles', categories: ['toggles'], note: 'shortcuts.vimNote' },
    { title: 'sidebar.scratchpad', categories: ['scratchpad'], note: 'shortcuts.scratchpadNote' },
    { title: 'diff.title', categories: ['diff'], note: 'shortcuts.diffNote' },
  ];
  const commandKey = comboLabel('mod');

  const groups = $derived(
    GROUPS.map((group) => ({
      ...group,
      actions: KEY_ACTIONS.filter(
        ({ id, category }) =>
          group.categories.includes(category) && (id !== 'add-machine' || hasSeveralMachines()),
      ),
    })),
  );
  const hasChanges = $derived(Object.keys(shortcuts.overrides).length > 0);

  let recording = $state('');
  let problem = $state({ id: '', text: '' });
  const recordButtons = $state({});

  function problemWith(id, combo) {
    const keys = comboLabel(combo);
    const reason = comboProblem(id, combo);
    if (reason === 'reserved') return t('shortcuts.reserved', { keys });
    if (reason === 'needsCommand') return t('shortcuts.needsCommand', { key: commandKey });
    if (reason) return t('shortcuts.needsSingleKey');
    const other = actionUsing(combo, id);
    return other ? t('shortcuts.taken', { keys, action: t(other.label) }) : '';
  }

  function setCombo(id, combo) {
    const text = problemWith(id, combo);
    problem = { id, text };
    if (!text) onSave(SHORTCUTS_KEY, withShortcut(id, combo));
    return !text;
  }

  function toggleRecording(id) {
    recording = recording === id ? '' : id;
    problem = { id: '', text: '' };
    // Safari does not focus a clicked button, and the keys go to what has the focus.
    recordButtons[id].focus();
  }

  function onKeydown(event, id) {
    if (recording !== id) return;
    const isOwnDefault = event.shiftKey && defaultCombo(id) === 'shift+tab';
    if (event.key === 'Tab' && !isOwnDefault) return; // Leaves the button, as anywhere else.
    event.preventDefault();
    event.stopPropagation();
    if (event.key === 'Escape') {
      recording = '';
      problem = { id: '', text: '' };
      return;
    }
    if (event.repeat || ['Control', 'Meta', 'Shift', 'Alt', 'AltGraph'].includes(event.key)) return;
    if (setCombo(id, comboFromEvent(id, event))) recording = '';
  }

  async function reset(id) {
    recording = '';
    setCombo(id, defaultCombo(id));
    await tick();
    recordButtons[id].focus();
  }

  async function resetAll() {
    const confirmed = await confirmDialog({
      title: t('shortcuts.resetAllTitle'),
      message: t('shortcuts.resetAllMessage'),
      confirmLabel: t('shortcuts.resetAll'),
    });
    if (!confirmed) return;
    problem = { id: '', text: '' };
    onSave(SHORTCUTS_KEY, '');
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<section class="settings-section settings-shortcuts">
  <div class="settings-section-title">{t('shortcuts.title')}</div>
  <p class="settings-shortcuts-intro">{t('shortcuts.settingsHint')}</p>
  {#if load === 'failed'}
    <div class="settings-shortcuts-failed">
      <p class="settings-shortcut-problem" role="alert">{t('shortcuts.loadFailed')}</p>
      <button type="button" class="settings-link" data-shortcuts-retry onclick={onRetry}
        >{t('machines.retry')}</button
      >
    </div>
  {/if}
  {#each groups as group (group.title)}
    <div class="settings-shortcuts-group">
      <h3>
        {t(group.title)}{#if group.note}<span>{t(group.note)}</span>{/if}
      </h3>
      {#each group.actions as { id, label } (id)}
        {@const combo = shortcutCombo(id)}
        <div class="settings-row" data-shortcut={id}>
          <div class="settings-row-label">
            <span class="name">{t(label)}</span>
            {#if id === 'add-machine'}<span class="hint">{t('shortcuts.noteInSearch')}</span>{/if}
            {#if problem.id === id && problem.text}
              <span class="settings-shortcut-problem" role="alert">{problem.text}</span>
            {/if}
          </div>
          <div class="settings-shortcut-control">
            {#if shortcuts.overrides[id]}
              <button
                type="button"
                class="settings-shortcut-reset"
                disabled={load !== 'done'}
                aria-label={t('shortcuts.reset', {
                  action: t(label),
                  keys: comboLabel(defaultCombo(id)),
                })}
                title={t('shortcuts.resetTo', { keys: comboLabel(defaultCombo(id)) })}
                onclick={() => reset(id)}>{@html icon(RotateCcw, { size: 15 })}</button
              >
            {/if}
            <button
              type="button"
              class="settings-shortcut-keys"
              disabled={load !== 'done'}
              class:recording={recording === id}
              aria-label={recording === id
                ? t('shortcuts.pressKeys')
                : t('shortcuts.change', { action: t(label), keys: comboLabel(combo) })}
              bind:this={recordButtons[id]}
              onclick={() => toggleRecording(id)}
              onkeydown={(event) => onKeydown(event, id)}
              onblur={() => {
                if (recording === id) recording = '';
              }}
            >
              {recording === id ? t('shortcuts.pressKeys') : comboLabel(combo)}
            </button>
          </div>
        </div>
      {/each}
    </div>
  {/each}
  <div class="settings-shortcuts-footer">
    <p>{t('shortcuts.browserKeys', { example: comboLabel('mod+t') })}</p>
    {#if hasChanges}
      <button
        type="button"
        class="settings-link"
        data-shortcuts-reset-all
        disabled={load !== 'done'}
        onclick={resetAll}>{t('shortcuts.resetAll')}</button
      >
    {/if}
  </div>
</section>
