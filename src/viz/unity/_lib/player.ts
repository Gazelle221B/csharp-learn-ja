import { ensureVizStyles } from './styles';
import { getVizPalette, type ThemeMode, type VizPalette } from './theme';
import type { VizContext, VizStep } from './types';

export interface VizShellOptions {
  title: string;
  summary: string;
  steps: readonly VizStep[];
  autoHeightStage?: boolean;
  onStepChange: (stepIndex: number) => void;
  onThemeChange?: (palette: VizPalette) => void;
}

export interface VizShell {
  root: HTMLElement;
  headerActions: HTMLElement;
  toolbar: HTMLElement;
  stage: HTMLElement;
  readout: HTMLElement;
  getPalette(): VizPalette;
  getStep(): number;
  setStep(index: number): void;
  isPlaying(): boolean;
  setPlaying(playing: boolean): void;
  destroy(): void;
}

export function createVizShell(
  container: HTMLElement,
  ctx: VizContext,
  options: VizShellOptions,
): VizShell {
  ensureVizStyles();
  container.replaceChildren();

  let currentTheme: ThemeMode = ctx.getTheme();
  let currentStep = 0;
  let playing = false;
  let timerId: number | null = null;
  let isVisible = true;

  const root = document.createElement('section');
  root.className = 'uviz-root';
  root.setAttribute('aria-label', options.summary);
  root.dataset.uvizTheme = currentTheme;

  const header = document.createElement('div');
  header.className = 'uviz-header';

  const titleEl = document.createElement('h3');
  titleEl.className = 'uviz-title';
  titleEl.textContent = options.title;

  const headerActions = document.createElement('div');
  headerActions.className = 'uviz-control-group';

  header.append(titleEl, headerActions);

  const toolbar = document.createElement('div');
  toolbar.className = 'uviz-toolbar';

  const stage = document.createElement('div');
  stage.className = options.autoHeightStage ? 'uviz-stage uviz-stage-auto' : 'uviz-stage';

  const readout = document.createElement('div');
  readout.className = 'uviz-readout';

  const caption = document.createElement('div');
  caption.className = 'uviz-caption';
  caption.setAttribute('aria-live', 'polite');

  const captionHead = document.createElement('div');
  captionHead.className = 'uviz-caption-head';

  const stepBadge = document.createElement('span');
  stepBadge.className = 'uviz-step-badge';

  const stepTitle = document.createElement('span');
  stepTitle.className = 'uviz-step-title';

  captionHead.append(stepBadge, stepTitle);

  const stepBody = document.createElement('p');
  stepBody.className = 'uviz-step-body';

  caption.append(captionHead, stepBody);

  const player = document.createElement('div');
  player.className = 'uviz-player';
  player.setAttribute('role', 'region');
  player.setAttribute('aria-label', '段階の操作');

  const btnGroup = document.createElement('div');
  btnGroup.className = 'uviz-player-buttons';

  const restartBtn = document.createElement('button');
  restartBtn.type = 'button';
  restartBtn.className = 'uviz-btn';
  restartBtn.textContent = '最初から';
  restartBtn.setAttribute('aria-label', '最初からやり直す');

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'uviz-btn';
  prevBtn.textContent = '前へ';
  prevBtn.setAttribute('aria-label', '前の段階へ');

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'uviz-btn';
  playBtn.textContent = '再生';
  playBtn.setAttribute('aria-label', '段階を自動再生する');
  playBtn.setAttribute('aria-pressed', 'false');

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'uviz-btn';
  nextBtn.textContent = '次へ';
  nextBtn.setAttribute('aria-label', '次の段階へ');

  btnGroup.append(restartBtn, prevBtn, playBtn, nextBtn);

  const progress = document.createElement('div');
  progress.className = 'uviz-player-progress';

  const dotButtons: HTMLButtonElement[] = [];
  for (let i = 0; i < options.steps.length; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'uviz-step-dot';
    dot.setAttribute('aria-label', `段階 ${i + 1}: ${options.steps[i]!.title}`);
    const inner = document.createElement('span');
    inner.className = 'uviz-step-dot-inner';
    dot.appendChild(inner);
    dot.addEventListener('click', () => {
      setPlaying(false);
      setStep(i);
    });
    dotButtons.push(dot);
    progress.appendChild(dot);
  }

  const counter = document.createElement('span');
  counter.className = 'uviz-step-counter';
  progress.appendChild(counter);

  player.append(btnGroup, progress);
  root.append(header, toolbar, stage, readout, caption, player);
  container.appendChild(root);

  function clearTimer(): void {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  }

  function scheduleNext(): void {
    clearTimer();
    if (!playing || !isVisible || document.visibilityState === 'hidden') return;
    const step = options.steps[currentStep];
    const delay = step?.durationMs ?? 4500;
    timerId = window.setTimeout(() => {
      if (!playing) return;
      if (currentStep < options.steps.length - 1) {
        setStep(currentStep + 1);
        scheduleNext();
      } else {
        setPlaying(false);
      }
    }, delay);
  }

  function updateCaptionAndButtons(): void {
    const step = options.steps[currentStep] ?? options.steps[0]!;
    stepBadge.textContent = `段階 ${currentStep + 1} / ${options.steps.length}`;
    stepTitle.textContent = step.title;
    stepBody.textContent = step.body;
    counter.textContent = `${currentStep + 1} / ${options.steps.length}`;

    prevBtn.disabled = currentStep <= 0;
    nextBtn.disabled = currentStep >= options.steps.length - 1;
    restartBtn.disabled = currentStep === 0 && !playing;

    for (let i = 0; i < dotButtons.length; i++) {
      if (i === currentStep) {
        dotButtons[i]!.setAttribute('aria-current', 'step');
      } else {
        dotButtons[i]!.removeAttribute('aria-current');
      }
    }
  }

  function setStep(index: number): void {
    const clamped = Math.max(0, Math.min(options.steps.length - 1, index));
    currentStep = clamped;
    updateCaptionAndButtons();
    options.onStepChange(currentStep);
  }

  function setPlaying(next: boolean): void {
    if (next && currentStep >= options.steps.length - 1) {
      setStep(0);
    }
    playing = next;
    playBtn.textContent = playing ? '一時停止' : '再生';
    playBtn.setAttribute('aria-label', playing ? '自動再生を一時停止する' : '段階を自動再生する');
    playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    updateCaptionAndButtons();
    if (playing) {
      scheduleNext();
    } else {
      clearTimer();
    }
  }

  restartBtn.addEventListener('click', () => {
    setPlaying(false);
    setStep(0);
  });

  prevBtn.addEventListener('click', () => {
    setPlaying(false);
    setStep(currentStep - 1);
  });

  nextBtn.addEventListener('click', () => {
    setPlaying(false);
    setStep(currentStep + 1);
  });

  playBtn.addEventListener('click', () => {
    setPlaying(!playing);
  });

  const onKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) {
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPlaying(false);
      setStep(currentStep + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPlaying(false);
      setStep(currentStep - 1);
    }
  };
  player.addEventListener('keydown', onKeyDown);

  const onVisibilityChange = (): void => {
    if (document.visibilityState === 'hidden') {
      clearTimer();
    } else if (playing && isVisible) {
      scheduleNext();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  let observer: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (!isVisible) {
          clearTimer();
        } else if (playing && document.visibilityState !== 'hidden') {
          scheduleNext();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(root);
  }

  const unsubTheme = ctx.onThemeChange((nextTheme) => {
    currentTheme = nextTheme;
    root.dataset.uvizTheme = nextTheme;
    options.onThemeChange?.(getVizPalette(root, nextTheme));
  });

  // Never auto-play on mount (especially respecting reducedMotion and VIZ.md step-first policy).
  updateCaptionAndButtons();

  return {
    root,
    headerActions,
    toolbar,
    stage,
    readout,
    getPalette: () => getVizPalette(root, currentTheme),
    getStep: () => currentStep,
    setStep,
    isPlaying: () => playing,
    setPlaying,
    destroy() {
      clearTimer();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      player.removeEventListener('keydown', onKeyDown);
      unsubTheme();
      container.replaceChildren();
    },
  };
}
