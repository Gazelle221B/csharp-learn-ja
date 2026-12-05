import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const fromCwd = resolve(process.cwd(), 'src/content/docs');
const docsRoot = existsSync(fromCwd)
  ? fromCwd
  : fileURLToPath(new URL('../content/docs/', import.meta.url));

/**
 * @typedef {{
 *   label: string,
 *   inputNote?: string,
 *   inputFileName?: string,
 *   inputEmpty?: boolean,
 *   inputMissing?: boolean,
 *   inputLines: string[],
 *   outputLabel?: string,
 *   outputLines: string[],
 *   outputFileName?: string,
 *   outputFileEmpty?: boolean,
 *   outputFileLines?: string[],
 * }} CourseExample
 */

/**
 * Parse the `## 実行例` section of a course problem MDX file into structured examples.
 * Preserves every space and empty line inside fenced code blocks verbatim.
 * @param {string} source
 * @returns {CourseExample[]}
 */
export function parseCourseExamples(source) {
  const normalized = source.replace(/\r\n?/g, '\n');
  const sectionMatch = normalized.match(/(?:^|\n)## 実行例[ \t]*\n([\s\S]*?)(?=\n## |$)/);
  if (!sectionMatch) {
    throw new Error('「## 実行例」セクションが見つかりません。');
  }
  const lines = sectionMatch[1].split('\n');
  const examples = [];
  let current = null;
  let pendingTarget = null; // 'input' | 'output' | 'outputFile'

  const startExample = (explicitLabel) => {
    if (current) examples.push(current);
    current = {
      label: explicitLabel || `例${examples.length + 1}`,
      inputLines: [],
      outputLines: [],
    };
    pendingTarget = null;
  };

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^(`{3,})(.*)$/);
    if (fenceMatch) {
      const fence = fenceMatch[1];
      const body = [];
      i += 1;
      // A closing fence is only backticks, at least as many as the opening one (CommonMark).
      const isClosingFence = (line) => {
        const closing = line.trim();
        return /^`+$/.test(closing) && closing.length >= fence.length;
      };
      while (i < lines.length && !isClosingFence(lines[i])) {
        body.push(lines[i]);
        i += 1;
      }
      if (i >= lines.length) {
        throw new Error(`実行例のコードブロックが閉じていません: ${body.join('\\n')}`);
      }
      i += 1; // consume closing fence
      if (!current || !pendingTarget) {
        throw new Error(`実行例のコードブロックの対応先が不明です: ${body.join('\\n')}`);
      }
      if (pendingTarget === 'input') {
        current.inputLines = body;
      } else if (pendingTarget === 'output') {
        current.outputLines = body;
      } else if (pendingTarget === 'outputFile') {
        current.outputFileLines = body;
      }
      pendingTarget = null;
      continue;
    }

    // Optional ### 例N heading
    const headingMatch = trimmed.match(/^###\s+(.+)$/);
    if (headingMatch) {
      startExample(headingMatch[1].trim());
      i += 1;
      continue;
    }

    // Strip bold markers for label matching
    const plain = trimmed.replace(/^\*\*(.+)\*\*$/, '$1').trim();

    // Missing input file sentence
    if (/^入力ファイルがない場合/.test(plain)) {
      if (!current || current.outputLines.length > 0 || current.inputLines.length > 0 || current.inputMissing || current.inputEmpty) {
        startExample();
      }
      current.inputMissing = true;
      current.inputNote = plain;
      pendingTarget = null;
      i += 1;
      continue;
    }

    // Input file header: 入力ファイル `filename`
    const inputFileMatch = plain.match(/^入力ファイル\s+`([^`]+)`$/);
    if (inputFileMatch) {
      if (!current || current.outputLines.length > 0 || current.inputLines.length > 0 || current.inputMissing || current.inputEmpty) {
        startExample();
      }
      current.inputFileName = inputFileMatch[1];
      pendingTarget = 'input';
      i += 1;
      continue;
    }

    // Saved output file header: 保存後の `filename`
    const outputFileMatch = plain.match(/^保存後の\s+`([^`]+)`$/);
    if (outputFileMatch) {
      if (!current) throw new Error('出力ファイルが入力より先に現れました。');
      current.outputFileName = outputFileMatch[1];
      pendingTarget = 'outputFile';
      i += 1;
      continue;
    }

    // Empty file/content prose: 内容は空です。
    if (plain === '内容は空です。') {
      if (!current || !pendingTarget) {
        throw new Error('「内容は空です。」の対応先が不明です。');
      }
      if (pendingTarget === 'input') {
        current.inputEmpty = true;
        current.inputLines = [];
      } else if (pendingTarget === 'outputFile') {
        current.outputFileEmpty = true;
        current.outputFileLines = [];
      }
      pendingTarget = null;
      i += 1;
      continue;
    }

    // Output header: 出力 / 期待される出力 / 標準出力
    if (/^(?:出力|期待される出力|標準出力)$/.test(plain)) {
      if (!current) throw new Error('出力が入力より先に現れました。');
      current.outputLabel = plain;
      pendingTarget = 'output';
      i += 1;
      continue;
    }

    // Input header (plain '入力' or descriptive lead-in like '入力欄に1行だけある場合', '入力は `0` の1行だけです。', '次の入力の前後には…')
    if (plain === '入力' || /^(?:入力(?:欄|は|の|が)|次の入力)/.test(plain)) {
      if (!current || current.outputLines.length > 0 || current.inputLines.length > 0 || current.inputMissing || current.inputEmpty) {
        startExample();
      }
      if (plain !== '入力') {
        current.inputNote = plain.replace(/`([^`]+)`/g, '$1');
      }
      pendingTarget = 'input';
      i += 1;
      continue;
    }

    // Any introductory note before ### 例1 (e.g. festival-seats.mdx) is skipped safely.
    i += 1;
  }

  if (current) examples.push(current);
  if (examples.length === 0) {
    throw new Error('実行例を 1 件も読み取れませんでした。');
  }
  return examples;
}

/**
 * Load and parse execution examples from a course MDX file path relative to `src/content/docs/`.
 * Example: `course/week0/umbrella-tag.mdx`
 * @param {string} pagePath
 * @returns {CourseExample[]}
 */
export function readCourseExamples(pagePath) {
  const normalized = pagePath.replaceAll('\\', '/').replace(/^\/+/, '');
  const absolute = resolve(docsRoot, normalized);
  const rel = relative(docsRoot, absolute);
  if (isAbsolute(rel) || rel.startsWith('..' + sep) || !normalized.endsWith('.mdx')) {
    throw new Error(`不正なコースページ指定です: ${pagePath}`);
  }
  const source = readFileSync(absolute, 'utf8');
  return parseCourseExamples(source);
}
