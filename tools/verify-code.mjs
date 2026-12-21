import { spawn } from 'node:child_process';
import { availableParallelism, tmpdir } from 'node:os';
import { copyFile, mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { joinVariantOutputs, parseVariants, restoreVariantLines, variantSource } from '../src/lib/grading.mjs';
import { getProblemRunOptions, gradeProblemCase } from '../src/lib/problem-grading.mjs';
import { createExerciseBatch, mapConcurrently } from './exercise-batch.mjs';
import { isMain } from './is-main.mjs';
import { collectProblemFiles, describeMismatches, readProblemTests, stageProblemFiles } from './problem-tests.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const codeRoot = path.join(root, 'code');
const environment = {
    ...process.env,
    DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1',
    DOTNET_NOLOGO: '1',
    DOTNET_CLI_TELEMETRY_OPTOUT: '1',
};
const failures = [];
const comparableOutput = (output) => output.replace(/\r\n?/g, '\n').replace(/\n$/, '');
const display = (file) => path.relative(root, file).split(path.sep).join('/');

async function filesIn(directory, extension) {
    const entries = await readdir(directory, { withFileTypes: true });
    const projects = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.local.csproj'));
    if (projects.length) {
        // The project owns the sources and build outputs below this directory.
        return extension === '.local.csproj' ? projects.map((entry) => path.join(directory, entry.name)) : [];
    }
    const nested = await Promise.all(entries.map(async (entry) => {
        const file = path.join(directory, entry.name);
        if (entry.isDirectory()) return filesIn(file, extension);
        return entry.isFile() && file.endsWith(extension) ? [file] : [];
    }));
    return nested.flat().sort();
}

async function optionalText(file) {
    try {
        return await readFile(file, 'utf8');
    } catch (error) {
        if (error.code === 'ENOENT') return undefined;
        throw error;
    }
}

/**
 * 解答 `exN.cs` の隣に `exN.variants.json` があれば、その動かし方の一覧。初期コード `exN.starter.cs` も同じ一覧を使う。
 * なければ undefined。
 */
export async function readVariants(file) {
    if (!file.endsWith('.cs')) return undefined;
    const text = await optionalText(file.replace(/(\.starter)?\.cs$/, '.variants.json'));
    return text === undefined ? undefined : parseVariants(text);
}

function literalAttribute(attribute) {
    if (typeof attribute?.value === 'string') return attribute.value;
    const expression = attribute?.value?.data?.estree?.body?.[0]?.expression;
    if (expression?.type === 'Literal' && typeof expression.value === 'string') {
        return expression.value;
    }
    if (expression?.type === 'TemplateLiteral' && expression.expressions.length === 0) {
        return expression.quasis[0].value.cooked;
    }
    return undefined;
}

async function validateReferences() {
    const processor = createProcessor({ remarkPlugins: [remarkFrontmatter] });
    const pages = await filesIn(path.join(root, 'src/content/docs'), '.mdx');
    for (const page of pages) {
        try {
            const tree = processor.parse(await readFile(page, 'utf8'));
            const elements = [];
            const visit = (node) => {
                if (['Run', 'Exercise', 'Problem'].includes(node.name)) elements.push(node);
                for (const child of node.children ?? []) visit(child);
            };
            visit(tree);
            for (const element of elements) {
                const names = element.name === 'Run' ? ['src'] :
                    element.name === 'Problem' ? ['starter', 'solution', 'tests'] : ['starter', 'solution'];
                for (const name of names) {
                    const attribute = element.attributes.find((item) => item.name === name);
                    const reference = literalAttribute(attribute);
                    const location = display(page) + ':' + element.position.start.line;
                    if (!reference) {
                        failures.push(location + ' <' + element.name + '> の ' + name + ' はコードへの文字列パスで指定してください。');
                        continue;
                    }
                    const file = path.resolve(codeRoot, reference);
                    const relative = path.relative(codeRoot, file);
                    const extension = name === 'tests' ? '.json' : '.cs';
                    if ((relative === '..' || relative.startsWith('..' + path.sep)) || path.isAbsolute(relative) || !file.endsWith(extension)) {
                        failures.push(location + ' ' + name + '="' + reference + '" は code/ 配下の ' + extension + ' を指定してください。');
                        continue;
                    }
                    if (!(await stat(file).catch(() => undefined))?.isFile()) {
                        failures.push(location + ' ' + name + '="' + reference + '" の参照先がありません (' + display(file) + ')。');
                    }
                    if (name === 'solution' && element.name === 'Exercise') {
                        const output = file.replace(/\.cs$/, '.out');
                        if (!(await stat(output).catch(() => undefined))?.isFile()) {
                            failures.push(location + ' 採点に必要な期待出力がありません (' + display(output) + ')。');
                        }
                    }
                }
            }
        } catch (error) {
            failures.push(display(page) + ' の MDX を解析できません。' + error.message);
        }
    }
    console.log('MDX 参照検証 ' + pages.length + ' ページ');
}

function executeDotnet(args, stdin = '', timeoutMs = 120_000, cwd = root, extraEnv = {}) {
    return new Promise((resolve) => {
        let output = '';
        let errors = '';
        let problem = '';
        let child;
        try {
            child = spawn('dotnet', args, {
                cwd,
                env: { ...environment, ...extraEnv },
                windowsHide: true,
                detached: process.platform !== 'win32',
                stdio: ['pipe', 'pipe', 'pipe'],
            });
        } catch (error) {
            resolve({ ok: false, output, errors: error.message });
            return;
        }
        const stop = () => {
            if (!child.pid) return;
            if (process.platform === 'win32') {
                const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
                    windowsHide: true,
                    stdio: 'ignore',
                });
                killer.on('error', () => child.kill());
            } else {
                try { process.kill(-child.pid, 'SIGKILL'); } catch { child.kill(); }
            }
        };
        const timer = setTimeout(() => {
            problem = 'タイムアウト (' + timeoutMs / 1000 + ' 秒)';
            stop();
        }, timeoutMs);
        const collect = (chunk, isError) => {
            if (problem) return;
            if (isError) errors += chunk.toString('utf8');
            else output += chunk.toString('utf8');
            if (output.length + errors.length > 4 * 1024 * 1024) {
                problem = '出力が 4 MiB を超えました。';
                stop();
            }
        };
        child.stdout.setEncoding('utf8');
        child.stderr.setEncoding('utf8');
        child.stdout.on('data', (chunk) => collect(chunk, false));
        child.stderr.on('data', (chunk) => collect(chunk, true));
        child.stdin.on('error', () => {});
        child.once('error', (error) => {
            clearTimeout(timer);
            resolve({ ok: false, output, errors: error.message });
        });
        child.once('close', (code) => {
            clearTimeout(timer);
            resolve({ ok: code === 0 && !problem, output, errors: problem || errors });
        });
        child.stdin.end(stdin, 'utf8');
    });
}

