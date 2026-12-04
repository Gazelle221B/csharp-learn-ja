export interface VizContext {
  reducedMotion: boolean;
  getTheme(): 'light' | 'dark';
  onThemeChange(cb: (t: 'light' | 'dark') => void): () => void;
}

export interface VizModule {
  title: string;
  summary: string;
  mount(el: HTMLElement, ctx: VizContext, props?: Record<string, unknown>): () => void;
}

export interface VizStep {
  title: string;
  body: string;
  durationMs?: number;
}
