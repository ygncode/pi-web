<script>
  import { pageUrl } from '../shared/machine.js';
  import { onMount } from 'svelte';
  import { viewMachine } from '../shared/view-machine.svelte.js';
  import { claimTitle, withAppName } from '../shared/document-title.js';
  import { t } from '../shared/i18n.js';

  const homeUrl = pageUrl('/', viewMachine());

  onMount(() => {
    const pageTitle = claimTitle(withAppName(t('notFound.heading')));
    return pageTitle.release;
  });
</script>

<section class="not-found" data-not-found>
  <div class="not-found-inner">
    <video
      class="not-found-cat"
      src="/cat.webm"
      autoplay
      loop
      muted
      playsinline
      aria-label={t('notFound.catAlt')}
    ></video>
    <p class="not-found-code">404</p>
    <h1 class="not-found-heading">{t('notFound.heading')}</h1>
    <p class="not-found-message">{t('notFound.message')}</p>
    <a class="btn-primary not-found-home" href={homeUrl}>{t('notFound.back')}</a>
  </div>
</section>
