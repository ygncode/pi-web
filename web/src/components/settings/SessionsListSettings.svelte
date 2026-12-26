<script>
  import { t } from '../../shared/i18n.js';
  import { valueFor } from '../../settings/settings-support.js';

  let { settings = {}, onSave = () => {} } = $props();
  const spinnerKey = 'pi-sessions:spinner-style';
  let spinner = $derived(valueFor(settings, spinnerKey, 'runcat'));
</script>

<section class="settings-section">
  <div class="settings-section-title">{t('settings.sessionsList')}</div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.spinnerStyle')}</span><span class="hint"
        >{t('settings.spinnerStyleHint')}</span
      >
    </div>
    <div class="settings-control">
      <select
        data-setting={spinnerKey}
        value={spinner}
        onchange={(e) => onSave(spinnerKey, e.currentTarget.value)}
      >
        <option value="runcat">Runcat</option><option value="braille">Braille</option>
      </select>
    </div>
  </div>
</section>
