// 演習の答案を、1 回の起動でまとめてコンパイルし、1 つずつ別のプロセスで動かす。
// 答案ごとに `dotnet build` と `dotnet run` を起動すると、1 つに約 3 秒かかり、CI の制限時間に収まらない。
import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setImmediate } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const cache = path.join(root, 'node_modules/.cache');
const env = {
  ...process.env,
  DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1',
  DOTNET_NOLOGO: '1',
  DOTNET_CLI_TELEMETRY_OPTOUT: '1',
};

function dotnet(args, { cwd, timeout, stdin = '' }) {
  return new Promise((resolve) => {
    const child = execFile('dotnet', args, { cwd, env, timeout, windowsHide: true }, (error, stdout, stderr) => {
      // dotnet を起動できなかったときは、出力の代わりに理由を残す。
      const log = error?.syscall ? error.message : stdout + stderr;
      resolve({ ok: !error, timedOut: Boolean(error?.killed), stdout, log });
    });
    child.stdin.on('error', () => {}); // 入力を読まずに終わるプログラムもある。
    child.stdin.end(stdin);
  });
}

/**
 * テストファイル 1 つ分の答案をまとめる。使い方は次の順。
 * 1. `add(source)` で、動かす答案をすべて登録する(`describe` の中でよい)。`source` は文字列か、それを返す関数。
 * 2. `before(() => batch.compile())` で、まとめてコンパイルする。
 * 3. テストの中で、`add` が返した `build()` か `run()` を呼ぶ。
 * 4. `after(() => batch.cleanup())` で、一時フォルダーを消す。
 * 一時フォルダーは毎回別に作るので、ほかのテストファイルと同時に動かしても混ざらない。
 */
export function createExerciseBatch(prefix) {
  const jobs = [];
  let started = false;
  let work;
  let bin;

  function add(source) {
    if (started) throw new Error('答案は、コンパイルを始める前に登録してください。');
    const job = { name: `j${jobs.length}`, source, runs: 0 };
    jobs.push(job);

    /** コンパイルの結果。`source` が投げた例外は、登録した答案を使うテストで投げ直す。 */
    async function build() {
      if (job.failure) throw job.failure.error;
      if (!job.build) throw new Error('答案がまだコンパイルされていません。');
      return { ...job.build };
    }

    /** 動かした結果。コンパイルできない答案は、その記録を `log` に入れて返す。 */
    async function run({ stdin, timeout = 120_000 } = {}) {
      const result = await build();
      if (!result.ok) return { ...result, timedOut: false, stdout: '' };
      const directory = path.join(work, job.name);
      const cwd = path.join(directory, `run-${job.runs++}`);
      await mkdir(cwd);
      return dotnet(['exec', '--runtimeconfig', path.join(bin, 'ExerciseCheck.runtimeconfig.json'),
        path.join(directory, `${job.name}.dll`)], { cwd, timeout, stdin });
    }

    return { build, run };
  }

  async function compile() {
    await setImmediate(); // 同じファイルの describe が、答案を登録し終えるのを待つ。
    if (started) throw new Error('コンパイルは 1 回だけです。');
    started = true;
    const sources = (await Promise.all(jobs.map(async (job) => {
      try {
        return { name: job.name, code: await (typeof job.source === 'function' ? job.source() : job.source) };
      } catch (error) {
        job.failure = { error };
      }
    }))).filter(Boolean);

    await mkdir(cache, { recursive: true });
    work = await mkdtemp(path.join(cache, `exercise-check-${prefix}-`));
    bin = path.join(work, 'checker/bin/Debug/net10.0');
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
    for (const job of jobs) job.build = results[job.name];
  }

  async function cleanup() {
    // Windows では、終わったばかりのプログラムのファイルをしばらく消せないことがある。
    if (work) await rm(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }

  return { add, compile, cleanup, get directory() { return work; } };
}
