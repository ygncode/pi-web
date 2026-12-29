/** The newest lines of an xterm.js terminal as plain text, without wrapping. */
export function recentText(term, maxRows = 1000) {
  const buffer = term.buffer.active;
  const lines = [];
  let from = Math.max(0, buffer.length - maxRows);
  while (from > 0 && buffer.getLine(from)?.isWrapped) from--;
  for (let row = from; row < buffer.length; row++) {
    const line = buffer.getLine(row);
    const continues = buffer.getLine(row + 1)?.isWrapped;
    const text = line.translateToString(!continues);
    if (line.isWrapped && lines.length) lines[lines.length - 1] += text;
    else lines.push(text);
  }
  return lines.join('\n').trimEnd();
}
