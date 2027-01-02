<script>
  // Keyboard Shortcuts modal — Svelte port of live/shortcuts-modal.js. Renders
  // inside <FullScreenSheet> with reactive search filtering. Display-only
  // (no callbacks); opened via the bindable `open` prop.
  import { t } from '../../shared/i18n.js';
  import { KEY_ACTIONS, comboKeys, isMac, shortcutCombo } from '../../shared/keybindings.js';
  import { hasSeveralMachines } from '../machines/machine-entries.js';
  import FullScreenSheet from './FullScreenSheet.svelte';

  let { open = $bindable(false) } = $props();

  // Built once at init so labels reflect the active locale (fixed per page load).
  const groups = [
    {
      category: t('shortcuts.catGeneral'),
      items: [
        { action: 'open-palette' },
        {
          desc: t('machines.switch'),
          keys: ['⌘', '1–9'],
          keysWin: ['Ctrl', '1–9'],
          note: t('shortcuts.noteInSearch'),
          needsMachines: true,
        },
        {
          action: 'add-machine',
          note: t('shortcuts.noteInSearch'),
          needsMachines: true,
        },
        { action: 'toggle-sidebar' },
        { action: 'new-session' },
        {
          action: 'toggle-theme',
        },
        { action: 'toggle-terminal' },
        { action: 'toggle-scratchpad' },
        { action: 'toggle-swarm-flow' },
        { action: 'open-projects' },
        { action: 'open-settings' },
        { action: 'open-shortcuts-help' },
      ],
    },
    {
      category: t('shortcuts.catComposer'),
      items: [
        {
          action: 'focus-composer',
          note: t('shortcuts.noteOutsideInput'),
        },
        {
          action: 'cycle-thinking-level',
          note: t('shortcuts.noteInsideInput'),
        },
        {
          action: 'open-model-selector',
          note: t('shortcuts.noteInsideInput'),
        },
        {
          action: 'compact-context',
          note: t('shortcuts.noteInsideInput'),
        },
        {
          desc: t('shortcuts.submit'),
          keys: ['↩'],
          keysWin: ['Enter'],
          note: t('shortcuts.noteInsideInput'),
        },
        {
          desc: t('shortcuts.steer'),
          keys: ['⌃', '↩'],
          keysWin: ['Ctrl', 'Enter'],
          note: t('shortcuts.noteInsideInput'),
        },
      ],
    },
    {
      category: t('shortcuts.catVim'),
      note: t('shortcuts.vimNote'),
      items: [
        { action: 'scroll-down' },
        { action: 'scroll-up' },
        { desc: t('shortcuts.scrollTop'), keys: ['G', 'G'], keysWin: ['G', 'G'] },
        { action: 'scroll-bottom' },
      ],
    },
    {
      category: t('sidebar.scratchpad'),
      note: t('shortcuts.scratchpadNote'),
      items: [
        { action: 'edit-notes' },
        { desc: t('shortcuts.previewNotes'), keys: ['Esc'], keysWin: ['Esc'] },
      ],
    },
    {
      category: t('diff.title'),
      note: t('shortcuts.diffNote'),
      items: [
        { action: 'diff-next-change' },
        { action: 'diff-previous-change' },
        { action: 'diff-next-file' },
        { action: 'diff-previous-file' },
        { action: 'diff-toggle-seen' },
      ],
    },
  ];

  const labels = new Map(KEY_ACTIONS.map(({ id, label }) => [id, t(label)]));
  const descFor = (item) => item.desc ?? labels.get(item.action);

  let query = $state('');

  const filtered = $derived.by(() => {
    const q = query.toLowerCase().trim();
    return groups
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            (!item.needsMachines || hasSeveralMachines()) &&
            (descFor(item).toLowerCase().includes(q) || cat.category.toLowerCase().includes(q)),
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  });

  const keysFor = (item) =>
    item.action ? comboKeys(shortcutCombo(item.action)) : isMac ? item.keys : item.keysWin;

  // Focus the search box shortly after open (parity with the old 50ms focus).
  let searchEl = $state(null);
  $effect(() => {
    if (open && searchEl) {
      const id = setTimeout(() => searchEl?.focus(), 50);
      return () => clearTimeout(id);
    }
  });
</script>

<FullScreenSheet
  bind:open
  title={t('shortcuts.title')}
  showClose={false}
  backdropClass="shortcuts-sheet-backdrop"
  panelClass="shortcuts-sheet-panel"
  bodyClass="shortcuts-sheet-body"
>
  <div class="shortcuts-palette">
    <div class="shortcuts-search-wrap">
      <input
        class="shortcuts-search-input"
        type="search"
        bind:value={query}
        bind:this={searchEl}
        placeholder={t('shortcuts.searchPlaceholder')}
        autocomplete="off"
        spellcheck="false"
        aria-label={t('shortcuts.searchAria')}
      />
    </div>
    <div class="shortcuts-palette-content">
      {#if filtered.length === 0}
        <div class="shortcuts-empty-state">{t('shortcuts.empty')}</div>
      {:else}
        {#each filtered as cat (cat.category)}
          <div class="shortcuts-group">
            <div class="shortcuts-group-title">
              {cat.category}{#if cat.note}<span class="shortcuts-group-note">{cat.note}</span>{/if}
            </div>
            <div class="shortcuts-list">
              {#each cat.items as item (descFor(item))}
                <div class="shortcuts-item">
                  <div class="shortcuts-item-desc">
                    {descFor(item)}{#if item.note}<span class="shortcuts-item-note"
                        >{item.note}</span
                      >{/if}
                  </div>
                  <div class="shortcuts-item-keys">
                    {#each keysFor(item) as k, keyIndex (keyIndex)}<kbd class="shortcuts-kbd"
                        >{k}</kbd
                      >
                    {/each}
                  </div>
                </div>
              {/each}
            </div>
          </div>
        {/each}
      {/if}
    </div>
  </div>
</FullScreenSheet>
