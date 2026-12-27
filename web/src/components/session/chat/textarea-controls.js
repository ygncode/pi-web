import { matchesAction } from '../../../shared/keybindings.js';

export function setupTextareaControls({
  windowImpl = window,
  textarea,
  shell,
  form,
  steerDraft = () => {},
  isMobileTextInputMode = () => false,
  getSlashSelector = () => null,
  getMentionSelector = () => null,
  getThinkingSelector = () => null,
  getModelSelector = () => null,
  compactShortcut = () => {},
  updateSendEnabled = () => {},
  updateComposerHeight = () => {},
} = {}) {
  function autoResize() {
    if (!textarea || (shell && shell.classList.contains('expanded'))) return;
    textarea.style.height = 'auto';
    const cs = windowImpl.getComputedStyle(textarea);
    const max = parseFloat(cs.maxHeight) || 200;
    const min = parseFloat(cs.minHeight) || 48;
    const next = Math.max(min, Math.min(textarea.scrollHeight, max));
    textarea.style.height = next + 'px';
    updateComposerHeight();
  }

  const onInput = () => {
    autoResize();
    updateSendEnabled();
  };

  // Holding Enter repeats it. Only an Enter that began here as a newline goes
  // on repeating; any other press has done its one thing already, here or in
  // the popover or menu that then moved focus here.
  let holdingNewline = false;
  const onBlur = () => {
    holdingNewline = false;
  };
  const onKeyup = (event) => {
    if (event.key === 'Enter') holdingNewline = false;
  };

  const onKeydown = (event) => {
    const isNewline =
      event.key === 'Enter' &&
      (event.shiftKey || (isMobileTextInputMode() && !event.ctrlKey && !event.metaKey));
    const continuesNewline = isNewline && holdingNewline;
    if (event.key === 'Enter' && event.repeat && !event.isComposing && !continuesNewline) {
      event.preventDefault();
      return;
    }
    if (getSlashSelector()?.handleKeydown?.(event)) return;
    if (getMentionSelector()?.handleKeydown?.(event)) return;
    if (event.key === 'Enter' && !event.repeat) holdingNewline = isNewline;
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        steerDraft();
        return;
      }
      if (isMobileTextInputMode()) return;
      event.preventDefault();
      form?.requestSubmit?.();
    }
    if (matchesAction('cycle-thinking-level', event)) {
      event.preventDefault();
      getThinkingSelector()?.cycle?.();
    }
    if (matchesAction('open-model-selector', event)) {
      event.preventDefault();
      getModelSelector()?.open?.();
    }
    if (matchesAction('compact-context', event)) {
      event.preventDefault();
      compactShortcut();
    }
  };

  if (textarea) {
    textarea.addEventListener('input', onInput);
    textarea.addEventListener('keydown', onKeydown);
    textarea.addEventListener('keyup', onKeyup);
    textarea.addEventListener('blur', onBlur);
    autoResize();
  }
  updateSendEnabled();

  return {
    autoResize,
    dispose: () => {
      textarea?.removeEventListener('input', onInput);
      textarea?.removeEventListener('keydown', onKeydown);
      textarea?.removeEventListener('keyup', onKeyup);
      textarea?.removeEventListener('blur', onBlur);
    },
  };
}
