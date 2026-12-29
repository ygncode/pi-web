<script>
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { fetchModelGroups, valueFor } from '../../settings/settings-support.js';
  import ModelSelect from './ModelSelect.svelte';

  let { settings, storage, machineId, onSave } = $props();
  const modelKey = 'pi-web:v1:diff:explain-model';
  const model = $derived(valueFor(settings, modelKey, '', { storage }));
  let groups = $state([]);
  onMount(() => {
    fetchModelGroups({ machineId }).then(
      (result) => (groups = result),
      () => {},
    );
  });
</script>

<section class="settings-section">
  <div class="settings-section-title">{t('settings.diffReview')}</div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.explanationModel')}</span>
      <span class="hint">{t('settings.explanationModelHint')}</span>
    </div>
    <div class="settings-control">
      <ModelSelect
        data-setting={modelKey}
        aria-label={t('settings.explanationModel')}
        value={model}
        {groups}
        emptyLabel={t('settings.explanationChatModel')}
        onChange={(value) => onSave(modelKey, value)}
      />
    </div>
  </div>
</section>
