<script>
  // What the sessions on this computer add up to, or on all the user's machines. Each is
  // asked once per period while the page is open, never by timer.
  import { SvelteMap } from 'svelte/reactivity';
  import { pageUrl } from '../shared/machine.js';
  import { handleNavClick } from '../shared/navigation.js';
  import { t } from '../shared/i18n.js';
  import { isServiceMode } from '../shared/line-events.js';
  import { machineGeneration } from '../shared/machine-generation.svelte.js';
  import { machinesStore, refreshMachines } from '../shared/machines-store.svelte.js';
  import { readRouteCache, writeRouteCache } from '../shared/route-cache.js';
  import { showsAllMachines } from '../index/other-machines.svelte.js';
  import MachineNeeded from '../components/machines/MachineNeeded.svelte';
  import {
    hasSeveralMachines,
    lacksMachine,
    machineEntries,
    machineStatusLabel,
  } from '../components/machines/machine-entries.js';
  import {
    FIGURES,
    PERIODS,
    TOKEN_KINDS,
    addComputers,
    fetchInsights,
    formatDate,
    formatHour,
    formatWeekday,
    largestRows,
  } from '../index/insights.js';

  const LIST_ROWS = 6;
  const PROBLEMS = { machine_offline: 'offline', machine_unauthorized: 'unauthorized' };
  const homeUrl = pageUrl('/', '');

  const backHref =
    typeof window.history.state?.back === 'string' ? window.history.state.back : homeUrl;

  const cached = readRouteCache('insights');
  let days = $state(cached?.days ?? 30);
  let figureId = $state(cached?.figureId ?? 'tokens');
  // Null until the user chooses; then it follows the "All machines" view of the lists.
  let chosenAll = $state(cached?.chosenAll ?? null);
  // What the pointer or the arrow keys point at; -1 and null are nothing.
  let pointedPeriod = $state(-1);
  let pointedHour = $state.raw(null);

  // The website has no sessions of its own.
  const isWebsite = isServiceMode();
  const all = $derived(isWebsite || (hasSeveralMachines() && (chosenAll ?? showsAllMachines())));
  const machines = $derived(
    all ? machineEntries() : [{ id: '', name: t('machines.thisMachine'), status: 'ready' }],
  );

  // { data } or { problem, error } by period and machine. An id that came to mean another
  // computer gets another key.
  const answers = new SvelteMap(cached?.answers);
  const asked = new Set(); // eslint-disable-line svelte/prefer-svelte-reactivity -- never rendered
  const keyOf = (period, { id }) => `${period}/${id}/${machineGeneration(id)}`;
  const isUsable = ({ status }) => ['ready', 'pi_not_ready'].includes(status);

  async function ask(machine) {
    const key = keyOf(days, machine);
    if (asked.has(key)) return;
    asked.add(key);
    try {
      answers.set(key, { data: await fetchInsights(days, machine.id) });
    } catch (err) {
      const problem = err.isOutdated ? 'outdated' : PROBLEMS[err.code] || 'failed';
      answers.set(key, { problem, error: err.message || String(err) });
      // The list may still call it ready, and what it answered before would count.
      if (PROBLEMS[err.code]) refreshMachines();
    }
  }

  $effect(() => {
    machines.filter(isUsable).forEach(ask);
  });
  $effect(() => {
    writeRouteCache('insights', { days, figureId, chosenAll, answers: [...answers] });
  });
  // On a full page load App.svelte is already fetching the list.
  if (machinesStore.loaded) refreshMachines();

  function askAgain() {
    for (const machine of machines) {
      const key = keyOf(days, machine);
      if (!answers.get(key)?.problem) continue;
      answers.delete(key);
      asked.delete(key);
    }
    refreshMachines();
    machines.filter(isUsable).forEach(ask);
  }

  const waiting = $derived(
    machines.filter((m) => (isUsable(m) ? !answers.has(keyOf(days, m)) : !m.status)),
  );
  // A machine that is off now does not count, also when it has answered before: each one
  // is either in the totals or named as missing.
  const answered = (period) =>
    machines.filter((m) => isUsable(m) && answers.get(keyOf(period, m))?.data);
  // The period before stays, paler, until the chosen one has an answer or nobody is left
  // to give one.
  let lastShownDays = cached?.days;
  const shownDays = $derived.by(() => {
    if (answered(days).length || !waiting.length || lastShownDays === undefined) {
      lastShownDays = days;
    }
    return lastShownDays;
  });
  const loading = $derived(shownDays !== days);
  const counted = $derived(
    answered(shownDays).map((m) => ({ ...m, data: answers.get(keyOf(shownDays, m)).data })),
  );
  const data = $derived(
    all
      ? counted.length
        ? addComputers(counted.map((machine) => machine.data))
        : undefined
      : counted[0]?.data,
  );
  const missing = $derived(
    machines.flatMap((machine) => {
      if (!isUsable(machine)) {
        return machine.status ? [{ ...machine, reason: machineStatusLabel(machine.status) }] : [];
      }
      const { problem, error } = answers.get(keyOf(shownDays, machine)) || {};
      if (!problem) return [];
      const reason = problem === 'failed' ? t('insights.noAnswer') : machineStatusLabel(problem);
      return [{ ...machine, reason, error }];
    }),
  );
  const error = $derived(all ? '' : missing[0]?.error || '');

  const figure = $derived(FIGURES.find(({ id }) => id === figureId));
  const valueOf = $derived(figure.valueOf);
  const format = $derived(figure.format);
  const isEmpty = $derived(data?.totals.sessions === 0);

  const values = $derived((data?.periods || []).map(valueOf));
  const highest = $derived(Math.max(...values, 0));
  const shownPeriod = $derived(pointedPeriod >= 0 ? pointedPeriod : values.indexOf(highest));

  const models = $derived(largestRows(data?.models || [], valueOf, LIST_ROWS));
  const projects = $derived(largestRows(data?.projects || [], valueOf, LIST_ROWS));
  // All of them, also one that was not used.
  const computers = $derived({
    shown: counted
      .map((row) => ({ row, value: valueOf(row.data.totals) }))
      .sort((a, b) => b.value - a.value),
    othersCount: 0,
  });
  const sessions = $derived(
    figureId === 'sessions' ? null : largestRows(data?.sessions || [], valueOf, 10),
  );

  const busiest = $derived.by(() => {
    let best = { weekday: 0, hour: 0, value: 0 };
    data?.hours.forEach((hours, weekday) =>
      hours.forEach((value, hour) => {
        if (value > best.value) best = { weekday, hour, value };
      }),
    );
    return best;
  });
  const formatWork = FIGURES.find(({ id }) => id === 'time').format;

  function forgetPointed() {
    pointedPeriod = -1;
    pointedHour = null;
  }

  function chooseDays(chosen) {
    days = chosen;
    forgetPointed();
  }

  function chooseAll(chosen) {
    chosenAll = chosen;
    forgetPointed();
  }

  const periodLabel = (index) => {
    const date = formatDate(data.periods[index].start, data.unit);
    return data.unit === 'week' ? t('insights.weekOf', { date }) : date;
  };

  const hourLabel = ({ weekday, hour }) => `${formatWeekday(weekday)}, ${formatHour(hour)}`;

  function moveInChart(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    pointedPeriod = Math.min(values.length - 1, Math.max(0, shownPeriod + step));
  }

  // A finger leaves with every tap; what it chose stays.
  const leavesWithMouse = (event) => event.pointerType === 'mouse';

  const folderName = (path) => path.split(/[\\/]/).filter(Boolean).pop() || path;
