const template = document.querySelector<HTMLTemplateElement>('[data-screenshot-control]');
const dialog = document.querySelector<HTMLDialogElement>('[data-screenshot-dialog]');
const enlarged = dialog?.querySelector<HTMLImageElement>('[data-screenshot-image]');
const viewport = dialog?.querySelector<HTMLElement>('[data-screenshot-viewport]');
const sizes = dialog?.querySelectorAll<HTMLButtonElement>('[data-screenshot-size]');
const closeButton = dialog?.querySelector<HTMLButtonElement>('[data-screenshot-close]');
const help = dialog?.querySelector<HTMLElement>('#screenshot-help');

const control = template?.content.querySelector<HTMLButtonElement>('button');
if (control && dialog && enlarged && viewport && sizes && closeButton && help) {
  let opener: HTMLButtonElement | undefined;
  const resize = (size: string, keepPosition = false) => {
    // Keep the setting the reader has scrolled to in view when the zoom changes.
    const bounds = enlarged.getBoundingClientRect();
    const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / bounds.width;
    const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / bounds.height;
    const preserveX = keepPosition && viewport.scrollLeft > 0;
    const preserveY = keepPosition && viewport.scrollTop > 0;
    const fit = size === 'fit';
    viewport.toggleAttribute('data-fit', fit);
    enlarged.style.inlineSize = fit ? 'auto' : `${enlarged.naturalWidth * Number(size)}px`;
    for (const button of sizes) {
      button.setAttribute('aria-pressed', String(button.dataset.screenshotSize === size));
    }
    help.textContent = fit ? '画像全体を表示中です。' : '上下左右に動かせます。';
    viewport.scrollTo(
      preserveX ? centerX * enlarged.clientWidth - viewport.clientWidth / 2 : 0,
      preserveY ? centerY * enlarged.clientHeight - viewport.clientHeight / 2 : 0,
    );
  };
  const open = async (button: HTMLButtonElement, image: HTMLImageElement) => {
    opener = button;
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt;
    try {
      await enlarged.decode();
    } catch {
      return;
    }
    if (opener !== button) return;
    if (!dialog.open) dialog.showModal();
    resize('1');
  };
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    opener = undefined;
  });
  for (const button of sizes) {
    button.addEventListener('click', () => resize(button.dataset.screenshotSize!, true));
  }

  // A screenshot's alt describes the setting that matters. It need not name the panel.
  for (const image of document.querySelectorAll<HTMLImageElement>('.sl-markdown-content p > img:only-child[alt]')) {
    if (!image.alt || image.closest('a, button, [role="button"], .viz-figure, [data-viz-slot], .path-grid, .lesson-preview')) continue;
    const host = image.parentElement!;
    if (host.textContent?.trim()) continue;
    const button = control.cloneNode(true) as HTMLButtonElement;
    image.replaceWith(button);
    button.prepend(image);
    button.addEventListener('click', () => void open(button, image));
  }
}
