/// <reference types="vite/client" />
import type { VizContext, VizModule } from '../_lib/types';

interface VizEntry {
  id: string;
  loader: () => Promise<{ default: VizModule }>;
}

const rawModules = import.meta.glob<{ default: VizModule }>('../*.viz.ts');

const ORDER = [
  'transform-hierarchy',
  'graph-points',
  'math-surfaces',
  'gpu-threads',
  'jobs-timeline',
  'fractal-tree',
];

const entries: VizEntry[] = Object.entries(rawModules)
  .map(([path, loader]) => {
    const match = path.match(/([^/\\]+)\.viz\.ts$/);
    const id = match ? match[1]! : path;
    return { id, loader };
  })
  .sort((a, b) => {
    const ia = ORDER.indexOf(a.id);
    const ib = ORDER.indexOf(b.id);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

const params = new URLSearchParams(window.location.search);
let currentView: string = params.get('id') || 'all';
let currentTheme: 'light' | 'dark' = params.get('theme') === 'dark' ? 'dark' : 'light';
let currentWidth: number = Number(params.get('width')) || 1200;
let forceFallback = params.get('fallback') === '1';
let reducedMotion =
  params.get('reducedMotion') === '1' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const themeListeners = new Set<(t: 'light' | 'dark') => void>();
let activeDisposers: Array<() => void> = [];

const mountRoot = document.getElementById('viz-mount-root')!;
const previewFrame = document.getElementById('preview-frame')!;
const vizSelect = document.getElementById('viz-select') as HTMLSelectElement;
const allBtn = document.querySelector<HTMLButtonElement>('[data-view="all"]')!;
const lightBtn = document.getElementById('theme-light') as HTMLButtonElement;
const darkBtn = document.getElementById('theme-dark') as HTMLButtonElement;
const widthBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-width]'));
const fallbackBtn = document.getElementById('toggle-fallback') as HTMLButtonElement;
const reducedBtn = document.getElementById('toggle-reduced') as HTMLButtonElement;
const remountBtn = document.getElementById('btn-remount') as HTMLButtonElement;

// Populate individual select options
for (const entry of entries) {
  const opt = document.createElement('option');
  opt.value = entry.id;
  opt.textContent = entry.id;
  vizSelect.appendChild(opt);
}

function makeVizContext(): VizContext {
  return {
    reducedMotion,
    getTheme: () => currentTheme,
    onThemeChange(cb) {
      themeListeners.add(cb);
      return () => {
        themeListeners.delete(cb);
      };
    },
  };
}

function disposeAll(): void {
  for (const fn of activeDisposers) {
    fn();
  }
  activeDisposers = [];
  mountRoot.replaceChildren();
}

function applyTheme(theme: 'light' | 'dark'): void {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;
  lightBtn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
  darkBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  for (const cb of themeListeners) {
    cb(theme);
  }
}

function applyWidth(w: number): void {
  currentWidth = w;
  previewFrame.style.maxWidth = `${w}px`;
  for (const btn of widthBtns) {
    btn.setAttribute('aria-pressed', Number(btn.dataset.width) === w ? 'true' : 'false');
  }
}

function syncViewControls(): void {
  allBtn.setAttribute('aria-pressed', currentView === 'all' ? 'true' : 'false');
  vizSelect.value = currentView === 'all' ? 'all' : currentView;
  fallbackBtn.setAttribute('aria-pressed', forceFallback ? 'true' : 'false');
  reducedBtn.setAttribute('aria-pressed', reducedMotion ? 'true' : 'false');
}

async function renderView(): Promise<void> {
  disposeAll();
  syncViewControls();

  const targets =
    currentView === 'all' ? entries : entries.filter((e) => e.id === currentView);

  for (const entry of targets) {
    const mod = (await entry.loader()).default;
    const card = document.createElement('article');
    card.className = 'viz-card';
    card.dataset.vizId = entry.id;

    const meta = document.createElement('div');
    meta.className = 'viz-card-meta';

    const idSpan = document.createElement('span');
    idSpan.className = 'viz-card-id';
    idSpan.textContent = `${entry.id} — ${mod.title}`;

    const focusBtn = document.createElement('button');
    focusBtn.type = 'button';
    focusBtn.className = 'viz-card-link';
    focusBtn.textContent = currentView === 'all' ? '個別表示' : '一覧に戻る';
    focusBtn.addEventListener('click', () => {
      currentView = currentView === 'all' ? entry.id : 'all';
      void renderView();
    });

    meta.append(idSpan, focusBtn);

    const slot = document.createElement('div');
    slot.className = 'viz-card-slot';

    card.append(meta, slot);
    mountRoot.appendChild(card);

    const dispose = mod.mount(slot, makeVizContext(), {
      forceFallback,
    });
    activeDisposers.push(dispose);
  }
}

allBtn.addEventListener('click', () => {
  currentView = 'all';
  void renderView();
});

vizSelect.addEventListener('change', () => {
  currentView = vizSelect.value;
  void renderView();
});

lightBtn.addEventListener('click', () => applyTheme('light'));
darkBtn.addEventListener('click', () => applyTheme('dark'));

for (const btn of widthBtns) {
  btn.addEventListener('click', () => {
    applyWidth(Number(btn.dataset.width) || 1200);
  });
}

fallbackBtn.addEventListener('click', () => {
  forceFallback = !forceFallback;
  void renderView();
});

reducedBtn.addEventListener('click', () => {
  reducedMotion = !reducedMotion;
  void renderView();
});

remountBtn.addEventListener('click', async () => {
  for (let i = 0; i < 3; i++) {
    await renderView();
  }
});

// Expose minimal test hook for Playwright automated verification
declare global {
  interface Window {
    __vizHarness?: {
      ids: string[];
      setView(id: string): Promise<void>;
      setTheme(theme: 'light' | 'dark'): void;
      setWidth(w: number): void;
      setFallback(v: boolean): Promise<void>;
      remountTimes(n: number): Promise<void>;
    };
  }
}

window.__vizHarness = {
  ids: entries.map((e) => e.id),
  async setView(id: string) {
    currentView = id;
    await renderView();
  },
  setTheme(theme: 'light' | 'dark') {
    applyTheme(theme);
  },
  setWidth(w: number) {
    applyWidth(w);
  },
  async setFallback(v: boolean) {
    forceFallback = v;
    await renderView();
  },
  async remountTimes(n: number) {
    for (let i = 0; i < n; i++) {
      await renderView();
    }
  },
};

applyTheme(currentTheme);
applyWidth(currentWidth);
void renderView();
