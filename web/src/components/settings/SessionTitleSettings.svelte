<script>
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { boolFor, fetchModelGroups, valueFor } from '../../settings/settings-support.js';
  import ModelSelect from './ModelSelect.svelte';

  // `storage` is null for another machine: this page's cache isn't its values.
  let { settings = {}, storage = undefined, machineId = undefined, onSave = () => {} } = $props();
  const enabledKey = 'pi-web:v1:auto-title:enabled';
  const modeKey = 'pi-web:v1:auto-title:mode';
  const modelKey = 'pi-web:v1:auto-title:model';
  let enabled = $derived(boolFor(settings, enabledKey, false, { storage }));
  let mode = $derived(valueFor(settings, modeKey, 'once', { storage }));
  let model = $derived(valueFor(settings, modelKey, '', { storage }));
  let modelGroups = $state([]);

  onMount(() => {
    fetchModelGroups({ machineId }).then(
      (groups) => (modelGroups = groups),
      () => {},
    );
  });
</script>

<section class="settings-section">
  <div class="settings-section-title">{t('settings.sessionTitles')}</div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.autoTitle')}</span><span class="hint"
        >{t('settings.autoTitleHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={enabledKey}
          checked={enabled}
          onchange={(e) => onSave(enabledKey, e.currentTarget.checked ? 'true' : 'false')}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.whenToTitle')}</span><span class="hint"
        >{t('settings.whenToTitleHint')}</span
      >
    </div>
    <div class="settings-control">
      <select
        data-setting={modeKey}
        value={mode}
        onchange={(e) => onSave(modeKey, e.currentTarget.value)}
        ><option value="once">{t('settings.titleOnce')}</option><option value="each-turn"
          >{t('settings.titleEachTurn')}</option
        ></select
      >
    </div>
  </div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.titleModel')}</span><span class="hint"
        >{t('settings.titleModelHint')}</span
      >
    </div>
    <div class="settings-control">
      <ModelSelect
        data-setting={modelKey}
        data-auto-title-model
        value={model}
        groups={modelGroups}
        emptyLabel={t('settings.titleBuiltin')}
        onChange={(value) => onSave(modelKey, value)}
      />
    </div>
  </div>
</section>
