<script>
  // Two-step sign-in, in Settings → Account on the piremotecontrol website. It
  // knows only the shape of /api/account/second-factor…, and shows nothing when
  // the website does not have it. Keys and codes are only kept while they show.
  import { onMount, tick } from 'svelte';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { Copy, Download, icon } from '../../shared/icons.js';

  let {
    email,
    onSignedOutOthers,
    onLoaded,
    leave = (url) => window.location.replace(url),
    stillWorkingMs = 3000,
    fetchImpl = (...args) => fetch(...args),
  } = $props();

  const BASE = '/api/account/second-factor';

  let info = $state.raw(null);
  // '', or 'prove', 'setup' or 'codes': what is shown instead of the switch.
  let step = $state('');
  let setup = $state.raw(null);
  let recoveryCodes = $state.raw([]);
  let code = $state('');
  let error = $state('');
  let done = $state('');
  let busy = $state(false);
  let copied = $state('');
  let emailSent = $state(false);
  let field = $state();
  // What to go on with once a code has proved who this is.
  let afterProof = null;

  const usesEmail = $derived(info?.proof === 'email');
  const qrPath = $derived(
    (setup?.qr ?? [])
      .flatMap((row, y) => [...row].map((dark, x) => (dark === '1' ? `M${x} ${y}h1v1h-1z` : '')))
      .join(''),
  );

  const MESSAGES = {
    wrong_code: 'twoStep.wrongCode',
    wrong_email_code: 'twoStep.wrongEmailCode',
    used_code: 'twoStep.usedCode',
    app_unavailable: 'twoStep.appUnavailable',
    setup_expired: 'twoStep.setupExpired',
    proof_limit: 'twoStep.proofLimit',
    too_many_changes: 'twoStep.tooManyChanges',
  };

  /** The answer with `ok`, or null when this browser is signed out: then the page is left. */
  async function ask(path, method = 'GET', body) {
    const res = await fetchImpl(path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (res.status === 401) {
      leave('/signin');
      return null;
    }
    const said = await res.json().catch(() => null);
    // Cut off on the way: what it said is not known.
    if (res.ok && !said) throw new Error('unreadable answer');
    return { ...said, ok: res.ok };
  }

  async function load() {
    const answer = await ask(BASE).catch(() => null);
    // An older website does not know the path.
    info = answer?.ok && (answer.available || answer.on) ? answer : null;
    onLoaded?.();
  }
  onMount(load);

  async function lookAgain() {
    const answer = await ask(BASE);
    if (!answer) return;
    if (!answer.ok) throw new Error('no status');
    info = answer;
    if (info.on) error = t('twoStep.lostCodes');
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    error = '';
    done = '';
    try {
      await action();
    } catch {
      error = t('account.failed');
    } finally {
      busy = false;
    }
  }

  function show(next) {
    step = next;
    code = '';
    error = '';
    copied = '';
    if (next !== 'setup') setup = null;
    if (next !== 'codes') recoveryCodes = [];
    tick().then(() => field?.focus());
  }

  async function sendEmailCode() {
    const answer = await ask('/auth/code', 'POST', { email });
    if (answer && !answer.ok) error = t('account.failed');
    emailSent = Boolean(answer?.ok);
  }

  /**
   * After a change without a usable answer: it may be done or not. Asks what is so now,
   * and never guesses: whoever reads "Off" deletes the entry in the app, and is locked
   * out when it is on.
   */
  async function findOut(what) {
    const wasOn = info.on;
    show('');
    try {
      let answer = await ask(BASE);
      // Nothing changed yet: the website may still be working on it. Until then not known.
      const isMissing = (what === 'confirm' && !answer?.on) || (what === 'off' && answer?.on);
      if (answer?.ok && isMissing) {
        info = { ...info, isUnknown: true };
        await new Promise((resolve) => setTimeout(resolve, stillWorkingMs));
        answer = await ask(BASE);
      }
      if (!answer) return;
      if (!answer.ok) throw new Error('no status');
      info = answer;
    } catch {
      info = { ...info, isUnknown: true };
      return;
    }
    if (what === 'off' && !info.on) done = t('twoStep.isOff');
    else if (what === 'confirm' && info.on) {
      error = wasOn ? t('twoStep.lostNewApp') : t('twoStep.lostCodes');
      onSignedOutOthers?.();
    } else if (what === 'codes' && info.on) error = t('twoStep.lostNewCodes');
    else error = t('account.failed');
  }

  const hasCodes = (answer) =>
    Array.isArray(answer.recoveryCodes) && answer.recoveryCodes.length > 0;

  /**
   * Does it, and first asks for a code when the last proof is too old. `what` names a
   * change that must not be guessed about when its answer is lost.
   */
  async function change(path, method, then, what) {
    let answer;
    try {
      answer = await ask(path, method);
      if (what === 'codes' && answer?.ok && !hasCodes(answer)) throw new Error('no codes');
    } catch (err) {
      if (!what) throw err;
      await findOut(what);
      return;
    }
    if (!answer) return;
    if (answer.code === 'prove') {
      info = { ...info, proof: answer.proof };
      afterProof = () => change(path, method, then, what);
      show('prove');
      if (answer.proof === 'email') await sendEmailCode();
      return;
    }
    if (answer.ok) then(answer);
    else if (what && !MESSAGES[answer.code]) await findOut(what);
    else error = t(MESSAGES[answer.code] ?? 'account.failed');
  }

  const startSetup = () =>
    run(() =>
      change(`${BASE}/setup`, 'POST', (answer) => {
        show('setup');
        setup = answer;
      }),
    );

  // Nothing is loaded again here: were that to fail, the codes would be gone.
  function showRecoveryCodes(answer) {
    show('codes');
    info = { ...info, on: true, recoveryLeft: answer.recoveryCodes.length, proof: 'second' };
    recoveryCodes = answer.recoveryCodes;
  }

  const prove = (event) => {
    event.preventDefault();
    return run(async () => {
      const answer = await ask('/api/account/prove', 'POST', { code });
      if (!answer) return;
      if (!answer.ok) {
        error = t(MESSAGES[answer.code] ?? 'account.failed');
        return;
      }
      const goOn = afterProof;
      afterProof = null;
      show('');
      await goOn?.();
    });
  };

  const confirmSetup = (event) => {
    event.preventDefault();
    return run(async () => {
      let answer;
      try {
        answer = await ask(`${BASE}/confirm`, 'POST', { code });
        if (answer?.ok && !hasCodes(answer)) throw new Error('no codes');
      } catch {
        await findOut('confirm');
        return;
      }
      if (!answer) return;
      if (answer.code === 'setup_expired') {
        // Also said when an earlier try did turn it on.
        const wasOn = info.on;
        await findOut('expired');
        if (info.isUnknown) return;
        error = info.on && !wasOn ? t('twoStep.lostCodes') : t('twoStep.setupExpired');
        return;
      }
      if (!answer.ok) {
        if (MESSAGES[answer.code]) error = t(MESSAGES[answer.code]);
        else await findOut('confirm');
        return;
      }
      showRecoveryCodes(answer);
      onSignedOutOthers?.();
    });
  };

  async function newRecoveryCodes() {
    const confirmed = await confirmDialog({
      title: t('twoStep.newCodesTitle'),
      message: t('twoStep.newCodesMessage'),
      confirmLabel: t('twoStep.newCodes'),
    });
    if (!confirmed) return;
    await run(() => change(`${BASE}/recovery-codes`, 'POST', showRecoveryCodes, 'codes'));
  }

  async function turnOff() {
    const confirmed = await confirmDialog({
      title: t('twoStep.offTitle'),
      message: t('twoStep.offMessage'),
      confirmLabel: t('twoStep.turnOff'),
      danger: true,
    });
    if (!confirmed) return;
    await run(() =>
      change(
        BASE,
        'DELETE',
        () => {
          show('');
          info = { ...info, on: false, proof: 'email' };
          done = t('twoStep.isOff');
        },
        'off',
      ),
    );
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      copied = text;
    } catch {
      copied = '';
    }
  }

  function download() {
    const lines = [t('twoStep.fileTitle', { email }), t('twoStep.codesHint'), '', ...recoveryCodes];
    const url = URL.createObjectURL(new Blob([`${lines.join('\n')}\n`], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pi-remote-control-recovery-codes.txt';
    link.click();
    URL.revokeObjectURL(url);
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
{#snippet copyButton(text)}
  <button type="button" class="settings-link two-step-icon-link" onclick={() => copy(text)}
    >{@html icon(Copy, { size: 14 })}<span
      >{copied === text ? t('service.copied') : t('service.copy')}</span
    ></button
  >
{/snippet}

{#snippet codeForm({ submit, label, hint, button, numeric })}
  <form class="two-step-form" onsubmit={submit}>
    <label for="two-step-code">{label}</label>
    <p class="hint" id="two-step-hint">{hint}</p>
    <div class="two-step-field">
      <input
        id="two-step-code"
        bind:this={field}
        bind:value={code}
        inputmode={numeric ? 'numeric' : 'text'}
        autocomplete="one-time-code"
        autocapitalize="none"
        spellcheck="false"
        maxlength="14"
        aria-describedby="two-step-hint two-step-error"
        required
      />
      <button type="submit" class="btn-primary" disabled={busy}>{button}</button>
      <button
        type="button"
        class="settings-link"
        onclick={() => {
          afterProof = null;
          show('');
        }}>{t('common.cancel')}</button
      >
    </div>
  </form>
{/snippet}

{#if info}
  <section class="settings-section two-step" data-two-step>
    <div class="settings-section-title">{t('twoStep.title')}</div>

    {#if step === 'prove'}
      <div class="settings-row settings-row-stacked" data-two-step-prove>
        <div class="settings-row-label">
          <span class="name">{t('twoStep.proveTitle')}</span>
          {#if usesEmail}
            <span class="hint" role="status"
              >{emailSent ? t('twoStep.emailSent', { email }) : t('twoStep.emailSending')}</span
            >
          {/if}
        </div>
        {@render codeForm({
          submit: prove,
          label: usesEmail ? t('twoStep.emailCode') : t('twoStep.appOrRecoveryCode'),
          hint: usesEmail ? t('twoStep.emailCodeHint') : t('twoStep.proveHint'),
          button: t('twoStep.continue'),
          numeric: usesEmail,
        })}
        {#if usesEmail}
          <div>
            <button
              type="button"
              class="two-step-text-button"
              data-two-step-resend
              disabled={busy}
              onclick={() => run(sendEmailCode)}>{t('twoStep.resend')}</button
            >
          </div>
        {/if}
      </div>
    {:else if step === 'setup' && setup}
      <div class="settings-row settings-row-stacked" data-two-step-setup>
        <div class="settings-row-label">
          <span class="name">{t('twoStep.scanTitle')}</span>
          <span class="hint">{t('twoStep.scanHint')}</span>
        </div>
        <div class="two-step-scan">
          <svg
            class="two-step-qr"
            viewBox={`0 0 ${setup.qr.length} ${setup.qr.length}`}
            role="img"
            aria-label={t('twoStep.qrLabel')}
            shape-rendering="crispEdges"><path d={qrPath} /></svg
          >
          <div class="two-step-by-hand">
            <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- opens the app -->
            <a class="settings-link" href={setup.uri} data-two-step-open>{t('twoStep.openApp')}</a>
            <span class="hint">{t('twoStep.keyHint')}</span>
            <code data-two-step-key>{setup.key.match(/.{1,4}/g).join(' ')}</code>
            <div>{@render copyButton(setup.key)}</div>
          </div>
        </div>
        {#if !info.on}<p class="hint">{t('twoStep.firstWeek')}</p>{/if}
        {@render codeForm({
          submit: confirmSetup,
          label: t('twoStep.appCode'),
          hint: t('twoStep.confirmHint'),
          button: info.on ? t('twoStep.useThisApp') : t('twoStep.turnOn'),
          numeric: true,
        })}
      </div>
    {:else if step === 'codes'}
      <div class="settings-row settings-row-stacked" data-two-step-codes>
        <div class="settings-row-label">
          <span class="name">{t('twoStep.codesTitle')}</span>
          <span class="hint">{t('twoStep.codesHint')}</span>
          <span class="two-step-warning">{t('twoStep.codesWarning')}</span>
        </div>
        <ol class="two-step-codes">
          {#each recoveryCodes as recoveryCode (recoveryCode)}
            <li><code>{recoveryCode}</code></li>
          {/each}
        </ol>
        <div class="two-step-actions">
          <button
            type="button"
            class="settings-link two-step-icon-link"
            data-two-step-download
            onclick={download}
            >{@html icon(Download, { size: 14 })}<span>{t('twoStep.download')}</span></button
          >
          {@render copyButton(recoveryCodes.join('\n'))}
          <button type="button" class="btn-primary" data-two-step-saved onclick={() => show('')}
            >{t('twoStep.saved')}</button
          >
        </div>
      </div>
    {:else if info.isUnknown}
      <div class="settings-row" data-two-step-unknown>
        <div class="settings-row-label">
          <span class="name">{t('twoStep.unknown')}</span>
          <span class="two-step-warning">{t('twoStep.unknownHint')}</span>
        </div>
        <div class="settings-control">
          <button
            type="button"
            class="settings-link"
            data-two-step-look
            disabled={busy}
            onclick={() => run(lookAgain)}>{t('account.retry')}</button
          >
        </div>
      </div>
    {:else if info.on}
      <div class="settings-row" data-two-step-on>
        <div class="settings-row-label">
          <span class="name">{t('twoStep.on')}</span>
          <span class="hint">{t('twoStep.onHint')}</span>
        </div>
        <div class="settings-control two-step-actions">
          <button
            type="button"
            class="settings-link"
            data-two-step-app
            disabled={busy}
            onclick={startSetup}>{t('twoStep.changeApp')}</button
          >
          <button
            type="button"
            class="settings-link"
            data-two-step-off
            disabled={busy}
            onclick={turnOff}>{t('twoStep.turnOff')}</button
          >
        </div>
      </div>
      <div class="settings-row">
        <div class="settings-row-label">
          <span class="name">{t('twoStep.codesLeft', { count: info.recoveryLeft })}</span>
          <span class={info.recoveryLeft < 3 ? 'two-step-warning' : 'hint'}
            >{info.recoveryLeft < 3 ? t('twoStep.codesFew') : t('twoStep.codesLeftHint')}</span
          >
        </div>
        <div class="settings-control">
          <button
            type="button"
            class="settings-link"
            data-two-step-new-codes
            disabled={busy}
            onclick={newRecoveryCodes}>{t('twoStep.newCodes')}</button
          >
        </div>
      </div>
    {:else}
      <div class="settings-row" data-two-step-off-state>
        <div class="settings-row-label">
          <span class="name">{t('twoStep.off')}</span>
          <span class="hint">{t('twoStep.offHint')}</span>
          <span class="hint">{t('twoStep.lostHint')}</span>
        </div>
        <div class="settings-control">
          <button
            type="button"
            class="settings-link"
            data-two-step-start
            disabled={busy}
            onclick={startSetup}>{t('twoStep.setUp')}</button
          >
        </div>
      </div>
    {/if}
    <p class="settings-account-error two-step-message" id="two-step-error" role="alert">{error}</p>
    <p class="two-step-message" role="status">{done}</p>
  </section>
{/if}
