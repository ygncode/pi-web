const TASK_BOX = /(?:[-*+]|\d[.)])[ \t]+\[[ xX]\](?=\s)/g;

const boxStates = (html) =>
  (html.match(/<input [^>]*type="checkbox"[^>]*>/g) || []).map((box) => box.includes('checked'));

/**
 * The one character that ticks or unticks the box at `index` of the rendered notes, as
 * { at, mark }. Null if it is not certain which one that is: what looks like a box in the
 * text may be code, so a candidate counts only if it changes that box and no other.
 */
export function taskToggle(text, index, render) {
  const before = boxStates(render(text));
  const wanted = before.map((isTicked, each) => (each === index ? !isTicked : isTicked));
  const mark = before[index] ? ' ' : 'x';
  // Each box has a candidate of its own, so the first ones belong to earlier boxes.
  for (const match of [...text.matchAll(TASK_BOX)].slice(index)) {
    const at = match.index + match[0].length - 2;
    const after = boxStates(render(text.slice(0, at) + mark + text.slice(at + 1)));
    if (after.length === wanted.length && after.every((state, each) => state === wanted[each])) {
      return { at, mark };
    }
  }
  return null;
}
