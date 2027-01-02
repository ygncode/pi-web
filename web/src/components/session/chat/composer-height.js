// What stands above the composer. On <html> the browser would restyle the whole chat with
// each new line, which takes over 100 ms in a long one.
const USERS =
  '.pi-session-page .toast-notice--action, #hamburger, .terminal-new, .display-changes, .pi-chat-model-popup, .pi-chat-slash-popup';

// It stays when a session closes, so that nothing jumps before the next one is there.
function sharedRule(documentImpl) {
  let el = documentImpl.getElementById('composer-height');
  if (!el) {
    el = documentImpl.createElement('style');
    el.id = 'composer-height';
    el.textContent = `${USERS} {}`;
    documentImpl.head.append(el);
  }
  // Without a sheet when the page's security policy allows no added styles.
  return (el.sheet?.cssRules[0] ?? documentImpl.documentElement).style;
}

export function setupComposerHeightVar({
  documentImpl = document,
  windowImpl = window,
  form,
  ResizeObserverImpl = windowImpl.ResizeObserver,
} = {}) {
  if (!form) return { update: () => {}, dispose: () => {} };

  const style = sharedRule(documentImpl);

  function update() {
    const height = Math.ceil(form.getBoundingClientRect().height || 0);
    style.setProperty('--pi-chat-composer-height', `${height}px`);
  }

  update();
  windowImpl.addEventListener('resize', update, { passive: true });
  const observer = ResizeObserverImpl ? new ResizeObserverImpl(update) : null;
  observer?.observe(form);

  return {
    update,
    dispose: () => {
      windowImpl.removeEventListener('resize', update, { passive: true });
      observer?.disconnect();
    },
  };
}
