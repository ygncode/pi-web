<script>
  import { icon, Settings } from '../../shared/icons.js';
  import { shortcutLabel } from '../../shared/keybindings.js';
  import { t } from '../../shared/i18n.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { pageUrl } from '../../shared/machine.js';
  import { showsAllMachines } from '../../index/other-machines.svelte.js';
  import { keepScroll } from '../../shared/keep-scroll.svelte.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import { getSpinnerConfig } from '../../session/live/chat-preview.js';
  import { defaultCreateSession } from '../../index/sessions.js';
  import { listedMachines } from '../machines/machine-entries.js';
  import MachineSwitcher from '../machines/MachineSwitcher.svelte';
  import SidebarArchive from './SidebarArchive.svelte';
  import SidebarMachineGroup from './SidebarMachineGroup.svelte';
  import SidebarProjectList from './SidebarProjectList.svelte';

  let {
    cwd = '',
    currentSessionId = '',
    index = null,
    createSession = defaultCreateSession,
    // Session id → project path.
    runningSessionIds = null,
    unseenDoneSessionIds = null,
  } = $props();

  let listEl = $state(null);
  keepScroll(
    () => listEl,
    () => (showsAllMachines() ? 'all' : pageMachineId()),
  );

  let spinnerChar = $state('');
  let spinnerStyle = $state('');

  const machines = $derived(listedMachines(index));
  const anyRunning = $derived(
    runningSessionIds?.size > 0 || machines.some((machine) => machine.running?.size > 0),
  );
  const projectCount = $derived(
    machines.reduce(
      (count, machine) => count + machine.index.projects(machine.current ? cwd : '').length,
      0,
    ),
  );

  $effect(() => {
    if (!anyRunning) {
      spinnerChar = '';
      spinnerStyle = '';
      return;
    }

    const config = getSpinnerConfig(window);
    let frame = 0;
    spinnerChar = config.frames[0] || '';
    spinnerStyle = `font-family:${config.fontFamily};width:${config.width}`;
    const timer = window.setInterval(() => {
      frame = (frame + 1) % config.frames.length;
      spinnerChar = config.frames[frame] || '';
    }, config.interval);
    return () => window.clearInterval(timer);
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div class="sidebar-projects-list" bind:this={listEl}>
  {#each machines as machine (machine.id)}
    {@const running = machine.current ? runningSessionIds : machine.running}
    <SidebarMachineGroup
      {machine}
      list="projects"
      running={running?.size > 0}
      {spinnerChar}
      {spinnerStyle}
    >
      <SidebarProjectList
        machineId={machine.id}
        index={machine.index}
        unavailable={!machine.current && machine.status !== 'ready'}
        {createSession}
        cwd={machine.current ? cwd : ''}
        currentSessionId={machine.current ? currentSessionId : ''}
        runningSessionIds={running}
        unseenDoneSessionIds={machine.current ? unseenDoneSessionIds : machine.unseenDone}
        {spinnerChar}
        {spinnerStyle}
      />
    </SidebarMachineGroup>
  {/each}
</div>

<SidebarArchive {index} />

<div class="tree-status">
  <span>
    {t('session.projectsStatus', { loaded: projectCount, total: projectCount })}
  </span>
  <MachineSwitcher />
  <a
    href={pageUrl('/settings', pageMachineId())}
    class="sidebar-settings-link"
    title={`${t('common.settings')} (${shortcutLabel('open-settings')})`}
    aria-label={t('common.settings')}
    onclick={(event) => handleNavClick(event, pageUrl('/settings', pageMachineId()))}
  >
    {@html icon(Settings, { size: 14 })}
  </a>
</div>
