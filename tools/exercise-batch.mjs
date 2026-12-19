// 演習の答案を、1 回の起動でまとめてコンパイルし、1 つずつ別のプロセスで動かす。
// 答案ごとに `dotnet build` と `dotnet run` を起動すると、1 つに約 3 秒かかり、CI の制限時間に収まらない。
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { access, cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setImmediate } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const defaultCacheDir = path.join(root, 'node_modules/.cache');
const env = {
  ...process.env,
  DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1',
  DOTNET_NOLOGO: '1',
  DOTNET_CLI_TELEMETRY_OPTOUT: '1',
};

const maxBuffer = 16 * 1024 * 1024; // 標準出力と標準エラーの、それぞれの上限。
const staleAge = 60 * 60 * 1000;
const fileConcurrency = 32; // 同時に開くファイルの数。上限が低い環境でも、EMFILE で失敗しない。

const children = new Set(); // 動いている dotnet。
const folders = new Set(); // まだ消していない一時フォルダー。

// テストが途中で終わると cleanup が呼ばれないので、プロセスが終わるときにも消す。
function removeFolders() {
  for (const child of children) child.kill('SIGKILL'); // 動いたままだと、Windows ではフォルダーを消せない。
  for (const folder of folders) {
    try {
      rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
    } catch {
      // 消せなくても、元の終了コードを変えない。残ったものは removeStaleFolders が後で消す。
    }
  }
}
process.once('exit', removeFolders);
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.once(signal, () => {
    removeFolders();
    // 受け取ったシグナルを送り直して、受け取らなかったときと同じように終わる。
    if (process.listenerCount(signal) === 0) process.kill(process.pid, signal);
  });
}

/** `Promise.all(items.map(run))` と同じ結果を、`limit` 個ずつ動かして返す。失敗したら、残りは始めない。 */
export async function mapConcurrently(items, run, limit = fileConcurrency) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      try {
        results[index] = await run(items[index]);
      } catch (error) {
        next = items.length;
        throw error;
      }
    }
  }));
  return results;
}

/**
 * dotnet が .cs だけのアプリのビルドの記録を置く場所を、`directory` の中にする環境変数。
 * Windows は TMP、ほかは XDG_DATA_HOME で決まる。
 */
export const isolatedDotnetEnv = (directory) => ({ TMP: directory, TEMP: directory, TMPDIR: directory, XDG_DATA_HOME: directory });

function isRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
}

/**
 * 強制終了などで残った、古い一時フォルダーを消す。名前に入れた番号のプロセスが動いていれば、使用中なので残す。
 * ファイルやリンク、`compile` が作る名前と違うフォルダーには触らない。
 */
async function removeStaleFolders(cacheDir) {
  const entries = (await readdir(cacheDir, { withFileTypes: true })).filter((entry) => entry.isDirectory());
  await Promise.all(entries.map(async ({ name }) => {
    // 最後の 6 文字は mkdtemp が付ける。番号は、以前の版が作ったフォルダーにはない。
    const match = name.match(/^exercise-check-.+?(?:-(\d+))?-[A-Za-z0-9]{6}$/);
    if (!match) return;
    const folder = path.join(cacheDir, name);
    const pid = Number(match[1]);
    try {
      if (Date.now() - (await stat(folder)).mtimeMs < staleAge || (pid && isRunning(pid))) return;
      // 番号がないと、`exercise-check-custom-output` のような無関係の名前と区別できないので、中身も確かめる。
      if (!pid) await access(path.join(folder, 'checker/ExerciseCheck.csproj'));
      await rm(folder, { recursive: true, force: true });
    } catch {
      // 中身が違うか、ほかのテストファイルが同時に消している。
    }
  }));
}

