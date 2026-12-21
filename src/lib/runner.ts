export interface RunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  diagnostics: { severity: 'error' | 'warning'; id: string; message: string; line: number; column: number }[];
  timedOut: boolean;
  elapsedMs: number;
  files?: Record<string, string>;
  /**
   * 実行を止めた例外。型の名前、例外の文、その例外の場所の 1 つ目の Program.cs の行。止まらなければ無い。
   * 行は、分からないときと、コードに `#line` があるとき(行が違うことがある)は無い。
   */
  exception?: { type: string; line?: number; message?: string };
}

interface Runner {
  isSupported(): boolean;
  run(code: string, stdin?: string, opts?: {
    timeoutMs?: number;
    onStatus?: (status: string) => void;
    files?: Record<string, string>;
    collectFiles?: string[];
  }): Promise<RunResult>;
}

export const mockEnabled = import.meta.env.DEV && new URLSearchParams(location.search).get('mockRunner') === '1';
let runner: Promise<Runner | undefined> | undefined;

async function loadRunner(): Promise<Runner | undefined> {
  try {
    const module: Runner = mockEnabled
      ? await import('./mock-runner')
      : await import(/* @vite-ignore */ `${import.meta.env.BASE_URL}runner/runner.js`);
    return module.isSupported() && typeof module.run === 'function' ? module : undefined;
  } catch {
    return undefined;
  }
}

export function getRunner() {
  return runner ??= loadRunner();
}
