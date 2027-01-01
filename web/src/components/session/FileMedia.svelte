<script>
  // A picture, video or sound from the disk of the session's machine. It puts no text
  // into the page: notes on a message count the characters of its text.
  import { t } from '../../shared/i18n.js';
  import { fileText, fileUrl } from '../../session/files/file-info.js';
  import { baseName } from '../../session/files/file-names.js';
  import { keepAtBottom } from '../../session/files/keep-at-bottom.js';
  import { nearScreen } from '../../session/files/near-screen.js';

  let { info, label = '', sessionId, machineId, gallery = undefined, onFail = () => {} } = $props();

  const file = $derived({ machineId, sessionId, path: info.fullPath, modified: info.modified });
  const name = $derived(baseName(info.fullPath));
  let isNear = $state(false);
  let drawing = $state('');

  // Its place is kept from the start: a picture that grows when it arrives moves the chat
  // away from its end. The server cannot tell the size of every kind.
  const UNKNOWN_SIZE = { width: 320, height: 180 };
  let loadedSize = $state.raw(null);
  const size = $derived(loadedSize || (info.width && info.height ? info : UNKNOWN_SIZE));

  function noteSize(width, height) {
    if (!width || !height || (width === size.width && height === size.height)) return;
    keepAtBottom();
    loadedSize = { width, height };
  }

  $effect(() => {
    if (info.kind !== 'svg' || !isNear) return undefined;
    let isWanted = true;
    // As a picture a drawing cannot run anything, and it never gets an address here.
    fileText(file).then(
      (text) => {
        if (isWanted) drawing = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
      },
      () => isWanted && onFail(),
    );
    return () => (isWanted = false);
  });
</script>

{#if info.kind === 'video'}
  <span class="file-video" use:nearScreen={() => (isNear = true)}>
    <!-- svelte-ignore a11y_media_has_caption -->
    <!-- The time makes Safari on phones draw a first picture. -->
    <video
      controls
      playsinline
      preload="metadata"
      aria-label={label || name}
      title={name}
      src={isNear ? `${fileUrl(file)}#t=0.001` : undefined}
      style:--media-width={size.width}
      style:--media-height={size.height}
      onloadedmetadata={({ currentTarget }) =>
        noteSize(currentTarget.videoWidth, currentTarget.videoHeight)}
      onerror={onFail}
    ></video>
  </span>
{:else if info.kind === 'audio'}
  <audio
    class="file-audio"
    controls
    preload="none"
    aria-label={label || name}
    title={name}
    src={fileUrl(file)}
    onerror={onFail}
  ></audio>
{:else}
  <button
    type="button"
    class="image-button"
    data-gallery={gallery}
    aria-label={t('files.enlarge', { name: label || name })}
    title={name}
    use:nearScreen={() => (isNear = true)}
    ><img
      class="zoomable"
      src={info.kind === 'svg' ? drawing || undefined : fileUrl(file)}
      style:--media-width={size.width}
      style:--media-height={size.height}
      onload={({ currentTarget }) =>
        noteSize(currentTarget.naturalWidth, currentTarget.naturalHeight)}
      loading="lazy"
      decoding="async"
      alt={label || name}
      data-name={name}
      onpi-picture-needed={() => (isNear = true)}
      onerror={onFail}
    /></button
  >
{/if}
