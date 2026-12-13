import { spawn } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findEditor, syncUnityProject, withUnityProject } from './unity-project.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const cache = path.join(tmpdir(), 'csharp-learn-unity-screenshots');
const executeMethod = 'UnityVerify.Screenshots.Run';
const fromLesson = process.argv.find((argument) => argument.startsWith('--from-lesson='))?.split('=')[1];
const selectedSeries = [
    ['--movement-only', 'movement'],
    ['--object-management-only', 'object-management'],
    ['--procedural-meshes-only', 'procedural-meshes'],
    ['--pseudorandom-noise-only', 'pseudorandom-noise'],
    ['--pseudorandom-surfaces-only', 'pseudorandom-surfaces'],
    ['--prototypes-only', 'prototypes'],
    ['--tower-defense-only', 'tower-defense'],
    ['--flow-only', 'flow'],
    ['--custom-srp-only', 'custom-srp'],
    ['--hex-map-only', 'hex-map'],
    ['--mesh-basics-only', 'mesh-basics'],
    ['--marching-squares-only', 'marching-squares'],
    ['--rendering-only', 'rendering'],
    ['--advanced-rendering-only', 'advanced-rendering'],
    ['--game-patterns-only', 'game-patterns'],
].filter(([option]) => process.argv.includes(option)).map(([, series]) => series);
const captureSeries = process.argv.includes('--capture-all') ? [] : selectedSeries
    .filter((series) => ['pseudorandom-noise', 'pseudorandom-surfaces', 'prototypes', 'tower-defense', 'flow', 'custom-srp', 'hex-map', 'mesh-basics', 'marching-squares', 'rendering', 'advanced-rendering', 'game-patterns'].includes(series));

function capture(editor, project, staging, log) {
    return new Promise((resolve, reject) => {
        const child = spawn(editor, [
            '-projectPath', project, '-executeMethod', executeMethod, '-logFile', log,
        ], {
            env: { ...process.env, UNITY_LESSON_SHOTS_DIR: staging,
                ...(captureSeries.length ? { UNITY_LESSON_SHOTS_SERIES: captureSeries[0] } : {}),
                ...(fromLesson ? { UNITY_LESSON_SHOTS_FROM: fromLesson } : {}) },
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
    if (captureSeries.length > 1) {
        throw new Error('撮影するシリーズは 1 つ指定してください。');
    }
    if (fromLesson !== undefined && (!captureSeries.length || !/^(?:[1-9]|1[0-9]|2[0-7])$/.test(fromLesson))) {
        throw new Error('--from-lesson にはノイズ、面、試作、Tower Defense、Flow、Custom SRP、Hex Map、Mesh Basics、Marching Squares、Rendering、Advanced Rendering の --only オプションと回の番号 (1〜27) を指定してください。');
    }
    const editor = await findEditor();
    const destination = path.join(root, 'src/assets/unity');
    const lessons = [];
    for (const [series, folder, total] of [
        ['basics', 'Basics', 7], ['movement', 'Movement', 11], ['object-management', 'ObjectManagement', 12],
        ['procedural-meshes', 'ProceduralMeshes', 10],
        ['pseudorandom-noise', 'PseudorandomNoise', 7],
        ['pseudorandom-surfaces', 'PseudorandomSurfaces', 6],
        ['prototypes', 'Prototypes', 7],
        ['tower-defense', 'TowerDefense', 6],
        ['flow', 'Flow', 4],
        ['custom-srp', 'CustomSRP', 17],
        ['hex-map', 'HexMap', 27],
        ['mesh-basics', 'MeshBasics', 4],
        ['marching-squares', 'MarchingSquares', 5],
        ['rendering', 'Rendering', 20],
        ['advanced-rendering', 'AdvancedRendering', 7],
        ['game-patterns', 'GamePatterns', 19],
    ]) {
        if (captureSeries.length && series !== captureSeries[0]) continue;
        const directories = (await readdir(path.join(root, 'unity/Assets', folder), { withFileTypes: true }))
            .filter((entry) => entry.isDirectory() && /^(?:0[1-9]|1[0-9]|2[0-7])-.+/.test(entry.name))
            .map((entry) => entry.name).sort();
        if (directories.length !== total) throw new Error(`${series} の回数が想定と異なります。`);
        lessons.push(...directories.filter((lesson) => !fromLesson || Number(lesson.slice(0, 2)) >= Number(fromLesson))
            .map((lesson) => `${series}/${lesson}`));
    }
    if (!lessons.length) throw new Error('指定した回以降に撮影する教材がありません。');

    await withUnityProject(cache, async (project) => {
        const staging = await mkdtemp(path.join(cache, 'capture-'));
        const log = path.join(staging, 'editor.log');
        await syncUnityProject(project);
        console.log('Unity の画面を使用して撮影しています。ログ ' + log);
        await capture(editor, project, staging, log);
        const manifest = JSON.parse(await readFile(path.join(staging, 'shots.json'), 'utf8'));
        const counts = new Map(lessons.map((lesson) => [lesson, 0]));
        const unique = new Set();
        for (const file of manifest) {
            const [series, slug, name, extra] = file.split('/');
            const lesson = `${series}/${slug}`;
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
        if ([...counts].some(([lesson, count]) => lesson.startsWith('game-patterns/') ? count < 1 || count > 2
            : count < 3 || count > (lesson.startsWith('basics/') ? 6 : 4))) {
            throw new Error('Basics の各回は 3〜6 枚、ゲームプログラミングのパターンの各回は 1〜2 枚、ほかの Unity シリーズの各回は 3〜4 枚を撮影してください。');
        }
        for (const lesson of lessons) await mkdir(path.join(destination, lesson), { recursive: true });
        let saved = 0;
        for (const file of unique) {
            if (selectedSeries.length > 0 && !selectedSeries.includes(file.split('/')[0])) continue;
            await copyFile(path.join(staging, file), path.join(destination, file));
            saved++;
        }
        console.log(`${unique.size} 枚を撮影・確認し、${saved} 枚を保存しました。${destination}`);
    });
}

main().catch((error) => {
    console.error('Unity の撮影に失敗しました。' + error.message);
    process.exitCode = 1;
});