function dotnet(args, { cwd, timeout, stdin = '', extraEnv }) {
  return new Promise((resolve) => {
    let timedOut = false;
    const child = execFile('dotnet', args, { cwd, env: { ...env, ...extraEnv }, maxBuffer, killSignal: 'SIGKILL', windowsHide: true }, (error, stdout, stderr) => {
      clearTimeout(timer);
      children.delete(child);
      // 起動できない・出力が多すぎるなど、プログラムの終了コード以外の失敗は、理由も残す。
      const reason = typeof error?.code === 'string' ? `${error.message}\n` : '';
      resolve({ ok: !error && !timedOut, timedOut, stdout, log: reason + stdout + stderr });
    });
    children.add(child);
    // execFile の timeout は、SIGTERM を受け取って正常に終わるプログラムを成功とみなすので、自分で計る。
    // 0 は、execFile の timeout と同じく、時間の制限なし。
    const timer = typeof timeout === 'number' && timeout > 0 ? setTimeout(() => {
      timedOut = true;
      // プログラムが起動した別のプロセスが出力を開いたままでも、待ち続けない。
      child.stdout.destroy();
      child.stderr.destroy();
      child.kill('SIGKILL');
    }, timeout) : undefined;
    child.stdin.on('error', () => {}); // 入力を読まずに終わるプログラムもある。
    child.stdin.end(stdin);
  });
}

/**
 * `dotnet run ファイル.cs` と同じ実行時の設定を、空のファイルを 1 つビルドして調べる。
 * .cs だけのアプリは、プロジェクトのアプリと設定が違う(たとえば、JSON の変換にリフレクションを使えない)。
 */
async function readFileBasedConfig(work) {
  const directory = path.join(work, 'probe');
  await mkdir(directory);
  await writeFile(path.join(directory, 'probe.cs'), 'return;\n');
  const extraEnv = isolatedDotnetEnv(directory); // ビルドの記録を、後に残さない。
  const result = await dotnet(['build', 'probe.cs', '--nologo', '--verbosity', 'quiet', '--output', path.join(directory, 'out'),
    `-p:ArtifactsPath=${path.join(directory, 'artifacts')}`], { cwd: directory, timeout: 300_000, extraEnv });
  if (!result.ok) throw new Error(`.cs だけのアプリの設定を調べられません${result.timedOut ? '(時間切れ)' : ''}。\n${result.log}`);
  return JSON.parse(await readFile(path.join(directory, 'out/probe.runtimeconfig.json'), 'utf8'));
}

/** 実行時の設定のうち、元のファイルの場所を、実際のものに合わせる。 */
function configFor(config, file) {
  const properties = { ...config.runtimeOptions.configProperties };
  for (const [name, value] of [['EntryPointFilePath', file], ['EntryPointFileDirectoryPath', file && path.dirname(file)]]) {
    if (!(name in properties)) continue;
    if (value) properties[name] = value;
    else delete properties[name];
  }
  return JSON.stringify({ runtimeOptions: { ...config.runtimeOptions, configProperties: properties } });
}

/**
 * テストファイル 1 つ分の答案をまとめる。使い方は次の順。
 * 1. `add(source)` で、動かす答案をすべて登録する(`describe` の中でよい)。`source` は文字列か、それを返す関数。
 * 2. `before(() => batch.compile())` で、まとめてコンパイルする。
 * 3. テストの中で、`add` が返した `build()` か `run()` を呼ぶ。
 * 4. `after(() => batch.cleanup())` で、一時フォルダーを消す。
 * 一時フォルダーは毎回別に作るので、ほかのテストファイルと同時に動かしても混ざらない。
 * `cleanup` を呼ぶ前にプロセスが終わっても、一時フォルダーは残さない。
 * `cacheDir` は、一時フォルダーを作り、残った古いものを消す場所。省略すると `node_modules/.cache`。
 * `fileBased` を true にすると、プロジェクトのアプリではなく、`dotnet run ファイル.cs` と同じ設定で動かす。
 */
