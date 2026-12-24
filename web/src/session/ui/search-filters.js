import { matchesAction } from '../../shared/keybindings.js';

// `listen: false` skips the DOM listeners for hosts whose outline controls are
// Svelte-driven (the live persistent sidebar); the returned clear helper still
// works against #tree-search.
export function setupSessionSearchAndFilters({
  documentImpl = document,
  getLeafId,
  setSearchQuery,
  setFilterMode,
  forceTreeRerender,
  navigateTo,
  listen = true,
} = {}) {
  const searchInput = documentImpl.getElementById('tree-search');
  const filterButtons = listen ? [...documentImpl.querySelectorAll('.filter-btn')] : [];
  const onSearchInput = (e) => {
    setSearchQuery(e.target.value);
    forceTreeRerender();
  };
  const onFilterClick = (e) => {
    const btn = e.currentTarget;
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    setFilterMode(btn.dataset.filter);
    forceTreeRerender();
  };

  if (listen) searchInput?.addEventListener('input', onSearchInput);
  filterButtons.forEach((btn) => btn.addEventListener('click', onFilterClick));

  return {
    clearAndNavigateBottom() {
      const hasQuery = searchInput && searchInput.value;
      if (searchInput) searchInput.value = '';
      setSearchQuery('');
      if (hasQuery) {
        navigateTo(getLeafId(), 'bottom');
      }
    },
    dispose() {
      if (listen) searchInput?.removeEventListener('input', onSearchInput);
      filterButtons.forEach((btn) => btn.removeEventListener('click', onFilterClick));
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

    if (isEditableTargetImpl(documentImpl.activeElement)) {
      return;
    }
    // Leave Cmd/Ctrl chords such as Cmd+P (manage projects) to their own handlers.
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (matchesAction('toggle-thinking', e)) {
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
