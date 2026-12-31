<script>
  // Every machine's schedules with their editor, the page's own machine first.
  // Shown by /schedules and by Settings. Lists and editor choices are kept per
  // machine id, so a late reply can never land on another machine.
  import { onMount, untrack } from 'svelte';
  import { pageUrl } from '../../shared/machine.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { machinesStore, refreshMachines } from '../../shared/machines-store.svelte.js';
  import { navigate } from '../../shared/navigation.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { t } from '../../shared/i18n.js';
  import FullScreenSheet from '../session/FullScreenSheet.svelte';
  import MachineNeeded from '../machines/MachineNeeded.svelte';
  import MachineLabel from '../machines/MachineLabel.svelte';
  import {
    hasSeveralMachines,
    lacksMachine,
    machineEntries,
    machineStatusLabel,
    viewedMachineName,
  } from '../machines/machine-entries.js';
  import {
    groupModelsByProvider,
    modelDisplayLabel,
    THINKING_LEVELS,
  } from '../../session/chat/chat-selectors.js';
  import {
    icon,
    CalendarClock,
    Clock,
    ExternalLink,
    ListTree,
    Pause,
    Pencil,
    Play,
    Plus,
    Trash2,
  } from '../../shared/icons.js';
  import {
    FREQUENCIES,
    buildCron,
    parseCron,
    describeFrequency,
    guessTimezone,
    defaultFetchSchedules,
    defaultFetchScheduleRuns,
    defaultCreateSchedule,
    defaultUpdateSchedule,
    defaultRunSchedule,
    defaultDeleteSchedule,
    defaultFetchModels,
    defaultFetchRecent,
  } from '../../index/schedules.js';
  import { createAppEvents } from '../../shared/app-events.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { readRouteCache, writeRouteCache } from '../../shared/route-cache.js';

  // /schedules has its own New buttons in the page header.
  let { showNew = true, onAddMachine = undefined } = $props();

  const REFRESH_MS = 30_000;
  const ownId = viewMachine();
  // The website's own pages belong to no machine, so nothing may be asked of one.
  const hasOwn = !!ownId || !isServiceMode();

  // A revisit renders the previous visit's lists at once, then refreshes them.
  const cached = readRouteCache('schedules');
  // Machine id → { schedules, loaded, error }
  let lists = $state(cached?.lists || {});
  // Machine id → { models, recent }, for the editor
  let choices = $state(cached?.choices || {});

  const several = $derived(hasSeveralMachines());
  const machines = $derived.by(() => {
    const entries = machineEntries();
    if (!hasOwn) return entries;
    const own = entries.find(({ current }) => current) || {
      id: ownId,
      name: viewedMachineName(),
      status: '',
      current: true,
    };
    return [own, ...entries.filter(({ current }) => !current)];
  });
  const isUsable = ({ current, status }) =>
    current || status === 'ready' || status === 'pi_not_ready';
  // A string, so that it only changes when the machines in it do.
  const usableOthers = $derived(
    JSON.stringify(machines.filter((m) => !m.current && isUsable(m)).map(({ id }) => id)),
  );

  let editorOpen = $state(false);
  let editingId = $state('');
  let saving = $state(false);
  let formError = $state('');

  let modelFilter = $state('');
  let modelPickerOpen = $state(false);
  let projectPickerOpen = $state(false);

  // `${machineId}/${scheduleId}`: two machines can have the same schedule id.
  const keyOf = (machineId, schedule) => `${machineId}/${schedule.id}`;
  let expandedKey = $state('');
  // By the same key: the action a card is busy with, and why its last one failed.
  let busy = $state({});
  let cardErrors = $state({});
  let runs = $state([]);
  let runsLoading = $state(false);

  const blankForm = () => ({
    // '' on the website with several machines: the user has to choose.
    machineId: hasOwn || machines.length !== 1 ? ownId : machines[0].id,
    name: '',
    instructions: '',
    modelProvider: '',
    modelId: '',
    modelLabel: '',
    thinkingLevel: '',
    projectPath: '',
    frequency: 'daily',
    minute: 0,
    hour: 9,
    weekday: 1,
    customCron: '',
    timezone: guessTimezone(),
    enabled: true,
  });
  let form = $state(blankForm());
  const mustChoose = $derived(!hasOwn && !form.machineId);
  const models = $derived(choices[form.machineId]?.models);
  const recent = $derived(choices[form.machineId]?.recent || []);

  const filteredProviders = $derived.by(() => {
    const byProvider = groupModelsByProvider(models || [], modelFilter);
    return Object.keys(byProvider)
      .sort()
      .map((provider) => ({ provider, models: byProvider[provider] }));
  });

  const filteredRecent = $derived.by(() => {
    const paths = [];
    for (const loc of recent) {
      const path = (loc && loc.path) || loc;
      if (typeof path === 'string' && path && !paths.includes(path)) {
        paths.push(path);
      }
    }
    const q = (form.projectPath || '').trim().toLowerCase();
    if (!q) return paths;
    return paths.filter((p) => p.toLowerCase().includes(q));
  });

  const showTime = $derived(['daily', 'weekdays', 'weekly'].includes(form.frequency));
  const timeValue = $derived(
    `${String(form.hour).padStart(2, '0')}:${String(form.minute).padStart(2, '0')}`,
  );

  let mounted = true;
  let lastRequest = 0;
  const shownRequest = {};

  async function load(machineId) {
    const request = ++lastRequest;
    lists[machineId] ??= { schedules: [], loaded: false, error: '' };
    let result;
    try {
      const data = await defaultFetchSchedules(machineId);
      result = {
        schedules: Array.isArray(data.schedules) ? data.schedules : [],
        loaded: true,
        error: '',
      };
    } catch (err) {
      const error =
        err.name === 'TimeoutError' ? machineStatusLabel('offline') : err.message || String(err);
      result = { error };
    }
    // A newer request may have answered first.
    if (request < shownRequest[machineId]) return;
    shownRequest[machineId] = request;
    Object.assign(lists[machineId], result);
  }

  function loadChoices(machineId) {
    const set = (key, value) => (choices[machineId] = { ...choices[machineId], [key]: value });
    defaultFetchModels(machineId)
      .then((data) => set('models', Array.isArray(data.models) ? data.models : []))
      .catch(() => set('models', choices[machineId]?.models || []));
    defaultFetchRecent(machineId)
      .then((data) => set('recent', Array.isArray(data.locations) ? data.locations : []))
      .catch(() => {});
  }

  function loadOthers() {
    for (const id of JSON.parse(usableOthers)) load(id);
  }

  // Loads the other machines, and again when one of them becomes usable.
  $effect(() => {
    void usableOthers;
    untrack(loadOthers);
  });

  onMount(() => {
    if (hasOwn) {
      load(ownId);
      loadChoices(ownId);
    }
    // On a full page load App.svelte is already fetching the list.
    if (machinesStore.loaded) refreshMachines();

    const events = createAppEvents({
      event: 'schedules',
      machineId: ownId,
      onEvent: () => load(ownId),
    });
    if (hasOwn) events.connect();
    // The other machines have no event stream here.
    const refreshOthers = () => {
      if (document.hidden || !(several || !hasOwn || machinesStore.error)) return;
      refreshMachines();
      loadOthers();
    };
    // On the website: only when the page is shown again, never by timer.
    const timer = isServiceMode() ? null : setInterval(refreshOthers, REFRESH_MS);
    document.addEventListener('visibilitychange', refreshOthers);
    return () => {
      mounted = false;
      events.cleanup();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshOthers);
      writeRouteCache('schedules', $state.snapshot({ lists, choices }));
    };
  });

  export function openCreate() {
    editingId = '';
    form = blankForm();
    if (!hasOwn && form.machineId) loadChoices(form.machineId);
    formError = '';
    modelFilter = '';
    modelPickerOpen = false;
    projectPickerOpen = false;
    editorOpen = true;
  }

  function chooseMachine(machineId) {
    form.machineId = machineId;
    form.projectPath = '';
    clearModel();
    modelFilter = '';
    if (machineId !== ownId) loadChoices(machineId);
  }

  function openEdit(machineId, schedule) {
    editingId = schedule.id;
    const parsed = parseCron(schedule.cronExpr);
    if (machineId !== ownId) loadChoices(machineId);
    form = {
      machineId,
      name: schedule.name || '',
      instructions: schedule.instructions || '',
      modelProvider: schedule.modelProvider || '',
      modelId: schedule.modelId || '',
      modelLabel: schedule.modelId
        ? modelDisplayLabel({ provider: schedule.modelProvider, id: schedule.modelId })
        : '',
      thinkingLevel: schedule.thinkingLevel || '',
      projectPath: schedule.projectPath || '',
      frequency: parsed.frequency,
      minute: parsed.minute,
      hour: parsed.hour,
      weekday: parsed.weekday,
      customCron: parsed.frequency === 'custom' ? schedule.cronExpr || '' : '',
      timezone: schedule.timezone || guessTimezone(),
      enabled: schedule.enabled,
    };
    formError = '';
    modelFilter = '';
    modelPickerOpen = false;
    projectPickerOpen = false;
    editorOpen = true;
  }

  function closeEditor() {
    editorOpen = false;
    editingId = '';
  }

  function onTimeInput(event) {
    const value = event.target.value || '';
    const [h, m] = value.split(':');
    const hour = Number.parseInt(h, 10);
    const minute = Number.parseInt(m, 10);
    if (Number.isFinite(hour)) form.hour = hour;
    if (Number.isFinite(minute)) form.minute = minute;
  }

  function selectModel(provider, model) {
    const id = model.id || model.modelId || '';
    form.modelProvider = provider;
    form.modelId = id;
    form.modelLabel = modelDisplayLabel(model, id);
    modelPickerOpen = false;
  }

  function clearModel() {
    form.modelProvider = '';
    form.modelId = '';
    form.modelLabel = '';
    modelPickerOpen = false;
  }

  function selectProject(path) {
    form.projectPath = path;
    projectPickerOpen = false;
  }

  function cronForForm() {
    if (form.frequency === 'manual') return '';
    if (form.frequency === 'custom') return form.customCron.trim();
    return buildCron(form);
  }

  async function save() {
    formError = '';
    if (mustChoose) {
      formError = t('service.chooseMachine');
      return;
    }
    if (!form.name.trim()) {
      formError = t('schedules.errNameRequired');
      return;
    }
    if (!form.instructions.trim()) {
      formError = t('schedules.errInstructionsRequired');
      return;
    }
    if (form.frequency === 'custom' && !form.customCron.trim()) {
      formError = t('schedules.errCronRequired');
      return;
    }
    const payload = {
      name: form.name.trim(),
      instructions: form.instructions,
      modelProvider: form.modelProvider,
      modelId: form.modelId,
      thinkingLevel: form.thinkingLevel,
      projectPath: form.projectPath.trim(),
      cronExpr: cronForForm(),
      timezone: form.frequency === 'manual' ? '' : form.timezone.trim(),
      enabled: form.enabled,
    };
    const savedForm = form;
    const { machineId } = form;
    saving = true;
    try {
      if (editingId) {
        await defaultUpdateSchedule(editingId, payload, machineId);
      } else {
        await defaultCreateSchedule(payload, machineId);
      }
      // The editor may show another schedule by now.
      if (form === savedForm) closeEditor();
      await load(machineId);
    } catch (err) {
      if (form === savedForm) formError = err.message || String(err);
    } finally {
      saving = false;
    }
  }

  // One action per card at a time, so that impatient clicks do not repeat it.
  // A request that resolves to 'leaving' has opened another page: this one stays
  // on screen for a moment, so its card stays busy.
  async function act(machineId, schedule, action, request) {
    const key = keyOf(machineId, schedule);
    if (busy[key]) return;
    busy[key] = action;
    delete cardErrors[key];
    try {
      if ((await request()) === 'leaving') return;
    } catch (err) {
      cardErrors[key] = err.message || String(err);
    }
    delete busy[key];
  }

  function toggleEnabled(machineId, schedule) {
    return act(machineId, schedule, 'toggle', async () => {
      await defaultUpdateSchedule(
        schedule.id,
        {
          name: schedule.name,
          instructions: schedule.instructions,
          modelProvider: schedule.modelProvider,
          modelId: schedule.modelId,
          thinkingLevel: schedule.thinkingLevel,
          projectPath: schedule.projectPath,
          cronExpr: schedule.cronExpr,
          timezone: schedule.timezone,
          enabled: !schedule.enabled,
        },
        machineId,
      );
      await load(machineId);
    });
  }

  function openSession(machineId, sessionId) {
    navigate(pageUrl('/session?id=' + encodeURIComponent(sessionId), machineId));
  }

  function runNow(machineId, schedule) {
    return act(machineId, schedule, 'run', async () => {
      const data = await defaultRunSchedule(schedule.id, machineId);
      if (!mounted) return;
      if (data && data.sessionId) {
        openSession(machineId, data.sessionId);
        return 'leaving';
      }
      await load(machineId);
    });
  }

  async function remove(machine, schedule) {
    if (busy[keyOf(machine.id, schedule)]) return;
    const message = t('schedules.confirmDeleteMessage');
    const confirmed = await confirmDialog({
      title: t('schedules.confirmDelete', { name: schedule.name }),
      message: several
        ? `${t('machines.confirmDeleteOn', { name: machine.name })} ${message}`
        : message,
      confirmLabel: t('common.delete'),
      danger: true,
    });
    if (!confirmed) return;
    await act(machine.id, schedule, 'delete', async () => {
      await defaultDeleteSchedule(schedule.id, { machineId: machine.id });
      if (expandedKey === keyOf(machine.id, schedule)) expandedKey = '';
      await load(machine.id);
    });
  }

  async function toggleRuns(machineId, schedule) {
    const key = keyOf(machineId, schedule);
    if (expandedKey === key) {
      expandedKey = '';
      return;
    }
    expandedKey = key;
    runs = [];
    runsLoading = true;
    delete cardErrors[key];
    try {
      const data = await defaultFetchScheduleRuns(schedule.id, machineId);
      if (expandedKey === key) runs = Array.isArray(data.runs) ? data.runs : [];
    } catch (err) {
      cardErrors[key] = err.message || String(err);
    } finally {
      if (expandedKey === key) runsLoading = false;
    }
  }

  function fmtTime(value) {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString();
  }

  function freqLabel(schedule) {
    return describeFrequency(schedule, t);
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->

{#snippet machineSchedules(machine, list)}
  {#if list?.error}
    <p class="sched-error" role="alert">{list.error}</p>
  {/if}

  {#if !list?.loaded && !list?.error}
    <p class="sched-muted">{t('schedules.loading')}</p>
  {:else if list.schedules.length > 0}
    <ul class="schedule-list">
      {#each list.schedules as schedule (schedule.id)}
        {@const action = busy[keyOf(machine.id, schedule)]}
        {@const cardError = cardErrors[keyOf(machine.id, schedule)]}
        <li
          class="schedule-card"
          class:disabled={!schedule.enabled}
          data-testid="schedule-card"
          data-schedule-id={schedule.id}
        >
          <div class="schedule-card-head">
            <div class="schedule-title-row">
              <span class="schedule-name" data-testid="schedule-card-name">{schedule.name}</span>
              <span class="schedule-pill" data-state={schedule.enabled ? 'active' : 'paused'}>
                {schedule.enabled ? t('schedules.active') : t('schedules.paused')}
              </span>
            </div>
            <div class="schedule-meta">
              <span class="schedule-cadence">
                <span class="sched-ico" aria-hidden="true">{@html icon(Clock, { size: 13 })}</span>
                {freqLabel(schedule)}
                {#if schedule.cronExpr && schedule.timezone}
                  <span class="schedule-tz" data-testid="schedule-tz">· {schedule.timezone}</span>
                {/if}
              </span>
              {#if schedule.nextRunAt}
                <span class="schedule-tag"
                  >{t('schedules.next')}: {fmtTime(schedule.nextRunAt)}</span
                >
              {/if}
              {#if schedule.lastRunAt}
                <span class="schedule-tag"
                  >{t('schedules.last')}: {fmtTime(schedule.lastRunAt)}</span
                >
              {/if}
            </div>
            {#if schedule.projectPath}
              <div class="schedule-path">{schedule.projectPath}</div>
            {/if}
          </div>

          <div class="schedule-actions">
            <button
              type="button"
              class="sched-btn sched-btn-accent"
              data-testid="schedule-run"
              aria-disabled={!!action}
              aria-busy={action === 'run'}
              onclick={() => runNow(machine.id, schedule)}
            >
              <span class="sched-ico" aria-hidden="true">{@html icon(Play, { size: 14 })}</span>
              <span>{action === 'run' ? t('schedules.starting') : t('schedules.runNow')}</span>
            </button>
            <button
              type="button"
              class="sched-btn"
              data-testid="schedule-toggle"
              aria-disabled={!!action}
              aria-busy={action === 'toggle'}
              onclick={() => toggleEnabled(machine.id, schedule)}
            >
              <span class="sched-ico" aria-hidden="true"
                >{@html icon(schedule.enabled ? Pause : Play, { size: 14 })}</span
              >
              <span
                >{action === 'toggle'
                  ? t('schedules.saving')
                  : schedule.enabled
                    ? t('schedules.pause')
                    : t('schedules.resume')}</span
              >
            </button>
            <button
              type="button"
              class="sched-btn"
              data-testid="schedule-edit"
              onclick={() => openEdit(machine.id, schedule)}
            >
              <span class="sched-ico" aria-hidden="true">{@html icon(Pencil, { size: 14 })}</span>
              <span>{t('schedules.edit')}</span>
            </button>
            <button
              type="button"
              class="sched-btn"
              class:active={expandedKey === keyOf(machine.id, schedule)}
              data-testid="schedule-runs"
              onclick={() => toggleRuns(machine.id, schedule)}
            >
              <span class="sched-ico" aria-hidden="true">{@html icon(ListTree, { size: 14 })}</span>
              <span>{t('schedules.runs')}</span>
            </button>
            <button
              type="button"
              class="sched-btn sched-btn-danger"
              data-testid="schedule-delete"
              aria-disabled={!!action}
              aria-busy={action === 'delete'}
              onclick={() => remove(machine, schedule)}
            >
              <span class="sched-ico" aria-hidden="true">{@html icon(Trash2, { size: 14 })}</span>
              <span>{action === 'delete' ? t('schedules.deleting') : t('schedules.delete')}</span>
            </button>
          </div>

          {#if cardError}
            <p class="sched-error" role="alert">{cardError}</p>
          {/if}

          {#if expandedKey === keyOf(machine.id, schedule)}
            <div class="run-log">
              {#if runsLoading}
                <p class="sched-muted">{t('schedules.loading')}</p>
              {:else if runs.length === 0}
                <p class="sched-muted">{t('schedules.noRuns')}</p>
              {:else}
                <ul data-testid="run-log">
                  {#each runs as run (run.id)}
                    <li class="run-row" data-testid="run-row">
                      <span class="run-time">{fmtTime(run.firedAt)}</span>
                      {#if run.status === 'error'}
                        <span class="run-status error">{t('schedules.runError')}: {run.error}</span>
                      {:else if run.sessionId}
                        <button
                          type="button"
                          class="sched-link"
                          data-testid="run-open"
                          onclick={() => openSession(machine.id, run.sessionId)}
                        >
                          <span class="sched-ico" aria-hidden="true"
                            >{@html icon(ExternalLink, { size: 13 })}</span
                          >
                          {t('schedules.openSession')}
                        </button>
                      {:else}
                        <span class="sched-muted">{t('schedules.runStarted')}</span>
                      {/if}
                    </li>
                  {/each}
                </ul>
              {/if}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {:else if !several}
    <div class="sched-empty">
      <span class="sched-empty-icon" aria-hidden="true"
        >{@html icon(CalendarClock, { size: 32 })}</span
      >
      <p class="sched-empty-title">{t('schedules.emptyTitle')}</p>
      <p class="sched-muted">{t('schedules.emptyHint')}</p>
      <button type="button" class="sched-btn sched-btn-primary" onclick={openCreate}>
        <span class="sched-ico" aria-hidden="true">{@html icon(Plus, { size: 15 })}</span>
        <span>{t('schedules.new')}</span>
      </button>
    </div>
  {:else if list.loaded}
    <p class="sched-muted">{t('schedules.emptyTitle')}</p>
  {/if}
{/snippet}

<div class="schedules-panel" data-schedules-panel>
  {#if lacksMachine()}
    <MachineNeeded onAdd={onAddMachine} />
  {:else if showNew}
    <div class="schedules-panel-actions">
      <button
        type="button"
        class="sched-btn sched-btn-primary"
        data-testid="schedule-new"
        onclick={openCreate}
      >
        <span class="sched-ico" aria-hidden="true">{@html icon(Plus, { size: 15 })}</span>
        <span>{t('schedules.new')}</span>
      </button>
    </div>
  {/if}

  {#each machines as machine (machine.id)}
    <section class="schedule-machine" data-schedule-machine={machine.id}>
      {#if several || !isUsable(machine)}
        <h2 class="schedule-machine-heading">
          <MachineLabel name={machine.name} status={machine.status} />
        </h2>
      {/if}
      {#if isUsable(machine)}
        {@render machineSchedules(machine, lists[machine.id])}
      {/if}
    </section>
  {/each}
</div>

<FullScreenSheet
  bind:open={editorOpen}
  title={editingId ? t('schedules.editTitle') : t('schedules.new')}
  panelClass="schedule-editor-panel"
  bodyClass="schedule-editor"
  onClose={() => (editingId = '')}
>
  {#if several || mustChoose}
    <label class="field">
      <span>{t('machines.choose')}</span>
      <select
        data-testid="schedule-machine"
        value={form.machineId}
        disabled={!!editingId || saving}
        onchange={(e) => chooseMachine(e.currentTarget.value)}
      >
        {#if mustChoose}
          <option value="" disabled>{t('service.chooseMachine')}</option>
        {/if}
        {#each machines as machine (machine.id)}
          <option value={machine.id} disabled={!isUsable(machine)}>
            {machine.name}{isUsable(machine) ? '' : ` (${machineStatusLabel(machine.status)})`}
          </option>
        {/each}
      </select>
    </label>
  {/if}

  <label class="field">
    <span>{t('schedules.fieldName')}</span>
    <input
      type="text"
      data-testid="schedule-name"
      bind:value={form.name}
      placeholder={t('schedules.namePlaceholder')}
    />
  </label>

  <label class="field">
    <span>{t('schedules.fieldInstructions')}</span>
    <textarea
      rows="4"
      data-testid="schedule-instructions"
      bind:value={form.instructions}
      placeholder={t('schedules.instructionsPlaceholder')}
    ></textarea>
  </label>

  <div class="field">
    <span>{t('schedules.fieldProject')}</span>
    <input
      type="text"
      data-testid="schedule-project"
      bind:value={form.projectPath}
      placeholder={t('schedules.projectPlaceholder')}
      autocomplete="off"
      onfocus={() => (projectPickerOpen = true)}
      onblur={() => (projectPickerOpen = false)}
    />
    {#if projectPickerOpen && filteredRecent.length > 0}
      <div class="model-popup project-popup">
        <div class="model-list">
          {#each filteredRecent as path (path)}
            <button
              type="button"
              class="model-item project-item"
              onpointerdown={(e) => {
                e.preventDefault();
                selectProject(path);
              }}
            >
              {path}
            </button>
          {/each}
        </div>
      </div>
    {/if}
  </div>

  <div class="field">
    <span>{t('schedules.fieldModel')}</span>
    <div class="model-select">
      <button
        type="button"
        class="model-trigger"
        disabled={mustChoose}
        onclick={() => (modelPickerOpen = !modelPickerOpen)}
      >
        {form.modelLabel || t('schedules.modelDefault')}
      </button>
      {#if form.modelId}
        <button type="button" class="sched-btn" onclick={clearModel}
          >{t('schedules.modelClear')}</button
        >
      {/if}
    </div>
    {#if modelPickerOpen}
      <div class="model-popup">
        <input
          type="text"
          class="model-search"
          bind:value={modelFilter}
          placeholder={t('schedules.modelSearch')}
        />
        <div class="model-list">
          {#if !models}
            <div class="sched-muted">{t('schedules.loading')}</div>
          {:else if filteredProviders.length === 0}
            <div class="sched-muted">{t('schedules.modelNone')}</div>
          {:else}
            {#each filteredProviders as group (group.provider)}
              <div class="model-provider">{group.provider}</div>
              {#each group.models as model (model.id || model.modelId)}
                <button
                  type="button"
                  class="model-item"
                  onclick={() => selectModel(group.provider, model)}
                >
                  {model.name || model.id || model.modelId}
                </button>
              {/each}
            {/each}
          {/if}
        </div>
      </div>
    {/if}
  </div>

  <label class="field">
    <span>{t('schedules.fieldThinking')}</span>
    <select bind:value={form.thinkingLevel}>
      <option value="">{t('schedules.thinkingDefault')}</option>
      {#each THINKING_LEVELS as level (level)}
        <option value={level}>{level}</option>
      {/each}
    </select>
  </label>

  <label class="field">
    <span>{t('schedules.fieldFrequency')}</span>
    <select data-testid="schedule-frequency" bind:value={form.frequency}>
      {#each FREQUENCIES as freq (freq)}
        <option value={freq}>{t('schedules.freq_' + freq)}</option>
      {/each}
    </select>
  </label>

  <div class="field-row">
    {#if form.frequency === 'hourly'}
      <label class="field">
        <span>{t('schedules.fieldMinute')}</span>
        <input type="number" min="0" max="59" bind:value={form.minute} />
      </label>
    {/if}

    {#if showTime}
      <label class="field">
        <span>{t('schedules.fieldTime')}</span>
        <input type="time" value={timeValue} oninput={onTimeInput} />
      </label>
    {/if}

    {#if form.frequency === 'weekly'}
      <label class="field">
        <span>{t('schedules.fieldWeekday')}</span>
        <select bind:value={form.weekday}>
          {#each [0, 1, 2, 3, 4, 5, 6] as d (d)}
            <option value={d}>{t('schedules.weekday' + d)}</option>
          {/each}
        </select>
      </label>
    {/if}
  </div>

  {#if form.frequency === 'custom'}
    <label class="field">
      <span>{t('schedules.fieldCron')}</span>
      <input
        type="text"
        data-testid="schedule-cron"
        bind:value={form.customCron}
        placeholder="0 9 * * 1-5"
      />
      <small class="sched-muted">{t('schedules.cronHint')}</small>
    </label>
  {/if}

  {#if form.frequency !== 'manual'}
    <label class="field">
      <span>{t('schedules.fieldTimezone')}</span>
      <input type="text" bind:value={form.timezone} placeholder="UTC" />
    </label>
  {/if}

  <label class="field checkbox">
    <input type="checkbox" bind:checked={form.enabled} />
    <span>{t('schedules.fieldEnabled')}</span>
  </label>

  {#if formError}
    <p class="sched-error" role="alert">{formError}</p>
  {/if}

  <div class="schedule-editor-actions">
    <button type="button" class="sched-btn" data-testid="schedule-cancel" onclick={closeEditor}
      >{t('common.cancel')}</button
    >
    <button
      type="button"
      class="sched-btn sched-btn-primary"
      data-testid="schedule-save"
      onclick={save}
      disabled={saving}
    >
      {saving ? t('schedules.saving') : t('common.save')}
    </button>
  </div>
</FullScreenSheet>
