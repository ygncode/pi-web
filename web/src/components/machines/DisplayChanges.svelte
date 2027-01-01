<script>
  // On the piremotecontrol website: what pi on a connected computer changed in how the
  // website looks, with Undo. It stays until it is closed, also after a reload.
  import { onMount } from 'svelte';
  import {
    availableLocales,
    DEFAULT_LOCALE,
    loadLocale,
    LOCALE_KEY,
    t,
    tIn,
  } from '../../shared/i18n.js';
  import { ACCOUNT_CHANGED } from '../../shared/line-events.js';
  import { settingLabel, valueLabel } from './display-change-labels.js';

  const FIRST = 3;

  let { fetchImpl = (...args) => fetch(...args) } = $props();

  let changes = $state.raw([]);
  let total = $state(0);
  let showAll = $state(false);
  let busy = $state(false);
  let failed = $state(false);

  // Whoever cannot read the language pi changed to must be able to read this.
  const languageChange = $derived(changes.find(({ key }) => key === LOCALE_KEY));
  const say = $derived.by(() => {
    if (!languageChange) return t;
    const before = languageChange.before || DEFAULT_LOCALE;
    return (key, params) => tIn(before, key, params);
  });
  const shown = $derived(showAll ? changes : changes.slice(0, FIRST));

  let loads = 0;
  async function load() {
    const own = ++loads;
    try {
      const res = await fetchImpl('/api/display-changes');
      if (!res.ok) return;
      const answer = await res.json();
      if (!Array.isArray(answer.changes)) return;
      await loadLocale(answer.changes.find(({ key }) => key === LOCALE_KEY)?.before);
      if (own !== loads) return;
      changes = answer.changes;
      total = answer.total ?? changes.length;
    } catch {
      // The next look tries again.
    }
  }

  onMount(() => {
    const look = () => document.visibilityState === 'visible' && load();
    load();
    document.addEventListener('visibilitychange', look);
    window.addEventListener(ACCOUNT_CHANGED, look);
    return () => {
      document.removeEventListener('visibilitychange', look);
      window.removeEventListener(ACCOUNT_CHANGED, look);
    };
  });

  async function act(change, action) {
    busy = true;
    failed = false;
    try {
      const res = await fetchImpl('/api/display-changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: change.id, action }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // This page may have no connection that would tell it.
      if (action === 'undo') window.dispatchEvent(new Event(ACCOUNT_CHANGED));
    } catch {
      failed = true;
    }
    await load();
    busy = false;
  }

  function describe({ machines, theme, what, key, value, before }) {
    const names = machines.join(', ');
    if (what === 'added') return say('service.changeThemeAdded', { machines: names, theme });
    if (what === 'changed') return say('service.changeThemeChanged', { machines: names, theme });
    if (what === 'removed') return say('service.changeThemeRemoved', { machines: names, theme });
    const locales = availableLocales();
    return say('service.changeSetting', {
      machines: names,
      setting: settingLabel(key, say),
      before: valueLabel(key, before, say, locales),
      value: valueLabel(key, value, say, locales),
    });
  }
</script>

{#if changes.length}
  <section
    class="display-changes"
    role="region"
    aria-labelledby="display-changes-title"
    lang={languageChange ? languageChange.before || DEFAULT_LOCALE : undefined}
    data-display-changes
  >
    <h2 id="display-changes-title">{say('service.changesTitle')}</h2>
    {#if failed}<p role="alert">{say('service.changeFailed')}</p>{/if}
    <ul aria-live="polite">
      {#each shown as change (change.id)}
        <li data-display-change={change.key ?? change.theme}>
          <p>{describe(change)}</p>
          {#if !change.canUndo}<p>{say('service.changeNoUndo')}</p>{/if}
          <div class="display-change-actions">
            {#if change.canUndo}
              <button
                type="button"
                class="display-change-undo"
                disabled={busy}
                onclick={() => act(change, 'undo')}>{say('service.changeUndo')}</button
              >
            {/if}
            <button type="button" disabled={busy} onclick={() => act(change, 'dismiss')}
              >{change.canUndo ? say('service.changeKeep') : say('common.close')}</button
            >
          </div>
        </li>
      {/each}
    </ul>
    {#if !showAll && total > FIRST}
      <div class="display-change-actions">
        <button type="button" onclick={() => (showAll = true)}
          >{say('service.changesShowAll', { count: total })}</button
        >
      </div>
    {:else if total > changes.length}
      <p>{say('service.changesMore', { count: total - changes.length })}</p>
    {/if}
  </section>
{/if}
