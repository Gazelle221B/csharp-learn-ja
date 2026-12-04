import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { gradeOutput } from '../src/lib/grading.mjs';
import { parseProblemTests } from '../src/lib/problem-grading.mjs';

export async function readProblemTests(file) {
  return parseProblemTests(await readFile(file, 'utf8'));
}

function workingFile(directory, name) {
  const file = path.resolve(directory, name);
  const relative = path.relative(directory, file);
  if (!name.trim() || name.includes('\\') || name.includes(':') ||
      !relative || relative === '..' || relative.startsWith('..' + path.sep) ||
      path.isAbsolute(relative) || path.posix.isAbsolute(name) || path.win32.isAbsolute(name) ||
      name.split(/[\\/]/).includes('..')) {
    throw new Error('ファイル名は作業フォルダ内の相対パスで指定してください。' + name);
  }
  return file;
}

export async function stageProblemFiles(directory, files = {}) {
  for (const [name, content] of Object.entries(files)) {
    const file = workingFile(directory, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content, 'utf8');
  }
}

export async function collectProblemFiles(directory, names = []) {
  const files = Object.create(null);
  for (const name of names) {
    try {
      files[name] = await readFile(workingFile(directory, name), 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return files;
}

export function describeMismatches(mismatches) {
  return mismatches.map(({ name, expected, actual }) => {
    if (actual === null) return name + '\nファイルが作成されていません。';
    const diff = gradeOutput(expected, actual).diff.filter((line) => line.kind !== 'equal');
    return name + '\n' + diff.slice(0, 8).map((line) =>
      `${line.kind === 'removed' ? '- 期待' : '+ 実際'} ${line.text}`).join('\n');
  }).join('\n');
}
