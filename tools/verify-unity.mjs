import { spawn } from 'node:child_process';
import { access, lstat, mkdir, open, readFile, readdir, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const cache = path.join(tmpdir(), 'csharp-learn-unity-verify');
const project = path.join(cache, 'project');
const shots = path.resolve(process.env.UNITY_SHOTS_DIR || path.join(tmpdir(), 'csharp-learn-unity-shots'));
const results = path.join(cache, 'results.xml');

// Count [Test] and [UnityTest] attributes in the PlayMode sources, so a run that misses tests fails.
async function expectedTestCount() {
    const folder = path.join(root, 'tools/unity-verify/PlayMode');
    let count = 0;
    for (const name of await readdir(folder)) {
        if (!name.endsWith('.cs')) continue;
        count += ((await readFile(path.join(folder, name), 'utf8')).match(/^\s*\[(?:Unity)?Test\]/gm) ?? []).length;
    }
    return count;
}

async function ensureWorkingDirectory(directory) {
    await mkdir(directory, { recursive: true });
    const expected = path.join(await realpath(tmpdir()), path.relative(tmpdir(), directory));
    if (path.relative(expected, await realpath(directory)) !== '') {
        throw new Error(`作業フォルダのリンク先が想定と異なります。${directory}`);
    }
}

async function writeIfChanged(file, content) {
    const existing = await lstat(file).catch((error) => {
        if (error.code !== 'ENOENT') throw error;
    });
    if (existing && !existing.isFile()) throw new Error(`作業ファイルの種類が想定と異なります。${file}`);
    if (!existing || !(await readFile(file)).equals(content)) await writeFile(file, content);
}

// Copy only changed bytes so Unity can reuse imported assets in Library.
async function syncDirectory(source, destination, preserved = []) {
    await ensureWorkingDirectory(destination);
    const entries = await readdir(source, { withFileTypes: true });
    const names = new Set(entries.map((entry) => entry.name));
    for (const entry of await readdir(destination)) {
        const generatedMeta = entry.endsWith('.meta') && names.has(entry.slice(0, -5));
        if (!names.has(entry) && !generatedMeta && !preserved.includes(entry)) {
            const stale = path.join(destination, entry);
            const info = await lstat(stale);
            if (info.isDirectory()) await ensureWorkingDirectory(stale);
            await rm(stale, { recursive: info.isDirectory(), force: true });
        }
    }
    for (const entry of entries) {
        const from = path.join(source, entry.name);
        const to = path.join(destination, entry.name);
        if (entry.isDirectory()) {
            const childPreserved = preserved.filter((name) => name.startsWith(`${entry.name}/`))
                .map((name) => name.slice(entry.name.length + 1));
            await syncDirectory(from, to, childPreserved);
        } else if (entry.isFile()) {
            await writeIfChanged(to, await readFile(from));
        } else {
            throw new Error(`同期元に対応していないファイルがあります。${from}`);
        }
    }
}

function decodeXml(text) {
    return text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, value) => {
        if (value.startsWith('#x')) return String.fromCodePoint(parseInt(value.slice(2), 16));
        if (value.startsWith('#')) return String.fromCodePoint(Number(value.slice(1)));
        return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[value] ?? entity;
    });
}

