<script>
  // On the piremotecontrol website, in the options of a computer: which others of the
  // account may ask it for work. Each new permission needs a code from the phone, taking
  // one away needs nothing. See docs/architecture/machine-control.md.
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { apiUrl, pageUrl } from '../../shared/machine.js';
  import { refreshMachines } from '../../shared/machines-store.svelte.js';
  import { PI_WEB } from './terminal-told.svelte.js';

  let { machine, machines, fetchImpl = (...args) => fetch(...args) } = $props();

  const API = '/api/machines/control';
  const MESSAGES = {
    wrong_code: 'twoStep.wrongCode',
    used_code: 'twoStep.usedCode',
    app_unavailable: 'twoStep.appUnavailable',
    proof_limit: 'twoStep.proofLimit',
    too_many_changes: 'twoStep.tooManyChanges',
    second_factor_needed: 'control.needsTwoStep',
  };

  // { available, secondFactor, pairs: [{ from, to, withoutAsking }] }
  let control = $state.raw(null);
  let busy = $state(false);
  let error = $state('');

  const others = $derived(machines.filter(({ id }) => id !== machine.id));
  const nameOf = (id) => machines.find((other) => other.id === id)?.name ?? id;
  const pairOf = (from) =>
    control.pairs.find((pair) => pair.from === from && pair.to === machine.id);

  async function ask(path, body) {
    const res = await fetchImpl(path, {
      ...(body && { method: 'POST', body: JSON.stringify(body) }),
      headers: { 'Content-Type': 'application/json' },
    });
    const answer = await res.json().catch(() => null);
    if (!res.ok || !answer) {
      throw new Error(t(MESSAGES[answer?.code] ?? 'account.failed'), { cause: res.status });
    }
    return answer;
  }

  async function load() {
    try {
      const answer = await ask(API);
      control = answer.available && Array.isArray(answer.pairs) ? answer : null;
      error = '';
    } catch (err) {
      // An older website does not know it. Otherwise nothing is shown that may be wrong.
      control = null;
      if (err.cause !== 404) error = t('control.notLoaded');
    }
  }
  $effect(() => {
    void machine.id;
    load();
  });

  /** All that can be reached from `id` in this direction, not only in one step. */
  function reached(id, from, to) {
    const found = [id];
    for (const at of found) {
      for (const pair of control.pairs)
        if (pair[from] === at && !found.includes(pair[to])) found.push(pair[to]);
    }
    return found.slice(1);
  }

  // Work on one computer can start work on the next, whatever pi-web there refuses.
  function chains(from) {
    const further = reached(machine.id, 'from', 'to').filter((id) => id !== from);
    const before = reached(from, 'to', 'from').filter((id) => id !== machine.id);
    const names = (ids) => ids.map(nameOf).join(', ');
    return [
      further.length &&
        t('control.chainOn', {
          computer: nameOf(from),
          machine: machine.name,
          others: names(further),
        }),
      before.length &&
        t('control.chainBefore', {
          computer: nameOf(from),
          machine: machine.name,
          others: names(before),
        }),
    ].filter(Boolean);
  }

  const askForCode = ({ title, lines, confirmLabel, change }) =>
    confirmDialog({
      title,
      message: [...lines, t('control.codeHint')].join('\n\n'),
      confirmLabel,
      input: '',
      save: async (code) => {
        try {
          await ask(API, { to: machine.id, ...change, code });
        } catch (err) {
          // The answer can have got lost after it was done: what is shown must be so.
          if (!err.cause || err.cause >= 500) await load();
          throw err;
        }
      },
    });

  async function run(action) {
    if (busy) return;
    busy = true;
    error = '';
    try {
      await action();
      await load();
    } catch (err) {
      await load();
      error = err.message;
    } finally {
      busy = false;
    }
  }

  const allow = (other) =>
    run(() =>
      askForCode({
        title: t('control.allowTitle', { computer: other.name, machine: machine.name }),
        lines: [t('control.allowMessage', { machine: machine.name }), ...chains(other.id)],
        confirmLabel: t('control.allow'),
        change: { from: other.id, allowed: true, withoutAsking: false },
      }),
    );

  const end = (other) =>
    run(async () => {
      await ask(API, { from: other.id, to: machine.id, allowed: false });
      await offerToStop(other);
    });

  // What it started goes on. Best effort: the computer can be offline, or an older one.
  async function offerToStop(other) {
    const answer = await ask(apiUrl('/api/control', machine.id)).catch(() => null);
    const running = (answer?.running ?? []).filter(({ computer }) => computer === other.id);
    if (!running.length) return;
    const stop = await confirmDialog({
      title: t('control.stopTitle', { computer: other.name, count: running.length }),
      message: `${t('control.stopOnlyHere', { machine: machine.name })}\n\n${running.map(({ name }) => name).join('\n')}`,
      confirmLabel: t('control.stop'),
      danger: true,
    });
    if (!stop) return;
    await Promise.all(
      running.map(({ id }) =>
        ask(apiUrl(`/api/chat/cancel?id=${encodeURIComponent(id)}`, machine.id), {}),
      ),
    );
  }

  const setAsking = (other, asks) =>
    run(() =>
      asks
        ? ask(API, { from: other.id, to: machine.id, allowed: true, withoutAsking: false })
        : askForCode({
            title: t('control.withoutTitle', { computer: other.name, machine: machine.name }),
            lines: [t('control.withoutMessage', { machine: machine.name })],
            confirmLabel: t('control.withoutConfirm'),
            change: { from: other.id, allowed: true, withoutAsking: true },
          }),
    );

  // A switch shows what the website has saved, not what was pressed.
  function pressed(event, saved, change) {
    const wanted = event.currentTarget.checked;
    event.currentTarget.checked = saved;
    change(wanted);
  }
