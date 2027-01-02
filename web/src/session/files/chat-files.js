// Which files belong below which entry of the chat: those a message names, and at the
// end of a turn those the run made. Pure; what is on the disk is asked later.
import { marked } from 'marked';
import { resultText } from '../activity/activity-rows.js';
import {
  candidates,
  fileKind,
  fileOfAddress,
  filesInText,
  foldersOf,
  isAbsolute,
  isSameFile,
  nameHasFile,
} from './file-names.js';

const MAX_FOLDERS = 3;
// Output of these names many files that the run did not make. The time of a file tells
// too, but asking about each one costs.
const LISTING_TOOLS = new Set(['read', 'grep', 'find', 'ls']);
const WRITING_TOOLS = new Set(['write', 'edit']);
// The clock of a message and that of the disk.
const TOLERANCE_MS = 2000;

const texts = (message) =>
  typeof message.content === 'string'
    ? [message.content]
    : (message.content || []).filter((block) => block?.type === 'text').map((block) => block.text);

/** The files Markdown names, as { name, isLink }. Pictures in it show in their place. */
export function mentionedFiles(text) {
  if (!text || !nameHasFile(text)) return [];
  const found = new Map();
  const embedded = new Set();
  const add = (name, isLink = false) => {
    if (fileKind(name))
      found.set(name, { name, isLink: isLink || Boolean(found.get(name)?.isLink) });
  };
  marked.walkTokens(marked.lexer(text), (token) => {
    if (token.type === 'image') embedded.add(fileOfAddress(token.href));
    else if (token.type === 'link') add(fileOfAddress(token.href), true);
    else if (token.type === 'codespan') {
      const name = token.text.trim().replace(/^@/, '');
      if (fileKind(name) && !/[*{}<>|\n]|:\/\//.test(name) && !/^\S+\s+-/.test(name)) add(name);
    } else if (token.type === 'text' && !token.tokens)
      filesInText(token.text).forEach((name) => add(name));
  });
  return [...found.values()].filter(
    ({ name }, index, all) =>
      !embedded.has(name) && !all.slice(0, index).some((other) => isSameFile(other.name, name)),
  );
}

const milliseconds = (value) => (typeof value === 'number' ? value : Date.parse(value));

function madeBy(call, entry, resultEntry) {
  const args = call.arguments || {};
  const result = resultEntry.message;
  const made = [];
  if (WRITING_TOOLS.has(call.name)) {
    const name = args.path ?? args.file_path;
    if (!result.isError && typeof name === 'string' && fileKind(name))
      made.push({ name, paths: [name], version: resultEntry.id });
    return made;
  }
  if (LISTING_TOOLS.has(call.name)) return made;
  const command = typeof args.command === 'string' ? args.command : '';
  const folders = foldersOf(command);
  const text = [command || JSON.stringify(args), resultText(result)].join('\n');
  for (const name of filesInText(text)) {
    made.push({
      name,
      paths: candidates(name, folders.slice(0, MAX_FOLDERS)),
      since: milliseconds(entry.timestamp) - TOLERANCE_MS,
      until: milliseconds(result.timestamp ?? resultEntry.timestamp) + TOLERANCE_MS,
    });
  }
  return made;
}

function picturesOf(call, resultEntry) {
  const { content } = resultEntry.message;
  if (!Array.isArray(content)) return [];
  const args = call.arguments || {};
  const name = call.name === 'read' ? String(args.path ?? args.file_path ?? '') : '';
  // Its place too: the entry is replaced when the picture is loaded.
  return content.flatMap((block, at) =>
    block?.type === 'image'
      ? [{ name, id: `${resultEntry.id}:${at}`, content, at, entryId: resultEntry.id }]
      : [],
  );
}

function filesOfTurn(entries, withResultPictures) {
  const id = entries[0].id;
  const groups = [];
  const folders = new Map();
  const calls = new Map();
  const made = [];
  const pictures = [];
  const named = [];
  let worked = [];

  for (const entry of entries) {
    const { message } = entry;
    if (message.role === 'toolResult') {
      const asked = calls.get(message.toolCallId);
      if (!asked) continue;
      made.push(...madeBy(asked.call, asked.entry, entry));
      pictures.push(...picturesOf(asked.call, entry));
      continue;
    }
    if (message.role !== 'user' && message.role !== 'assistant') continue;
    folders.set(entry.id, worked);
    const files = texts(message)
      .flatMap(mentionedFiles)
      .map((file) => {
        // Of several files with this name, the one this turn worked on is meant.
        const known = made
          .filter(({ name }) => isAbsolute(name) && isSameFile(name, file.name))
          .map(({ name }) => name);
        const paths = [...known.reverse(), ...candidates(file.name, worked)];
        return { ...file, paths: [...new Set(paths)].slice(0, MAX_FOLDERS + 1) };
      });
    named.push(...files);
    if (files.length)
      groups.push({ id: `in:${entry.id}`, entryIds: [entry.id], atEnd: false, turn: id, files });
    for (const block of Array.isArray(message.content) ? message.content : []) {
      if (block?.type !== 'toolCall') continue;
      calls.set(block.id, { call: block, entry });
      const next = foldersOf(block.arguments?.command);
      if (next.length) worked = [...new Set([...next, ...worked])].slice(0, MAX_FOLDERS);
    }
  }

  const isNamed = ({ name }) => name && named.some((other) => isSameFile(other.name, name));
  // The last one counts: a file made again shows as it is now.
  const lastMade = new Map(made.map((file) => [file.name, file]));
  const files = [
    ...(withResultPictures ? pictures.filter((picture) => !isNamed(picture)) : []),
    ...made.filter((file) => lastMade.get(file.name) === file && !isNamed(file)),
  ];
  if (files.length) {
    const entryIds = entries.map((entry) => entry.id).reverse();
    groups.push({ id: `end:${id}`, entryIds, atEnd: true, turn: id, files });
  }
  for (const file of named)
    file.copy = pictures.findLast(({ name }) => name && isSameFile(name, file.name));
  return { groups, folders };
}

// By the first entry of a turn. A long session has thousands of entries, and each new
// one changes only the last turn.
const knownTurns = new WeakMap();

function cachedTurn(entries, withResultPictures) {
  const known = knownTurns.get(entries[0]);
  if (
    known?.withResultPictures === withResultPictures &&
    known.entries.length === entries.length &&
    known.entries.every((entry, index) => entry === entries[index])
  )
    return known.found;
  const found = filesOfTurn(entries, withResultPictures);
  knownTurns.set(entries[0], { entries, withResultPictures, found });
  return found;
}

/**
 * Groups of files as { id, entryIds, atEnd, turn, files }; they show below the first of
 * `entryIds` that is in the chat. A file is { name, paths, isLink } when a message names
 * it, has `since` and `until` when a command may have made it, and `content[at]` when
 * the picture is in the session itself. `folders` tells where the turn of an entry worked,
 * and `turns` which one it is, for the pictures in its Markdown.
 */
export function chatFiles(path, { withResultPictures = true } = {}) {
  const all = [];
  for (const entry of path) {
    if (entry?.type !== 'message' || !entry.message) continue;
    if (!all.length || entry.message.role === 'user') all.push([]);
    all.at(-1).push(entry);
  }
  const groups = [];
  const folders = new Map();
  const turns = new Map();
  for (const entries of all) {
    const found = cachedTurn(entries, withResultPictures);
    groups.push(...found.groups);
    for (const [id, worked] of found.folders) folders.set(id, worked);
    for (const { id } of entries) turns.set(id, entries[0].id);
  }
  return { groups, folders, turns };
}

// A picture of a result is there, or still to come.
const pictureSign = (file) => file && [file.id, Boolean(file.content[file.at].omitted)];

const signature = ({ files }) =>
  JSON.stringify(
    files.map((file) => {
      const { id, name, paths, since, until, version, isLink, copy } = file;
      return id
        ? pictureSign(file)
        : [name, paths, since, until, version, isLink, pictureSign(copy)];
    }),
  );

/** `next`, with every unchanged group of `previous` kept, so that only changed ones ask again. */
export function keepUnchangedGroups(previous, next) {
  const byId = new Map(previous.map((group) => [group.id, group]));
  return next.map((group) => {
    const before = byId.get(group.id);
    return before && before !== group && signature(before) === signature(group)
      ? { ...group, files: before.files }
      : group;
  });
}

/** Groups by the id of the row after which they show. A row stands for one or more entries. */
export function placeGroups(rows, groups) {
  const first = new Map();
  const last = new Map();
  for (const row of rows) {
    const ids = row.entry
      ? [row.entry.id]
      : (row.steps || []).flatMap(({ entryId, resultEntryId }) => [entryId, resultEntryId]);
    for (const id of ids) {
      // What a message names belongs to its text, not to the line of its calls.
      if (row.entry || !first.has(id)) first.set(id, row.id);
      last.set(id, row.id);
    }
  }
  const placed = new Map();
  for (const group of groups) {
    const rowOf = group.atEnd ? last : first;
    const rowId = rowOf.get(group.entryIds.find((id) => rowOf.has(id)));
    if (rowId === undefined) continue;
    placed.set(rowId, [...(placed.get(rowId) || []), group]);
  }
  return placed;
}
