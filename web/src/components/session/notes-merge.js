// Merges two texts that were both made from `base`, line by line. No line that one of
// them added or changed is left out: where both changed the same lines, both versions
// stay, between marks.

// Not translated: they are saved in the notes, where a window in another language and pi
// have to recognise them. The notice above the notes explains them in the user's language.
const MARKS = {
  mine: '--- Both changed this at the same time. Written here: ---',
  theirs: '--- Written elsewhere: ---',
  end: '--- End of both ---',
};

/** Whether a place that both sides changed is still marked. */
export const hasMarks = (text) => text.split('\n').includes(MARKS.theirs);

// Above this, everything between the first and last change counts as one change.
const MAX_COMPARED = 4_000_000;

/** What changed from `before` to `after`, both arrays of lines: { start, end, lines }. */
export function changedLines(before, after) {
  let first = 0;
  while (first < before.length && first < after.length && before[first] === after[first]) first++;
  let last = before.length;
  let lastAfter = after.length;
  while (last > first && lastAfter > first && before[last - 1] === after[lastAfter - 1]) {
    last--;
    lastAfter--;
  }
  const rows = last - first;
  const columns = lastAfter - first;
  if (!rows && !columns) return [];
  if (!rows || !columns || rows * columns > MAX_COMPARED) {
    return [{ start: first, end: last, lines: after.slice(first, lastAfter) }];
  }

  // common[i][j]: the longest run of common lines from there on.
  const width = columns + 1;
  const common = new Uint32Array((rows + 1) * width);
  for (let i = rows - 1; i >= 0; i--) {
    for (let j = columns - 1; j >= 0; j--) {
      common[i * width + j] =
        before[first + i] === after[first + j]
          ? common[(i + 1) * width + j + 1] + 1
          : Math.max(common[(i + 1) * width + j], common[i * width + j + 1]);
    }
  }
  const changes = [];
  let change = null;
  let i = 0;
  let j = 0;
  while (i < rows || j < columns) {
    if (i < rows && j < columns && before[first + i] === after[first + j]) {
      change = null;
      i++;
      j++;
      continue;
    }
    if (!change) {
      change = { start: first + i, end: first + i, lines: [] };
      changes.push(change);
    }
    if (j < columns && (i === rows || common[i * width + j + 1] >= common[(i + 1) * width + j])) {
      change.lines.push(after[first + j++]);
    } else {
      change.end = first + ++i;
    }
  }
  return changes;
}

const isInsertion = ({ start, end }) => start === end;
const overlap = (a, b) =>
  (a.start < b.end && b.start < a.end) || (isInsertion(a) && isInsertion(b) && a.start === b.start);

/** `base` from `start` to `end` with the changes that are in there. */
function linesWith(base, changes, start, end) {
  const lines = [];
  let at = start;
  for (const change of changes) {
    lines.push(...base.slice(at, change.start), ...change.lines);
    at = change.end;
  }
  return lines.concat(base.slice(at, end));
}

// Whole lines: "buy 1" is not part of "buy 10".
const hasAllOf = (text, other) => !other || `\n${text}\n`.includes(`\n${other}\n`);

/** The one that has all lines of the other. Else undefined. */
function longerOf(mine, theirs) {
  if (hasAllOf(theirs, mine)) return theirs;
  return hasAllOf(mine, theirs) ? mine : undefined;
}

/** @returns {{ text: string, hasConflict: boolean }} */
export function mergeNotes(base, mine, theirs) {
  if (mine === base) return { text: theirs, hasConflict: false };
  if (theirs === base) return { text: mine, hasConflict: false };
  const longer = longerOf(mine, theirs);
  if (!base) return { text: longer ?? `${theirs}\n${mine}`, hasConflict: false };

  const baseLines = base.split('\n');
  const left = changedLines(baseLines, mine.split('\n'));
  const right = changedLines(baseLines, theirs.split('\n'));
  const merged = [];
  let hasConflict = false;
  let at = 0;
  while (left.length || right.length) {
    const comesFirst =
      !right.length ||
      (left.length &&
        (left[0].start < right[0].start ||
          (left[0].start === right[0].start && left[0].end <= right[0].end)));
    const group = { left: [], right: [] };
    const next = (comesFirst ? left : right).shift();
    group[comesFirst ? 'left' : 'right'].push(next);
    let { start, end } = next;
    for (let grew = true; grew; ) {
      grew = false;
      for (const [side, changes] of Object.entries({ left, right })) {
        while (changes.length && overlap(changes[0], { start, end })) {
          const change = changes.shift();
          group[side].push(change);
          start = Math.min(start, change.start);
          end = Math.max(end, change.end);
          grew = true;
        }
      }
    }
    merged.push(...baseLines.slice(at, start));
    at = end;
    if (!group.left.length || !group.right.length) {
      merged.push(...linesWith(baseLines, group.left.concat(group.right), start, end));
      continue;
    }
    const ours = linesWith(baseLines, group.left, start, end);
    const others = linesWith(baseLines, group.right, start, end);
    const full = longerOf(ours.join('\n'), others.join('\n'));
    if (full !== undefined) merged.push(...(full === ours.join('\n') ? ours : others));
    // Both only added something at the same place: nobody's line was changed.
    else if (start === end) merged.push(...ours, ...others);
    else {
      hasConflict = true;
      merged.push(MARKS.mine, ...ours, MARKS.theirs, ...others, MARKS.end);
    }
  }
  merged.push(...baseLines.slice(at));
  return { text: merged.join('\n'), hasConflict };
}

/**
 * Like mergeNotes(), when `sent` was saved on `base` but its answer never came: `theirs`
 * may be made from `sent` or still from `base`. A line that `sent` took out and that is
 * back in `mine` stays.
 */
export function mergeAfterLostAnswer(base, sent, mine, theirs) {
  // Nobody else wrote.
  if (theirs === base) return { text: mine, hasConflict: false };
  // Everything of `sent` is there, so only what was done after it is new.
  if (mergeNotes(base, sent, theirs).text === theirs) return mergeNotes(sent, mine, theirs);
  const baseLines = base.split('\n');
  const isTakenOut = (text) => {
    const changes = changedLines(baseLines, text.split('\n'));
    return (index) => changes.some(({ start, end }) => start <= index && index < end);
  };
  const [bySent, byMine] = [isTakenOut(sent), isTakenOut(mine)];
  const known = baseLines.filter((_, index) => !bySent(index) || byMine(index));
  return mergeNotes(known.join('\n'), mine, theirs);
}
