export {};

let opener: HTMLButtonElement | undefined;

function positionCard(card: HTMLElement, trigger: HTMLButtonElement) {
  if (window.innerWidth < 600) {
    card.style.removeProperty('left');
    card.style.removeProperty('top');
    return;
  }
  const anchor = trigger.getBoundingClientRect();
  const box = card.getBoundingClientRect();
  const margin = 12;
  card.style.left = `${Math.max(margin, Math.min(anchor.left, window.innerWidth - box.width - margin))}px`;
  const below = anchor.bottom + 8;
  card.style.top = `${Math.max(margin, Math.min(below, window.innerHeight - box.height - margin))}px`;
}

for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-nav-recap]')) {
  const card = document.getElementById(trigger.getAttribute('popovertarget') ?? '');
  if (!card) continue;
  trigger.addEventListener('click', () => { opener = trigger; });
  card.addEventListener('toggle', (event) => {
    if ((event as ToggleEvent).newState === 'open') {
      opener = trigger;
      positionCard(card, trigger);
      card.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
    } else if (opener === trigger) {
      trigger.focus({ preventScroll: true });
      opener = undefined;
    }
  });
}

window.addEventListener('resize', () => {
  const card = document.querySelector<HTMLElement>('[data-nav-card]:popover-open');
  if (card && opener) positionCard(card, opener);
});
