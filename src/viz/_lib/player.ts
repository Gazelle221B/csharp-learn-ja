import type { VizContext } from '../index';
import { observeWidth } from './layout';
import { animateStep } from './motion';
import './player.css';

interface PlayerOptions {
  title: string;
  summary: string;
  steps: () => string[];
  setup?: (controls: HTMLElement, reset: () => void) => void;
  render: (stage: HTMLElement, index: number, width: number) => void;
}

function button(text: string, description: string, action: () => void) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = text;
  el.setAttribute('aria-label', description);
  el.addEventListener('click', action);
  return el;
}

export function mountPlayer(el: HTMLElement, ctx: VizContext, options: PlayerOptions) {
  const player = document.createElement('section');
  player.className = 'viz-player';
  player.tabIndex = 0;
  player.setAttribute('aria-label', `${options.title}。 ${options.summary}`);
  player.title = '← 前へ、→ 次へ、Home 最初から、Space 再生・一時停止';
  player.dataset.vizTheme = ctx.getTheme();

  const title = document.createElement('h3');
  title.className = 'viz-title';
  title.textContent = options.title;

  const inputs = document.createElement('div');
  inputs.className = 'viz-inputs';
  const stage = document.createElement('div');
  stage.className = 'viz-stage';
  const note = document.createElement('p');
  note.className = 'viz-note';
  note.setAttribute('aria-live', 'polite');
  note.setAttribute('aria-atomic', 'true');

  const controls = document.createElement('div');
  controls.className = 'viz-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', '図解プレーヤーの操作');

  let index = 0;
  let notes = options.steps();
  let timer: number | undefined;
  let animation: Animation | undefined;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const first = button('最初から', '最初から', () => goTo(0));
  const previous = button('前へ', '前の段階へ', () => goTo(index - 1));
  const play = button('再生', '自動再生', togglePlay);
  const next = button('次へ', '次の段階へ', () => goTo(index + 1));
  const count = document.createElement('span');
  count.className = 'viz-count';
  count.setAttribute('aria-label', '現在の段階');
  controls.append(first, previous, play, next, count);

  function draw(animate = false, width = stage.clientWidth) {
    animation?.cancel();
    stage.replaceChildren();
    if (width <= 0) return;
    options.render(stage, index, width);
    if (animate) animation = animateStep(stage, ctx);
  }

  function updateControls() {
    const atStart = index === 0;
    const atEnd = index >= notes.length - 1;
    first.disabled = atStart && timer === undefined;
    previous.disabled = atStart;
    next.disabled = atEnd;
    play.disabled = ctx.reducedMotion || notes.length < 2;
    play.textContent = timer === undefined ? '再生' : '一時停止';
    play.setAttribute('aria-label', timer === undefined ? '自動再生' : '自動再生を一時停止');
    count.textContent = `${index + 1} / ${notes.length}`;
  }

  function stop() {
    if (timer !== undefined) window.clearInterval(timer);
    timer = undefined;
  }

  function show(animate = false) {
    player.dataset.step = String(index);
    const description = notes[index] ?? '';
    if (note.textContent !== description) note.textContent = description;
    draw(animate);
    updateControls();
  }

  function goTo(step: number) {
    stop();
    const target = Math.max(0, Math.min(step, notes.length - 1));
    const changed = index !== target;
    index = target;
    show(changed);
  }

  function reset() {
    notes = options.steps();
    goTo(0);
  }

  function togglePlay() {
    if (play.disabled) return;
    if (timer !== undefined) {
      stop();
      updateControls();
      return;
    }
    if (index >= notes.length - 1) goTo(0);
    timer = window.setInterval(() => {
      if (ctx.reducedMotion) {
        stop();
        updateControls();
        return;
      }
      index += 1;
      if (index >= notes.length - 1) stop();
      show(true);
    }, 1900);
    updateControls();
  }

  function onMotionChange() {
    if (ctx.reducedMotion) {
      stop();
      animation?.cancel();
    }
    updateControls();
  }

  function onKey(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof HTMLElement &&
        event.target.closest('input, select, textarea, [contenteditable], a')) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => goTo(index - 1),
      ArrowRight: () => goTo(index + 1),
      Home: () => goTo(0),
      End: () => goTo(notes.length - 1),
      ' ': togglePlay,
    };
    if (event.key === ' ' && event.target !== player) return;
    const action = Object.hasOwn(actions, event.key) ? actions[event.key] : undefined;
    if (action) {
      event.preventDefault();
      action();
    }
  }

  options.setup?.(inputs, reset);
  player.append(title);
  if (inputs.childElementCount > 0) player.append(inputs);
  player.append(stage, note, controls);
  el.replaceChildren(player);
  try {
    show();
  } catch (error) {
    player.remove();
    throw error;
  }

  player.addEventListener('keydown', onKey);
  motion.addEventListener('change', onMotionChange);
  const unobserve = observeWidth(stage, (width) => draw(false, width));
  const unsubscribe = ctx.onThemeChange((theme) => {
    player.dataset.vizTheme = theme;
    draw();
  });

  return () => {
    stop();
    animation?.cancel();
    unobserve();
    unsubscribe();
    motion.removeEventListener('change', onMotionChange);
    player.removeEventListener('keydown', onKey);
    player.remove();
  };
}