// Runs happen outside the repository, where dotnet would not find global.json and could pick a newer SDK
// than the build used. Copy it so every run uses the pinned SDK.
async function makeWorkingDirectory(prefix) {
    const directory = await mkdtemp(path.join(tmpdir(), prefix));
    try {
        await copyFile(path.join(root, 'global.json'), path.join(directory, 'global.json'));
    } catch (error) {
        await rm(directory, { recursive: true, force: true });
        throw error;
    }
    return directory;
}

/**
 * Whether the source starts with `#!` or has a `#:` line (`#:property`, `#:package`, ...).
 * Only the dotnet CLI understands them. U+0085 ends a line in C#, but not for `^` or `\s` in JavaScript.
 */
export const hasFileDirective = (source) => /^\uFEFF?#!|(?:^|[\r\n\u0085\u2028\u2029])[\s\u0085]*#:/.test(source);

/**
 * Compiles every plain .cs file in one pass. Starting `dotnet build` for each file would take longer than CI allows.
 * Projects and files with `#!` or `#:` lines need the dotnet CLI, so `build` runs `dotnet build` for those.
 * `build(file)` returns `{ ok, log, runArgs }`, where `runArgs` are the dotnet arguments that run the program.
 * Call `cleanup` at the end, even when `compile` fails. `batched` counts the files compiled in one pass.
 * `extraEnv` adds environment variables to `dotnet build`. Run the program with the same ones.
 */