export function createExerciseBatch(prefix, { cacheDir = defaultCacheDir, fileBased = false } = {}) {
  const cache = path.resolve(cacheDir); // dotnet は別のフォルダーで動かすので、相対パスのままでは使えない。
  const jobs = [];
  let started = false;
  let work;

  const dllPath = (job) => path.join(work, job.name, `${job.name}.dll`);

  /** `path` は元のファイルの絶対パス。渡すと、エラーと例外の表示に、その場所と行番号が出る。 */
  function add(source, { path: file } = {}) {
    if (started) throw new Error('答案は、コンパイルを始める前に登録してください。');
    const job = { name: `j${jobs.length}`, source, file, runs: 0 };
    jobs.push(job);

    /** コンパイルの結果。`source` が投げた例外は、登録した答案を使うテストで投げ直す。 */
    async function build() {
      if (job.failure) throw job.failure.error;
      if (!job.build) throw new Error('答案がまだコンパイルされていません。');
      return { ...job.build };
    }

    /**
     * コンパイルの結果と、できた .dll の絶対パス(できなければ undefined)。
     * `dotnet <dllPath>` だけで、好きなフォルダーから動かせる。`cleanup` を呼ぶまで残る。
     */
    async function artifact() {
      const { ok, log } = await build();
      return { ok, dllPath: ok ? dllPath(job) : undefined, log };
    }

    /** 動かした結果。コンパイルできない答案は、その記録を `log` に入れて返す。`timeout` はミリ秒で、0 なら制限なし。 */
    async function run({ stdin, timeout = 120_000 } = {}) {
      const result = await build();
      if (!result.ok) return { ...result, timedOut: false, stdout: '' };
      const cwd = path.join(work, job.name, `run-${job.runs++}`);
      await mkdir(cwd);
      return dotnet(['exec', dllPath(job)], { cwd, timeout, stdin });
    }

    return { build, artifact, run };
  }

  async function compile() {
    await setImmediate(); // 同じファイルの describe が、答案を登録し終えるのを待つ。
    if (started) throw new Error('コンパイルは 1 回だけです。');
    started = true;
    const sources = (await Promise.all(jobs.map(async (job) => {
      try {
        return { name: job.name, path: job.file, code: await (typeof job.source === 'function' ? job.source() : job.source) };
      } catch (error) {
        job.failure = { error };
      }
    }))).filter(Boolean);

    await mkdir(cache, { recursive: true });
    await removeStaleFolders(cache);
    work = mkdtempSync(path.join(cache, `exercise-check-${prefix}-${process.pid}-`));
    folders.add(work);
    const bin = path.join(work, 'checker/bin/Debug/net10.0');
    await cp(path.join(root, 'tools/exercise-check'), path.join(work, 'checker'), { recursive: true });
    await writeFile(path.join(work, 'jobs.json'), JSON.stringify(sources));
    for (const args of [
      ['build', 'checker/ExerciseCheck.csproj', '--nologo', '--verbosity', 'quiet'],
      [path.join(bin, 'ExerciseCheck.dll'), 'jobs.json', 'results.json'],
    ]) {
      const result = await dotnet(args, { cwd: work, timeout: 300_000 });
      if (!result.ok) throw new Error(`答案をまとめてコンパイルできません${result.timedOut ? '(時間切れ)' : ''}。\n${result.log}`);
    }
    const results = JSON.parse(await readFile(path.join(work, 'results.json'), 'utf8'));
    const config = fileBased ? await readFileBasedConfig(work)
      : JSON.parse(await readFile(path.join(bin, 'ExerciseCheck.runtimeconfig.json'), 'utf8'));
    // .dll の隣に設定があれば、`dotnet <dllPath>` だけで動く。
    await mapConcurrently(jobs.filter((job) => results[job.name]?.ok), (job) =>
      writeFile(path.join(work, job.name, `${job.name}.runtimeconfig.json`), configFor(config, job.file)));
    for (const job of jobs) job.build = results[job.name];
  }

  async function cleanup() {
    // Windows では、終わったばかりのプログラムのファイルをしばらく消せないことがある。
    if (!work) return;
    await rm(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    folders.delete(work);
  }

  return { add, compile, cleanup, get directory() { return work; } };
}
