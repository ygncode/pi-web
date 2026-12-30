const MAX_BYTES = 24 << 10;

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
  for (const hunk of diff.hunks) {
    for (const group of hunk.hunkContent) {
      const isContext = group.type === 'context';
      const columns = isContext || range ? [column] : ['deletion', 'addition'];
      for (const side of columns) {
        const index = group[`${side}LineIndex`];
        const first = hunk[`${side}Start`] + index - hunk[`${side}LineIndex`];
        const count = isContext ? group.lines : group[`${side}s`];
        const from = range ? Math.max(0, start - first) : 0;
        const to = range ? Math.min(count, end - first + 1) : count;
        const sign = isContext ? ' ' : side === 'deletion' ? '-' : '+';
        const oldFirst = hunk.deletionStart + group.deletionLineIndex - hunk.deletionLineIndex;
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
  }
  return output.length ? { code: output.join('\n') } : null;
}
