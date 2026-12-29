<script>
  import { t } from '../../shared/i18n.js';
  import { boolFor } from '../../settings/settings-support.js';
  import { TERMINAL_ENABLED_KEY } from '../../session/terminal/terminal-panel.svelte.js';

  let { settings = {}, onSave = () => {} } = $props();
  let enabled = $derived(boolFor(settings, TERMINAL_ENABLED_KEY, false));
</script>

<section class="settings-section">
  <div class="settings-section-title">{t('terminal.title')}</div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.terminal')}</span><span class="hint"
        >{t('settings.terminalHint')}</span
      ><span class="hint">{t('settings.terminalAccessHint')}</span>
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={TERMINAL_ENABLED_KEY}
          checked={enabled}
          onchange={(e) => onSave(TERMINAL_ENABLED_KEY, e.currentTarget.checked ? 'true' : 'false')}
        /><span class="slider"></span></label
      >
    </div>
  </div>
</section>
