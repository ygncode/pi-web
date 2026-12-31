<script>
  // On the piremotecontrol website: how much of the month's live time is used, from 80 %
  // on, and that the machines are paused there. Each step is said once a month, the pause
  // again after each reload.
  import { t } from '../../shared/i18n.js';
  import { machinesStore } from '../../shared/machines-store.svelte.js';
  import { loadJSON, saveJSON } from '../../shared/storage.js';
  import { untoldTerminals } from './terminal-told.svelte.js';

  const READ_KEY = 'pi-web:v1:live-time-read';

  const texts = {
    near: ['service.liveTimeNearTitle', 'service.liveTimeNear'],
    over: ['service.liveTimeOverTitle', 'service.liveTimeOver'],
    pausing: ['service.liveTimePausingTitle', 'service.liveTimePausing'],
    paused: ['service.liveTimePausedTitle', 'service.liveTimePaused'],
  };

  const liveTime = $derived(machinesStore.liveTime);
  const state = $derived(liveTime?.state ?? (machinesStore.isOverLimit ? 'over' : ''));
  const step = $derived(`${state} ${new Date().toISOString().slice(0, 7)}`);
  // The other notices have the same place.
  const isShown = $derived(
    state in texts &&
      machinesStore.liveTimeRead !== step &&
      loadJSON(READ_KEY, '') !== step &&
      !machinesStore.namesNotice &&
      machinesStore.displayNotice !== true &&
      untoldTerminals(machinesStore.machines).length === 0,
  );
  const values = $derived({
    used: liveTime?.usedHours,
    hours: liveTime?.hours,
    pause: liveTime?.pauseHours,
    date: new Date(liveTime?.until ?? 0).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }),
  });

  function confirm() {
    machinesStore.liveTimeRead = step;
    if (state !== 'paused') saveJSON(READ_KEY, step);
  }
</script>

{#if isShown}
  {@const [title, text] = texts[state]}
  <section
    class="terminal-new"
    role="region"
    aria-labelledby="live-time-title"
    data-live-time={state}
  >
    <h2 id="live-time-title">{t(title, values)}</h2>
    <p>{t(text, values)}</p>
    <button type="button" class="btn-primary" onclick={confirm}>{t('service.liveTimeOk')}</button>
  </section>
{/if}
