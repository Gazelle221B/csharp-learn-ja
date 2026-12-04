import { spawn } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findEditor, syncUnityProject, withUnityProject } from './unity-project.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const cache = path.join(tmpdir(), 'csharp-learn-unity-screenshots');
const executeMethod = 'UnityVerify.Screenshots.Run';

function capture(editor, project, staging, log) {
    return new Promise((resolve, reject) => {
        const child = spawn(editor, [
            '-projectPath', project, '-executeMethod', executeMethod, '-logFile', log,
        ], {
            env: { ...process.env, UNITY_LESSON_SHOTS_DIR: staging },
            stdio: 'ignore',
        });
        // Unity starts helper processes (shader compiler, package manager). Stop the whole tree on timeout;
        // the promise still settles only after Unity's close event.
        const timeout = setTimeout(() => {
            if (process.platform === 'win32') {
                spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true })
                    .once('error', () => child.kill());
            } else {
                child.kill();
            }
        }, 20 * 60 * 1000);
        child.once('error', (error) => {
            clearTimeout(timeout);
            reject(error);
        });
        child.once('close', (code) => {
            clearTimeout(timeout);
            if (code === 0) resolve();
            else reject(new Error('Unity が撮影を完了できませんでした。ログ ' + log));
        });
    });
}

async function main() {
    if (process.platform !== 'win32') throw new Error('撮影には Windows の対話デスクトップが必要です。');
    const editor = await findEditor();
    const destination = path.join(root, 'src/assets/unity/basics');
    const lessons = (await readdir(path.join(root, 'src/content/docs/unity/basics')))
        .filter((file) => /^0[1-7]-.+\.mdx$/.test(file)).map((file) => path.basename(file, '.mdx')).sort();

    await withUnityProject(cache, async (project) => {
        const staging = await mkdtemp(path.join(cache, 'capture-'));
        const log = path.join(staging, 'editor.log');
        await syncUnityProject(project);
        // The verification project uses the old input backend. Enable both in the GUI copy
        // so the installed Input System package does not open a restart dialog on startup.
        const settings = path.join(project, 'ProjectSettings/ProjectSettings.asset');
        const player = await readFile(settings, 'utf8');
        await writeFile(settings, player.replace(/^(\s*activeInputHandler:) 0$/m, '$1 2'));
        console.log('Unity の画面を使用して撮影しています。ログ ' + log);
        await capture(editor, project, staging, log);
        const manifest = JSON.parse(await readFile(path.join(staging, 'shots.json'), 'utf8'));
        const counts = new Map(lessons.map((lesson) => [lesson, 0]));
        const unique = new Set();
        for (const file of manifest) {
            const [lesson, name, extra] = file.split('/');
            if (!counts.has(lesson) || !/^[a-z0-9-]+\.png$/.test(name) || extra !== undefined || unique.has(file)) {
                throw new Error('撮影結果に不正なファイル名があります。' + file);
            }
            unique.add(file);
            counts.set(lesson, counts.get(lesson) + 1);
            const png = await readFile(path.join(staging, file));
            if (png.length < 24 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
                || png.readUInt32BE(16) > 1200) {
                throw new Error('画像形式または横幅が想定と異なります。' + file);
            }
        }
        if (lessons.length !== 7 || [...counts.values()].some((count) => count < 3 || count > 6)) {
            throw new Error('7 章すべてで 3〜6 枚を撮影してください。');
        }
        for (const lesson of lessons) await mkdir(path.join(destination, lesson), { recursive: true });
        for (const file of unique) await copyFile(path.join(staging, file), path.join(destination, file));
        console.log(unique.size + ' 枚を保存しました。' + destination);
    });
}

main().catch((error) => {
    console.error('Unity の撮影に失敗しました。' + error.message);
    process.exitCode = 1;
});