</script>

{#snippet bars(title, list, nameOf, hintOf, keyOfRow = hintOf)}
  <section class="insights-section">
    <h2>{title}</h2>
    <ul class="insights-bars">
      {#each list.shown as { row, value } (keyOfRow(row))}
        <li title={hintOf(row)}>
          <span class="insights-name">{nameOf(row)}</span>
          <span class="insights-value">{format(value)}</span>
          <span class="insights-bar" style:--share={value / list.shown[0].value}></span>
        </li>
      {/each}
      {#if list.othersCount}
        <!-- No bar when sessions are counted: one can be in several rows. -->
        <li class="insights-others">
          <span class="insights-name">{t('insights.others', { count: list.othersCount })}</span>
          {#if figureId !== 'sessions'}
            <span class="insights-value">{format(list.othersValue)}</span>
          {/if}
        </li>
      {/if}
    </ul>
  </section>
{/snippet}

<div class="session-header-bar">
  <div class="session-header-left">
    <a href={backHref} class="session-header-back" onclick={(e) => handleNavClick(e, backHref)}
      ><span>←</span> {backHref === homeUrl ? t('session.back') : t('common.back')}</a
    >
  </div>
  <span class="session-header-title">{t('insights.title')}</span>
  <div class="session-header-right"></div>
</div>

<div class="insights-page" aria-busy={waiting.length > 0}>
  {#if lacksMachine()}
    <MachineNeeded />
  {:else}
    <div class="insights-choices">
      <div class="insights-choice" role="group" aria-label={t('insights.period')}>
        {#each PERIODS as period (period.days)}
          <button
            type="button"
            aria-pressed={days === period.days}
            onclick={() => chooseDays(period.days)}>{t(period.label)}</button
          >
        {/each}
      </div>
      {#if !isWebsite && hasSeveralMachines()}
        <div class="insights-choice" role="group" aria-label={t('machines.choose')}>
          <button type="button" aria-pressed={!all} onclick={() => chooseAll(false)}
            >{machinesStore.self?.name || t('machines.thisMachine')}</button
          >
          <button type="button" aria-pressed={all} onclick={() => chooseAll(true)}
            >{t('machines.all')}</button
          >
        </div>
      {/if}
    </div>

    {#if error}
      <p class="insights-error" role="alert">{t('insights.failed', { error })}</p>
    {:else if !data && waiting.length}
      <p class="insights-note" role="status">{t('insights.loading')}</p>
    {/if}

    {#if all && (missing.length || (data && waiting.length))}
      <div class="insights-missing" role="status">
        {#if missing.length}
          <p>
            <strong>{t('insights.missing')}</strong>
            {#each missing as machine (machine.id)}
              <span>{machine.name} ({machine.reason})</span>
            {/each}
            <button type="button" onclick={askAgain}>{t('machines.retry')}</button>
          </p>
        {/if}
        {#if data && waiting.length}
          <p>{t('insights.waiting', { names: waiting.map(({ name }) => name).join(', ') })}</p>
        {/if}
      </div>
    {/if}
  {/if}

  {#if data && !error}
    <div class="insights-content" class:insights-old={loading}>
      <div class="insights-figures" role="group" aria-label={t('insights.figure')}>
        {#each FIGURES as { id, label, valueOf: totalOf, format: formatTotal } (id)}
          <button type="button" aria-pressed={figureId === id} onclick={() => (figureId = id)}>
            <span class="insights-figure-value">{formatTotal(totalOf(data.totals))}</span>
            <span class="insights-figure-label">{t(label)}</span>
          </button>
        {/each}
      </div>

      {#if isEmpty}
        <p class="insights-note insights-empty">{t('insights.empty')}</p>
      {:else if highest === 0}
        <p class="insights-note insights-empty">
          {t(figureId === 'cost' ? 'insights.noPrice' : 'insights.noFigure')}
        </p>
      {:else}
        <section class="insights-section">
          <p class="insights-readout" aria-live="polite">
            <strong>{format(values[shownPeriod])}</strong>
            {pointedPeriod >= 0
              ? periodLabel(shownPeriod)
              : t('insights.most', { when: periodLabel(shownPeriod) })}
          </p>
          <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
          <div
            class="insights-chart"
            data-testid="insights-chart"
            role="group"
            aria-label={t('insights.chart', { figure: t(figure.label) })}
            tabindex="0"
            onkeydown={moveInChart}
            onpointerleave={(e) => leavesWithMouse(e) && (pointedPeriod = -1)}
          >
            {#each values as value, index (data.periods[index].start)}
              <span
                class="insights-column"
                class:pointed={index === shownPeriod}
                role="presentation"
                onpointerenter={() => (pointedPeriod = index)}
                onpointerdown={() => (pointedPeriod = index)}
              >
                <span style:height="{(value / highest) * 100}%" class:used={value > 0}></span>
              </span>
            {/each}
          </div>
          <div class="insights-axis" aria-hidden="true">
            <span>{formatDate(data.periods[0].start, data.unit)}</span>
            {#if values.length > 1}
              <span>{formatDate(data.periods[values.length - 1].start, data.unit)}</span>
            {/if}
          </div>
          {#if figureId === 'tokens'}
            <dl class="insights-kinds">
              {#each TOKEN_KINDS as kind (kind.id)}
                <div>
                  <dt>{t(kind.label)}</dt>
                  <dd>{kind.format(data.totals[kind.id])}</dd>
                </div>
              {/each}
            </dl>
          {:else}
            <p class="insights-note">{t(`insights.${figureId}Hint`)}</p>
          {/if}
        </section>

        <div class="insights-pair">
          {@render bars(
            t('insights.models'),
            models,
            ({ model }) => model || t('insights.unknownModel'),
            ({ provider, model }) => `${provider}/${model}`,
          )}
          {#if all}
            {@render bars(
              t('insights.machines'),
              computers,
              ({ name }) => name,
              ({ name }) => name,
              ({ id }) => id,
            )}
          {:else}
            {@render bars(
              t('insights.projects'),
              projects,
              ({ path }) => folderName(path),
              ({ path }) => path,
            )}
          {/if}
        </div>
      {/if}

      {#if !isEmpty}
        {#if busiest.value > 0}
          {@const shown = pointedHour || busiest}
          <section class="insights-section">
            <h2>{t('insights.hours')}</h2>
            <p class="insights-readout">
              <strong>{formatWork(shown.value)}</strong>
              {pointedHour ? hourLabel(shown) : t('insights.most', { when: hourLabel(shown) })}
            </p>
            <div
              class="insights-hours"
              data-testid="insights-hours"
              aria-hidden="true"
              onpointerleave={(e) => leavesWithMouse(e) && (pointedHour = null)}
            >
              {#each data.hours as hours, weekday (weekday)}
                <span class="insights-weekday">{formatWeekday(weekday)}</span>
                {#each hours as value, hour (hour)}
                  <span
                    class="insights-hour"
                    role="presentation"
                    class:used={value > 0}
                    style:--share={value / busiest.value}
                    onpointerenter={() => (pointedHour = { weekday, hour, value })}
                    onpointerdown={() => (pointedHour = { weekday, hour, value })}
                  ></span>
                {/each}
              {/each}
              <span></span>
              {#each [0, 6, 12, 18] as hour (hour)}
                <span class="insights-hour-label">{formatHour(hour)}</span>
              {/each}
            </div>
          </section>
        {/if}

        {#if sessions?.shown.length}
          <section class="insights-section">
            <h2>{t('insights.largestSessions')}</h2>
            <ol class="insights-sessions">
              {#each sessions.shown as { row, value } (row.id)}
                {@const href = pageUrl(`/session?id=${encodeURIComponent(row.id)}`, '')}
                <li>
                  {#if row.archived}
                    <span class="insights-name">{row.name}</span>
                  {:else}
                    <a class="insights-name" {href} onclick={(e) => handleNavClick(e, href)}
                      >{row.name}</a
                    >
                  {/if}
                  <span class="insights-value">{format(value)}</span>
                  <span class="insights-where" title={row.project}
                    >{folderName(row.project)}{row.archived
                      ? ` · ${t('sidebar.archived')}`
                      : ''}</span
                  >
                </li>
              {/each}
            </ol>
          </section>
        {/if}
      {/if}
      {#if data.unreadable}
        <p class="insights-note" role="status">
          {t('insights.unreadable', { count: data.unreadable })}
        </p>
      {/if}
      <p class="insights-note insights-source">
        {t(all ? 'insights.sourceAll' : 'insights.source')}
      </p>
    </div>
  {/if}
</div>
