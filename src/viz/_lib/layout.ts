export function observeWidth(el: HTMLElement, onChange: (width: number) => void) {
  let previousWidth = el.clientWidth;
  let frame = 0;

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const width = el.clientWidth;
      if (width === previousWidth) return;
      previousWidth = width;
      if (width > 0) onChange(width);
    });
  }

  if (typeof ResizeObserver === 'undefined') {
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }

  const observer = new ResizeObserver(schedule);
  observer.observe(el);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
