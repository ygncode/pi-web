<script>
  // What the sessions below this one asked and wait for, answered from here. An answer is
  // a message to the session that asked, the same as its own page sends.
  import { onDestroy, tick } from 'svelte';
  import { icon, ArrowUpRight, ChevronDown } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { apiUrl, pageUrl } from '../../shared/machine.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { showToast } from '../../shared/toast.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import { createChatApi } from '../../session/chat/chat-api.js';

  let { sessionId, machineId } = $props();

  // Runs of several sessions often end together.
  const LOAD_DELAY_MS = 150;
  const RETRY_MS = 5000;
  const MAX_RETRIES = 3;

  let asked = $state.raw([]);
  // What is typed or chosen belongs to this question, and is dropped with it.
  let openKey = $state('');
  let ownText = $state('');
  let isWriting = $state(false);
  let sending = $state('');
  // Answers chosen so far, by part, for a question with several parts or choices.
  let chosen = $state({});
  let timer = null;
  let loads = 0;

  const sessions = $derived(machineSessions(machineId));
  const below = $derived(sessions.index.startedFrom(sessionId));
  // A question is there once its run has ended, and gone once the next one starts.
  const runState = $derived(below.map((id) => (sessions.running.has(id) ? 1 : 0) + id).join());

  // A fork has the same entry ids as its source.
  const keyOf = ({ id, question }) => `${id}/${question.id}`;

  // Another computer may run another version, or not be trusted.
  const isUsable = ({ id, question }) =>
    below.includes(id) &&
    question?.parts?.length > 0 &&
    question.parts.every(
      ({ options }) =>
        Array.isArray(options) &&
        new Set(options.map((option) => option?.label)).size === options.length,
    );

  async function load() {
    const number = ++loads;
    const response = await fetch(
      apiUrl(`/api/swarm?id=${encodeURIComponent(sessionId)}`, machineId),
    );
    // An older pi-web does not know it, or the session has just been deleted.
    if (response.status !== 404 && !response.ok) throw new Error(`HTTP ${response.status}`);
    const all = response.ok ? (await response.json()).sessions : [];
    if (number === loads) {
      const usable = all.filter(isUsable);
      const isKnown = (session) => asked.some((other) => keyOf(other) === keyOf(session));
      // New ones come last, so that no button moves away under a finger.
      setAsked([...usable.filter(isKnown), ...usable.filter((session) => !isKnown(session))]);
    }
  }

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
    loadSoon();
  });
  onDestroy(() => {
    clearTimeout(timer);
    loads += 1;
  });

  function show(key) {
    openKey = key;
    isWriting = false;
    ownText = '';
    chosen = {};
  }

  function choose(part, index, label) {
    const before = chosen[index] || [];
    const without = before.filter((other) => other !== label);
    if (!part.multiSelect) chosen[index] = [label];
    else chosen[index] = without.length < before.length ? without : [...before, label];
  }

  const needsSend = (question) => question.parts.length > 1 || question.parts[0].multiSelect;

  async function answer(session, answers) {
    const { id, name, question } = session;
    const key = keyOf(session);
    const lines = question.parts.flatMap((part, index) =>
      answers[index]?.length ? [`"${part.question}" = "${answers[index].join(', ')}"`] : [],
    );
    if (sending || lines.length === 0) return;
    sending = key;
    try {
      // Somebody may have answered it elsewhere meanwhile.
      await load();
      if (!asked.some((other) => keyOf(other) === key)) {
        showToast(t('swarm.alreadyAnswered'), { id: 'swarm-answer', duration: 2500 });
        return;
      }
      const form = new FormData();
      form.set('message', lines.join('\n'));
      form.set('quiet', '1'); // what comes of it is told as news of the swarm
      const response = await createChatApi({ machineId }).sendChat(id, form);
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({}));
        throw new Error(error || `HTTP ${response.status}`);
      }
      loads += 1; // an answer from before it was sent
      setAsked(asked.filter((other) => keyOf(other) !== key));
      showToast(t('swarm.answerSent', { name }), { id: 'swarm-answer', duration: 2500 });
      // Its next run tells when it has the answer. This is for when that is not seen.
      loadSoon(RETRY_MS);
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
    if (ownText.trim()) answer(session, [[ownText.trim()]]);
  }

  async function writeOwn(event) {
    const card = event.currentTarget.closest('.swarm-question');
    isWriting = true;
    await tick();
    card?.querySelector('input')?.focus();
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#if asked.length > 0}
  <section class="swarm-questions" aria-label={t('swarm.questions')}>
    {#each asked as session (keyOf(session))}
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
        {@const href = pageUrl(`/session?id=${encodeURIComponent(session.id)}`, machineId)}
        <div class="swarm-question">
          <a class="swarm-question-from" {href} onclick={(event) => handleNavClick(event, href)}
            >{session.name}{@html icon(ArrowUpRight, { size: 12 })}</a
          >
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
                      ? !!chosen[index]?.includes(option.label)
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
            </div>
          {/each}
          {#if needsSend(question)}
            <button
              type="button"
              class="swarm-question-send"
              disabled={!!sending || !question.parts.every((_, index) => chosen[index]?.length)}
              onclick={() => answer(session, chosen)}>{t('swarm.sendAnswer')}</button
            >
          {:else if isWriting}
            <div class="swarm-question-own">
              <input
                type="text"
                bind:value={ownText}
                placeholder={t('swarm.yourAnswer')}
                aria-label={t('swarm.yourAnswer')}
                onkeydown={(event) => onOwnKeydown(event, session)}
              />
              <button
                type="button"
                class="swarm-question-send"
                disabled={!!sending || !ownText.trim()}
                onclick={() => answer(session, [[ownText.trim()]])}>{t('swarm.sendAnswer')}</button
              >
            </div>
          {:else}
            <button type="button" class="swarm-question-link" onclick={writeOwn}
              >{t('swarm.ownWords')}</button
            >
          {/if}
        </div>
      {/if}
    {/each}
  </section>
{/if}
