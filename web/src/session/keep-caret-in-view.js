// The browser scrolls a textarea to the caret while typing, but not when the box
// gets smaller: an on-screen keyboard, a turned phone, or a new row above it.

const COPIED_STYLES = [
  'direction',
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'letter-spacing',
  'line-height',
  'overflow-wrap',
  'padding',
  'tab-size',
  'text-align',
  'white-space',
  'word-break',
];

// Measuring lays out the text again, which is too slow for each key in a long
// file. There the browser's own scrolling has to do while typing.
const MAX_MEASURED_WHILE_TYPING = 100_000;

/** The top of the caret's line in the scrolled content, and the line's height. */
function measureCaretLine(field) {
  const { ownerDocument: doc, value } = field;
  const caret = field.selectionDirection === 'backward' ? field.selectionStart : field.selectionEnd;
  const style = doc.defaultView.getComputedStyle(field);
  const copy = doc.createElement('div');
  for (const name of COPIED_STYLES) copy.style.setProperty(name, style.getPropertyValue(name));
  Object.assign(copy.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    visibility: 'hidden',
    boxSizing: 'border-box',
    width: `${field.clientWidth}px`,
  });
  const lineEnd = value.indexOf('\n', caret);
  // The rest of the line decides where the word at the caret wraps.
  const rest = value.slice(caret, lineEnd < 0 ? undefined : lineEnd);
  const marker = doc.createElement('span');
  marker.textContent = rest ? '' : '\u200b';
  copy.append(value.slice(0, caret), marker, rest);
  doc.body.append(copy);
  const top = marker.offsetTop;
  copy.remove();
  return { top, height: parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5 };
}

function scrollToCaret(field) {
  const { top, height } = measureCaretLine(field);
  const spare = Math.min(height / 2, Math.max(0, (field.clientHeight - height) / 2));
  if (top - spare < field.scrollTop) field.scrollTop = top - spare;
  else if (top + height + spare > field.scrollTop + field.clientHeight)
    field.scrollTop = top + height + spare - field.clientHeight;

  // Very little height is left with a keyboard on a phone held sideways. The
  // surroundings may then scroll too.
  const outer = field.parentElement.getBoundingClientRect();
  const lineTop = field.getBoundingClientRect().top + field.clientTop + top - field.scrollTop;
  if (lineTop + height > outer.bottom)
    field.parentElement.scrollTop += lineTop + height - outer.bottom;
  else if (lineTop < outer.top) field.parentElement.scrollTop -= outer.top - lineTop;
}

/** Keeps the line being typed in view while `field` has the focus. Returns the cleanup. */
export function keepCaretInView(field) {
  const view = field.ownerDocument.defaultView;
  let frame = 0;
  const follow = () => {
    view.cancelAnimationFrame(frame);
    frame = view.requestAnimationFrame(() => {
      if (field.ownerDocument.activeElement === field) scrollToCaret(field);
    });
  };
  const followTyping = () => {
    if (field.value.length <= MAX_MEASURED_WHILE_TYPING) follow();
  };
  const sizes = new view.ResizeObserver(follow);
  sizes.observe(field);
  // At its smallest height the field stays as it is, and only this gets smaller.
  sizes.observe(field.parentElement);
  field.addEventListener('input', followTyping);
  return () => {
    sizes.disconnect();
    field.removeEventListener('input', followTyping);
    view.cancelAnimationFrame(frame);
  };
}
