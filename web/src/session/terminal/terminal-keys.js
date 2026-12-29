// What the keys a phone does not have send to a program.

const ARROWS = { up: 'A', down: 'B', right: 'C', left: 'D' };

/** What Ctrl and Alt, tapped before it, make of a typed character. */
export function withModifiers(data, { ctrl = false, alt = false } = {}) {
  if (data.length !== 1) return data;
  let key = data;
  if (ctrl) {
    if (data === ' ') key = '\x00';
    else if (data === '?') key = '\x7f';
    else if (/^[a-z@[\\\]^_]$/i.test(data)) {
      key = String.fromCharCode(data.toUpperCase().charCodeAt(0) & 0x1f);
    }
  }
  return alt ? `\x1b${key}` : key;
}

export function arrowKey(direction, { ctrl = false, alt = false, applicationMode = false } = {}) {
  const letter = ARROWS[direction];
  if (ctrl || alt) return `\x1b[1;${1 + (alt ? 2 : 0) + (ctrl ? 4 : 0)}${letter}`;
  return applicationMode ? `\x1bO${letter}` : `\x1b[${letter}`;
}
