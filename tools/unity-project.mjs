import { access, lstat, mkdir, open, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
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

export async function findEditor() {
    const versionText = await readFile(path.join(root, 'unity/ProjectSettings/ProjectVersion.txt'), 'utf8');
    const version = versionText.match(/^m_EditorVersion:\s*(\S+)/m)?.[1];
    if (!version) throw new Error('ProjectVersion.txt から Unity の版を取得できませんでした。');
    const editor = process.env.UNITY_EDITOR || `C:/Program Files/Unity/Hub/Editor/${version}/Editor/Unity.exe`;
    try {
        await access(editor);
    } catch {
        throw new Error(`Unity エディタが見つかりません。${editor}\nUNITY_EDITOR に Unity.exe のパスを指定してください。`);
    }

    return editor;
}

export async function withUnityProject(cache, action) {
    const project = path.join(cache, 'project');
    await ensureWorkingDirectory(cache);
    const lockPath = path.join(cache, 'project.lock');
    let lock;
    try {
        lock = await open(lockPath, 'wx');
    } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        throw new Error(`別の Unity コマンドが作業フォルダを使用しています。終了後に再実行してください。${lockPath}`);
    }
    try {
        await lock.writeFile(String(process.pid));
        await action(project);
    } finally {
        await lock.close();
        await rm(lockPath, { force: true });
    }
}

export async function syncUnityProject(project) {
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
}
