const MAX_BYTES = 24 << 10;

export function isSensitiveDiffPath(path = '') {
  return /(?:^|\/)(?:\.env[^/]*|\.git|\.ssh|secrets)(?:\/|$)|\.(?:pem|key|p12|pfx|kdbx)$/i.test(
    path,
  );
}

export function diffExcerpt(diff, range) {
  if (!diff?.hunks.length) return null;
  if (
    !diff.deletionLines.length &&
    diff.additionLines.length === 1 &&
    diff.additionLines[0].trim() === '[file too large to display]'
  )
    return null;
  if (isSensitiveDiffPath(diff.name) || isSensitiveDiffPath(diff.prevName)) return null;

  const output = [];
  if (range?.side && range.endSide && range.side !== range.endSide) return null;
  const side = range?.endSide || range?.side || 'additions';
  const start = Math.min(range?.start, range?.end ?? range?.start);
  const end = Math.max(range?.start, range?.end ?? range?.start);
  let bytes = 0;
  const encoder = new TextEncoder();
  for (const hunk of diff.hunks) {
    for (const [column, sign] of [
      ['deletion', '-'],
      ['addition', '+'],
    ]) {
      if (range && (side === 'deletions') !== (column === 'deletion')) continue;
      const lines = diff[`${column}Lines`];
      const count = hunk[`${column}Count`];
      const lineStart = hunk[`${column}Start`];
      const index = hunk[`${column}LineIndex`];
      const from = range ? Math.max(0, start - lineStart) : 0;
      const to = range ? Math.min(count, end - lineStart + 1) : count;
      for (let i = from; i < to; i++) {
        const line = `${sign}${lineStart + i}: ${lines[index + i]}`.replace(/\r?\n$/, '');
        bytes += encoder.encode(line).length + 1;
        if (bytes > MAX_BYTES) return { tooLarge: true };
        output.push(line);
      }
    }
  }

  return output.length ? { code: output.join('\n') } : null;
}
