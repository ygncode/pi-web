<script>
  import { onMount, tick } from 'svelte';
  import { getJSON } from '../../shared/api.js';
  import { icon, CircleAlert, ExternalLink, X } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { apiUrl } from '../../shared/machine.js';
  import {
    currentMachineName,
    machinesStore,
    refreshMachines,
  } from '../../shared/machines-store.svelte.js';
  import { listTerminals } from '../../session/terminal/terminal-api.js';
  import { isMobileLayout } from '../../session/ui/sidebar.js';
  import AutoUpdateDefaultNotice from '../machines/AutoUpdateDefaultNotice.svelte';
  import AutoUpdateNotice from '../machines/AutoUpdateNotice.svelte';
  import FullScreenSheet from '../session/FullScreenSheet.svelte';
  import {
    cleanVersion,
    fetchVersionInfo,
    registerVersionController,
    renderChangelog,
    versionLabel,
  } from '../../shared/version.js';

  let { fetchImpl = null, minCheckMs = 450 } = $props();

  let info = $state(null);
  let open = $state(false);
  let mobile = $state(false); // the layout the window was opened in
  let busy = $state(false);
  let checking = $state(false);
  let status = $state('');
  let statusKind = $state('');
  let error = $state('');
  // What the restart stops: { sessions, terminals }, each a list of ids, or null if
  // it could not be read. Undefined until read.
  let stops = $state.raw();
  let installed = $state(''); // the version that only needs a restart

  const STOPS_TIMEOUT_MS = 5000;
  const effectiveFetch = $derived(fetchImpl || window.fetch.bind(window));
  const label = $derived(versionLabel(info));
  const hasUpdate = $derived(!!(info && info.hasUpdate));
  const needsOnlyRestart = $derived(!!installed && installed === cleanVersion(info?.latest));
  // This always updates the hub, also on another machine's page.
  const machineName = $derived(machinesStore.machines.length ? currentMachineName('') : '');
  const warnings = $derived(
    [
      stops?.sessions === null && t('version.sessionsUnknown'),
      stops?.sessions?.length && t('version.sessionsStopped', { count: stops.sessions.length }),
      stops?.terminals === null && t('version.terminalsUnknown'),
      stops?.terminals?.length && t('version.terminalsEnded', { count: stops.terminals.length }),
      stops?.jobs > 0 && t('version.jobsMayEnd', { count: stops.jobs }),
      // Without a service nothing starts pi-web again. Left out when that is unknown.
      info?.canRestart === false && t('version.noService'),
      info?.canRestart === undefined && t('version.serviceUnknown'),
    ].filter(Boolean),
  );
  const changelogHtml = $derived(renderChangelog(info?.changelog || ''));

  function applyStatus() {
    document.querySelectorAll('[data-version-status]').forEach((el) => {
      el.textContent = label;
      el.classList.toggle('has-update', hasUpdate);
    });
    document.querySelectorAll('[data-version-row]').forEach((el) => {
      el.classList.toggle('has-update', hasUpdate);
    });
  }

  $effect(() => {
    label;
    hasUpdate;
    tick().then(applyStatus);
  });

  $effect(() => {
    if (!open || !hasUpdate) return;
    stops = undefined;
    readStops().then((read) => (stops = read));
  });

  const fetchInTime = (url, init) =>
    effectiveFetch(url, { ...init, signal: AbortSignal.timeout(STOPS_TIMEOUT_MS) });

  async function readWorkers() {
    try {
      const { workers } = await getJSON(apiUrl('/api/metrics', ''), { fetchImpl: fetchInTime });
      return {
        sessions: workers.filter(({ state }) => state === 'running').map((w) => w.session_id),
        jobs: workers.reduce((sum, worker) => sum + (worker.background_jobs || 0), 0),
      };
    } catch {
      return { sessions: null, jobs: 0 };
    }
  }

  async function readTerminals() {
    try {
      return (await listTerminals({ fetchImpl: fetchInTime })).map(({ id }) => id);
    } catch (err) {
      return err.code === 'off' ? [] : null;
    }
  }

  async function readStops() {
    const [workers, terminals] = await Promise.all([readWorkers(), readTerminals()]);
    return { ...workers, terminals };
  }

  // Reads again what the restart stops, and says what was not in the warning:
  // 'session', 'terminal', 'unknown', or '' if nothing.
  async function unannounced(warnedAbout) {
    // A warning without a list said that it stops whatever there is.
    const kinds = ['sessions', 'terminals'].filter((kind) => warnedAbout[kind]);
    if (!kinds.length) return '';
    stops = await readStops();
    const isNew = (kind) =>
      kinds.includes(kind) && stops[kind]?.some((id) => !warnedAbout[kind].includes(id));
    if (isNew('sessions')) return 'session';
    if (isNew('terminals')) return 'terminal';
    return kinds.some((kind) => !stops[kind]) ? 'unknown' : '';
  }

  async function refresh(force = false) {
    try {
      info = await fetchVersionInfo({ fetchImpl: effectiveFetch, force });
      error = '';
    } catch {
      // Leave current info intact for the row. The modal surfaces check errors.
      if (force) error = t('version.couldNotCheck');
    }
    applyStatus();
    return info;
  }

  // A newer version may be out, or pi-web may have restarted after all.
  async function refreshInstalled() {
    const { current } = info;
    await refresh();
    if (busy || info.current === current) return;
    installed = '';
    setStatus('');
  }

  function openModal() {
    setStatus('');
    if (installed) {
      setStatus(t('machines.updateResult.not_restarted', { version: installed }), 'error');
      refreshInstalled();
    }
    error = '';
    if (!machinesStore.loaded) refreshMachines();
    mobile = isMobileLayout();
    open = true;
    if (!mobile) document.body?.classList.add('version-modal-open');
  }

  function closeModal() {
    if (busy) return;
    open = false;
    document.body?.classList.remove('version-modal-open');
  }

  function setStatus(message, kind = '') {
    status = message;
    statusKind = kind;
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function doManualCheck() {
    checking = true;
    error = '';
    const startedAt = Date.now();
    try {
      await refresh(true);
      const elapsed = Date.now() - startedAt;
      if (elapsed < minCheckMs) await delay(minCheckMs - elapsed);
    } catch {
      error = t('version.couldNotCheck');
    } finally {
      checking = false;
    }
  }

  async function runUpdate() {
    if (busy) return;
    busy = true;
    const warnedAbout = stops;
    const version = cleanVersion(info.latest);
    setStatus(t('version.checking'), 'info');
    try {
      let reason = await unannounced(warnedAbout);
      if (!reason && installed !== version) {
        setStatus(t('version.installing'), 'info');
        const res = await effectiveFetch('/api/update', {
          method: 'POST',
          headers: { Accept: 'application/json' },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        installed = version;
        setStatus(t('version.checking'), 'info');
        // The install can take minutes, so look again at what the restart stops.
        reason = await unannounced(warnedAbout);
      }
      if (reason) {
        // While the list is unknown and nothing is installed, the new warning says it all.
        const messages =
          installed === version
            ? {
                session: 'version.installedSessionStarted',
                terminal: 'version.installedTerminalOpened',
                unknown: 'machines.updateResult.not_restarted',
              }
            : {
                session: 'machines.updateResult.sessions_running',
                terminal: 'version.terminalOpened',
              };
        setStatus(messages[reason] ? t(messages[reason], { version }) : '', 'error');
        busy = false;
        return;
      }
      setStatus(t('version.restarting'), 'info');
      const restart = await effectiveFetch('/api/restart', {
        method: 'POST',
        headers: { Accept: 'application/json' },
      }).catch(() => null); // the restart can cut off its own answer
      if (restart?.status === 409) throw new Error((await restart.json()).error);
      awaitReconnect();
    } catch (err) {
      const reason = err?.message || String(err);
      setStatus(
        installed === version
          ? `${t('machines.updateResult.restart_failed', { version })} ${reason}`
          : t('version.updateFailed', { error: reason }),
        'error',
      );
      busy = false;
    }
  }

  function awaitReconnect() {
    setStatus(t('version.reconnecting'), 'info');
    const startedAt = Date.now();
    const maxWaitMs = 90_000;
    const tickReconnect = async () => {
      if (Date.now() - startedAt > maxWaitMs) {
        setStatus(t('version.serverNotBack'), 'error');
        busy = false;
        return;
      }
      try {
        const res = await effectiveFetch('/api/version', {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        if (res.ok) {
          reloadPage();
          return;
        }
      } catch {}
      setTimeout(tickReconnect, 1500);
    };
    setTimeout(tickReconnect, 2500);
  }

  // The sheet's history entry would outlive the reload, as a back press that does nothing.
  function reloadPage() {
    const reload = () => window.location.reload();
    if (!window.history.state?.__piSheet) {
      reload();
      return;
    }
    window.addEventListener('popstate', reload, { once: true });
    busy = false;
    open = false;
  }

  function handleRowClick(e) {
    const row = e.target?.closest?.('[data-version-row]');
    if (!row || row.dataset.action === 'version') return;
    e.preventDefault();
    openModal();
  }

  onMount(() => {
    const controller = { refresh, openModal, closeModal, applyStatus };
    const unregister = registerVersionController(controller);
    document.addEventListener('click', handleRowClick);
    refresh(false);
    return () => {
      unregister();
      document.removeEventListener('click', handleRowClick);
      document.body?.classList.remove('version-modal-open');
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

{#snippet content()}
  <div class="version-modal-body">
    {#if mobile && info?.current && !info.hasUpdate}
      <p class="version-sheet-current">pi-web {cleanVersion(info.current)}</p>
    {/if}
    {#if !info}
      <p>{t('version.unavailable')}</p>
    {:else if info.isDev}
      <p>{t('version.devBuild')}</p>
      {#if info.latest}<p class="version-modal-notes">
          {t('version.latestPublished', { version: cleanVersion(info.latest) })}
        </p>{/if}
      <p class="version-modal-notes">{t('version.devUpdateDisabled')}</p>
    {:else if info.hasUpdate}
      <p class="version-modal-lead">
        {t('version.updateAvailable')}
        <strong>{cleanVersion(info.current)} → {cleanVersion(info.latest)}</strong>
      </p>
      <div class="version-changelog">{@html changelogHtml}</div>
      {#if info.changelogUrl}
        <p class="version-modal-notes">
          <a href={info.changelogUrl} target="_blank" rel="noreferrer"
            >{t('version.releaseNotes')} {@html icon(ExternalLink, { size: 12 })}</a
          >
        </p>
      {/if}
    {:else}
      <p>{t('version.onLatest')}</p>
      {#if info.checkedAt}<p class="version-modal-notes">
          {t('version.lastChecked', { when: new Date(info.checkedAt).toLocaleString() })}
        </p>{/if}
    {/if}
  </div>
  {#if hasUpdate && !info.isDev}
    <div id="version-update-notice" class="version-update-notice" role="status">
      {#if machineName}
        <p>
          {t(needsOnlyRestart ? 'version.confirmRestart' : 'machines.confirmUpdate', {
            name: machineName,
          })}
        </p>
      {/if}
      {#each warnings as warning (warning)}
        <p class="version-update-warning">
          {@html icon(CircleAlert, { size: 16 })}
          <span>{warning}</span>
        </p>
      {/each}
      <p>{t('machines.confirmBackground')}</p>
    </div>
  {/if}
  <div
    role="status"
    class="version-modal-status"
    class:info={!error && statusKind === 'info'}
    class:error={error || statusKind === 'error'}
    hidden={!status && !error}
  >
    {error || status}
  </div>
  <div class="version-modal-actions">
    {#if info?.hasUpdate && !info?.isDev}
      <button
        type="button"
        class="version-modal-btn primary"
        aria-describedby="version-update-notice"
        disabled={busy || !stops}
        onclick={runUpdate}
        >{t(needsOnlyRestart ? 'version.restart' : 'version.updateRestart')}</button
      >
      <button type="button" class="version-modal-btn ghost" disabled={busy} onclick={closeModal}
        >{t('version.later')}</button
      >
    {:else}
      <button
        type="button"
        class="version-modal-btn ghost"
        class:is-loading={checking}
        disabled={checking || busy}
        onclick={doManualCheck}
        >{checking ? t('version.checking') : t('version.checkForUpdates')}</button
      >
    {/if}
  </div>
{/snippet}

{#if info?.autoUpdateDefault}
  <AutoUpdateDefaultNotice hours={info.autoUpdateDefault} />
{:else}
  <AutoUpdateNotice update={info?.autoUpdate} />
{/if}

{#if mobile}
  <FullScreenSheet
    bind:open
    title={t('common.version')}
    locked={busy}
    backdropClass="version-sheet-backdrop"
    panelClass="version-sheet-panel"
    bodyClass="version-sheet-body"
  >
    {@render content()}
  </FullScreenSheet>
{:else if open}
  <div
    class="version-modal-overlay open"
    role="presentation"
    onclick={(e) => {
      if (e.currentTarget === e.target) closeModal();
    }}
  >
    <div class="version-modal" role="dialog" aria-modal="true" aria-label="pi-web version">
      <div class="version-modal-header">
        <span class="version-modal-title">pi-web</span>
        <span class="version-modal-current">{info?.current ? cleanVersion(info.current) : ''}</span>
        <button
          type="button"
          class="version-modal-close"
          aria-label={t('common.close')}
          onclick={closeModal}>{@html icon(X, { size: 16 })}</button
        >
      </div>
      {@render content()}
    </div>
  </div>
{/if}