export async function createPrograms(files, { extraEnv, ...options } = {}) {
    const batch = createExerciseBatch('verify-code', { ...options, fileBased: true });
    const artifacts = new Map();
    const variantArtifacts = new Map();
    const sources = await mapConcurrently(files, (file) => file.endsWith('.cs') ? optionalText(file) : undefined);
    const variantLists = await mapConcurrently(files, (file) => readVariants(file).catch(() => undefined));
    for (const [index, file] of files.entries()) {
        const source = sources[index];
        // A missing file also goes to `dotnet build`, which reports it.
        if (source !== undefined && !hasFileDirective(source)) {
            artifacts.set(file, batch.add(source.replace(/^\uFEFF/, ''), { path: file }).artifact);
            // Each variant is a different program, because #define changes which lines are compiled.
            const variants = variantLists[index];
            if (variants) {
                variantArtifacts.set(file, variants.map((variant) =>
                    ({ variant, artifact: batch.add(variantSource(source, variant), { path: file }).artifact })));
            }
        }
    }

    async function build(file) {
        const artifact = artifacts.get(file);
        if (artifact) {
            const { ok, dllPath, log } = await artifact();
            return { ok, log, runArgs: [dllPath] };
        }
        // Build separately so compiler warnings never become application stdout.
        const result = await executeDotnet(['build', file, '--nologo', '--verbosity', 'quiet'], '', 120_000, root, extraEnv);
        const option = path.extname(file) === '.csproj' ? '--project' : '--file';
        return {
            ok: result.ok,
            log: result.output + result.errors,
            runArgs: ['run', option, file, '--no-build', '--no-launch-profile'],
        };
    }

    /**
     * Builds the program for `variants[index]` of `readVariants(file)`.
     * Line numbers in the log are moved back to the lines of the file, without the lines the variant added.
     */
    async function buildVariant(file, index) {
        const entry = variantArtifacts.get(file)?.[index];
        if (!entry) {
            return { ok: false, log: display(file) + ' は #! や #: の行があるか、動かし方の一覧を読めないので、動かし方ごとにビルドできません。' };
        }
        const { ok, dllPath, log } = await entry.artifact();
        return { ok, log: restoreVariantLines(log, entry.variant, path.basename(file)), runArgs: [dllPath] };
    }

    return {
        batched: artifacts.size,
        compile: async () => { if (artifacts.size) await batch.compile(); },
        build,
        buildVariant,
        cleanup: batch.cleanup,
        get directory() { return batch.directory; },
    };
}

// Runs the same answer once for each variant and compares the joined output with exN.out.
async function verifyVariants(programs, file, variants, buildOnly) {
    const label = display(file);
    const stem = file.slice(0, -path.extname(file).length);
    const input = await optionalText(stem + '.in') ?? '';
    const outputs = [];
    for (const [index, variant] of variants.entries()) {
        const build = await programs.buildVariant(file, index);
        if (!build.ok) {
            failures.push(label + ' [' + variant.label + '] のビルドに失敗\n' + build.log);
            return;
        }
        if (buildOnly) continue;
        const workingDirectory = await makeWorkingDirectory('cslearn-example-');
        const execution = await executeDotnet(build.runArgs, input, 10_000, workingDirectory)
            .finally(() => rm(workingDirectory, { recursive: true, force: true }));
        if (!execution.ok) {
            // A stack trace names the line of the program with the added lines.
            failures.push(label + ' [' + variant.label + '] の実行に失敗\n'
                + restoreVariantLines(execution.output + execution.errors, variant, path.basename(file)));
            return;
        }
        outputs.push(execution.output);
    }
    if (buildOnly) {
        console.log('成功 ' + label + ' (動かし方 ' + variants.length + ' 通りのビルドのみ)');
        return;
    }
    const expected = await optionalText(stem + '.out');
    const actual = joinVariantOutputs(variants, outputs);
    if (expected !== undefined && comparableOutput(actual) !== comparableOutput(expected)) {
        failures.push(label + ' の出力が一致しません。\n期待出力\n' + expected + '\n実際の出力\n' + actual);
        return;
    }
    console.log('成功 ' + label + ' (動かし方 ' + variants.length + ' 通り' + (expected === undefined ? ')' : 'の出力一致)'));
}

async function verifyFile(programs, file, buildOnly = file.endsWith('.starter.cs')) {
    const variants = await readVariants(file);
    if (variants) {
        await verifyVariants(programs, file, variants, buildOnly);
        return;
    }
    const label = display(file);
    const build = await programs.build(file);
    if (!build.ok) {
        failures.push(label + ' のビルドに失敗\n' + build.log);
        return;
    }
    if (buildOnly) {
        console.log('成功 ' + label + ' (ビルドのみ)');
        return;
    }
    const stem = file.slice(0, -path.extname(file).length);
    const input = await optionalText(stem + '.in') ?? '';
    // Examples may write files (week 6 does). Run each one in its own folder so nothing lands in the repository.
    const workingDirectory = await makeWorkingDirectory('cslearn-example-');
    const execution = await executeDotnet(
        build.runArgs,
        input,
        10_000,
        workingDirectory,
    ).finally(() => rm(workingDirectory, { recursive: true, force: true }));
    if (!execution.ok) {
        failures.push(label + ' の実行に失敗\n' + execution.output + execution.errors);
        return;
    }
    const expected = await optionalText(stem + '.out');
    if (expected !== undefined && comparableOutput(execution.output) !== comparableOutput(expected)) {
        failures.push(label + ' の出力が一致しません。\n期待出力\n' + expected + '\n実際の出力\n' + execution.output);
        return;
    }
    console.log('成功 ' + label + (expected === undefined ? ' (実行)' : ' (出力一致)'));
}

