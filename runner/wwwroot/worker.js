import { dotnet } from './_framework/dotnet.js';

let runnerExports = null;
let initPromise = null;
let activeRunId = null;

function ensureInitialized() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const { setModuleImports, getAssemblyExports, getConfig } = await dotnet
      .withDiagnosticTracing(false)
      .create();

    setModuleImports('worker.js', {
      reportStatus(status) {
        self.postMessage({
          type: 'status',
          id: activeRunId,
          status,
        });
      },
    });

    const config = getConfig();
    const exports = await getAssemblyExports(config.mainAssemblyName);
    runnerExports = exports.CSharpLearn.Runner.RunnerExports;
  })();

  return initPromise;
}

self.addEventListener('message', async (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'init') {
    try {
      await ensureInitialized();
      self.postMessage({ type: 'ready' });
    } catch (err) {
      initPromise = null;
      runnerExports = null;
      self.postMessage({
        type: 'init-error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
    return;
  }

  if (msg.type === 'run') {
    const { id, code, stdin } = msg;
    try {
      await ensureInitialized();
      activeRunId = id;
      const json = await runnerExports.RunAsync(
        typeof code === 'string' ? code : '',
        typeof stdin === 'string' ? stdin : '',
        JSON.stringify({ files: msg.files, collectFiles: msg.collectFiles, compileOnly: msg.compileOnly === true })
      );
      const parsed = JSON.parse(json);
      self.postMessage({
        type: 'result',
        id,
        result: parsed,
      });
    } catch (err) {
      self.postMessage({
        type: 'error',
        id,
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      activeRunId = null;
    }
  }
});
