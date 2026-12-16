import { execFile, execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { gradeOutput } from '../src/lib/grading.mjs';
import { exclusion, marker, starter, statements } from '../src/lib/rewrite-model.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const docs = path.join(root, 'src/content/docs');
const env = { ...process.env, DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1' };
const processor = createProcessor({ remarkPlugins: [remarkFrontmatter] });
const runs = [];
function visit(node) {
  if (node.name === 'Run') {
    const src = node.attributes.find(a => a.name === 'src')?.value;
    if (typeof src !== 'string' || !/^[\w/-]+\.cs$/.test(src)) throw new Error('Run の src を確認してください');
    runs.push({ src, intro: node.attributes.some(a => a.name === 'intro') });
  }
  node.children?.forEach(visit);
}
for (const file of await readdir(docs, { recursive: true })) {
  if (file.endsWith('.mdx')) visit(processor.parse(await readFile(path.join(docs, file), 'utf8')));
}
if (!runs.length) throw new Error('Run が見つかりません');

async function optional(file) {
  try { return await readFile(file, 'utf8'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}

const jobs = [];
const excluded = {};
const failures = [];
for (const [i, run] of runs.entries()) {
  const file = path.join(root, 'code', run.src);
  const code = await readFile(file, 'utf8');
  run.input = await optional(file.replace(/\.cs$/, '.in')) ?? '';
  run.expected = await optional(file.replace(/\.cs$/, '.out'));
  run.reason = exclusion(code, run.expected, run.intro);
  const ranges = statements(code);
  jobs.push({ name: 'r' + i, code, ranges: run.reason ? [] : ranges.slice(0, Math.max(2, Math.ceil(ranges.length / 2))) });
  if (run.reason) {
    excluded[run.reason] = (excluded[run.reason] ?? 0) + 1;
    continue;
  }
  for (const level of [1, 2]) {
    const initial = starter(code, level);
    if (!initial.includes(marker)) failures.push(run.src + ' 目印がありません');
    jobs.push({ name: 'r' + i + '_' + level, code: initial });
  }
}
console.log('Run', runs.length, '対象外', excluded, '検査する初期コード', jobs.length - runs.length);

const work = await mkdtemp(path.join(root, 'node_modules/.rewrite-'));
const bin = path.join(work, 'bin/Debug/net10.0');
const options = { cwd: work, env, encoding: 'utf8', windowsHide: true, timeout: 180000 };
const stats = { compileError: 0, different: 0, noOutput: 0 };
async function execute(name, input, suffix = '') {
  const cwd = path.join(work, name + suffix);
  await mkdir(cwd);
  const args = ['exec', '--runtimeconfig', path.join(bin, 'Check.runtimeconfig.json'), path.join(work, name + '.dll')];
  return new Promise((resolve, reject) => {
    const child = execFile('dotnet', args, { ...options, cwd, timeout: 10000, maxBuffer: 1024 * 1024 },
      (error, stdout) => error ? reject(error) : resolve(stdout));
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

try {
  await cp(path.join(root, 'tools/rewrite-check'), work, { recursive: true });
  await writeFile(path.join(work, 'jobs.json'), JSON.stringify(jobs));
  execFileSync('dotnet', ['build', 'Check.csproj', '-v:q'], { ...options, stdio: 'inherit' });
  const errors = execFileSync('dotnet', [path.join(bin, 'Check.dll'), 'jobs.json'], options);
  for (const error of errors.trim().split(/\r?\n/).filter(Boolean)) {
    failures.push(error.replace(/^r(\d+)/, (_, i) => runs[i].src));
  }
  const emitted = new Set(await readdir(work));
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(6, availableParallelism()) }, async () => {
    while (next < runs.length) {
      const i = next++;
      const { src, input, expected, reason } = runs[i];
      const name = 'r' + i;
      if (!emitted.has(name + '.dll')) continue; // compilation error already reported above
      try {
        const output = await execute(name, input);
        if (expected === undefined && output !== await execute(name, input, '_repeat')) {
          failures.push(src + ' 見本を2回実行した出力が不一致');
        }
        if (expected !== undefined && !gradeOutput(expected, output).correct) failures.push(src + ' 見本と .out が不一致');
        if (!output.trim()) {
          stats.noOutput++;
          if (reason !== '出力なし') failures.push(src + ' 出力のない見本にボタンがあります');
        }
        if (reason) continue;
        for (const level of [1, 2]) {
          const variant = name + '_' + level;
          if (!emitted.has(variant + '.dll')) stats.compileError++;
          else if (gradeOutput(expected ?? output, await execute(variant, input)).correct) {
            failures.push(src + ' 段 ' + level + ' がそのまま合格します');
          } else stats.different++;
        }
      } catch (error) {
        failures.push(src + ' 実行失敗 ' + error.message.slice(-300));
      }
    }
  }));
} finally {
  await rm(work, { recursive: true, force: true });
}
console.log(stats);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
