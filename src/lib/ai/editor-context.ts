import type { RunResult } from '../runner';

export interface EditorContext {
  heading: string;
  code: string;
  result?: Pick<RunResult, 'ok' | 'stdout' | 'stderr' | 'diagnostics' | 'timedOut'> & { assessment?: string };
  hasError: boolean;
}

const editors = new WeakMap<HTMLElement, { code: () => string; heading: string; result?: EditorContext['result'] }>();
let activeEditor: HTMLElement | undefined;

export function registerEditor(element: HTMLElement, code: () => string, heading: string) {
  editors.set(element, { code, heading });
  element.addEventListener('focusin', () => { activeEditor = element; });
}

export function touchEditor(element: HTMLElement) {
  activeEditor = element;
}

export function recordEditorResult(element: HTMLElement, result: EditorContext['result']) {
  const editor = editors.get(element);
  if (editor) editor.result = result;
}

export function getEditorContext(): EditorContext | undefined {
  if (!activeEditor?.isConnected || activeEditor.closest('[data-ai-exclude]')) return;
  const editor = editors.get(activeEditor);
  if (!editor) return;
  return {
    heading: editor.heading,
    code: editor.code(),
    result: editor.result,
    hasError: !!editor.result && (!editor.result.ok || !!editor.result.stderr || editor.result.diagnostics.some(({ severity }) => severity === 'error')),
  };
}
