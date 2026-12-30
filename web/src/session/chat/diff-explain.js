const MAX_BYTES = 24 << 10;

// Also the unchanged lines between the hunks, when the diff has them.
function* groupsOf(diff) {
  let deletionLineIndex = 0;
  let additionLineIndex = 0;
  const gap = (lines) => ({
    group: { type: 'context', lines, deletionLineIndex, additionLineIndex },
    firstLine: (side, index) => index + 1,
  });
  for (const hunk of diff.hunks) {
    if (diff.isPartial === false) yield gap(hunk.additionLineIndex - additionLineIndex);
    for (const group of hunk.hunkContent) {
      yield {
        group,
        firstLine: (side, index) => hunk[`${side}Start`] + index - hunk[`${side}LineIndex`],
      };
    }
    deletionLineIndex = hunk.deletionLineIndex + hunk.deletionCount;
    additionLineIndex = hunk.additionLineIndex + hunk.additionCount;
  }
  if (diff.isPartial === false) yield gap(diff.additionLines.length - additionLineIndex);
}

export function diffExcerpt(diff, range) {
  if (!diff?.hunks.length) return null;
  if (
    !diff.deletionLines.length &&
    diff.additionLines.length === 1 &&
    ['[file too large to display]', '[file with sign-in data, not shown]'].includes(
      diff.additionLines[0].trim(),
    )
  )
    return null;
  if (range?.side && range.endSide && range.side !== range.endSide) return null;

  const column = (range?.endSide || range?.side) === 'deletions' ? 'deletion' : 'addition';
  const start = Math.min(range?.start, range?.end ?? range?.start);
  const end = Math.max(range?.start, range?.end ?? range?.start);
  const output = [];
  let bytes = 0;
  const encoder = new TextEncoder();
  for (const { group, firstLine } of groupsOf(diff)) {
    const isContext = group.type === 'context';
    const columns = isContext || range ? [column] : ['deletion', 'addition'];
    for (const side of columns) {
      const index = group[`${side}LineIndex`];
      const first = firstLine(side, index);
      const count = isContext ? group.lines : group[`${side}s`];
      const from = range ? Math.max(0, start - first) : 0;
      const to = range ? Math.min(count, end - first + 1) : count;
      const sign = isContext ? ' ' : side === 'deletion' ? '-' : '+';
      const oldFirst = firstLine('deletion', group.deletionLineIndex);
      for (let i = from; i < to; i++) {
        const number =
          !range && isContext && oldFirst !== first ? `${oldFirst + i}/${first + i}` : first + i;
        const line = `${sign}${number}: ${diff[`${side}Lines`][index + i]}`.replace(/\r?\n$/, '');
        bytes += encoder.encode(line).length + Number(output.length > 0);
        if (bytes > MAX_BYTES) return { tooLarge: true };
        output.push(line);
      }
    }
  }
  return output.length ? { code: output.join('\n') } : null;
}
