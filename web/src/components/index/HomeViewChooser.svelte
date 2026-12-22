<script>
  // First-run choice of what opening pi-web shows. Shown by <SessionsPage> while
  // the server-backed home-view setting is still unset; the same choice lives in
  // Settings → Sessions list afterwards.
  import { t } from '../../shared/i18n.js';
  import { icon, List, MessageSquare } from '../../shared/icons.js';

  let { open = false, saving = false, error = '', onChoose = () => {} } = $props();

  const options = [
    { view: 'list', icon: List, label: 'settings.homeViewList', hint: 'index.homeViewListHint' },
    {
      view: 'session',
      icon: MessageSquare,
      label: 'settings.homeViewSession',
      hint: 'index.homeViewSessionHint',
    },
  ];
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->

<div
  class="modal-overlay home-view-overlay"
  class:visible={open}
  class:open
  role="presentation"
  data-home-view-chooser
>
  <div
    class="modal home-view-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="homeViewTitle"
  >
    <h2 id="homeViewTitle">{t('index.homeViewTitle')}</h2>
    <p class="home-view-intro">{t('index.homeViewIntro')}</p>
    <div class="home-view-options">
      {#each options as option (option.view)}
        <button
          type="button"
          class="home-view-option"
          data-home-view={option.view}
          disabled={saving}
          onclick={() => onChoose(option.view)}
        >
          <span class="home-view-option-icon">{@html icon(option.icon, { size: 18 })}</span>
          <span class="home-view-option-text">
            <span class="home-view-option-label">{t(option.label)}</span>
            <span class="home-view-option-hint">{t(option.hint)}</span>
          </span>
        </button>
      {/each}
    </div>
    <div class="modal-error" role="alert">{error}</div>
  </div>
</div>
