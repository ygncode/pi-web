// While scrolling, the renderer (@pierre/diffs 1.2.10) removes the lines that are
// no longer needed and keeps the others. At the end it also removes what belongs to
// the last line it keeps: a comment below it, or the fold after the last change.
// Nothing brings these back. In that case the lines are drawn anew instead.

/** Whether something other than a line comes after the first `lineCount` lines. */
export function hasRowBelow(content, lineCount) {
  let lines = 0;
  for (const { dataset } of content?.children ?? []) {
    if (lines > lineCount) return false;
    if ('lineIndex' in dataset) lines++;
    // The empty space in one column beside lines of the other.
    else if ('contentBuffer' in dataset) lines += Number(dataset.bufferSize);
    else if (lines === lineCount) return true;
  }
  return false;
}

let isFixed = false;
export function keepRowsBelowLastLine({ FileDiff }) {
  if (isFixed) return;
  isFixed = true;
  const { applyPartialRender } = FileDiff.prototype;
  FileDiff.prototype.applyPartialRender = function (ranges) {
    const { previousRenderRange: previous, renderRange: next } = ranges;
    if (previous && next) {
      const end = next.startingLine + next.totalLines;
      const isShortened = end < previous.startingLine + previous.totalLines;
      const columns = [this.codeUnified, this.codeDeletions, this.codeAdditions];
      if (
        isShortened &&
        columns.some((code) => hasRowBelow(code?.children[1], end - previous.startingLine))
      )
        return false;
    }
    return applyPartialRender.call(this, ranges);
  };
}
