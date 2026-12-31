<script>
  import { t } from '../../shared/i18n.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { icon, Pencil, Plus, Trash2 } from '../../shared/icons.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { paintThemeBackground } from '../../shared/theme.js';
  import {
    fetchThemeCss,
    removeTheme,
    saveTheme,
    starterThemeCss,
    syncUserThemeLinks,
    USER_THEME_NAME_PATTERN,
  } from '../../shared/user-themes.js';

  let {
    themes = [],
    dir = '',
    activeTheme = 'dark',
    onThemes = () => {},
    onUse = () => {},
    onSaved = () => {},
  } = $props();

  const onRemotePage = !!viewMachine();
  const PLACEHOLDER_NAME = 'my-theme';

  let error = $state('');
  let busy = $state(false);
  // null = list only; otherwise the form being edited. `original` is the name
  // of the theme under edit, or '' while adding one. While adding, the CSS
  // follows the name until the user edits it.
  let form = $state(null);

  function openAdd() {
    error = '';
    form = { original: '', name: '', css: starterThemeCss(PLACEHOLDER_NAME), cssEdited: false };
  }

  async function openEdit(name) {
    error = '';
    try {
      const data = await fetchThemeCss(name);
      form = { original: name, name, css: data.css || '', cssEdited: true };
    } catch (err) {
      error = err.message;
    }
  }

  function renameDraft(value) {
    form.name = value;
    if (!form.cssEdited) form.css = starterThemeCss(value.trim() || PLACEHOLDER_NAME);
  }

  async function mutate(request) {
    if (busy) return null;
    busy = true;
    error = '';
    try {
      const data = await request();
      onThemes(data);
      onSaved();
      return data;
    } catch (err) {
      error = err.message;
      return null;
    } finally {
      busy = false;
    }
  }

  async function submitForm(e) {
    e.preventDefault();
    const name = form.name.trim();
    const data = await mutate(() => saveTheme(name, form.css, { create: !form.original }));
    if (!data) return;
    // On the hub the `themes` event reloads an edited stylesheet; pages on
    // another machine do not get that event.
    if (form.original && onRemotePage) {
      syncUserThemeLinks(document, data.themes, {
        changed: name,
        onLoad: () => paintThemeBackground(window, document),
      });
    }
    form = null;
  }

  async function remove(name) {
    const confirmed = await confirmDialog({
      title: t('settings.userThemeConfirmRemove', { name }),
      message: t('settings.userThemeConfirmRemoveMessage'),
      confirmLabel: t('settings.userThemeRemove'),
      danger: true,
    });
    if (!confirmed) return;
    const data = await mutate(() => removeTheme(name));
    // The server moved off the removed theme; follow it in this tab.
    if (data && name === activeTheme) onUse(data.active || 'dark');
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
<div class="settings-row settings-row-stacked" data-user-themes>
  <div class="settings-row-label">
    <span class="name">{t('settings.userThemes')}</span>
    <span class="hint"
      >{t(isServiceMode() ? 'service.userThemesHint' : 'settings.userThemesHint')}</span
    >
    {#if dir}<span class="hint settings-mcp-path">{dir}</span>{/if}
  </div>
  {#if error}
    <div class="settings-mcp-status is-error" data-user-theme-error role="alert">{error}</div>
  {/if}
</div>

{#each themes as name (name)}
  <div class="settings-row" data-user-theme-row={name}>
    <div class="settings-row-label settings-mcp-server-label">
      <span class="name"
        >{name}{#if name === activeTheme}<span class="settings-mcp-badge" data-user-theme-active
            >{t('settings.userThemeActive')}</span
          >{/if}</span
      >
    </div>
    <div class="settings-control settings-mcp-actions">
      {#if name !== activeTheme}
        <button
          type="button"
          class="settings-link"
          data-user-theme-use
          aria-label={t('settings.userThemeUseNamed', { name })}
          disabled={busy}
          onclick={() => onUse(name)}>{t('settings.userThemeUse')}</button
        >
      {/if}
      <button
        type="button"
        class="settings-link"
        data-user-theme-edit
        aria-label={t('settings.userThemeEditNamed', { name })}
        title={t('settings.userThemeEdit')}
        disabled={busy}
        onclick={() => openEdit(name)}>{@html icon(Pencil, { size: 14 })}</button
      >
      <button
        type="button"
        class="settings-link"
        data-user-theme-remove
        aria-label={t('settings.userThemeRemoveNamed', { name })}
        title={t('settings.userThemeRemove')}
        disabled={busy}
        onclick={() => remove(name)}>{@html icon(Trash2, { size: 14 })}</button
      >
    </div>
  </div>
{:else}
  <div class="settings-row" data-user-themes-empty>
    <div class="settings-row-label"><span class="hint">{t('settings.userThemesEmpty')}</span></div>
  </div>
{/each}

{#if form}
  <form
    class="settings-row settings-row-stacked settings-mcp-form"
    data-user-theme-form
    onsubmit={submitForm}
  >
    <div class="settings-row-label">
      <span class="name"
        >{form.original
          ? t('settings.userThemeEditTitle', { name: form.original })
          : t('settings.userThemeAdd')}</span
      >
    </div>
    <label class="settings-mcp-field">
      <span>{t('settings.userThemeName')}</span>
      <input
        type="text"
        data-user-theme-field="name"
        value={form.name}
        oninput={(e) => renameDraft(e.currentTarget.value)}
        readonly={!!form.original}
        required
        pattern={USER_THEME_NAME_PATTERN}
        title={t('settings.userThemeNameHint')}
        placeholder={PLACEHOLDER_NAME}
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
      />
      <span class="hint">{t('settings.userThemeNameHint')}</span>
    </label>
    <label class="settings-mcp-field">
      <span>{t('settings.userThemeCss')}</span>
      <textarea
        data-user-theme-field="css"
        rows="14"
        value={form.css}
        oninput={(e) => {
          form.css = e.currentTarget.value;
          form.cssEdited = true;
        }}
        required
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
      ></textarea>
      <span class="hint"
        >{t('settings.userThemeCssHint', { name: form.name.trim() || PLACEHOLDER_NAME })}</span
      >
    </label>
    <div class="settings-custom-languages-actions">
      <button
        type="button"
        class="btn-secondary"
        data-user-theme-cancel
        onclick={() => {
          form = null;
          error = '';
        }}>{t('common.cancel')}</button
      >
      <button type="submit" class="btn-primary" data-user-theme-save disabled={busy}
        >{t('common.save')}</button
      >
    </div>
  </form>
{:else}
  <div class="settings-row">
    <div class="settings-row-label"></div>
    <div class="settings-control">
      <button
        type="button"
        class="settings-link settings-mcp-add"
        data-user-theme-add
        onclick={openAdd}
        >{@html icon(Plus, { size: 14 })}<span>{t('settings.userThemeAdd')}</span></button
      >
    </div>
  </div>
{/if}
