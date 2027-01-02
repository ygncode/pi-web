<script>
  // Settings → Account on the piremotecontrol website: the address, and the
  // browsers that are signed in. It knows only the shape of /api/account….
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { unregisterPushSubscription } from '../../session/chat/done-notifier.js';
  import SecondFactor from '../account/SecondFactor.svelte';

  // Signing out does not wait longer for a browser that cannot unsubscribe.
  const UNSUBSCRIBE_MS = 3000;
  // The devices wait this long for two-step sign-in above them: coming later, it would
  // move another "Sign out" under the finger.
  const SECOND_FACTOR_MS = 1000;

  let { leave = (url) => window.location.replace(url), fetchImpl = (...args) => fetch(...args) } =
    $props();

  let email = $state('');
  let devices = $state.raw(null);
  let canShowDevices = $state(false);
  let loadFailed = $state(false);
  let error = $state('');
  let done = $state('');
  let busy = $state(false);

  const others = $derived((devices ?? []).filter((device) => !device.current));
  const ordered = $derived([...(devices ?? []).filter((device) => device.current), ...others]);

  const day = (at) =>
    new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  /** The answer, or null when this browser is signed out: then the page is left. */
  async function ask(path, method = 'GET', { missingIsFine = false } = {}) {
    const res = await fetchImpl(path, { method });
    if (res.status === 401) {
      leave('/signin');
      return null;
    }
    if (!res.ok && !(missingIsFine && res.status === 404)) throw new Error(`HTTP ${res.status}`);
    return res.json().catch(() => ({}));
  }

  async function load() {
    loadFailed = false;
    try {
      const [account, list] = await Promise.all([
        ask('/api/account'),
        ask('/api/account/sessions'),
      ]);
      if (!account || !list) return;
      email = account.email;
      devices = list.sessions;
      setTimeout(() => (canShowDevices = true), SECOND_FACTOR_MS);
    } catch {
      loadFailed = true;
    }
  }
  onMount(load);

  async function run(action) {
    busy = true;
    error = '';
    done = '';
    try {
      await action();
    } catch {
      error = t('account.failed');
    } finally {
      busy = false;
    }
  }

  const signOut = () =>
    run(async () => {
      // First, or the push service could still show here what it keeps for this browser.
      // A session page subscribes again after the next sign-in, or if signing out fails.
      await Promise.race([
        unregisterPushSubscription({ fetchImpl }),
        new Promise((resolve) => setTimeout(resolve, UNSUBSCRIBE_MS)),
      ]);
      if (await ask('/auth/signout', 'POST')) leave('/signin');
    });

  /** Ends one device, or 'others'. */
  const end = (id) =>
    run(async () => {
      // 404: that device is signed out already.
      const answer = await ask(`/api/account/sessions?id=${encodeURIComponent(id)}`, 'DELETE', {
        missingIsFine: true,
      });
      if (!answer) return;
      devices = devices.filter((device) => device.current || (id !== 'others' && device.id !== id));
      done = answer.partial ? t('account.signedOutPartly') : t('account.signedOut');
    });
</script>

<div class="settings-account" data-account-settings>
  {#if loadFailed}
    <section class="settings-section">
      <div class="settings-section-title">{t('account.title')}</div>
      <div class="settings-row">
        <div class="settings-row-label" role="alert">{t('account.loadFailed')}</div>
        <div class="settings-control">
          <button type="button" class="settings-link" onclick={load}>{t('account.retry')}</button>
        </div>
      </div>
    </section>
  {:else if devices}
    <section class="settings-section">
      <div class="settings-section-title">{t('account.title')}</div>
      <div class="settings-row">
        <div class="settings-row-label">
          <span class="hint">{t('account.email')}</span>
          <span class="name" data-account-email>{email}</span>
        </div>
        <div class="settings-control">
          <button
            type="button"
            class="settings-link"
            data-account-signout
            disabled={busy}
            onclick={signOut}>{t('account.signOut')}</button
          >
        </div>
      </div>
    </section>

    <!-- Not load(): if that failed, the recovery codes on the page would be gone. -->
    <SecondFactor
      {email}
      {leave}
      {fetchImpl}
      onLoaded={() => (canShowDevices = true)}
      onSignedOutOthers={() => (devices = devices.filter((device) => device.current))}
    />

    {#if canShowDevices}
      <section class="settings-section">
        <div class="settings-section-title">{t('account.devices')}</div>
        {#each ordered as device (device.id)}
          <div class="settings-row" data-account-device>
            <div class="settings-row-label">
              <span class="name">{device.device}</span>
              <span class="hint">
                {#if device.current}
                  <strong>{t('account.thisDevice')}</strong>
                {:else}
                  {t('account.lastUsed', { date: day(device.seenAt) })}
                {/if}
                · {t('account.signedIn', { date: day(device.createdAt) })}
              </span>
            </div>
            {#if !device.current}
              <div class="settings-control">
                <button
                  type="button"
                  class="settings-link"
                  data-account-end={device.id}
                  aria-label={t('account.signOutDevice', { device: device.device })}
                  disabled={busy}
                  onclick={() => end(device.id)}>{t('account.signOut')}</button
                >
              </div>
            {/if}
          </div>
        {/each}
        {#if others.length > 1}
          <div class="settings-row">
            <button
              type="button"
              class="settings-link"
              data-account-end="others"
              disabled={busy}
              onclick={() => end('others')}>{t('account.signOutOthers')}</button
            >
          </div>
        {/if}
      </section>
    {/if}
  {/if}
  <p class="settings-account-error" role="alert">{error}</p>
  <p class="settings-account-done" role="status">{done}</p>
</div>
