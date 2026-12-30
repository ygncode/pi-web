<script>
  import { t } from '../../shared/i18n.js';
  import { boolFor } from '../../settings/settings-support.js';

  // `storage` is null for another machine: this page's cache isn't its values.
  let { settings = {}, storage = undefined, onSave = () => {} } = $props();
  const terminalLiveKey = 'pi-web:v1:terminal-live:enabled';
  const btwKey = 'pi-web:v1:show-btw-in-index';
  const filesEditKey = 'pi-web:v1:files:edit';
  let filesEdit = $derived(boolFor(settings, filesEditKey, true, { storage }));
  let terminalLive = $derived(boolFor(settings, terminalLiveKey, true, { storage }));
  let showBtw = $derived(boolFor(settings, btwKey, false, { storage }));
</script>

<section class="settings-section">
  <div class="settings-section-title">{t('settings.machineOptions')}</div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.terminalLive')}</span><span class="hint"
        >{t('settings.terminalLiveHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={terminalLiveKey}
          checked={terminalLive}
          onchange={(e) => onSave(terminalLiveKey, e.currentTarget.checked ? 'true' : 'false')}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.showBtw')}</span><span class="hint"
        >{t('settings.showBtwHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={btwKey}
          checked={showBtw}
          onchange={(e) => onSave(btwKey, e.currentTarget.checked ? 'true' : 'false')}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.filesEdit')}</span><span class="hint"
        >{t('settings.filesEditHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          aria-label={t('settings.filesEdit')}
          data-setting={filesEditKey}
          checked={filesEdit}
          onchange={(e) => onSave(filesEditKey, e.currentTarget.checked ? 'true' : 'false')}
        /><span class="slider"></span></label
      >
    </div>
  </div>
</section>
