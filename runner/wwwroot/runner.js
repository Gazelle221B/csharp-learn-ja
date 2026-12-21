const DEFAULT_TIMEOUT_MS = 10000;

let worker = null;
let readyPromise = null;
let isReady = false;
let hasLoadedRuntime = false;
let nextRunId = 1;
let runQueue = Promise.resolve();
let activePending = null;

function createWorkerUrl() {
  return new URL('./worker.js', import.meta.url);
}

function resetWorker() {
  if (worker) {
    try {
      worker.terminate();
    } catch {
      // Ignore termination errors
    }
  }
  worker = null;
  readyPromise = null;
  isReady = false;
}

function ensureWorkerReady(onStatus) {
  if (isReady && worker) {
    return Promise.resolve();
  }

  onStatus?.(hasLoadedRuntime
    ? 'C# 実行環境を再起動中…'
    : 'C# 実行環境を読み込み中…（初回のみ。通信量 約 14 MB）');

  if (readyPromise) {
    return readyPromise;
  }

  readyPromise = new Promise((resolve, reject) => {
    let settled = false;
    let currentWorker;

    try {
      currentWorker = new Worker(createWorkerUrl(), { type: 'module' });
    } catch (err) {
      readyPromise = null;
      reject(err);
      return;
    }

    worker = currentWorker;

    const handleMessage = (event) => {
      if (worker !== currentWorker) return;
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'ready') {
        if (!settled) {
          settled = true;
          isReady = true;
          hasLoadedRuntime = true;
          resolve();
        }
        return;
      }

      if (msg.type === 'init-error') {
        if (!settled) {
          settled = true;
          resetWorker();
          reject(new Error(msg.message || 'C# 実行環境の初期化に失敗しました。'));
        }
        return;
      }

      if (activePending && msg.id === activePending.id) {
        if (msg.type === 'status') {
          activePending.onStatus?.(msg.status);
        } else if (msg.type === 'result') {
          activePending.resolveResult(msg.result);
        } else if (msg.type === 'error') {
          activePending.resolveError(msg.message || '実行中にエラーが発生しました。');
        }
      }
    };

    const handleError = (event) => {
      if (worker !== currentWorker) return;
      const errMsg = event?.message || 'Web Worker でエラーが発生しました。';

      if (!settled) {
        settled = true;
        resetWorker();
        reject(new Error(errMsg));
        return;
      }

      if (activePending) {
        const pending = activePending;
        resetWorker();
        pending.resolveError(errMsg);
      } else {
        resetWorker();
      }
    };

    currentWorker.addEventListener('message', handleMessage);
    currentWorker.addEventListener('error', handleError);
    currentWorker.addEventListener('messageerror', () => {
      handleError({ message: 'Web Worker との通信でエラーが発生しました。' });
    });

    currentWorker.postMessage({ type: 'init' });
  });

  return readyPromise;
}

/**
 * Returns whether the current browser supports running the C# WASM runner.
 * @returns {boolean}
 */
export function isSupported() {
  return (
    typeof WebAssembly === 'object' &&
    typeof WebAssembly.instantiate === 'function' &&
    typeof Worker === 'function' &&
    typeof Promise === 'function'
  );
}

/**
 * Starts loading the .NET WebAssembly runtime in the background Web Worker.
 * @returns {Promise<void>}
 */
export function preload() {
  if (!isSupported()) {
    return Promise.reject(
      new Error('この環境では WebAssembly または Web Worker が利用できません。')
    );
  }
  return ensureWorkerReady();
}

/** Keeps the runner's exception record only when it has the expected shape. */
function stoppedBy(exception) {
  if (!exception || typeof exception !== 'object' || typeof exception.type !== 'string' || !exception.type) return {};
  const { type, line, message } = exception;
  return { exception: {
    type,
    ...(Number.isInteger(line) && line > 0 && { line }),
    ...(typeof message === 'string' && { message }),
  } };
}

/**
 * Compiles and executes C# source code in an isolated Web Worker.
 * @param {string} code
 * @param {string} [stdin]
 * @param {{ timeoutMs?: number, onStatus?: (status: string) => void, files?: Record<string, string>, collectFiles?: string[], compileOnly?: boolean }} [opts]
 * @returns {Promise<{
 *   ok: boolean,
 *   stdout: string,
 *   stderr: string,
 *   diagnostics: Array<{ severity: 'error' | 'warning', id: string, message: string, line: number, column: number }>,
 *   timedOut: boolean,
 *   elapsedMs: number,
 *   files: Record<string, string>,
 *   exception?: { type: string, line?: number, message?: string }
 * }>}
 * `exception` is the exception that stopped the program (its type name, its own message and the
 * first Program.cs line of its own stack trace). It is absent when nothing was thrown. The line is
 * absent when it is not known, or when the code has a `#line` directive (the line could be wrong).
 */
export function run(code, stdin = '', opts = {}) {
  const execute = async () => {
    if (!isSupported()) {
      return {
        ok: false,
        stdout: '',
        stderr: 'この環境では WebAssembly または Web Worker が利用できません。',
        diagnostics: [],
        files: {},
        timedOut: false,
        elapsedMs: 0,
      };
    }

    const timeoutMs =
      typeof opts?.timeoutMs === 'number' &&
      Number.isFinite(opts.timeoutMs) &&
      opts.timeoutMs > 0
        ? opts.timeoutMs
        : DEFAULT_TIMEOUT_MS;
    const onStatus = typeof opts?.onStatus === 'function' ? opts.onStatus : undefined;

    await ensureWorkerReady(onStatus);

    const runId = nextRunId++;
    const startTime = performance.now();

    return await new Promise((resolve) => {
      let finished = false;

      const finish = (payload) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        if (activePending && activePending.id === runId) {
          activePending = null;
        }
        resolve(payload);
      };

      const timer = setTimeout(() => {
        resetWorker();
        finish({
          ok: false,
          stdout: '',
          stderr: '',
          diagnostics: [],
          files: {},
          timedOut: true,
          elapsedMs: Math.round(performance.now() - startTime),
        });
      }, timeoutMs);

      activePending = {
        id: runId,
        onStatus,
        resolveResult(raw) {
          finish({
            ok: Boolean(raw?.ok),
            stdout: typeof raw?.stdout === 'string' ? raw.stdout : '',
            stderr: typeof raw?.stderr === 'string' ? raw.stderr : '',
            diagnostics: Array.isArray(raw?.diagnostics) ? raw.diagnostics : [],
            files: raw?.files && typeof raw.files === 'object' ? raw.files : {},
            ...stoppedBy(raw?.exception),
            timedOut: false,
            elapsedMs: Math.round(performance.now() - startTime),
          });
        },
        resolveError(message) {
          finish({
            ok: false,
            stdout: '',
            stderr: String(message),
            diagnostics: [],
            files: {},
            timedOut: false,
            elapsedMs: Math.round(performance.now() - startTime),
          });
        },
      };

      worker.postMessage({
        type: 'run',
        id: runId,
        code: typeof code === 'string' ? code : '',
        stdin: typeof stdin === 'string' ? stdin : '',
        files: opts?.files,
        collectFiles: opts?.collectFiles,
        compileOnly: opts?.compileOnly === true,
      });
    });
  };

  const task = runQueue.then(execute, execute);
  runQueue = task.then(
    () => undefined,
    () => undefined
  );
  return task;
}
