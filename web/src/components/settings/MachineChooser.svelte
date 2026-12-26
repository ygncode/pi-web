<script>
  // Native radios, so arrow keys and screen readers work as usual.
  import { t } from '../../shared/i18n.js';
  import { machineStatusLabel } from '../machines/machine-entries.js';

  let { machines, value, onChange } = $props();
</script>

<fieldset class="settings-machines" data-settings-machines>
  <legend>{t('machines.choose')}</legend>
  <div class="settings-machines-list">
    {#each machines as { id, name, status } (id)}
      <label class="settings-machine">
        <input
          type="radio"
          name="settings-machine"
          value={id}
          data-settings-machine={id}
          checked={id === value}
          onchange={() => onChange(id)}
        />
        <span class="machine-dot" data-status={status}></span>
        <span class="settings-machine-name">{name}</span>
        {#if status !== 'ready'}
          <span class="settings-machine-status">{machineStatusLabel(status)}</span>
        {/if}
      </label>
    {/each}
  </div>
</fieldset>
