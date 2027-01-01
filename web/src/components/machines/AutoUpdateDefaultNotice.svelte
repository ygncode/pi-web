<script>
  // Says once that a pi-web updates itself although nobody chose that, and how to switch it
  // off. That computer begins with no update before this was on a screen.
  import { t } from '../../shared/i18n.js';
  import { AUTO_UPDATE_SWITCHED, switchAutoUpdate, tellAutoUpdateDefault } from './auto-update.js';

  // `hours` are { from, until } of the pi-web `machineId`, or null when there is nothing to
  // tell. `name` is that computer, for a page that is not its own.
  let { hours = null, machineId = '', name = '' } = $props();

  let isClosed = $state(false);
  let busy = $state(false);
  let error = $state('');

  // Really on the screen: not in a tab behind, scrolled away, or under a window of the page,
  // which an IntersectionObserver would not notice. Both what it says and the way out.
  function isOnScreen(element) {
    if (document.visibilityState !== 'visible') return false;
    return ['h2', '[data-auto-update-switch-off]'].every((selector) => {
      const part = element.querySelector(selector);
      const { left, top, width, height } = part.getBoundingClientRect();
      return part.contains(document.elementFromPoint(left + width / 2, top + height / 2));
    });
  }

  function whenSeen(element) {
    let timer;
    const look = async () => {
      let wait = 1000;
      if (isOnScreen(element)) {
        try {
          await tellAutoUpdateDefault(machineId, 'shown');
          return;
        } catch {
          wait = 10_000;
        }
      }
      if (element.isConnected) timer = setTimeout(look, wait);
    };
    timer = setTimeout(look, 1000);
    return () => clearTimeout(timer);
  }

  // Also by the switch in Settings: then there is nothing to tell any more.
  $effect(() => {
    const onSwitched = ({ detail }) => {
      if (detail.machineId === machineId) isClosed = true;
    };
    window.addEventListener(AUTO_UPDATE_SWITCHED, onSwitched);
    return () => window.removeEventListener(AUTO_UPDATE_SWITCHED, onSwitched);
  });

  function close() {
    isClosed = true;
    tellAutoUpdateDefault(machineId, 'closed').catch(() => {});
  }

  async function switchOff() {
    busy = true;
    error = '';
    try {
      await switchAutoUpdate(machineId, false);
    } catch (err) {
      error = t('autoUpdate.saveFailed', { error: err.message });
    } finally {
      busy = false;
    }
  }
</script>

{#if hours && !isClosed}
  <section
    class="terminal-new"
    aria-labelledby="auto-update-default-title"
    data-auto-update-default
    {@attach whenSeen}
  >
    <h2 id="auto-update-default-title">
      {t(name ? 'autoUpdate.defaultTitleOn' : 'autoUpdate.defaultTitle', { name })}
    </h2>
    <p>{t('autoUpdate.defaultWhen', hours)}</p>
    <p>{t('autoUpdate.defaultOff')}</p>
    {#if error}<p class="settings-mcp-status is-error" role="alert">{error}</p>{/if}
    <div class="auto-update-actions">
      <button
        type="button"
        class="settings-link"
        data-auto-update-switch-off
        disabled={busy}
        onclick={switchOff}>{t('autoUpdate.switchOff')}</button
      >
      <button
        type="button"
        class="btn-primary"
        data-auto-update-default-close
        disabled={busy}
        onclick={close}>{t('autoUpdate.ok')}</button
      >
    </div>
  </section>
{/if}
