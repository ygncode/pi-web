<script>
  // What the sessions below this one asked and wait for, answered from here. An answer is
  // a message to the session that asked, the same as its own page sends.
  import { onDestroy, onMount, tick, untrack } from 'svelte';
  import { icon, ArrowUpRight, ChevronDown } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { apiUrl, pageUrl } from '../../shared/machine.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { showToast } from '../../shared/toast.js';
  import { postJSON } from '../../shared/api.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import { createChatApi } from '../../session/chat/chat-api.js';
  import { isOnWebsite } from '../../session/swarm-tree.js';

  // known: { answer, askedAt }, the newest answer of /api/swarm that the page around this
  // has. Then both always show the same, and nothing below the cards moves.
  let { sessionId, machineId, known = null } = $props();

  // Runs of several sessions often end together.
  const LOAD_DELAY_MS = 150;
  const RETRY_MS = 5000;
  const MAX_RETRIES = 3;

  let asked = $state.raw([]);
  let swarm = $state.raw({});
  let lookedAt = $state.raw(null);
  // What is typed or chosen belongs to this question, and is dropped with it.
  let openKey = $state('');
  let isWriting = $state(false);
  let sending = $state('');
  // By part. Own words count instead of what was chosen.
  let chosen = $state({});
  let own = $state({});
  let timer = null;
  // When the answer on the page was asked for. Only a newer one replaces it.
  let shownAt = 0;

  const swarmUrl = $derived(apiUrl(`/api/swarm?id=${encodeURIComponent(sessionId)}`, machineId));
  const sessions = $derived(machineSessions(machineId));
  const below = $derived(sessions.index.startedFrom(sessionId));
  // A question is there once its run has ended, and gone once the next one starts.
  const runState = $derived(
    // During a pause also those beside and above this one.
    [sessionId, ...below, ...(swarm.paused ? swarm.sessions.map(({ id }) => id) : [])]
      .map((id) => {
        const { held, paused } = sessions.index.session(id) || {};
        return [id, sessions.running.has(id), held, paused];
      })
      .join(),
  );
  const questionCount = $derived((swarm.sessions || []).filter(({ question }) => question).length);
  const working = $derived((swarm.sessions || []).filter(({ state }) => state === 'running'));
  // The pause has not reached them, or the pi-web there is too old for it.
  const workingAway = $derived(working.filter(({ machine, pause }) => machine && pause !== 'done'));
  // Nobody knows whether these work: no answer, or none to the pause yet.
  const unknownAway = $derived(
    (swarm.sessions || []).filter(
      ({ state, pause }) => state === 'offline' || (pause === 'open' && state !== 'running'),
    ),
  );
  // That computer does not take orders from here any more.
  const refusedAway = $derived(
    (swarm.sessions || []).filter(({ machine, pause }) => machine && pause === 'refused'),
  );
  // The user pressed Resume on a page of another computer, or a program sent it.
  const unpressedAway = $derived(
    (swarm.sessions || []).filter(({ machine, pause }) => machine && pause === 'needs_user'),
  );
  const namesOf = (list) =>
    list.map(({ name, machineName }) => `${name} (${machineName})`).join(', ');
  const isSafe = $derived(workingAway.length + unknownAway.length + refusedAway.length === 0);

  const allHeld = $derived(
    (swarm.sessions || []).filter(
      (session) =>
        session.state === 'held' && (session.id === sessionId || isBelow(session, swarm.sessions)),
    ),
  );
  // A card here is about a session elsewhere: it waits for room there, or the pause is not
  // over. Whatever its pause says: one that the pause has reached still comes to rest.
  const mayChangeAway = $derived(
    swarm.paused
      ? unknownAway.length > 0 || working.some(({ machine }) => machine)
      : allHeld.some(({ machine }) => machine),
  );

  // No event comes from another machine. On the website each look costs live time.
  const AWAY_MS = 15_000;
  $effect(() => {
    if (isServiceMode() || !mayChangeAway) return;
    const look = setInterval(() => !document.hidden && loadSoon(0), AWAY_MS);
    return () => clearInterval(look);
  });
  // One card for each computer, this one first.
  const heldByMachine = $derived(
    [...new Set(allHeld.map(({ machine }) => machine || ''))].sort().map((machine) => ({
      machine,
      held: allHeld.filter((session) => (session.machine || '') === machine),
    })),
  );

  // A fork has the same entry ids as its source.
  const keyOf = ({ id, machine, question }) => `${machine || ''}/${id}/${question.id}`;

  // Another computer may run another version, or not be trusted.
  // The machines of another computer cannot be reached through it.
  const isBelow = ({ id, machine, startedBy }, all) => {
    if (!machine) return below.includes(id);
    // One on another machine can have started it: go up to a session here.
    for (let level = 0; level < 3; level += 1) {
      const up = all.find((other) => other.id === startedBy && other.machine === machine);
      if (!up) break;
      startedBy = up.startedBy;
    }
    return !machineId && [sessionId, ...below].includes(startedBy);
  };
  const isUsable = ({ question, ...session }, all) =>
    isBelow(session, all) &&
    question?.parts?.length > 0 &&
    question.parts.every(
      ({ options }) =>
        Array.isArray(options) &&
        new Set(options.map((option) => option?.label)).size === options.length,
    );

  async function load() {
    const askedAt = performance.now();
    const response = await fetch(swarmUrl);
    // An older pi-web does not know it, or the session has just been deleted.
    if (response.status !== 404 && !response.ok) throw new Error(`HTTP ${response.status}`);
    return take(response.ok ? await response.json() : {}, askedAt);
  }

  // Returns the open questions in the answer, also when a newer one is on the page.
  function take(answer, askedAt) {
    const all = answer.sessions || [];
    // A machine that does not answer now has not taken its question back.
    const listed = (id, machine) =>
      all.find((now) => now.id === id && (now.machine || '') === (machine || ''));
    const isOffline = ({ id, machine, startedBy }) => {
      // What a session there has started is not listed then, only the one above it.
      const now = listed(id, machine) || (machine && listed(startedBy, machine));
      return now?.state === 'offline';
    };
    const usable = [
      ...all.filter((session) => isUsable(session, all)),
      ...asked.filter(isOffline).map((session) => ({ ...session, state: 'offline' })),
    ];
    if (askedAt < shownAt) return usable;
    shownAt = askedAt;
    swarm = answer;
    lookedAt = new Date();
    const isKnown = (session) => asked.some((other) => keyOf(other) === keyOf(session));
    // New ones come last, so that no button moves away under a finger.
    setAsked([...usable.filter(isKnown), ...usable.filter((session) => !isKnown(session))]);
    return usable;
  }

  let hasLook = untrack(() => !!known);
  // Before the first paint, and with each later answer.
  $effect.pre(() => {
    const newest = known;
    untrack(() => newest && take(newest.answer, newest.askedAt));
  });

  function setAsked(list) {
    asked = list;
    if (!list.some((session) => keyOf(session) === openKey)) show(list[0] ? keyOf(list[0]) : '');
  }

  function loadSoon(delay = LOAD_DELAY_MS, retries = MAX_RETRIES) {
    clearTimeout(timer);
    timer = setTimeout(
      () => load().catch(() => retries > 0 && loadSoon(RETRY_MS, retries - 1)),
      delay,
    );
  }

  $effect(() => {
    void runState;
    if (!hasLook) loadSoon();
    hasLook = false;
  });
  // The server can know of something only after the end of the run was seen here.
  onMount(() => {
    const onNews = () => loadSoon(0);
    const events = ['pi-swarm-news', 'pi-swarm-look'];
    events.forEach((name) => window.addEventListener(name, onNews));
    return () => events.forEach((name) => window.removeEventListener(name, onNews));
  });
  onDestroy(() => {
    clearTimeout(timer);
    shownAt = Infinity;
  });

  function show(key) {
    openKey = key;
    isWriting = false;
    chosen = {};
    own = {};
  }

  function choose(part, index, label) {
    own[index] = '';
    const before = chosen[index] || [];
    const without = before.filter((other) => other !== label);
    if (!part.multiSelect) chosen[index] = [label];
    else chosen[index] = without.length < before.length ? without : [...before, label];
  }

  const needsSend = (question) => question.parts.length > 1 || question.parts[0].multiSelect;

  const answersOf = (question) =>
    question.parts.map((_, index) => {
      const text = own[index]?.trim();
      return text ? [text] : chosen[index] || [];
    });
  const isComplete = (question) => answersOf(question).every(({ length }) => length > 0);

  // A computer that is reached through the website: this pi-web passes it on.
  const press = ({ id, machine }, what) => postJSON(swarmUrl, { away: { machine, id, ...what } });

  async function answer(session, answers) {
    const { id, machine, name, question } = session;
    const key = keyOf(session);
    const lines = question.parts.flatMap((part, index) =>
      answers[index]?.length ? [`"${part.question}" = "${answers[index].join(', ')}"`] : [],
    );
    if (sending || lines.length === 0) return;
    sending = key;
    try {
      // Somebody may have answered it elsewhere meanwhile.
      const now = await load();
      const current = now.find((other) => keyOf(other) === key);
      if (!current) {
        showToast(t('swarm.alreadyAnswered'), { id: 'swarm-answer', duration: 2500 });
        return;
      }
      if (current.state === 'offline') throw new Error(t('swarm.stateOffline'));
      if (isOnWebsite(session)) {
        await press(session, { do: 'answer', question: question.id, answer: lines.join('\n') });
      } else {
        const form = new FormData();
        form.set('message', lines.join('\n'));
        form.set('quiet', '1'); // what comes of it is told as news of the swarm
        const response = await createChatApi({ machineId: machine || machineId }).sendChat(
          id,
          form,
        );
        if (!response.ok) {
          const { error } = await response.json().catch(() => ({}));
          throw new Error(error || `HTTP ${response.status}`);
        }
      }
      shownAt = performance.now(); // not an answer from before it was sent
      setAsked(asked.filter((other) => keyOf(other) !== key));
      showToast(t('swarm.answerSent', { name }), { id: 'swarm-answer', duration: 2500 });
      // Its next run tells when it has the answer. This is for when that is not seen.
      loadSoon(RETRY_MS);
    } catch (err) {
      const text = {
        already_answered: t('swarm.alreadyAnswered'),
        machine_unconfirmed: t('swarm.answerUnknown', { name }),
      }[err.code];
      if (text) loadSoon(0);
      showToast(text || t('swarm.answerFailed', { error: err.message }), {
        id: 'swarm-answer',
        duration: 4000,
      });
    } finally {
      sending = '';
    }
  }

  function whyHeld({ reason, have, limit } = {}) {
    const texts = {
      running: 'swarm.noRoomRunning',
      memory: 'swarm.noRoomMemory',
      disk: 'swarm.noRoomDisk',
      load: 'swarm.noRoomLoad',
    };
    if (!texts[reason]) return t('swarm.roomSoon');
    // 1.96 of 2 must not read as 2 of 2.
    const rounded = [1, 2, 3].map((digits) => Number(have.toFixed(digits)));
    return t(texts[reason], { have: rounded.find((one) => one !== limit) ?? have, limit });
  }

  const resume = () => tell(swarmUrl, { resume: true }, 'resume');

  async function stopNow(session) {
    const { id, machine } = session;
    sending = id;
    try {
      if (isOnWebsite(session)) await press(session, { do: 'stop' });
      else {
        await postJSON(
          apiUrl(`/api/chat/cancel?id=${encodeURIComponent(id)}`, machine || machineId),
          {},
        );
      }
      if (machine) loadSoon(0);
    } catch (err) {
      showToast(`${t('sidebar.actionFailed')}: ${err.message}`, {
        id: 'swarm-answer',
        duration: 4000,
      });
    } finally {
      sending = '';
    }
  }

  const goOn = () => tell(swarmUrl, { goOn: true }, 'reports');
  async function startAnyway(session) {
    const { id, machine } = session;
    const url = apiUrl(`/api/swarm?id=${encodeURIComponent(id)}`, machine || machineId);
    if (!machine) return tell(url, { startAnyway: true }, id);
    sending = id;
    try {
      if (isOnWebsite(session)) await press(session, { do: 'start' });
      else await postJSON(url, { startAnyway: true });
      loadSoon(0); // that answer is not about this swarm
    } catch (err) {
      await load().catch(() => {});
      // It can have got room by itself since.
      if (!allHeld.some((session) => session.id === id && session.machine === machine)) return;
      showToast(t('swarm.answerFailed', { error: err.message }), {
        id: 'swarm-answer',
        duration: 4000,
      });
    } finally {
      sending = '';
    }
  }

  async function tell(url, body, what) {
    sending = what;
    try {
      swarm = await postJSON(url, body);
      shownAt = performance.now();
    } catch (err) {
      showToast(t('swarm.answerFailed', { error: err.message }), {
        id: 'swarm-answer',
        duration: 4000,
      });
    } finally {
      sending = '';
    }
  }

  function onOwnKeydown(event, session) {
    if (event.key !== 'Enter' || event.isComposing) return;
    // The message box around this has a form of its own.
    event.preventDefault();
    if (isComplete(session.question)) answer(session, answersOf(session.question));
  }

  async function writeOwn(event) {
    const card = event.currentTarget.closest('.swarm-question');
    isWriting = true;
    await tick();
    card?.querySelector('input')?.focus();
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div class="swarm-cards">
  {#if swarm.paused}
    {@const isPausing = working.length > workingAway.length}
    {@const title = t(
      isPausing ? 'swarm.pausing' : isSafe ? 'swarm.pausedSafe' : 'swarm.pausedHere',
    )}
    <section class="swarm-questions" aria-label={title}>
      <div class="swarm-question swarm-question--quiet">
        <div class="swarm-question-part">
          <p class="swarm-question-text" role="status">{title}</p>
          <p class="swarm-question-reason">
            {t(isPausing ? 'swarm.pausingWhy' : 'swarm.pausedWhy')}
            {#if workingAway.length > 0}{t('swarm.pausedAway')}{/if}
            {#if unknownAway.length > 0}{t('swarm.pausedUnknown', {
                names: namesOf(unknownAway),
              })}{/if}
            {#if refusedAway.length > 0}{t('swarm.orderRefused', {
                names: namesOf(refusedAway),
              })}{/if}
            {#if questionCount > 0}{t('swarm.pausedQuestions', { count: questionCount })}{/if}
            {#if swarm.backgroundJobs > 0}{t('swarm.pausedJobs', {
                count: swarm.backgroundJobs,
              })}{/if}
          </p>
        </div>
        {#if working.length > 0}
          <ul class="swarm-held">
            {#each working as session (`${session.machine}/${session.id}`)}
              <li>
                <span class="swarm-question-short"
                  >{[session.name, session.machineName].filter(Boolean).join(' · ')}</span
                >
                <button
                  type="button"
                  class="swarm-question-option"
                  disabled={!!sending || (!!session.machine && !!machineId)}
                  onclick={() => stopNow(session)}>{t('swarm.stopNow')}</button
                >
              </li>
            {/each}
          </ul>
        {/if}
        <button type="button" class="swarm-question-send" disabled={!!sending} onclick={resume}
          >{t('swarm.resume')}</button
        >
      </div>
    </section>
  {/if}
  {#if !swarm.paused && refusedAway.length + unpressedAway.length > 0}
    <section class="swarm-questions" aria-label={t('swarm.notResumed')}>
      <div class="swarm-question swarm-question--quiet">
        <div class="swarm-question-part">
          <p class="swarm-question-text">{t('swarm.notResumed')}</p>
          <p class="swarm-question-reason">
            {#if refusedAway.length > 0}{t('swarm.orderRefused', {
                names: namesOf(refusedAway),
              })}{/if}
            {#if unpressedAway.length > 0}{t('swarm.resumeHere', {
                names: namesOf(unpressedAway),
              })}{/if}
          </p>
        </div>
        {#if unpressedAway.length > 0}
          <button type="button" class="swarm-question-send" disabled={!!sending} onclick={resume}
            >{t('swarm.resume')}</button
          >
        {/if}
      </div>
    </section>
  {/if}
  {#each swarm.paused ? [] : heldByMachine as { machine, held } (machine)}
    {@const title = machine
      ? t('swarm.heldTitleOn', { machine: held[0].machineName || machine })
      : t('swarm.heldTitle')}
    <section class="swarm-questions" aria-label={title}>
      <div class="swarm-question swarm-question--quiet">
        <div class="swarm-question-part">
          <p class="swarm-question-text">{title}</p>
          <p class="swarm-question-reason">
            {#if machine}{t('swarm.heldElsewhere')}{:else}
              {whyHeld(swarm.noRoom || {})}
              {#if swarm.noRoom && lookedAt}{t('swarm.lookedAt', {
                  time: lookedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                })}{/if}
            {/if}
          </p>
        </div>
        <ul class="swarm-held">
          {#each held as session (session.id)}
            <li>
              <span class="swarm-question-short">{session.name}</span>
              <button
                type="button"
                class="swarm-question-option"
                disabled={!!sending}
                onclick={() => startAnyway(session)}>{t('swarm.startAnyway')}</button
              >
            </li>
          {/each}
        </ul>
      </div>
    </section>
  {/each}
  {#if swarm.waitingReports > 0 && !swarm.paused}
    <section class="swarm-questions" aria-label={t('swarm.reportsWait')}>
      <div class="swarm-question">
        <div class="swarm-question-part">
          <p class="swarm-question-text">{t('swarm.reportsWait')}</p>
          <p class="swarm-question-reason">
            {t('swarm.reportsWaitWhy', { runs: swarm.maxReportRuns, count: swarm.waitingReports })}
          </p>
        </div>
        <button type="button" class="swarm-question-send" disabled={!!sending} onclick={goOn}
          >{t('swarm.goOn')}</button
        >
      </div>
    </section>
  {/if}
  {#if asked.length > 0 && !swarm.paused}
    <section class="swarm-questions" aria-label={t('swarm.questions')}>
      {#each asked as session, position (keyOf(session))}
        {@const { question } = session}
        {@const first = question.parts[0]}
        {#if keyOf(session) !== openKey}
          <button
            type="button"
            class="swarm-question swarm-question--closed"
            aria-expanded="false"
            onclick={() => show(keyOf(session))}
          >
            <span class="swarm-question-short">{first.question}</span>
            <span class="swarm-question-from">{session.name}</span>
            {@html icon(ChevronDown, { size: 14 })}
          </button>
        {:else}
          {@const href = pageUrl(
            `/session?id=${encodeURIComponent(session.id)}`,
            session.machine || machineId,
          )}
          <div class="swarm-question">
            <div class="swarm-question-head">
              {#if isOnWebsite(session)}
                <span class="swarm-question-from"
                  >{[session.name, session.machineName].filter(Boolean).join(' · ')}</span
                >
              {:else}
                <a
                  class="swarm-question-from"
                  {href}
                  onclick={(event) => handleNavClick(event, href)}
                  >{[session.name, session.machineName].filter(Boolean).join(' · ')}{@html icon(
                    ArrowUpRight,
                    { size: 12 },
                  )}</a
                >
              {/if}
              {#if session.state === 'offline'}
                <span class="swarm-question-from">{t('swarm.stateOffline')}</span>
              {/if}
              {#if asked.length > 1}
                <span class="swarm-question-from"
                  >{t('swarm.position', { position: position + 1, count: asked.length })}</span
                >
              {/if}
            </div>
            {#each question.parts as part, index (index)}
              <div class="swarm-question-part">
                <p class="swarm-question-text">{part.question}</p>
                {#if part.reason}<p class="swarm-question-reason">{part.reason}</p>{/if}
                <div class="swarm-question-options">
                  {#each part.options as option (option.label)}
                    {@const isRecommended = option.label === part.recommended}
                    <button
                      type="button"
                      class="swarm-question-option"
                      class:swarm-question-option--main={isRecommended && !needsSend(question)}
                      aria-pressed={needsSend(question)
                        ? !own[index]?.trim() && !!chosen[index]?.includes(option.label)
                        : undefined}
                      disabled={!!sending}
                      onclick={() =>
                        needsSend(question)
                          ? choose(part, index, option.label)
                          : answer(session, [[option.label]])}
                    >
                      <span class="swarm-question-label">{option.label}</span>
                      {#if isRecommended}<span class="swarm-question-recommended"
                          >{t('swarm.recommends')}</span
                        >{/if}
                      {#if option.description}<span class="swarm-question-description"
                          >{option.description}</span
                        >{/if}
                    </button>
                  {/each}
                </div>
                {#if isWriting || part.options.length === 0}
                  <input
                    type="text"
                    class="swarm-question-own"
                    bind:value={own[index]}
                    placeholder={t('swarm.yourAnswer')}
                    aria-label={t('swarm.yourAnswer')}
                    onkeydown={(event) => onOwnKeydown(event, session)}
                  />
                {/if}
              </div>
            {/each}
            {#if needsSend(question) || isWriting || first.options.length === 0}
              <button
                type="button"
                class="swarm-question-send"
                disabled={!!sending || !isComplete(question)}
                onclick={() => answer(session, answersOf(question))}>{t('swarm.sendAnswer')}</button
              >
            {/if}
            {#if !isWriting && question.parts.some(({ options }) => options.length > 0)}
              <button type="button" class="swarm-question-link" onclick={writeOwn}
                >{t('swarm.ownWords')}</button
              >
            {/if}
          </div>
        {/if}
      {/each}
    </section>
  {/if}
</div>
