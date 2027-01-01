import { SvelteMap, SvelteSet } from 'svelte/reactivity';

// The folders of the Files tab. A folder is read when it is opened, never before.
const MAX_READS = 3;

export const parentFolder = (path) => path.slice(0, Math.max(0, path.lastIndexOf('/')));

function foldersTo(path) {
  const folders = [];
  for (let folder = path; folder; folder = parentFolder(folder)) folders.unshift(folder);
  return folders;
}

/** `read(folder, signal)` answers { files, truncated }; the session's own folder is ''. */
export function createFolderTree(read) {
  const listings = new SvelteMap();
  const open = new SvelteSet();
  let isCurrent = $state(false);
  let focused = $state('');
  let wantsFocus = $state(false);
  const reading = new SvelteMap();
  let refreshes = 0;

  const has = (files, path) => files.some((entry) => entry.path === path);

  // Opened from a link or a search, but ignored by Git or past the end of a long listing.
  const leftOut = (folder, files) =>
    [...open]
      .filter(
        (path) => parentFolder(path) === folder && listings.get(path)?.files && !has(files, path),
      )
      .map((path) => ({ path, isDir: true }));

  const rows = $derived.by(() => {
    const found = [];
    const addFolder = (folder, level) => {
      const listing = listings.get(folder);
      const addNote = (note) => found.push({ key: `${note}:${folder}`, note, level });
      if (!listing) return addNote('loading');
      if (listing.failed) return addNote('failed');
      const entries = [...listing.files, ...leftOut(folder, listing.files)];
      if (!entries.length) addNote('empty');
      entries.forEach((entry, index) => {
        const isOpen = entry.isDir && open.has(entry.path);
        found.push({
          key: `/${entry.path}`,
          entry,
          name: entry.path.slice(entry.path.lastIndexOf('/') + 1),
          level,
          isOpen,
          position: index + 1,
          siblings: listing.truncated ? -1 : entries.length,
        });
        if (isOpen) addFolder(entry.path, level + 1);
      });
      if (listing.truncated) addNote('limited');
    };
    addFolder('', 1);
    return found;
  });

  async function readFolder(folder) {
    reading.get(folder)?.abort();
    const controller = new AbortController();
    reading.set(folder, controller);
    let listing;
    try {
      listing = await read(folder, controller.signal);
    } catch {
      listing = { failed: true };
    }
    if (controller.signal.aborted) return;
    reading.delete(folder);
    listings.set(folder, listing);
  }

  async function readFolders(folders) {
    const refresh = refreshes;
    const queue = [...folders];
    const readNext = async () => {
      while (queue.length && refresh === refreshes) await readFolder(queue.shift());
    };
    await Promise.all(Array.from({ length: MAX_READS }, readNext));
    if (refresh !== refreshes) return;
    for (const path of [...open]) {
      const around = listings.get(parentFolder(path))?.files;
      const isGone = around && listings.get(path)?.failed && !has(around, path);
      if (isGone) close(path);
    }
  }

  function shownFolders(below = '') {
    return [...open].filter(
      (path) =>
        (!below || path === below || path.startsWith(`${below}/`)) &&
        foldersTo(path).every((folder) => open.has(folder)),
    );
  }

  function close(path) {
    listings.delete(path);
    return open.delete(path);
  }

  function stop() {
    refreshes++;
    isCurrent = false;
    for (const controller of reading.values()) controller.abort();
    reading.clear();
  }

  return {
    get rows() {
      return rows;
    },
    /** The session's own folder, or null before it is read. */
    get root() {
      return listings.get('') ?? null;
    },
    /** Whether everything shown was read since the last refresh began. */
    get isCurrent() {
      return isCurrent;
    },
    get focused() {
      return focused;
    },
    set focused(path) {
      focused = path;
      wantsFocus = false;
    },
    /** Whether `focused` is to get the focus as soon as it is in `rows`. */
    get wantsFocus() {
      return wantsFocus;
    },
    set wantsFocus(wanted) {
      wantsFocus = wanted;
    },
    stop,
    close,
    /** Reads the folders on screen again. What is there stays until the answer comes. */
    async refresh() {
      stop();
      const refresh = refreshes;
      const shown = shownFolders();
      for (const path of [...open]) if (!shown.includes(path)) open.delete(path);
      for (const folder of [...listings.keys()])
        if (folder && !open.has(folder)) listings.delete(folder);
      await readFolders(['', ...shown]);
      if (refresh === refreshes) isCurrent = true;
    },
    toggle(path) {
      if (open.delete(path)) return false;
      open.add(path);
      readFolders(shownFolders(path));
      return true;
    },
    /** Opens a folder and those it is in. They are read by the next refresh. */
    reveal(path) {
      for (const folder of foldersTo(path)) open.add(folder);
      focused = path;
      isCurrent = false;
    },
  };
}