// NUnit XML can contain CDATA with angle brackets in assertion messages.
export function parseResults(xml) {
    const stack = [];
    const cases = [];
    let current;
    let runResult;
    let completed = false;
    for (const token of xml.matchAll(/<!\[CDATA\[([\s\S]*?)\]\]>|<!--[\s\S]*?-->|<([^>]+)>|([^<]+)/g)) {
        const [, cdata, tag, text] = token;
        if (tag === undefined) {
            if (current && stack.at(-1) === 'message') current.message += cdata ?? decodeXml(text ?? '');
            continue;
        }
        if (/^[?!]/.test(tag)) continue;
        const closing = tag.startsWith('/');
        const name = tag.match(/^\/?([^\s/]+)/)?.[1];
        if (closing) {
            if (stack.pop() !== name) throw new Error('テスト結果 XML の構造が壊れています。');
            if (name === 'test-case') {
                cases.push(current);
                current = undefined;
            }
            if (name === 'test-run') completed = true;
            continue;
        }
        const attributes = Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
            .map((match) => [match[1], decodeXml(match[2] ?? match[3])]));
        if (name === 'test-run') runResult = attributes.result;
        if (name === 'test-case') current = { name: attributes.name, result: attributes.result, message: '' };
        if (tag.endsWith('/')) {
            if (name === 'test-case') {
                cases.push(current);
                current = undefined;
            }
        } else {
            stack.push(name);
        }
    }
    if (!completed || stack.length || !cases.length) throw new Error('完了したテスト結果を XML から取得できませんでした。');
    return { cases, result: runResult };
}

function runEditor(editor, arguments_, log) {
    console.log(`Unity ログ ${log}`);
    return new Promise((resolve, reject) => {
        const child = spawn(editor, ['-batchmode', '-projectPath', project, ...arguments_, '-logFile', log], {
            env: { ...process.env, UNITY_SHOTS_DIR: shots },
            stdio: 'ignore',
            windowsHide: true,
        });
        const timeout = setTimeout(() => {
            child.kill();
            reject(new Error(`Unity が 20 分以内に終了しませんでした。ログを確認してください。${log}`));
        }, 20 * 60 * 1000);
        child.once('error', (error) => {
            clearTimeout(timeout);
            reject(error);
        });
        child.once('close', (code, signal) => {
            clearTimeout(timeout);
            if (signal) reject(new Error(`Unity がシグナル ${signal} で終了しました。${log}`));
            else resolve(code);
        });
    });
}

async function screenshotSnapshot() {
    const snapshot = new Map();
    for (const name of await readdir(shots)) {
        if (name.toLowerCase().endsWith('.png')) snapshot.set(name, (await stat(path.join(shots, name))).mtimeMs);
    }
    return snapshot;
}

