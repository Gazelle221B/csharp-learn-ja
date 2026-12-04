import { spawn } from 'node:child_process';
import { mkdir, readFile, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { findEditor, syncUnityProject, withUnityProject } from './unity-project.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const cache = path.join(tmpdir(), 'csharp-learn-unity-verify');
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

function runEditor(editor, project, arguments_, log) {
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
    const editor = await findEditor();
    await withUnityProject(cache, async (project) => {
        console.log(`検証用プロジェクトを同期しています。${project}`);
        await syncUnityProject(project);
        await mkdir(shots, { recursive: true });
        const previousShots = await screenshotSnapshot();
        await rm(results, { force: true });

        console.log('1/2 URP アセットとレンダラーを作成しています。');
        const setupLog = path.join(cache, 'setup.log');
        const setupExit = await runEditor(editor, project, ['-quit', '-executeMethod', 'UnityVerify.Setup.Configure'], setupLog);
        if (setupExit !== 0) throw new Error(`Unity の準備に失敗しました。終了コード ${setupExit}。${setupLog}`);

        console.log('2/2 GPU 描画の PlayMode テストを実行しています。');
        const testLog = path.join(cache, 'playmode.log');
        const testExit = await runEditor(editor, project, ['-runTests', '-testPlatform', 'PlayMode', '-assemblyNames', 'UnityVerify.PlayMode', '-testResults', results], testLog);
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
    });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main().catch((error) => {
        console.error(`Unity 検証に失敗しました。${error.message}`);
        process.exitCode = 1;
    });
}
