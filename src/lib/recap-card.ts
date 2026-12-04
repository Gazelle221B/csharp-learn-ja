export {};

let opened: { card: HTMLElement; trigger: HTMLButtonElement } | undefined;

function positionCard(card: HTMLElement, trigger: HTMLButtonElement) {
  if (window.innerWidth < 600) {
    card.style.removeProperty('left');
    card.style.removeProperty('top');
    card.style.removeProperty('max-height');
    return;
  }
  const { clientWidth, clientHeight } = document.documentElement;
  const anchor = trigger.getBoundingClientRect();
  const margin = 12;
  const gap = 8;
  if (anchor.bottom <= margin || anchor.top >= clientHeight - margin) {
    card.hidePopover();
    return;
  }

  card.style.removeProperty('max-height');
  const { width, height } = card.getBoundingClientRect();
  const below = clientHeight - margin - anchor.bottom - gap;
  const above = anchor.top - gap - margin;
  // Use the lower side near the top edge, where the upper side cannot fit a 48px control.
  const placeBelow = below >= height || above < 48;
  card.style.maxHeight = `${placeBelow ? below : above}px`;
  const top = placeBelow ? anchor.bottom + gap : anchor.top - gap - card.getBoundingClientRect().height;
  card.style.left = `${Math.max(margin, Math.min(anchor.left, clientWidth - width - margin))}px`;
  card.style.top = `${top}px`;
}

function restoreFocus(trigger: HTMLButtonElement) {
  trigger.focus({ preventScroll: true });
}

for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-nav-recap]')) {
  const card = document.getElementById(trigger.getAttribute('popovertarget') ?? '');
  if (!card) continue;
  const close = card.querySelector<HTMLButtonElement>('button[popovertargetaction="hide"]');
  const firstControl = card.querySelector<HTMLAnchorElement>('a[href]') ?? close;
  const canRestoreFocus = () => document.activeElement === document.body || card.contains(document.activeElement);
  let restoreOnClose = false;

  close?.addEventListener('click', (event) => {
    event.preventDefault();
    card.hidePopover();
    restoreFocus(trigger);
  });

  card.addEventListener('beforetoggle', (event) => {
    // Record the open card synchronously; the toggle event runs later, and Escape may arrive first.
    if ((event as ToggleEvent).newState === 'open') {
      opened = { card, trigger };
      return;
    }
    if (opened?.card === card) opened = undefined;
    restoreOnClose = canRestoreFocus();
  });

  card.addEventListener('toggle', (event) => {
    if ((event as ToggleEvent).newState === 'closed') {
      if (restoreOnClose && canRestoreFocus()) restoreFocus(trigger);
      return;
    }
    opened = { card, trigger };
    positionCard(card, trigger);
    if (card.matches(':popover-open')) firstControl?.focus({ preventScroll: true });
  });
}

window.addEventListener('keydown', (event) => {
  if (!opened || event.key !== 'Escape' || event.defaultPrevented || event.isComposing
    || document.activeElement?.closest('dialog:modal')) return;
  event.preventDefault();
  const { card, trigger } = opened;
  card.hidePopover();
  restoreFocus(trigger);
});

function reposition() {
  if (opened) positionCard(opened.card, opened.trigger);
}

window.addEventListener('resize', reposition);
// Keep a desktop card next to its word while the reader scrolls. Close it once the word leaves the viewport.
window.addEventListener('scroll', () => {
  if (window.innerWidth >= 600) reposition();
}, { passive: true });
