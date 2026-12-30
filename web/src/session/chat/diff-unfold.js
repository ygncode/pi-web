// Unfolding unchanged lines. The diff of the window has only a few lines around
// each change. For the others the server sends the same diff with every line.

/** The part of a patch that is about one file. No line of a file starts like that. */
const patchesOf = (patch) => patch.split(/^(?=diff --git )/m).filter(Boolean);

function linesMatch(hunks, part, whole) {
  return hunks.every((hunk) =>
    ['addition', 'deletion'].every((side) => {
      const count = hunk[`${side}Count`];
      const shown = part[`${side}Lines`].slice(hunk[`${side}LineIndex`]).slice(0, count);
      const first = hunk[`${side}Start`] - 1;
      return shown.every((line, i) => line === whole[`${side}Lines`][first + i]);
    }),
  );
}

/**
 * The diff of `part.name` in `patch`, now with every line from `wholePatch`, or
 * null when that does not fit, for example because the file changed meanwhile.
 */
export function withAllLines({ parsePatchFiles, processFile }, { part, patch, wholePatch }) {
  const whole = parsePatchFiles(wholePatch)
    .flatMap(({ files }) => files)
    .find(({ name }) => name === part.name);
  const [hunk, ...others] = whole?.hunks ?? [];
  // An older pi-web on another machine answers with the usual short diff.
  if (!hunk || others.length || hunk.additionStart > 1 || hunk.deletionStart > 1) return null;
  if (!linesMatch(part.hunks, part, whole)) return null;
  const own = patchesOf(patch).findLast((text) => processFile(text)?.name === part.name);
  return (
    processFile(own, {
      isGitDiff: true,
      oldFile: { name: part.prevName ?? part.name, contents: whole.deletionLines.join('') },
      newFile: { name: part.name, contents: whole.additionLines.join('') },
    }) ?? null
  );
}

/** Files that can have more lines than their diff shows. */
export const canHaveMoreLines = ({ type, hunks }) =>
  hunks.length > 0 && (type === 'change' || type === 'rename-changed');

/** Which hunk comes after a folded part that is drawn without a number of its own. */
export function hunkAfterFold({ hunks }, separator) {
  const next = separator.nextElementSibling;
  const line = Number(next?.dataset.columnNumber);
  const side =
    next?.dataset.lineType === 'change-deletion' || separator.closest('[data-deletions]')
      ? 'deletionStart'
      : 'additionStart';
  return hunks.findIndex((hunk) => hunk[side] === line);
}
