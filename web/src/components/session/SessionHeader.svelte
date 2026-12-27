<script>
  import { onDestroy, onMount } from 'svelte';
  import { claimTitle } from '../../shared/document-title.js';
  import { t } from '../../shared/i18n.js';
  import { navigate } from '../../shared/navigation.js';
  import { apiUrl, pageUrl } from '../../shared/machine.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { showToast } from '../../shared/toast.js';
  import { copyToClipboard } from '../../shared/clipboard.js';
  import SessionHeaderLeft from './SessionHeaderLeft.svelte';
  import SessionHeaderRight from './SessionHeaderRight.svelte';
  import { addressNamesSession } from '../../session/session-address.js';
  import { sessionTitle, setSessionTitle } from '../../session/session-title.svelte.js';
  let { title = 'Session', cwd = '', sessionId = '', sessionUUID = '' } = $props();
  const machineId = viewMachine();

  // The title prop seeds the shared store (and re-seeds it on session switch);
  // renames/auto-titling update the store, which this component renders and
  // mirrors into document.title.
  $effect(() => setSessionTitle(title, sessionId, machineId));
  const pageTitle = claimTitle();
  $effect(() => pageTitle.set(sessionTitle.name));
  onDestroy(pageTitle.release);

  // Resume ("Terminal") + New Session behavior, absorbed from the former
  // live/resume-button.js and live/new-session-button.js (Svelte migration
  // Phase 3). These are hidden command-relay buttons that the command menu and
  // header buttons .click() by id; live-only (export omits this header).

  async function copyText(text, onCopied) {
    if (await copyToClipboard(text)) onCopied();
  }

  // Passive "Copied" toast — does NOT mutate the resume button's own text.
  function showResumeCopiedNotice(command) {
    showToast(t('common.copied'), { id: 'resume-copy-notice', duration: 1200, title: command });
  }

  const newSessionToast = (text) => showToast(text, { id: 'new-session-toast', duration: 2500 });

  onMount(() => {
    const resumeBtn = document.getElementById('resume-btn');
    const newBtn = document.getElementById('new-btn');
    let unmounted = false;

    const onResume = () => {
      const resumeSessionArg = sessionUUID || sessionId;
      if (!resumeSessionArg) return;
      const command = 'pi --session ' + resumeSessionArg;
      copyText(command, () => showResumeCopiedNotice(command));
    };

    const onNew = async () => {
      if (!cwd) {
        newSessionToast('No working directory available for this session');
        return;
      }
      const originalHTML = newBtn.innerHTML;
      newBtn.innerHTML = '<span class="working-dots"></span>';
      newBtn.disabled = true;
      try {
        const response = await fetch(apiUrl('/api/new-session', machineId), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: cwd, sourceSessionId: sessionId }),
        });
        const data = await response.json();
        if (data.error) {
          newSessionToast(data.error || 'Failed to create session');
        } else if (data.id) {
          if (!unmounted && addressNamesSession({ sessionId, machineId })) {
            navigate(pageUrl('/session?id=' + encodeURIComponent(data.id), machineId));
            return;
          }
        } else {
          newSessionToast('Failed to create session');
        }
      } catch (err) {
        newSessionToast(err.message || 'Network error');
      }
      newBtn.innerHTML = originalHTML;
      newBtn.disabled = false;
    };

    resumeBtn?.addEventListener('click', onResume);
    newBtn?.addEventListener('click', onNew);
    return () => {
      unmounted = true;
      resumeBtn?.removeEventListener('click', onResume);
      newBtn?.removeEventListener('click', onNew);
    };
  });
</script>

<div style="display:none">
  <button id="theme-toggle" title="Toggle light/dark theme">Theme</button>
  <button id="notify-toggle" title="Notify when response is ready" aria-pressed="false"
    >Notify</button
  >
  <button id="resume-btn" title="Copy pi --session command to clipboard">Terminal</button>
  <button id="new-btn" title="New Session">Session</button>
</div>

<div class="session-header-bar">
  <SessionHeaderLeft />
  <span class="session-header-title" id="session-header-title">{sessionTitle.name || title}</span>
  <SessionHeaderRight {machineId} />
</div>