</script>

{#if (control && others.length) || error}
  <div class="machine-control" data-machine-control>
    <span class="name">{t('control.switches', { machine: machine.name })}</span>
    {#if control}
      <span class="hint">{t('control.switchesHint', { machine: machine.name })}</span>
      {#if machine.status !== 'offline' && !machine.control}
        <p data-control-old>{t('control.tooOld', { machine: machine.name })}</p>
      {:else if machine.controlOn === false}
        <p data-control-off>
          {t('control.offThere', { machine: machine.name })}
          <code>{PI_WEB} <span>remote control on</span></code>
          <button type="button" class="settings-link" onclick={() => refreshMachines()}
            >{t('control.lookAgain')}</button
          >
        </p>
      {/if}
      {#if !control.secondFactor}
        <p data-control-two-step>
          {t('control.needsTwoStep')}
          <a href={pageUrl('/settings?section=account', '')}>{t('twoStep.title')}</a>
        </p>
      {/if}
      {#each others as other (other.id)}
        {@const pair = pairOf(other.id)}
        <div
          class="service-machine-option"
          class:settings-row-disabled={!pair && !control.secondFactor}
          data-control-from={other.id}
        >
          <span>{other.name}</span>
          <label class="settings-toggle"
            ><input
              type="checkbox"
              aria-label={t('control.allowLabel', { computer: other.name, machine: machine.name })}
              checked={!!pair}
              disabled={busy || (!pair && !control.secondFactor)}
              onchange={(event) =>
                pressed(event, !!pair, (wanted) => (wanted ? allow(other) : end(other)))}
            /><span class="slider"></span></label
          >
        </div>
        {#if pair}
          <div
            class="service-machine-option machine-control-asking"
            class:settings-row-disabled={!pair.withoutAsking && !control.secondFactor}
            data-control-asks={other.id}
          >
            <span class="hint">{t('control.askEachTime')}</span>
            <label class="settings-toggle"
              ><input
                type="checkbox"
                aria-label={t('control.askEachTimeLabel', { computer: other.name })}
                checked={!pair.withoutAsking}
                disabled={busy || (!pair.withoutAsking && !control.secondFactor)}
                onchange={(event) =>
                  pressed(event, !pair.withoutAsking, (wanted) => setAsking(other, wanted))}
              /><span class="slider"></span></label
            >
          </div>
          {#if pair.withoutAsking}
            <p class="machine-control-warning" data-control-without={other.id}>
              {t('control.worksWithoutAsking', { computer: other.name, machine: machine.name })}
            </p>
          {/if}
        {/if}
      {/each}
    {/if}
    {#if error}<p class="settings-mcp-status is-error" role="alert">{error}</p>{/if}
  </div>
{/if}
