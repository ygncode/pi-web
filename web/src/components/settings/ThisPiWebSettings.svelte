<script>
  // Settings → This pi-web, where the piremotecontrol website has Account:
  // who may use this pi-web, and from where. It shows commands, it changes nothing.
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { Copy, icon } from '../../shared/icons.js';
  import { REMOTE_ACCESS_URL } from '../../shared/links.js';

  let { fetchImpl = (...args) => fetch(...args) } = $props();

  const SHOW_TOKEN = '/pi-web token';
  let info = $state.raw(null);
  let loadFailed = $state(false);
  let copied = $state('');

  async function load() {
    loadFailed = false;
    try {
      const res = await fetchImpl('/api/this-pi-web');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      info = await res.json();
    } catch {
      loadFailed = true;
    }
  }
  onMount(load);

  async function copy(command) {
    try {
      await navigator.clipboard.writeText(command);
      copied = command;
    } catch {
      copied = '';
    }
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
{#snippet commandLine(command)}
  <div class="service-command">
    <code>{command}</code>
    <button type="button" class="settings-link" onclick={() => copy(command)}
      >{@html icon(Copy, { size: 14 })}<span
        >{copied === command ? t('service.copied') : t('service.copy')}</span
      ></button
    >
  </div>
{/snippet}

<section class="settings-section settings-account" data-this-pi-web>
  <div class="settings-section-title">{t('thisPiWeb.title')}</div>
  {#if loadFailed}
    <div class="settings-row">
      <div class="settings-row-label" role="alert">{t('account.loadFailed')}</div>
      <div class="settings-control">
        <button type="button" class="settings-link" onclick={load}>{t('account.retry')}</button>
      </div>
    </div>
  {:else if info}
    <div class="settings-row">
      <div class="settings-row-label">
        <span class="hint">{t('thisPiWeb.name')}</span>
        <span class="name">{info.name}</span>
      </div>
    </div>
    <div class="settings-row settings-row-stacked" data-this-pi-web-token={info.token}>
      <div class="settings-row-label">
        <span class="name">{info.token ? t('thisPiWeb.token') : t('thisPiWeb.noToken')}</span>
        <span class="hint"
          >{info.token ? t('thisPiWeb.tokenHint') : t('thisPiWeb.noTokenHint')}</span
        >
      </div>
      {#if info.token}
        {@render commandLine(SHOW_TOKEN)}
      {:else}
        <div class="settings-control">
          <a class="settings-link" href={REMOTE_ACCESS_URL} target="_blank" rel="noreferrer"
            >{t('thisPiWeb.setToken')}</a
          >
        </div>
      {/if}
    </div>
    <div class="settings-row settings-row-stacked" data-this-pi-web-website={!!info.website}>
      <div class="settings-row-label">
        {#if info.website}
          <span class="name"
            >{info.website.host
              ? t('thisPiWeb.website', { website: info.website.host })
              : t('thisPiWeb.websiteUnusable')}</span
          >
          <span class="hint"
            >{info.website.host
              ? t('thisPiWeb.websiteHint')
              : t('thisPiWeb.websiteUnusableHint')}</span
          >
        {:else}
          <span class="name">{t('thisPiWeb.noWebsite')}</span>
          <span class="hint">{t('thisPiWeb.noWebsiteHint')}</span>
        {/if}
      </div>
      {#if info.website}
        {@render commandLine(info.website.host ? info.website.disconnect : info.website.status)}
      {:else}
        <div class="settings-control">
          <a
            class="settings-link"
            href={`${REMOTE_ACCESS_URL}#the-piremotecontrol-website`}
            target="_blank"
            rel="noreferrer">{t('thisPiWeb.howToConnect')}</a
          >
        </div>
      {/if}
    </div>
  {/if}
</section>
