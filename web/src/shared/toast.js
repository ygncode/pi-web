// Shared transient toast notice. Renders (or reuses) a `.toast-notice` element
// by id, shows it, and auto-hides it after `duration`. One timer per id so
// repeated toasts of the same kind reset cleanly without callers tracking state.
// `action` ({ label, onSelect, focusFrom }) adds a button, such as Undo. With `focusFrom`,
// the element a key was pressed on, the button gets the focus unless the user has moved
// on. The toast stays as long as its button has the focus.

const timers = new Map();

export function showToast(message, options = {}) {
  const {
    id = 'app-toast',
    duration = 1500,
    title = '',
    action = null,
    documentImpl = document,
  } = options;

  let notice = documentImpl.getElementById(id);
  if (!notice) {
    notice = documentImpl.createElement('div');
    notice.id = id;
    documentImpl.body.appendChild(notice);
  }

  notice.className = action ? 'toast-notice toast-notice--action' : 'toast-notice';
  notice.textContent = message;
  if (action) {
    notice.setAttribute('role', 'status');
    const button = documentImpl.createElement('button');
    button.type = 'button';
    button.textContent = action.label;
    button.addEventListener('click', () => {
      notice.classList.remove('visible');
      action.onSelect();
    });
    notice.appendChild(button);
    button.addEventListener('blur', () => hideLater());
  }
  if (title) notice.title = title;

  const hideLater = () => {
    clearTimeout(timers.get(id));
    timers.set(
      id,
      setTimeout(() => {
        if (!action || !notice.contains(documentImpl.activeElement)) {
          notice.classList.remove('visible');
        }
      }, duration),
    );
  };
  notice.classList.add('visible');
  hideLater();
  const hasMovedOn = ![action?.focusFrom, documentImpl.body].includes(documentImpl.activeElement);
  if (action?.focusFrom && !hasMovedOn) notice.querySelector('button').focus();

  return notice;
}

export function hideToast(id) {
  document.getElementById(id)?.classList.remove('visible');
}
