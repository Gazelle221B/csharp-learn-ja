export type VizTheme = 'light' | 'dark';

export interface VizContext {
  readonly reducedMotion: boolean;
  getTheme(): VizTheme;
  onThemeChange(callback: (theme: VizTheme) => void): () => void;
}

export interface VizModule {
  title: string;
  summary: string;
  mount(el: HTMLElement, ctx: VizContext, props?: Record<string, unknown>): () => void;
}

const modules = import.meta.glob<VizModule>('./**/*.viz.ts', { import: 'default' });
export const vizLoaders = new Map<string, () => Promise<VizModule>>();

for (const [path, load] of Object.entries(modules)) {
  const id = path.slice(path.lastIndexOf('/') + 1, -'.viz.ts'.length);
  if (vizLoaders.has(id)) throw new Error(`図解 ID が重複しています (${id})`);
  vizLoaders.set(id, load);
}

export function createVizContext() {
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const callbacks = new Set<(theme: VizTheme) => void>();
  const getTheme = (): VizTheme => {
    const theme = root.dataset.theme;
    return theme === 'light' || theme === 'dark' ? theme : systemTheme.matches ? 'dark' : 'light';
  };
  let theme = getTheme();

  function update() {
    const next = getTheme();
    if (next === theme) return;
    theme = next;
    callbacks.forEach((callback) => callback(next));
  }

  const observer = new MutationObserver(update);
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  systemTheme.addEventListener('change', update);

  return {
    get reducedMotion() { return motion.matches; },
    getTheme,
    onThemeChange(callback: (theme: VizTheme) => void) {
      callbacks.add(callback);
      return () => { callbacks.delete(callback); };
    },
    dispose() {
      observer.disconnect();
      systemTheme.removeEventListener('change', update);
      callbacks.clear();
    },
  } satisfies VizContext & { dispose(): void };
}

export async function mountViz(
  el: HTMLElement,
  id: string,
  props: Record<string, unknown>,
  signal: AbortSignal,
) {
  const load = vizLoaders.get(id);
  if (!load) throw new Error(`図解が見つかりません (${id})`);
  const viz = await load();
  if (signal.aborted) return;

  const ctx = createVizContext();
  try {
    const unmount = viz.mount(el, ctx, props);
    const cleanup = () => {
      try {
        unmount();
      } finally {
        ctx.dispose();
      }
    };
    if (signal.aborted) cleanup();
    else signal.addEventListener('abort', cleanup, { once: true });
  } catch (error) {
    ctx.dispose();
    throw error;
  }
}
