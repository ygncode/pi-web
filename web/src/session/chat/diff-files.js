// The changed files as the diff window lists them: which come first, which are
// probably less important, and which the user has already seen.
import { FileBraces, FileCode, FileText, Image, SquareTerminal } from '../../shared/icons.js';
import { loadJSON, machineStorageKey, saveJSON } from '../../shared/storage.js';

const TEST =
  /(^|\/)(tests?|__tests__|specs?|e2e|fixtures|testdata)\/|[._-](test|spec)\.[^/]+$|(^|\/)test_[^/]+\.py$/i;
const DOCUMENT = /(^|\/)docs?\/|\.(md|mdx|rst|adoc)$|(^|\/)(licen[cs]e|changelog)[^/]*$/i;
const GENERATED =
  /(^|\/)(dist|vendor|node_modules|__snapshots__)\/|(^|\/)(package-lock\.json|pnpm-lock\.yaml|go\.sum|bun\.lockb)$|\.(lock|min\.js|min\.css|map|snap|pb\.go)$/i;

const SOURCE_RANK = 0;

function rankOf({ name, type }) {
  if (type === 'deleted') return 4;
  if (GENERATED.test(name)) return 3;
  if (TEST.test(name)) return 1;
  if (DOCUMENT.test(name)) return 2;
  return SOURCE_RANK;
}

// Changes whenever the diff of the file does (cyrb53, not for security).
function fingerprint(diff) {
  const text = JSON.stringify([
    diff.type,
    diff.prevName,
    diff.prevMode,
    diff.mode,
    diff.hunks.length === 0 && diff.newObjectId,
    diff.hunks.map((hunk) => hunk.hunkSpecs),
    diff.deletionLines,
    diff.additionLines,
  ]);
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function listDiffFiles(diffs) {
  const files = diffs.map((diff) => {
    const slash = diff.name.lastIndexOf('/');
    return {
      path: diff.name,
      name: diff.name.slice(slash + 1),
      folder: diff.name.slice(0, slash + 1),
      type: diff.type,
      added: diff.hunks.reduce((sum, hunk) => sum + hunk.additionLines, 0),
      removed: diff.hunks.reduce((sum, hunk) => sum + hunk.deletionLines, 0),
      rank: rankOf(diff),
      fingerprint: fingerprint(diff),
      diff,
    };
  });
  // Nothing is less important when there is nothing else, e.g. in a change to the docs.
  const hasSource = files.some((file) => file.rank === SOURCE_RANK);
  const sorted = files
    .map((file) => ({ ...file, isLessImportant: hasSource && file.rank !== SOURCE_RANK }))
    .sort((a, b) => a.rank - b.rank || compare(a.folder, b.folder) || compare(a.name, b.name));
  return [
    // As the tree shows them, so that "next file" is the next row.
    ...fileTree(sorted.filter((file) => !file.isLessImportant)).flatMap(({ file }) => file ?? []),
    ...sorted.filter((file) => file.isLessImportant),
  ];
}

/**
 * Rows of a tree: `{ folder, label, depth }` or `{ file, depth }`, folders first.
 * Folders that hold nothing but one other folder share a row with it.
 */
export function fileTree(files) {
  const newFolder = () => ({ folders: new Map(), files: [] });
  const root = newFolder();
  for (const file of files) {
    let folder = root;
    for (const name of file.folder.split('/').filter(Boolean)) {
      if (!folder.folders.has(name)) folder.folders.set(name, newFolder());
      folder = folder.folders.get(name);
    }
    folder.files.push(file);
  }
  const rowsOf = (parent, path, depth) => [
    ...[...parent.folders]
      .sort(([a], [b]) => compare(a, b))
      .flatMap(([name, folder]) => {
        let label = name;
        while (!folder.files.length && folder.folders.size === 1) {
          const [[onlyName, onlyFolder]] = folder.folders;
          label += `/${onlyName}`;
          folder = onlyFolder;
        }
        const folderPath = `${path}${label}/`;
        return [{ folder: folderPath, label, depth }, ...rowsOf(folder, folderPath, depth + 1)];
      }),
    ...parent.files.map((file) => ({ file, depth })),
  ];
  return rowsOf(root, '', 0);
}

/** The separate changes in a file, as line numbers of its old and new version. */
export function listChanges({ hunks }) {
  return hunks.flatMap((hunk) => {
    let oldLine = hunk.deletionStart;
    let newLine = hunk.additionStart;
    return hunk.hunkContent.flatMap((part) => {
      if (part.type === 'context') {
        oldLine += part.lines;
        newLine += part.lines;
        return [];
      }
      const change = {
        oldStart: oldLine,
        oldEnd: oldLine + part.deletions,
        newStart: newLine,
        newEnd: newLine + part.additions,
      };
      oldLine = change.oldEnd;
      newLine = change.newEnd;
      return [change];
    });
  });
}

/** What happened to a file: the letter git uses, and its name. */
export function fileStatus(type) {
  if (type === 'new') return { letter: 'A', label: 'diff.typeNew' };
  if (type === 'deleted') return { letter: 'D', label: 'diff.typeDeleted' };
  if (type.startsWith('rename')) return { letter: 'R', label: 'diff.typeRenamed' };
  return { letter: 'M', label: 'diff.typeChanged' };
}

/** Whether the line of a comment is still in the diff. */
export function isInDiff(diff, { side, endLine }) {
  return diff.hunks.some((hunk) => {
    const [start, count] =
      side === 'old'
        ? [hunk.deletionStart, hunk.deletionCount]
        : [hunk.additionStart, hunk.additionCount];
    return endLine >= start && endLine < start + count;
  });
}

const FILE_ICONS = [
  [/\.(md|mdx|txt|rst|adoc)$/i, FileText],
  [/\.(json|jsonc|ya?ml|toml|lock)$/i, FileBraces],
  [/\.(sh|bash|zsh|fish|ps1|bat)$/i, SquareTerminal],
  [/\.(png|jpe?g|gif|webp|avif|ico|svg)$/i, Image],
];

export function fileIcon(name) {
  return FILE_ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? FileCode;
}

const SEEN_KEY = 'pi-web:v1:diff:seen';
const MAX_SESSIONS = 30;

// { [path]: fingerprint of the diff that was seen }
export function loadSeen(sessionId, machineId) {
  return loadJSON(machineStorageKey(SEEN_KEY, machineId), {})?.[sessionId] ?? {};
}

export function saveSeen(sessionId, machineId, seen) {
  const key = machineStorageKey(SEEN_KEY, machineId);
  const sessions = Object.entries(loadJSON(key, {}) ?? {}).filter(([id]) => id !== sessionId);
  sessions.push([sessionId, seen]);
  saveJSON(key, Object.fromEntries(sessions.slice(-MAX_SESSIONS)));
}
