<script>
  import { t } from '../../../shared/i18n.js';
  import { icon, RefreshCw } from '../../../shared/icons.js';
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->

<div id="pi-chat-model-popup" class="pi-chat-model-popup" style="display: none">
  <div class="pi-chat-model-search-row">
    <input
      type="text"
      id="pi-chat-model-search"
      class="pi-chat-model-search"
      placeholder={t('composer.searchModels')}
      autocomplete="off"
    />
    <button
      type="button"
      id="pi-chat-model-refresh"
      class="pi-chat-model-refresh"
      title={t('composer.refreshModels')}
      aria-label={t('composer.refreshModels')}>{@html icon(RefreshCw, { size: 13 })}</button
    >
  </div>
  <div id="pi-chat-model-list" class="pi-chat-model-list"></div>
</div>
<div id="pi-chat-thinking-popup" class="pi-chat-thinking-popup" style="display: none">
  <div id="pi-chat-thinking-list" class="pi-chat-thinking-list"></div>
</div>
<div id="pi-chat-slash-popup" class="pi-chat-slash-popup" style="display: none">
  <div id="pi-chat-slash-list" class="pi-chat-slash-list"></div>
</div>
<div id="pi-chat-mention-popup" class="pi-chat-slash-popup" style="display: none">
  <div id="pi-chat-mention-list" class="pi-chat-slash-list"></div>
</div>
