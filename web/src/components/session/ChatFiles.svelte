<script>
  // The files of one group (see chat-files.js): pictures in a grid, players for video
  // and sound, and a card for each document that opens it in the Artifacts tab.
  import { icon, ChevronRight, FileCode, FileText } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { readArtifactSettings } from '../../session/artifacts/artifact-filter.js';
  import { findFile } from '../../session/files/file-info.js';
  import { baseName } from '../../session/files/file-names.js';
  import { problemText } from '../../session/files/file-words.js';
  import { keepAtBottom } from '../../session/files/keep-at-bottom.js';
  import { nearScreen } from '../../session/files/near-screen.js';
  import { resultImage } from '../../session/render/result-image.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import FileMedia from './FileMedia.svelte';

  let { group, sessionId } = $props();

  const machineId = viewMachine();
  const MAX_PICTURES = 4;
  const MAX_OTHERS = 3;

  let isNear = $state(false);
  let showsAll = $state(false);
  // By file: what the machine says of it. A live update builds the group anew.
  let found = $state.raw(new Map());
  const keyOf = (file) => file.id || `${file.paths.join('\n')}\n${file.since || ''}`;

  $effect(() => {
    if (!isNear) return undefined;
    let isWanted = true;
    const { files } = group;
    void Promise.all(
      files.map(async (file) => {
        if (file.content) return [keyOf(file), null];
        const { paths, since, until } = file;
        return [keyOf(file), await findFile({ machineId, sessionId, paths, since, until })];
      }),
    ).then((infos) => {
      if (!isWanted) return;
      keepAtBottom();
      found = new Map(infos);
    });
    return () => (isWanted = false);
  });

  let failed = $state.raw([]);
  const documents = readArtifactSettings(window.localStorage).enabled;

  const shown = $derived.by(() => {
    const items = { pictures: [], players: [], documents: [], problems: [] };
    const seen = [];
    for (const file of group.files) {
      const key = keyOf(file);
      if (!found.has(key)) continue;
      const info = found.get(key);
      const picture = file.content ? file : file.copy;
      if (info?.state === 'ok' && !failed.includes(key)) {
        if (seen.includes(info.fullPath)) continue;
        seen.push(info.fullPath);
        const item = { key, file, info };
        if (['image', 'svg'].includes(info.kind)) items.pictures.push(item);
        else if (['video', 'audio'].includes(info.kind)) items.players.push(item);
        else if (documents) items.documents.push(item);
      } else if (picture) {
        items.pictures.push({ key, file, picture });
      } else if (info && !file.since && (file.isLink || info.state !== 'missing')) {
        const state = failed.includes(key) ? 'failed' : info.state;
        items.problems.push({ key, text: problemText(state, baseName(file.name)) });
      }
    }
    return items;
  });
  const isEmpty = $derived(Object.values(shown).every((items) => items.length === 0));
  const limit = $derived(showsAll ? Infinity : MAX_OTHERS);
  const hiddenCount = $derived(
    Math.max(0, shown.players.length - limit) + Math.max(0, shown.documents.length - limit),
  );

  const fail = (key) => (failed = [...failed, key]);
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div class="chat-files" class:empty={isEmpty} use:nearScreen={() => (isNear = true)}>
  {#if shown.pictures.length}
    <div class="chat-pictures" class:single={shown.pictures.length === 1}>
      {#each shown.pictures as { key, file, info, picture }, index (key)}
        {@const more = index === MAX_PICTURES - 1 ? shown.pictures.length - MAX_PICTURES : 0}
        <div class="chat-picture" hidden={index >= MAX_PICTURES}>
          {#if info}
            <FileMedia
              {info}
              {sessionId}
              {machineId}
              gallery={group.turn}
              onFail={() => fail(key)}
            />
          {:else}
            {@const name = baseName(file.name) || t('files.picture', { number: index + 1 })}
            <button
              type="button"
              class="image-button"
              data-gallery={group.turn}
              aria-label={t('files.enlarge', { name })}
              title={name}
              ><img
                class="zoomable"
                data-name={name}
                alt={name}
                use:resultImage={{
                  image: picture.content[picture.at],
                  entryId: picture.entryId,
                  name,
                }}
              /></button
            >
          {/if}
          {#if more > 0}<span class="chat-picture-more" aria-hidden="true">+{more}</span>{/if}
        </div>
      {/each}
    </div>
  {/if}
  {#each shown.players.slice(0, limit) as { key, info } (key)}
    <figure class="chat-player">
      <FileMedia {info} {sessionId} {machineId} onFail={() => fail(key)} />
      <figcaption title={info.fullPath}>{baseName(info.fullPath)}</figcaption>
    </figure>
  {/each}
  {#each shown.documents.slice(0, limit) as { key, info } (key)}
    <button
      type="button"
      class="file-card"
      title={info.fullPath}
      onclick={() => sessionRuntime.showArtifact?.(info.fullPath)}
    >
      <span class="file-card-icon"
        >{@html icon(info.kind === 'html' ? FileCode : FileText, { size: 18 })}</span
      >
      <span class="file-card-text">
        <span class="file-card-name">{baseName(info.fullPath)}</span>
        <span class="file-card-kind"
          >{t(info.kind === 'html' ? 'files.webPage' : 'files.document')}</span
        >
      </span>
      <span class="file-card-chevron">{@html icon(ChevronRight, { size: 16 })}</span>
    </button>
  {/each}
  {#if hiddenCount > 0}
    <button type="button" class="chat-files-more" onclick={() => (showsAll = true)}
      >{t('files.showMore', { count: hiddenCount })}</button
    >
  {/if}
  {#each shown.problems as { key, text } (key)}<p class="file-problem">{text}</p>{/each}
</div>
