<script>
  // What the sessions on this computer add up to. Asked for when the page opens and
  // when another period is chosen, never by timer.
  import { pageUrl } from '../shared/machine.js';
  import { viewMachine } from '../shared/view-machine.svelte.js';
  import { handleNavClick } from '../shared/navigation.js';
  import { t } from '../shared/i18n.js';
  import { readRouteCache, writeRouteCache } from '../shared/route-cache.js';
  import {
    FIGURES,
    PERIODS,
    TOKEN_KINDS,
    fetchInsights,
    formatDate,
    formatHour,
    formatWeekday,
    largestRows,
  } from '../index/insights.js';

  const machineId = viewMachine();
  const LIST_ROWS = 6;

  const backHref = typeof window.history.state?.back === 'string' ? window.history.state.back : '/';

  const cached = readRouteCache('insights');
  let days = $state(cached?.days ?? 30);
  let figureId = $state(cached?.figureId ?? 'tokens');
  let data = $state.raw(cached?.data);
  let loading = $state(true);
  let error = $state('');
  // What the pointer or the arrow keys point at; -1 and null are nothing.
  let pointedPeriod = $state(-1);
  let pointedHour = $state.raw(null);

  const figure = $derived(FIGURES.find(({ id }) => id === figureId));
  const valueOf = $derived(figure.valueOf);
  const format = $derived(figure.format);
  const isEmpty = $derived(data?.totals.sessions === 0);

  const values = $derived((data?.periods || []).map(valueOf));
  const highest = $derived(Math.max(...values, 0));
  const shownPeriod = $derived(pointedPeriod >= 0 ? pointedPeriod : values.indexOf(highest));

  const models = $derived(largestRows(data?.models || [], valueOf, LIST_ROWS));
  const projects = $derived(largestRows(data?.projects || [], valueOf, LIST_ROWS));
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

  let latestRequest = 0;
  async function load() {
    const request = ++latestRequest;
    loading = true;
    error = '';
    try {
      const answer = await fetchInsights(days, machineId);
      if (request !== latestRequest) return;
      data = answer;
      writeRouteCache('insights', { days, figureId, data });
    } catch (err) {
      if (request !== latestRequest) return;
      error = err.message || String(err);
    }
    loading = false;
  }
  load();

  function chooseDays(chosen) {
    days = chosen;
    pointedPeriod = -1;
    pointedHour = null;
    load();
  }

  function chooseFigure(id) {
    figureId = id;
    if (data) writeRouteCache('insights', { ...readRouteCache('insights'), figureId });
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

{#snippet bars(title, list, nameOf, hintOf)}
  <section class="insights-section">
    <h2>{title}</h2>
    <ul class="insights-bars">
      {#each list.shown as { row, value } (hintOf(row))}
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
      ><span>←</span> {backHref === '/' ? t('session.back') : t('common.back')}</a
    >
  </div>
  <span class="session-header-title">{t('insights.title')}</span>
  <div class="session-header-right"></div>
</div>

<div class="insights-page" aria-busy={loading}>
  <div class="insights-periods" role="group" aria-label={t('insights.period')}>
    {#each PERIODS as period (period.days)}
      <button
        type="button"
        aria-pressed={days === period.days}
        onclick={() => chooseDays(period.days)}>{t(period.label)}</button
      >
    {/each}
  </div>

  {#if error}
    <p class="insights-error" role="alert">{t('insights.failed', { error })}</p>
  {:else if !data}
    <p class="insights-note" role="status">{t('insights.loading')}</p>
  {/if}

  {#if data && !error}
    <div class="insights-content" class:insights-old={loading}>
      <div class="insights-figures" role="group" aria-label={t('insights.figure')}>
        {#each FIGURES as { id, label, valueOf: totalOf, format: formatTotal } (id)}
          <button type="button" aria-pressed={figureId === id} onclick={() => chooseFigure(id)}>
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
          {@render bars(
            t('insights.projects'),
            projects,
            ({ path }) => folderName(path),
            ({ path }) => path,
          )}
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
                {@const href = pageUrl(`/session?id=${encodeURIComponent(row.id)}`, machineId)}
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
      <p class="insights-note insights-source">{t('insights.source')}</p>
    </div>
  {/if}
</div>
