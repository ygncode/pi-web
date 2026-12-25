export function setupContextPopover({
  documentImpl = document,
  windowImpl = window,
  updateContextUsage = () => {},
  onCompact = () => {},
} = {}) {
  const usageCapsule = documentImpl.getElementById('pi-chat-context-usage');
  const popover = documentImpl.getElementById('pi-chat-context-popover');

  function position() {
    if (!usageCapsule || !popover) return;
    const capsuleRect = usageCapsule.getBoundingClientRect();
    const shell = documentImpl.querySelector('.pi-chat-shell');
    if (!shell) return;
    const shellRect = shell.getBoundingClientRect();

    const capsuleCenter = capsuleRect.left + capsuleRect.width / 2;
    let popoverLeft = capsuleCenter - shellRect.left - 100;
    if (popoverLeft < 8) popoverLeft = 8;
    const maxLeft = shellRect.width - 208;
    if (popoverLeft > maxLeft) popoverLeft = maxLeft;
    popover.style.left = `${popoverLeft}px`;

    const popoverBottom = shellRect.bottom - capsuleRect.top + 8;
    popover.style.bottom = `${popoverBottom}px`;

    const arrow = popover.querySelector('.pi-popover-arrow');
    if (arrow) {
      const arrowLeft = capsuleCenter - (shellRect.left + popoverLeft);
      const boundedArrowLeft = Math.min(180, Math.max(20, arrowLeft));
      arrow.style.left = `${boundedArrowLeft}px`;
    }
  }

  if (!usageCapsule || !popover) {
    return { position, isOpen: () => false, show: () => false, confirmCompact: () => false };
  }

  const isOpen = () => popover.style.display !== 'none';

  // `returnFocus` puts the keyboard back where it was when the popover is
  // dismissed from inside it; clicking elsewhere leaves focus where it went.
  let returnFocusTo = null;
  // Opened only to confirm a compaction: confirming closes it again.
  let confirming = false;
  const hide = ({ returnFocus = false } = {}) => {
    const target = returnFocus ? returnFocusTo || usageCapsule : null;
    popover.style.display = 'none';
    usageCapsule.setAttribute('aria-expanded', 'false');
    returnFocusTo = null;
    confirming = false;
    target?.focus?.();
  };

  // Reports whether the popover is showing. A hidden capsule means there is
  // no usage to show yet, so there is nothing to anchor the popover to.
  const show = () => {
    if (usageCapsule.style.display === 'none') return false;
    if (!isOpen()) returnFocusTo = documentImpl.activeElement;
    popover.style.display = 'block';
    usageCapsule.setAttribute('aria-expanded', 'true');
    updateContextUsage();
    position();
    return true;
  };

  const onCapsuleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (isOpen()) hide();
    else show();
  };

  const onPopoverClick = (event) => {
    // Handled here rather than on the button: this listener stops the click
    // from reaching the document (which would close the popover), and with
    // it any handler Svelte delegates to the root.
    if (event.target.closest('.pi-popover-close')) hide({ returnFocus: true });
    else if (event.target.closest('#pi-chat-compact')) {
      // false = it could not start; the popover stays to show why.
      const started = onCompact() !== false;
      if (confirming && started) hide({ returnFocus: true });
    }
    event.stopPropagation();
  };

  const onDocumentClick = (event) => {
    if (!isOpen()) return;
    if (
      !event.target.closest('#pi-chat-context-usage') &&
      !event.target.closest('#pi-chat-context-popover')
    ) {
      hide();
    }
  };

  const onKeydown = (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    event.preventDefault();
    event.stopPropagation();
    hide({ returnFocus: true });
  };

  const onResize = () => {
    if (isOpen()) position();
  };

  usageCapsule.addEventListener('click', onCapsuleClick);
  usageCapsule.addEventListener('keydown', onKeydown);
  popover.addEventListener('click', onPopoverClick);
  popover.addEventListener('keydown', onKeydown);
  documentImpl.addEventListener('click', onDocumentClick);
  windowImpl.addEventListener?.('resize', onResize, { passive: true });

  // Opens the popover with the Compact button focused, so Enter compacts and
  // Escape backs out to where the keyboard was. Reports whether it opened.
  const confirmCompact = () => {
    if (!show()) return false;
    confirming = true;
    popover.querySelector('#pi-chat-compact')?.focus();
    return true;
  };

  return {
    position,
    isOpen,
    show,
    confirmCompact,
    dispose: () => {
      usageCapsule.removeEventListener('click', onCapsuleClick);
      usageCapsule.removeEventListener('keydown', onKeydown);
      popover.removeEventListener('click', onPopoverClick);
      popover.removeEventListener('keydown', onKeydown);
      documentImpl.removeEventListener('click', onDocumentClick);
      windowImpl.removeEventListener?.('resize', onResize, { passive: true });
    },
  };
}
