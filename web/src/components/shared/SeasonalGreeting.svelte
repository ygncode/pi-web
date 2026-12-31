<script>
  // A one-time greeting over whichever page is open (see
  // shared/seasonal-greeting.js). It never blocks: any key or click dismisses
  // it, and it leaves by itself after a few seconds. Live app only; exports
  // never mount <App>.
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { icon, PartyPopper } from '../../shared/icons.js';
  import {
    configureSettingsSync,
    hydrateSettings,
    writeSetting,
  } from '../../shared/settings-store.js';
  import {
    GREETING_SEEN_KEY,
    greetingFor,
    pendingGreeting,
  } from '../../shared/seasonal-greeting.js';

  const SHOWN_MS = 7000;
  const BURSTS = [
    { x: 50, y: 30, size: 300, color: 'var(--accent)', delay: 0 },
    { x: 20, y: 44, size: 210, color: 'var(--red)', delay: 0.35 },
    { x: 80, y: 40, size: 230, color: 'var(--cyan)', delay: 0.6 },
    { x: 34, y: 18, size: 150, color: 'var(--blue)', delay: 1.1 },
    { x: 68, y: 16, size: 160, color: 'var(--yellow)', delay: 1.4 },
  ];
  const RAY_ANGLES = Array.from({ length: 16 }, (_, i) => (360 / 16) * i);

  let greeting = $state(null);

  function dismiss() {
    greeting = null;
  }

  onMount(() => {
    // Out of season this does nothing at all, not even a request.
    const inSeason = greetingFor(new Date());
    if (!inSeason) return;
    // Read before hydration overwrites it: this browser may have shown the
    // greeting already even if the server could not record it (no database).
    let seenHere = null;
    try {
      seenHere = window.localStorage.getItem(GREETING_SEEN_KEY);
    } catch {}
    if (seenHere === inSeason.id) return;

    let cancelled = false;
    configureSettingsSync({ fetchImpl: window.fetch?.bind(window) });
    hydrateSettings({ storage: window.localStorage }).then((settings) => {
      const pending = pendingGreeting(settings, new Date());
      if (cancelled || !pending) return;
      // Recorded when shown, not when dismissed, so a reload never replays it.
      writeSetting(GREETING_SEEN_KEY, pending.id, {
        storage: window.localStorage,
        quiet: true,
      });
      greeting = pending;
    });
    return () => {
      cancelled = true;
    };
  });

  $effect(() => {
    if (!greeting) return;
    const timer = setTimeout(dismiss, SHOWN_MS);
    // Capture phase, so the key or click that dismisses the greeting still
    // reaches the page underneath.
    window.addEventListener('keydown', dismiss, true);
    window.addEventListener('pointerdown', dismiss, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', dismiss, true);
      window.removeEventListener('pointerdown', dismiss, true);
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->
{#if greeting}
  <div class="seasonal-greeting" role="status" data-greeting={greeting.id}>
    <div class="seasonal-greeting-sky" aria-hidden="true">
      {#each BURSTS as burst (burst.delay)}
        <svg
          class="seasonal-greeting-burst"
          viewBox="-110 -110 220 220"
          style:left="{burst.x}%"
          style:top="{burst.y}%"
          style:width="min({burst.size}px, {Math.round(burst.size / 6)}vw + 90px)"
          style:color={burst.color}
          style:animation-delay="{burst.delay}s"
        >
          {#each RAY_ANGLES as angle (angle)}
            <g transform="rotate({angle})">
              <line x1="26" y1="0" x2="92" y2="0" />
              <circle cx="102" cy="0" r="3" />
            </g>
          {/each}
        </svg>
      {/each}
    </div>
    <div class="seasonal-greeting-card">
      <span class="seasonal-greeting-icon" aria-hidden="true"
        >{@html icon(PartyPopper, { size: 26 })}</span
      >
      <div class="seasonal-greeting-title">
        {t('greeting.newYear.title', { year: greeting.year })}
      </div>
      <div class="seasonal-greeting-message">{t('greeting.newYear.message')}</div>
      <div class="seasonal-greeting-hint">{t('greeting.dismissHint')}</div>
    </div>
  </div>
{/if}
