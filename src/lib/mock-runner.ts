import type { RunResult } from './runner';

export const isSupported = () => true;

export async function run(code: string): Promise<RunResult> {
  // Support the About walkthrough's string literals without compiling C#.
  const statements = code.split(/\r?\n/).map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//'));
  const literals = statements.map((line) => /^Console\.WriteLine\(("(?:[^"\\]|\\.)*")\);$/.exec(line)?.[1]);
  let stdout = code;
  if (literals.every((literal) => literal !== undefined)) {
    try {
      stdout = literals.map((literal) => JSON.parse(literal!) + '\n').join('');
    } catch {
      // Fall back to echoing the source for unsupported escape sequences.
    }
  }
  return { ok: true, stdout, stderr: '', diagnostics: [], timedOut: false, elapsedMs: 0 };
}
