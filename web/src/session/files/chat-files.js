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

const mentionsByText = new Map();
const MAX_REMEMBERED = 2000;

/** The files Markdown names, as { name, isLink }. Pictures in it show in their place. */
export function mentionedFiles(text) {
  if (!text || !nameHasFile(text)) return [];
  const known = mentionsByText.get(text);
  if (known) return known;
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
  const mentions = [...found.values()].filter(
    ({ name }, index, all) =>
      !embedded.has(name) && !all.slice(0, index).some((other) => isSameFile(other.name, name)),
  );
  if (mentionsByText.size >= MAX_REMEMBERED) mentionsByText.clear();
  mentionsByText.set(text, mentions);
  return mentions;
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
  return content
    .filter((block) => block?.type === 'image')
    .map((image, index) => ({
      name,
      id: `${resultEntry.id}:${index}`,
      image,
      entryId: resultEntry.id,
    }));
}

/**
 * Groups of files as { id, entryIds, atEnd, turn, files }; they show below the first of
 * `entryIds` that is in the chat. A file is { name, paths,
 * isLink } when a message names it, has `since` and `until` when a command may have made
 * it, and `image` when the picture is in the session itself. `folders` tells where the
 * turn of an entry worked, and `turns` which one it is, for the pictures in its Markdown.
 */
export function chatFiles(path, { withResultPictures = true } = {}) {
  const groups = [];
  const folders = new Map();
  const turns = new Map();
  const newTurn = (id) => ({
    id,
    entryIds: [],
    made: [],
    pictures: [],
    named: [],
    folders: [],
    calls: new Map(),
  });
  let turn = newTurn('');

  const endTurn = () => {
    const isNamed = ({ name }) => name && turn.named.some((other) => isSameFile(other.name, name));
    // The last one counts: a file made again shows as it is now.
    const made = turn.made.filter(
      (file, index) =>
        !isNamed(file) && !turn.made.slice(index + 1).some((later) => later.name === file.name),
    );
    const pictures = turn.pictures.filter((picture) => !isNamed(picture));
    const files = [...(withResultPictures ? pictures : []), ...made];
    if (files.length)
      groups.push({
        id: `end:${turn.id}`,
        entryIds: turn.entryIds.toReversed(),
        atEnd: true,
        turn: turn.id,
        files,
      });
    for (const file of turn.named)
      file.copy = turn.pictures.findLast(({ name }) => name && isSameFile(name, file.name));
  };

  for (const entry of path) {
    const message = entry?.type === 'message' ? entry.message : null;
    if (!message) continue;
    if (message.role === 'user') {
      endTurn();
      turn = newTurn(entry.id);
    }
    turn.id ||= entry.id;
    turn.entryIds.push(entry.id);
    turns.set(entry.id, turn.id);
    if (message.role === 'toolResult') {
      const asked = turn.calls.get(message.toolCallId);
      if (!asked) continue;
      turn.made.push(...madeBy(asked.call, asked.entry, entry));
      turn.pictures.push(...picturesOf(asked.call, entry));
      continue;
    }
    if (message.role !== 'user' && message.role !== 'assistant') continue;
    folders.set(entry.id, turn.folders);
    const files = texts(message)
      .flatMap(mentionedFiles)
      .map((file) => {
        // Of several files with this name, the one this turn worked on is meant.
        const worked = turn.made
          .filter(({ name }) => isAbsolute(name) && isSameFile(name, file.name))
          .map(({ name }) => name);
        const paths = [...worked.reverse(), ...candidates(file.name, turn.folders)];
        return { ...file, paths: [...new Set(paths)].slice(0, MAX_FOLDERS + 1) };
      });
    turn.named.push(...files);
    if (files.length)
      groups.push({
        id: `in:${entry.id}`,
        entryIds: [entry.id],
        atEnd: false,
        turn: turn.id,
        files,
      });
    for (const block of Array.isArray(message.content) ? message.content : []) {
      if (block?.type !== 'toolCall') continue;
      turn.calls.set(block.id, { call: block, entry });
      const worked = foldersOf(block.arguments?.command);
      if (worked.length)
        turn.folders = [...new Set([...worked, ...turn.folders])].slice(0, MAX_FOLDERS);
    }
  }
  endTurn();
  return { groups, folders, turns };
}

const signature = ({ files }) =>
  JSON.stringify(
    files.map(({ image, copy, ...file }) => [file, image?.omitted, copy?.id, copy?.image.omitted]),
  );

/** `next`, with every unchanged group of `previous` kept, so that only changed ones ask again. */
export function keepUnchangedGroups(previous, next) {
  const byId = new Map(previous.map((group) => [group.id, group]));
  return next.map((group) => {
    const before = byId.get(group.id);
    return before && signature(before) === signature(group)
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
