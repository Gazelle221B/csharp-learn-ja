import type { VizContext } from '../index';

export function animateStep(el: HTMLElement, ctx: VizContext): Animation | undefined {
  if (ctx.reducedMotion || typeof el.animate !== 'function') return;
  return el.animate(
    [{ opacity: 0.65, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 180, easing: 'ease-out' },
  );
}
