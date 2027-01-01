<script>
  // Work that another computer of the account asks for. Nothing of it runs before a yes
  // here. See docs/architecture/machine-control.md.
  import { onMount } from 'svelte';
  import { createAppEvents } from '../../shared/app-events.js';
  import { t } from '../../shared/i18n.js';
  import { apiUrl } from '../../shared/machine.js';
  import { machinesStore } from '../../shared/machines-store.svelte.js';
  import { showToast } from '../../shared/toast.js';

  // A second tap that was meant for the job before must not agree to this one.
  const SETTLE_MS = 800;

  let { machineId, settleMs = SETTLE_MS, fetchImpl = (...args) => fetch(...args) } = $props();

  let jobs = $state.raw([]);
  let busy = $state(false);
  // Until the next one comes, or the page is opened again.
  let isPutOff = $state(false);
  // The job that can be answered, and the one whose text was read to its end. Ids, so that
  // the next job has neither, also in the moment before it is drawn.
  let settledId = $state('');
  let readId = $state('');

  const job = $derived(isPutOff ? undefined : jobs[0]);
  const jobId = $derived(job?.id);
  const isSettled = $derived(!!job && settledId === jobId);
  const hasReadAll = $derived(!!job && readId === jobId);
  const lines = $derived(job ? job.message.split('\n').length : 0);
  const machineName = $derived(
    machineId && machinesStore.machines?.find((machine) => machine.id === machineId)?.name,
  );
  const title = $derived.by(() => {
    if (!job) return '';
    const key = job.kind === 'message' ? 'control.messageTitle' : 'control.startTitle';
    return machineName
      ? t(key, { computer: job.computer, machine: machineName })
      : t(`${key}Here`, { computer: job.computer });
  });

  let loads = 0;
  async function load() {
    const own = ++loads;
    try {
      const res = await fetchImpl(apiUrl('/api/control/jobs', machineId));
      if (!res.ok) return;
      const answer = await res.json();
      if (own !== loads || !Array.isArray(answer.jobs)) return;
      const known = new Set(jobs.map(({ id }) => id));
      if (answer.jobs.some(({ id }) => !known.has(id))) isPutOff = false;
      jobs = answer.jobs;
    } catch {
      // The next event, or the next connection, tells again.
    }
  }

  onMount(() => {
    const events = createAppEvents({
      event: 'control-jobs',
      machineId,
      onEvent: (payload) => {
        if (payload?.count > 0) load();
        else {
          loads += 1;
          jobs = [];
        }
      },
    });
    events.connect();
    return () => events.cleanup();
  });

  $effect(() => {
    const id = jobId;
    settledId = '';
    const timer = setTimeout(() => (settledId = id), settleMs);
    return () => clearTimeout(timer);
  });

  // Rebuilt for each job, so a text is never taken for read because of the one before.
  function watchEnd(text, id) {
    const look = () => {
      if (text.scrollTop + text.clientHeight >= text.scrollHeight - 4) readId = id;
    };
    readId = '';
    look();
    text.addEventListener('scroll', look);
    return { destroy: () => text.removeEventListener('scroll', look) };
  }

  async function answer(yes) {
    if (busy || !isSettled || (yes && !hasReadAll)) return;
    busy = true;
    const { id } = job;
    try {
      const res = await fetchImpl(apiUrl('/api/control/jobs', machineId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, yes }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || `HTTP ${res.status}`);
      if (result.state === 'failed') throw new Error(result.problem);
      if (yes) showToast(t('control.started'), { id: 'control-job', duration: 2500 });
      loads += 1; // an answer from before this one
      jobs = jobs.filter((other) => other.id !== id);
    } catch (err) {
      showToast(t('control.failed', { error: err.message }), { id: 'control-job', duration: 6000 });
      await load(); // what is so now, also after a lost answer
    } finally {
      busy = false;
    }
  }
</script>

{#if job}
  {#key job.id}
    <section class="control-job" aria-labelledby="control-job-title">
      <h2 id="control-job-title">{title}</h2>
      <dl>
        {#if job.project}
          <dt>{t('control.folder')}</dt>
          <dd><code>{job.project}</code></dd>
        {/if}
        {#if job.sessionName || job.name}
          <dt>{t('control.session')}</dt>
          <dd>{job.sessionName || job.name}</dd>
        {/if}
        {#if job.fromSession}
          <dt>{t('control.fromSession')}</dt>
          <dd>{job.fromSession}</dd>
        {/if}
        {#if job.model}
          <dt>{t('control.model')}</dt>
          <dd>{job.model}</dd>
        {/if}
        {#if job.thinking}
          <dt>{t('control.thinking')}</dt>
          <dd>{job.thinking}</dd>
        {/if}
      </dl>
      {#if job.newFolder}<p>{t('control.newFolder')}</p>{/if}
      <h3 id="control-job-text">
        {t('control.text')}
        {#if lines > 1}<span class="control-job-quiet">{t('control.lines', { count: lines })}</span
          >{/if}
      </h3>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0" aria-labelledby="control-job-text" use:watchEnd={job.id}>{job.message}</pre>
      <p class="control-job-quiet">{t('control.rights')}</p>
      {#if !hasReadAll}<p class="control-job-quiet">{t('control.readAll')}</p>{/if}
      <div class="control-job-actions">
        <button type="button" disabled={busy || !isSettled} onclick={() => answer(false)}
          >{t('control.no')}</button
        >
        <button
          type="button"
          class="control-job-yes"
          disabled={busy || !isSettled || !hasReadAll}
          onclick={() => answer(true)}
          >{job.kind === 'message' ? t('control.yesMessage') : t('control.yes')}</button
        >
        <button type="button" class="control-job-later" onclick={() => (isPutOff = true)}
          >{t('control.later')}</button
        >
        {#if jobs.length > 1}
          <span class="control-job-quiet">{t('control.more', { count: jobs.length - 1 })}</span>
        {/if}
      </div>
    </section>
  {/key}
{/if}
