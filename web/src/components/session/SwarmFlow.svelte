<script>
  // The swarm of a lead as a picture, in the place of its chat: the user, the lead, and a
  // column for each session that it started. Loaded only when it is opened.
  import { onDestroy, onMount, tick, untrack } from 'svelte';
  import {
    icon,
    Circle,
    CircleAlert,
    CircleCheck,
    CircleX,
    Hourglass,
    Loader,
    Pause,
    Play,
    Square,
    UserRound,
    WifiOff,
  } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { getJSON } from '../../shared/api.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { apiUrl, pageUrl } from '../../shared/machine.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import { shownSessionName } from '../../index/sessions.js';
  import { changeSwarm } from '../../session/sidebar-actions.svelte.js';
  import { toggleFlow } from '../../session/swarm-flow.svelte.js';
  import { isOnWebsite, keyOfNode, splitDone, swarmTree } from '../../session/swarm-tree.js';
  import { viewedMachineName } from '../machines/machine-entries.js';
  import SwarmQuestions from './SwarmQuestions.svelte';
  import SystemUsage from './SystemUsage.svelte';

  let { sessionId, machineId } = $props();

  // It asks when something in the swarm has changed, at most this often. On the website
  // each question costs live time.
  const interval = isServiceMode() ? 15_000 : 2000;

  const STATES = {
    needs: { icon: CircleAlert, label: 'swarm.stateNeeds' },
    working: { icon: Loader, label: 'swarm.stateWorking' },
    waits: { icon: Hourglass, label: 'swarm.stateWaits' },
    held: { icon: Hourglass, label: 'swarm.stateHeld' },
    paused: { icon: Pause, label: 'swarm.paused' },
    failed: { icon: CircleX, label: 'swarm.stateFailed' },
    stopped: { icon: Square, label: 'swarm.stateStopped' },
    done: { icon: CircleCheck, label: 'swarm.stateDone' },
    idle: { icon: Circle, label: 'swarm.stateIdle' },
    offline: { icon: WifiOff, label: 'swarm.stateOffline' },
  };

  let newest = $state.raw(null); // { answer, askedAt }
  const swarm = $derived(newest?.answer);
  let error = $state('');
  let timer = null;
  let askedAt = 0;
  let isLoading = false;
  let isStale = false;
  let isGone = false;
  let canvas = $state(null);
  // What the cards for the user took stays free after he answered, as long as the picture
  // is open: nothing below them moves up under his next click.
  let cardsHeight = $state(0);
  let tallest = 0;
  const keptHeight = $derived.by(() => {
    if (cardsHeight > tallest) tallest = cardsHeight;
    return tallest;
  });

  const sessions = $derived(machineSessions(machineId));
  const changes = $derived(
    [sessionId, ...sessions.index.startedFrom(sessionId)]
      .map((id) => {
        const { lastActivity, name, held, paused } = sessions.index.session(id) || {};
        return [id, sessions.running.has(id), lastActivity, name, held, paused];
      })
      .join(),
  );
  // beta.64 has swarms, but does not say how a session ended: all would look done.
  const isTooOld = $derived(!!swarm && !swarm.tellsEnds);
  const tree = $derived(swarmTree((!isTooOld && swarm) || {}));
  const counts = $derived(
    Object.keys(STATES)
      .map((state) => [state, tree.nodes.filter((node) => node.state === state).length])
      .filter(([, count]) => count > 0),
  );
  const isAtWork = $derived(
    tree.nodes.some(({ state }) => ['working', 'held', 'waits'].includes(state)),
  );
  const nameOf = ({ name, id }) => shownSessionName(name, id);
  const leadRow = $derived({ id: sessionId, name: tree.lead?.session.name || '' });

  // The machines of another computer cannot be reached through it: its card leads nowhere.
  function hrefOf(session) {
    if (isOnWebsite(session) || (session.machine && machineId)) return undefined;
    const path = `/session?id=${encodeURIComponent(session.id)}`;
    return pageUrl(path, session.machine || machineId);
  }

  const WHY_OFFLINE = {
    control_off: 'swarm.stateSwitchedOff',
    control_too_old: 'swarm.stateTooOld',
  };
  const labelOf = (session, state) =>
    t((state === 'offline' && WHY_OFFLINE[session.why]) || STATES[state].label);

  // Nothing tells when a session on another machine starts or ends. Not on the website,
  // where looking again and again costs live time.
  const AWAY_MS = 15_000;
  $effect(() => {
    if (isServiceMode() || !swarm?.sessions?.some(({ machine }) => machine)) return;
    const look = setInterval(() => !document.hidden && load(), AWAY_MS);
    return () => clearInterval(look);
  });

  async function load() {
    clearTimeout(timer);
    timer = null;
    // One at a time: with a slow machine the next would overtake each answer.
    if (isLoading) {
      isStale = true;
      return;
    }
    isLoading = true;
    askedAt = Date.now();
    const startedAt = performance.now();
    const isFirst = !swarm;
    try {
      const answer = await getJSON(
        apiUrl(`/api/swarm?id=${encodeURIComponent(sessionId)}`, machineId),
      );
      if (isGone) return;
      newest = { answer, askedAt: startedAt };
      error = '';
    } catch (err) {
      if (!isGone) error = err.message;
    } finally {
      isLoading = false;
    }
    if (isGone) return;
    if (isStale) {
      isStale = false;
      loadSoon();
    }
    if (!isFirst || !swarm) return;
    // The lead is in the middle of a picture that can be wider than the window.
    await tick();
    if (canvas) canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2;
  }

  function loadSoon() {
    // A hidden page asks when it is seen again.
    if (timer || document.hidden) return;
    timer = setTimeout(load, Math.max(100, askedAt + interval - Date.now()));
  }

  $effect(() => {
    void changes;
    untrack(loadSoon);
  });
  onMount(() => {
    const onSeen = () => !document.hidden && load();
    const onNews = () => load();
    document.addEventListener('visibilitychange', onSeen);
    window.addEventListener('pi-swarm-news', onNews);
    window.addEventListener('pi-swarm-look', onNews);
    return () => {
      document.removeEventListener('visibilitychange', onSeen);
      window.removeEventListener('pi-swarm-news', onNews);
      window.removeEventListener('pi-swarm-look', onNews);
    };
  });
  onDestroy(() => {
    isGone = true;
    clearTimeout(timer);
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#snippet mark(state)}
  <span class="swarm-mark swarm-mark--{state}" aria-hidden="true"
    >{@html icon(STATES[state].icon, { size: 14 })}</span
  >
{/snippet}

{#snippet card({ session, state }, isLead = false)}
  {@const href = hrefOf(session)}
  <a
    class="swarm-node swarm-node--{state}"
    class:swarm-node--lead={isLead}
    {href}
    onclick={(event) => {
      if (!isLead) return href && handleNavClick(event, href);
      event.preventDefault();
      toggleFlow(machineId, sessionId); // its chat is behind this
    }}
  >
    <span class="swarm-node-name">{@render mark(state)}<span>{nameOf(session)}</span></span>
    <span class="swarm-node-about"
      >{[labelOf(session, state), session.machineName, session.model]
        .filter(Boolean)
        .join(' · ')}</span
    >
    {#if session.now}<span class="swarm-node-now" title={session.now}>{session.now}</span>{/if}
  </a>
{/snippet}

{#snippet stack(started)}
  {@const { shown, done } = splitDone(started)}
  {#if started.length > 0}
    <ul class="swarm-stack">
      {#each shown as node (keyOfNode(node))}
        <li class:swarm-asks={node.asks}>{@render card(node)}{@render stack(node.started)}</li>
      {/each}
      {#if done.length > 0}<li>{@render doneList(done)}</li>{/if}
    </ul>
  {/if}
{/snippet}

{#snippet doneLink({ session })}
  {@const href = hrefOf(session)}
  <a {href} onclick={(event) => href && handleNavClick(event, href)}
    >{[nameOf(session), session.machineName].filter(Boolean).join(' · ')}</a
  >
{/snippet}

{#snippet doneList(done)}
  {#if done.length === 1}
    <div class="swarm-done swarm-done--one">
      {@render mark('done')}<span class="sr-only">{t('swarm.stateDone')}</span>{@render doneLink(
        done[0],
      )}
    </div>
  {:else}
    <details class="swarm-done" open={done.length < 4}>
      <summary>{@render mark('done')}{t('swarm.done', { count: done.length })}</summary>
      <ul>
        {#each done as node (keyOfNode(node))}
          <li>{@render doneLink(node)}</li>
        {/each}
      </ul>
    </details>
  {/if}
{/snippet}

<section class="swarm-flow" aria-label={t('swarm.flow')}>
  <header class="swarm-flow-head">
    <ul class="swarm-counts">
      {#each counts as [state, count] (state)}
        <li>
          {@render mark(state)}<strong>{count}</strong>
          <span class="swarm-count-label">{t(STATES[state].label)}</span>
        </li>
      {/each}
    </ul>
    {#if swarm?.paused}
      <button
        type="button"
        class="swarm-question-option"
        onclick={() => changeSwarm('resume', leadRow, { machineId })}
        >{@html icon(Play, { size: 14 })}{t('swarm.resume')}</button
      >
    {:else if isAtWork}
      <button
        type="button"
        class="swarm-question-option"
        onclick={() => changeSwarm('pause', leadRow, { machineId })}
        >{@html icon(Pause, { size: 14 })}{t('swarm.pause')}</button
      >
      <button
        type="button"
        class="swarm-question-option"
        onclick={() => changeSwarm('stop', leadRow, { machineId })}
        >{@html icon(Square, { size: 13 })}{t('swarm.stop')}</button
      >
    {/if}
  </header>

  <div class="swarm-canvas" bind:this={canvas}>
    {#if error}
      <div class="swarm-flow-problem" role="alert">
        {error}
        <button type="button" class="swarm-question-option" onclick={load}
          >{t('machines.retry')}</button
        >
      </div>
    {:else if isTooOld}
      <p class="swarm-flow-problem">{t('swarm.flowTooOld')}</p>
    {/if}
    {#if tree.lead}
      {@const { shown, done } = splitDone(tree.lead.started)}
      <div class="swarm-picture">
        <div class="swarm-you" class:swarm-asks={tree.lead.asks}>
          <span class="swarm-you-name">{@html icon(UserRound, { size: 16 })}{t('swarm.you')}</span>
          <div class="swarm-kept" style:min-height="{keptHeight}px">
            <div class="swarm-kept-cards" bind:offsetHeight={cardsHeight}>
              <SwarmQuestions {sessionId} {machineId} known={newest} />
            </div>
          </div>
        </div>
        <div class="swarm-lead" class:swarm-lead--alone={tree.lead.started.length === 0}>
          {@render card(tree.lead, true)}
        </div>
        {#if tree.lead.started.length > 0}
          <ul class="swarm-columns">
            {#each shown as node (keyOfNode(node))}
              <li class:swarm-asks={node.asks}>
                {@render card(node)}{@render stack(node.started)}
              </li>
            {/each}
            {#if done.length > 0}<li>{@render doneList(done)}</li>{/if}
          </ul>
        {/if}
      </div>
    {/if}
  </div>

  {#if tree.lead}
    <footer class="swarm-computer">
      <strong>{viewedMachineName(machineId)}</strong>
      <SystemUsage />
      <span>{t('swarm.sessionsOf', { count: swarm.count, max: swarm.maxSessions })}</span>
    </footer>
  {/if}
</section>
