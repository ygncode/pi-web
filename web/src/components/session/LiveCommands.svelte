<script>
  import { createChatApi } from '../../session/chat/chat-api.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { showToast } from '../../shared/toast.js';
  import { t } from '../../shared/i18n.js';
  import UserCommand from './UserCommand.svelte';

  let { commands, sessionId = '' } = $props();
  const chatApi = createChatApi({ machineId: viewMachine() });
  let stoppingId = $state(0);

  async function stop({ startedAt }) {
    stoppingId = startedAt;
    try {
      const response = await chatApi.stopBash(sessionId);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      stoppingId = 0;
      showToast(t('command.stopFailed', { error: error.message }), { duration: 4000 });
    }
  }
</script>

{#if commands.list.length > 0}
  <div class="live-commands">
    {#each commands.list as command (command.startedAt)}
      <UserCommand
        {...command}
        isStopping={stoppingId === command.startedAt}
        onStop={() => stop(command)}
      />
    {/each}
  </div>
{/if}
