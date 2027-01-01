<script>
  // The bar on top of a file: what to show, and how the text is laid out.
  import { t } from '../../shared/i18n.js';
  import { codePrefs, setCodePrefs } from '../../session/files/code-prefs.svelte.js';

  let { tabs, tab, onTab, editing = false, children = null } = $props();
  const names = {
    edit: 'projectFiles.tabEdit',
    code: 'projectFiles.tabCode',
    preview: 'projectFiles.tabPreview',
    changes: 'projectFiles.tabChanges',
  };
  const showsText = $derived(tab === 'edit' || tab === 'code');
</script>

<div class="file-frame-bar">
  {#if tabs.length > 1}
    <div class="file-segmented" role="group" aria-label={t('projectFiles.showAs')}>
      {#each tabs as name (name)}
        <button type="button" aria-pressed={tab === name} onclick={() => onTab(name)}
          >{t(names[name])}</button
        >
      {/each}
    </div>
  {/if}
  {@render children?.()}
  {#if showsText}
    <div class="file-frame-options">
      {#if editing}
        <select
          class="file-select"
          aria-label={t('projectFiles.indentMode')}
          value={`${codePrefs.tabs ? 'tabs' : 'spaces'}:${codePrefs.size}`}
          onchange={(event) => {
            const [kind, size] = event.currentTarget.value.split(':');
            setCodePrefs({ tabs: kind === 'tabs', size: Number(size) });
          }}
        >
          {#each ['spaces', 'tabs'] as kind (kind)}
            {#each [2, 4, 8] as size (size)}
              <option value={`${kind}:${size}`}
                >{t(kind === 'tabs' ? 'projectFiles.indentTabs' : 'projectFiles.indentSpaces', {
                  size,
                })}</option
              >
            {/each}
          {/each}
        </select>
      {/if}
      <select
        class="file-select"
        aria-label={t('projectFiles.wrapMode')}
        value={codePrefs.wrap ? 'wrap' : 'nowrap'}
        onchange={(event) => setCodePrefs({ wrap: event.currentTarget.value === 'wrap' })}
      >
        <option value="nowrap">{t('projectFiles.noWrap')}</option>
        <option value="wrap">{t('projectFiles.softWrap')}</option>
      </select>
    </div>
  {/if}
</div>
