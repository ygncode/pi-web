// Shared transient toast notice. Renders (or reuses) a `.toast-notice` element
// by id, shows it, and auto-hides it after `duration`. One timer per id so
// repeated toasts of the same kind reset cleanly without callers tracking state.
// `action` ({ label, onSelect }) adds a button, such as Undo.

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
  }
  if (title) notice.title = title;

  clearTimeout(timers.get(id));
  notice.classList.add('visible');
  timers.set(
    id,
    setTimeout(() => notice.classList.remove('visible'), duration),
  );

  return notice;
}

export function hideToast(id) {
  document.getElementById(id)?.classList.remove('visible');
}