async function verifyProblem(programs, testsFile) {
    const tests = await readProblemTests(testsFile);
    const directory = path.dirname(testsFile);
    const solution = path.join(directory, 'solution.cs');
    const starter = path.join(directory, 'starter.cs');
    await verifyFile(programs, starter, true);
    const build = await programs.build(solution);
    if (!build.ok) {
        failures.push(display(solution) + ' のビルドに失敗\n' + build.log);
        return;
    }
    for (const test of tests) {
        const label = display(testsFile) + ' / ' + test.name;
        const workingDirectory = await makeWorkingDirectory('cslearn-problem-');
        try {
            const options = getProblemRunOptions(test);
            await stageProblemFiles(workingDirectory, options.files);
            const execution = await executeDotnet(
                build.runArgs,
                test.stdin ?? '',
                10_000,
                workingDirectory,
            );
            if (!execution.ok) {
                failures.push(label + ' の実行に失敗\n' + execution.output + execution.errors);
                continue;
            }
            const files = await collectProblemFiles(workingDirectory, options.collectFiles);
            const grade = gradeProblemCase(test, { ok: true, stdout: execution.output, files });
            if (!grade.passed) {
                failures.push(label + ' の出力が一致しません。\n' + describeMismatches(grade.mismatches));
                continue;
            }
            console.log('成功 ' + label + ' (出力一致)');
        } catch (error) {
            failures.push(label + ' の検証に失敗。' + error.message);
        } finally {
            await rm(workingDirectory, { recursive: true, force: true });
        }
    }
}

async function main() {
    const requested = process.argv.slice(2);
    const scopes = requested.length ? requested.map((item) => path.resolve(root, item)) : [codeRoot];
    for (const scope of scopes) {
        const relative = path.relative(codeRoot, scope);
        if ((relative === '..' || relative.startsWith('..' + path.sep)) || path.isAbsolute(relative)) {
            throw new Error('検証範囲は code/ 配下のディレクトリを指定してください。' + display(scope));
        }
        if (!(await stat(scope).catch(() => undefined))?.isDirectory()) {
            throw new Error('検証するディレクトリがありません。' + display(scope));
        }
    }
    await validateReferences();
    const allFiles = [...new Set((await Promise.all(scopes.map((scope) => filesIn(scope, '.cs')))).flat())].sort();
    const projects = [...new Set((await Promise.all(scopes.map((scope) => filesIn(scope, '.local.csproj')))).flat())].sort();
    const testsFiles = [...new Set((await Promise.all(scopes.map((scope) => filesIn(scope, 'tests.json')))).flat())]
        .filter((file) => path.basename(file) === 'tests.json').sort();
    const problemSources = new Set(testsFiles.flatMap((file) =>
        ['starter.cs', 'solution.cs'].map((name) => path.join(path.dirname(file), name))));
    const jobs = [
        ...[...allFiles, ...projects].filter((file) => !problemSources.has(file))
            .map((file) => ({ file, verify: verifyFile })),
        ...testsFiles.map((file) => ({ file, verify: verifyProblem })),
    ];
    const concurrency = Math.min(availableParallelism(), jobs.length, 8);
    console.log('C# 検証 ' + allFiles.length + ' ファイル / プロジェクト ' + projects.length +
        ' 件 / 課題 ' + testsFiles.length + ' 件 / 並列数 ' + concurrency);
    const programs = await createPrograms([...new Set([...allFiles, ...projects, ...problemSources])].sort());
    try {
        console.log('まとめてコンパイル ' + programs.batched + ' ファイル');
        await programs.compile();
        let next = 0;
        await Promise.all(Array.from({ length: concurrency }, async () => {
            while (next < jobs.length) {
                const { file, verify } = jobs[next++];
                try {
                    await verify(programs, file);
                } catch (error) {
                    failures.push(display(file) + ' の検証に失敗。' + error.message);
                }
            }
        }));
    } catch (error) {
        failures.push(error.message);
    } finally {
        // Report a cleanup problem together with the other failures instead of hiding them.
        await programs.cleanup().catch((error) => failures.push('一時フォルダーを消せません。' + error.message));
    }
    if (failures.length) {
        console.error('\n失敗 ' + failures.length + ' 件\n\n' + failures.join('\n\n'));
        process.exitCode = 1;
    } else {
        console.log('\nすべての検証に成功しました。');
    }
}

if (isMain(import.meta)) {
    main().catch((error) => {
        console.error('検証を開始できません。' + error.message);
        process.exitCode = 1;
    });
}
