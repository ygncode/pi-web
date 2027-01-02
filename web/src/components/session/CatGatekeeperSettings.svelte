<script>
  // Cat Gatekeeper settings sheet — Svelte port of the showCatSettings UI from
  // cat-gatekeeper/cat-settings.js. Reactive form over <FullScreenSheet>; the
  // pure storage helpers stay in cat-settings.js. Opened via the bindable `open`
  // prop; the cat-gatekeeper controller passes `controller` (live status) and
  // `onChange` through the window bridge in SessionPage.
  import FullScreenSheet from './FullScreenSheet.svelte';
  import { t } from '../../shared/i18n.js';
  import {
    loadCatSettings,
    saveCatSettings,
    LIMITS,
  } from '../../session/cat-gatekeeper/cat-settings.js';

  let { open = $bindable(false), controller = null, onChange = () => {} } = $props();

  const storage = typeof window !== 'undefined' ? window.localStorage : undefined;
  let settings = $state(loadCatSettings({ storage }));
  let statusText = $state('');

  function update(partial) {
    settings = saveCatSettings(partial, { storage });
    onChange(settings);
  }

  function refreshStatus() {
    statusText = controller?.getStatusText?.() || '';
  }

  // Reload settings from storage each time the sheet opens, and poll the live
  // status once per second while open (cleaned up on close).
  $effect(() => {
    if (!open) return;
    settings = loadCatSettings({ storage });
    if (!controller) return;
    refreshStatus();
    const timer = setInterval(refreshStatus, 1000);
    return () => clearInterval(timer);
  });
</script>

<FullScreenSheet bind:open title="Cat Gatekeeper" showClose={false}>
  <div class="cat-settings">
    <label class="cat-settings-row">
      <div class="cat-settings-label">
        {t('cat.enable')}
        <div class="cat-settings-hint">{t('cat.enableHint')}</div>
      </div>
      <input
        class="cat-settings-toggle"
        type="checkbox"
        checked={settings.enabled}
        onchange={(e) => update({ enabled: e.currentTarget.checked })}
      />
    </label>

    <label class="cat-settings-row">
      <div class="cat-settings-label">
        {t('cat.focus')}
        <div class="cat-settings-hint">{t('cat.focusHint')}</div>
      </div>
      <input
        class="cat-settings-number"
        type="number"
        min={LIMITS.focusMin.min}
        max={LIMITS.focusMin.max}
        value={settings.focusMin}
        onchange={(e) => update({ focusMin: e.currentTarget.value })}
      />
    </label>

    <label class="cat-settings-row">
      <div class="cat-settings-label">
        {t('cat.break')}
        <div class="cat-settings-hint">{t('cat.breakHint')}</div>
      </div>
      <input
        class="cat-settings-number"
        type="number"
        min={LIMITS.breakMin.min}
        max={LIMITS.breakMin.max}
        value={settings.breakMin}
        onchange={(e) => update({ breakMin: e.currentTarget.value })}
      />
    </label>

    <label class="cat-settings-row">
      <div class="cat-settings-label">
        {t('cat.bedtime')}
        <div class="cat-settings-hint">{t('cat.bedtimeHint')}</div>
      </div>
      <input
        class="cat-settings-time"
        type="time"
        value={settings.bedtime}
        onchange={(e) => update({ bedtime: e.currentTarget.value })}
      />
    </label>

    <label class="cat-settings-row">
      <div class="cat-settings-label">
        {t('cat.wakeup')}
        <div class="cat-settings-hint">{t('cat.wakeupHint')}</div>
      </div>
      <input
        class="cat-settings-time"
        type="time"
        value={settings.wakeup}
        onchange={(e) => update({ wakeup: e.currentTarget.value })}
      />
    </label>

    <label class="cat-settings-row">
      <div class="cat-settings-label">
        {t('cat.sleep')}
        <div class="cat-settings-hint">{t('cat.sleepHint')}</div>
      </div>
      <input
        class="cat-settings-number"
        type="number"
        min={LIMITS.sleepMin.min}
        max={LIMITS.sleepMin.max}
        value={settings.sleepMin}
        onchange={(e) => update({ sleepMin: e.currentTarget.value })}
      />
    </label>

    {#if controller}
      <div class="cat-settings-status">
        <div class="cat-settings-status-text">{statusText}</div>
        <button
          type="button"
          class="cat-settings-skip"
          onclick={() => {
            controller.skipToBreak?.();
            refreshStatus();
          }}>{t('cat.breakNow')}</button
        >
      </div>
    {/if}
  </div>
</FullScreenSheet>
