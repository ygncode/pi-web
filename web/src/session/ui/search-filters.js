import { matchesAction } from '../../shared/keybindings.js';

// The outline's search and filter controls are Svelte-driven; this clears them.
export function setupSessionSearchAndFilters({
  documentImpl = document,
  getLeafId,
  setSearchQuery,
  navigateTo,
} = {}) {
  return {
    clearAndNavigateBottom() {
      const searchInput = documentImpl.getElementById('tree-search');
      const hasQuery = searchInput && searchInput.value;
      if (searchInput) searchInput.value = '';
      setSearchQuery('');
      if (hasQuery) navigateTo(getLeafId(), 'bottom');
    },
  };
}

export function isEditableTarget(element) {
  if (!element) return false;
  const tagName = element.tagName;
  if (
    tagName === 'INPUT' ||
    tagName === 'TEXTAREA' ||
    tagName === 'SELECT' ||
    tagName === 'BUTTON'
  ) {
    return true;
  }
  return element.isContentEditable || Boolean(element.closest?.('[contenteditable="true"]'));
}

export function setupSessionKeyboardShortcuts({
  documentImpl = document,
  clearSearch,
  toggleActivityView,
  toggleThinking,
  toggleToolsVisibility,
  toggleToolOutputs,
  isEditableTargetImpl = isEditableTarget,
} = {}) {
  const onKeydown = (e) => {
    if (e.key === 'Escape') {
      const active = documentImpl.activeElement;
      if (isEditableTargetImpl(active) && active !== documentImpl.getElementById('tree-search')) {
        return;
      }
      clearSearch();
    }

    // A clicked line or step keeps the focus; Enter and Space still press it.
    const active = documentImpl.activeElement;
    if (isEditableTargetImpl(active) && !active.matches('.activity-line, .step-toggle')) return;
    // Leave Cmd/Ctrl chords such as Cmd+P (manage projects) to their own handlers.
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (matchesAction('toggle-activity', e)) {
      e.preventDefault();
      toggleActivityView();
    } else if (matchesAction('toggle-thinking', e)) {
      e.preventDefault();
      toggleThinking();
    } else if (matchesAction('toggle-tools', e)) {
      e.preventDefault();
      toggleToolsVisibility();
    } else if (matchesAction('toggle-tool-outputs', e)) {
      e.preventDefault();
      toggleToolOutputs();
    }
  };
  documentImpl.addEventListener('keydown', onKeydown);
  return () => documentImpl.removeEventListener('keydown', onKeydown);
}
