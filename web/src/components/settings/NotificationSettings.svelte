<script>
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { machinesStore } from '../../shared/machines-store.svelte.js';
  import { installApp, installWay } from '../../shared/install-app.svelte.js';
  import { boolFor, valueFor } from '../../settings/settings-support.js';
  import {
    fetchAvailableSounds,
    getSelectedSound,
    playDoneSound,
    setDoneNotifyEnabled,
    requestNotifyPermission,
    registerPushSubscription,
    unregisterPushSubscription,
  } from '../../session/chat/done-notifier.js';

  let { settings = {}, onSave = () => {}, onSaved = () => {} } = $props();
  const notifyKey = 'pi-share:v1:notify-on-done';
  const soundKey = 'pi-share:v1:done-sound';
  let notify = $derived(boolFor(settings, notifyKey, false));
  let sound = $derived(
    valueFor(settings, soundKey, getSelectedSound({ storage: globalThis.localStorage })),
  );
  const installHints = {
    button: 'settings.installAppHint',
    'share-menu': 'settings.installAppShareMenu',
    'file-menu': 'settings.installAppFileMenu',
  };
  const install = $derived(installWay());
  let sounds = $state(['cat.mp3', 'done.mp3']);

  onMount(async () => {
    const data = await fetchAvailableSounds({ fetchImpl: window.fetch.bind(window) });
    sounds = data.sounds || sounds;
  });

  // Safari on an iPhone or iPad has them only in the installed app.
  const canNotify = !!window.Notification;
  let permission = $state(window.Notification?.permission);
  const isBlocked = $derived(permission === 'denied');
  const notifyHint = $derived.by(() => {
    if (!canNotify) return 'settings.notifyUnsupported';
    return isBlocked ? 'settings.notifyBlocked' : 'settings.notifyReadyHint';
  });

  // The user can change it in the browser's own settings while this page is open.
  function readPermission() {
    permission = window.Notification?.permission;
  }

  // One setting for all devices, so it is saved only for what the user got.
  async function handleNotifyToggle(box) {
    readPermission();
    if (!box.checked) {
      // Turned on from another device: a tap here would only take them from the others.
      const isConfirmed =
        permission === 'granted' ||
        (await confirmDialog({
          title: t('settings.notifyOffTitle'),
          message: t('settings.notifyOffMessage'),
          confirmLabel: t('settings.notifyOffConfirm'),
        }));
      if (!isConfirmed) {
        box.checked = notify;
        return;
      }
      setDoneNotifyEnabled(false, { storage: localStorage });
      await unregisterPushSubscription({
        windowImpl: window,
        fetchImpl: window.fetch.bind(window),
      });
      onSave(notifyKey, 'false');
      return;
    }
    permission = await requestNotifyPermission({ windowImpl: window });
    if (permission !== 'granted') {
      box.checked = false;
      return;
    }
    setDoneNotifyEnabled(true, { storage: localStorage });
    await registerPushSubscription({ windowImpl: window, fetchImpl: window.fetch.bind(window) });
    onSave(notifyKey, 'true');
  }

  function handleSound(value) {
    onSave(soundKey, value);
    playDoneSound({ windowImpl: window, storage: localStorage });
    onSaved();
  }
</script>

<svelte:window onfocus={readPermission} />
<svelte:document onvisibilitychange={readPermission} />

<section class="settings-section">
  <div class="settings-section-title">{t('settings.notifications')}</div>
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.notifyReady')}</span><span class="hint">{t(notifyHint)}</span>
      {#if canNotify && !isBlocked && machinesStore.machines.length}
        <span class="hint">{t('settings.notifyAllMachines')}</span>
      {/if}
    </div>
    <div
      class="settings-control"
      class:settings-row-disabled={!canNotify || (isBlocked && !notify)}
    >
      <label class="settings-toggle"
        ><input
          type="checkbox"
          data-setting={notifyKey}
          checked={canNotify && notify}
          disabled={!canNotify || (isBlocked && !notify)}
          onchange={(e) => handleNotifyToggle(e.currentTarget)}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  {#if install}
    <div class="settings-row" data-install-app={install}>
      <div class="settings-row-label">
        <span class="name">{t('settings.installApp')}</span>
        <span class="hint">{t(installHints[install])}</span>
      </div>
      {#if install === 'button'}
        <div class="settings-control">
          <button type="button" class="settings-link" onclick={() => installApp()}
            >{t('settings.installAppButton')}</button
          >
        </div>
      {/if}
    </div>
  {/if}
  <div class="settings-row">
    <div class="settings-row-label">
      <span class="name">{t('settings.doneSound')}</span><span class="hint"
        >{t('settings.doneSoundHint')}</span
      >
    </div>
    <div class="settings-control">
      <select
        data-setting={soundKey}
        data-setting-sound
        value={sound}
        onchange={(e) => handleSound(e.currentTarget.value)}
        >{#each sounds as name (name)}<option value={name}>{name}</option>{/each}</select
      >
    </div>
  </div>
</section>
