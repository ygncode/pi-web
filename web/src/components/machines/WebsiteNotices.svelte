<script>
  // On the piremotecontrol website: what is said once, one at a time. It floats above the
  // message box. In Settings it is part of the page (.website-notices), because it would
  // cover the buttons there, also those it speaks of.
  import LiveTimeNotice from './LiveTimeNotice.svelte';
  import MachineNamesNotice from './MachineNamesNotice.svelte';
  import ServiceAutoUpdateNotice from './ServiceAutoUpdateNotice.svelte';
  import TerminalNotice from './TerminalNotice.svelte';
</script>

<TerminalNotice />
<MachineNamesNotice />
<LiveTimeNotice />
<ServiceAutoUpdateNotice />
