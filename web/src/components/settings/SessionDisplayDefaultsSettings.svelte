<script>
  import { t } from '../../shared/i18n.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { boolFor } from '../../settings/settings-support.js';
  import { SYSTEM_USAGE_KEY } from '../../shared/system-usage.js';
  import { TOUCH_FOCUS_KEY } from '../../session/open-focus.js';
  import { TOGGLE_DEFAULT_SETTING_KEYS } from '../../session/ui/toggle-state.js';

  let { settings = {}, onSave = () => {} } = $props();

  const activityKey = TOGGLE_DEFAULT_SETTING_KEYS.activityView;
  const thinkingKey = TOGGLE_DEFAULT_SETTING_KEYS.thinkingExpanded;
  const toolsKey = TOGGLE_DEFAULT_SETTING_KEYS.toolsVisible;
  const toolOutputsKey = TOGGLE_DEFAULT_SETTING_KEYS.toolOutputsExpanded;

  let activityView = $derived(boolFor(settings, activityKey, true));
  let thinkingExpanded = $derived(boolFor(settings, thinkingKey, true));
  let toolsVisible = $derived(boolFor(settings, toolsKey, true));
  let toolOutputsExpanded = $derived(boolFor(settings, toolOutputsKey, false));
  let systemUsage = $derived(boolFor(settings, SYSTEM_USAGE_KEY, true));
  let touchFocus = $derived(boolFor(settings, TOUCH_FOCUS_KEY, false));

  function save(settingKey, checked) {
    onSave(settingKey, checked ? 'true' : 'false');
  }
</script>

<section class="settings-section">
  <div class="settings-section-title">{t('settings.sessionDisplay')}</div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.activityView')}</span><span class="hint"
        >{t('settings.activityViewHint')}</span
      >
      {#if activityView}
        <span class="hint" id="activity-view-note">{t('settings.activityViewNote')}</span>
      {/if}
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={activityKey}
          checked={activityView}
          onchange={(e) => save(activityKey, e.currentTarget.checked)}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  <div class="settings-row" class:settings-row-disabled={activityView}>
    <div class="settings-row-label">
      <span class="name">{t('settings.thinkingExpanded')}</span><span class="hint"
        >{t('settings.thinkingExpandedHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={thinkingKey}
          checked={thinkingExpanded}
          disabled={activityView}
          aria-describedby={activityView ? 'activity-view-note' : undefined}
          onchange={(e) => save(thinkingKey, e.currentTarget.checked)}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  <div class="settings-row" class:settings-row-disabled={activityView}>
    <div class="settings-row-label">
      <span class="name">{t('settings.toolsVisible')}</span><span class="hint"
        >{t('settings.toolsVisibleHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={toolsKey}
          checked={toolsVisible}
          disabled={activityView}
          aria-describedby={activityView ? 'activity-view-note' : undefined}
          onchange={(e) => save(toolsKey, e.currentTarget.checked)}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  <div class="settings-row" class:settings-row-disabled={activityView || !toolsVisible}>
    <div class="settings-row-label">
      <span class="name">{t('settings.toolOutputsExpanded')}</span><span class="hint"
        >{t('settings.toolOutputsExpandedHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={toolOutputsKey}
          checked={toolOutputsExpanded}
          disabled={activityView || !toolsVisible}
          aria-describedby={activityView ? 'activity-view-note' : undefined}
          onchange={(e) => save(toolOutputsKey, e.currentTarget.checked)}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.systemUsage')}</span><span class="hint"
        >{t(isServiceMode() ? 'settings.systemUsageWebsiteHint' : 'settings.systemUsageHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={SYSTEM_USAGE_KEY}
          checked={systemUsage}
          onchange={(e) => save(SYSTEM_USAGE_KEY, e.currentTarget.checked)}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.touchFocus')}</span><span class="hint"
        >{t('settings.touchFocusHint')}</span
      >
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={TOUCH_FOCUS_KEY}
          checked={touchFocus}
          onchange={(e) => save(TOUCH_FOCUS_KEY, e.currentTarget.checked)}
        /><span class="slider"></span></label
      >
    </div>
  </div>
</section>