async function main() {
    const versionText = await readFile(path.join(root, 'unity/ProjectSettings/ProjectVersion.txt'), 'utf8');
    const version = versionText.match(/^m_EditorVersion:\s*(\S+)/m)?.[1];
    if (!version) throw new Error('ProjectVersion.txt から Unity の版を取得できませんでした。');
    const editor = process.env.UNITY_EDITOR || `C:/Program Files/Unity/Hub/Editor/${version}/Editor/Unity.exe`;
    try {
        await access(editor);
    } catch {
        throw new Error(`Unity エディタが見つかりません。${editor}\nUNITY_EDITOR に Unity.exe のパスを指定してください。`);
    }

    await ensureWorkingDirectory(cache);
    const lockPath = path.join(cache, 'verify.lock');
    let lock;
    try {
        lock = await open(lockPath, 'wx');
    } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        throw new Error(`別の検証が作業フォルダを使用しています。終了後に再実行してください。${lockPath}`);
    }
    try {
        await lock.writeFile(String(process.pid));
        console.log(`検証用プロジェクトを同期しています。${project}`);
        await ensureWorkingDirectory(project);
        for (const name of ['Assets', 'Packages', 'ProjectSettings']) {
            const preserved = name === 'Assets' ? [
                'UnityVerify', 'UnityVerify.meta',
                'Basics/UnityVerify.Tutorial.asmdef', 'Basics/UnityVerify.Tutorial.asmdef.meta',
            ] : [];
            await syncDirectory(path.join(root, 'unity', name), path.join(project, name), preserved);
        }
        await syncDirectory(path.join(root, 'tools/unity-verify/Editor'), path.join(project, 'Assets/UnityVerify/Editor'));
        await syncDirectory(path.join(root, 'tools/unity-verify/PlayMode'), path.join(project, 'Assets/UnityVerify/PlayMode'));
        await writeIfChanged(path.join(project, 'Assets/Basics/UnityVerify.Tutorial.asmdef'),
            await readFile(path.join(root, 'tools/unity-verify/UnityVerify.Tutorial.asmdef')));
        const manifestPath = path.join(project, 'Packages/manifest.json');
        const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
        const packageLock = JSON.parse(await readFile(path.join(project, 'Packages/packages-lock.json'), 'utf8'));
        const testVersion = packageLock.dependencies?.['com.unity.test-framework']?.version;
        if (!testVersion) throw new Error('packages-lock.json に Unity Test Framework の版がありません。');
        manifest.dependencies['com.unity.test-framework'] = testVersion;
        manifest.dependencies['com.unity.modules.imageconversion'] = '1.0.0';
        await writeIfChanged(manifestPath, Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`));
        await mkdir(shots, { recursive: true });
        const previousShots = await screenshotSnapshot();
        await rm(results, { force: true });

        console.log('1/2 URP アセットとレンダラーを作成しています。');
        const setupLog = path.join(cache, 'setup.log');
        const setupExit = await runEditor(editor, ['-quit', '-executeMethod', 'UnityVerify.Setup.Configure'], setupLog);
        if (setupExit !== 0) throw new Error(`Unity の準備に失敗しました。終了コード ${setupExit}。${setupLog}`);

        console.log('2/2 GPU 描画の PlayMode テストを実行しています。');
        const testLog = path.join(cache, 'playmode.log');
        const testExit = await runEditor(editor, ['-runTests', '-testPlatform', 'PlayMode', '-assemblyNames', 'UnityVerify.PlayMode', '-testResults', results], testLog);
        let report;
        try {
            report = parseResults(await readFile(results, 'utf8'));
        } catch (error) {
            throw new Error(`テスト結果を取得できませんでした。Unity 終了コード ${testExit}。${error.message}\n${testLog}`);
        }
        const counts = { passed: 0, skipped: 0, failed: 0 };
        for (const test of report.cases) {
            const status = test.result === 'Passed' ? 'passed' : test.result === 'Skipped' ? 'skipped' : 'failed';
            counts[status]++;
            console.log(`[${{ passed: '成功', skipped: 'スキップ', failed: '失敗' }[status]}] ${test.name}`);
            if (test.message.trim()) console.log(`  ${test.message.trim().replace(/\r?\n/g, '\n  ')}`);
            else if (status === 'skipped') console.log('  理由はテスト結果 XML に記録されていません。');
        }
        console.log(`合計 ${report.cases.length} 件。成功 ${counts.passed} 件、失敗 ${counts.failed} 件、スキップ ${counts.skipped} 件。`);
        console.log(`結果 XML ${results}`);
        const currentShots = await screenshotSnapshot();
        const writtenShots = [...currentShots].filter(([name, modified]) => previousShots.get(name) !== modified).map(([name]) => name).sort();
        console.log(`今回保存された PNG ${writtenShots.length} 枚。保存先 ${shots}`);
        for (const name of writtenShots) console.log(`  ${path.join(shots, name)}`);
        // A run where tests were not found or were all skipped must not count as success.
        const expected = await expectedTestCount();
        if (report.cases.length < expected) console.log(`想定 ${expected} 件のテストのうち ${report.cases.length} 件しか実行されていません。`);
        if (counts.passed === 0) console.log('成功したテストがありません。');
        if (testExit !== 0 || counts.failed || !['Passed', 'Skipped'].includes(report.result)
            || report.cases.length < expected || counts.passed === 0) process.exitCode = 1;
    } finally {
        await lock.close();
        await rm(lockPath, { force: true });
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main().catch((error) => {
        console.error(`Unity 検証に失敗しました。${error.message}`);
        process.exitCode = 1;
    });
}
