/** @param {string} output */
export function normalizeOutput(output) {
  return output.replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/\n+$/, '');
}

/**
 * @typedef {{ kind: 'equal' | 'removed' | 'added', text: string }} DiffLine
 * @param {string[]} expected
 * @param {string[]} actual
 * @returns {DiffLine[]}
 */
function diffLines(expected, actual) {
  const width = actual.length + 1;
  const cells = width * (expected.length + 1);

  // Avoid a quadratic allocation for unusually large console output.
  if (cells > 1_000_000) {
    return [
      ...expected.map((text) => ({ kind: /** @type {const} */ ('removed'), text })),
      ...actual.map((text) => ({ kind: /** @type {const} */ ('added'), text })),
    ];
  }

  const lengths = new Uint32Array(cells);
  for (let i = expected.length - 1; i >= 0; i--) {
    for (let j = actual.length - 1; j >= 0; j--) {
      const cell = i * width + j;
      lengths[cell] = expected[i] === actual[j]
        ? lengths[cell + width + 1] + 1
        : Math.max(lengths[cell + width], lengths[cell + 1]);
    }
  }

  /** @type {DiffLine[]} */
  const diff = [];
  let i = 0;
  let j = 0;
  while (i < expected.length || j < actual.length) {
    if (i < expected.length && j < actual.length && expected[i] === actual[j]) {
      diff.push({ kind: 'equal', text: expected[i++] });
      j++;
    } else if (i < expected.length &&
      (j === actual.length || lengths[(i + 1) * width + j] >= lengths[i * width + j + 1])) {
      diff.push({ kind: 'removed', text: expected[i++] });
    } else {
      diff.push({ kind: 'added', text: actual[j++] });
    }
  }
  return diff;
}

/** @param {string} expected @param {string} actual */
export function gradeOutput(expected, actual) {
  const normalizedExpected = normalizeOutput(expected);
  const normalizedActual = normalizeOutput(actual);
  if (normalizedExpected === normalizedActual) return { correct: true, diff: [] };

  const lines = (/** @type {string} */ value) => value ? value.split('\n') : [];
  return { correct: false, diff: diffLines(lines(normalizedExpected), lines(normalizedActual)) };
}

/**
 * 同じ答案を、記号を変えて何回か動かし、全部の出力で採点する演習の 1 回分。
 * `define` があれば、答案の先頭に `#define <define>` の行を足して動かす。
 * @typedef {{ label: string, define?: string }} GradeVariant
 */

/** `exN.variants.json` の中身を読む。2 回以上動かすときだけ置く。 @param {string} text @returns {GradeVariant[]} */
export function parseVariants(text) {
  const variants = JSON.parse(text);
  if (!Array.isArray(variants) || variants.length < 2) {
    throw new Error('variants.json には、動かし方を 2 件以上指定してください。');
  }
  for (const [index, variant] of variants.entries()) {
    if (!variant || typeof variant.label !== 'string' || !variant.label.trim()
      || (variant.define !== undefined
        && (typeof variant.define !== 'string' || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(variant.define)))) {
      throw new Error(`variants.json の ${index + 1} 件目の形式が無効です。`);
    }
  }
  return variants;
}

/** 答案の先頭に足す行の数。 @param {GradeVariant} variant */
const addedLines = (variant) => variant.define ? 1 : 0;

/** 1 回分に動かすコード。 @param {string} code @param {GradeVariant} variant */
export function variantSource(code, variant) {
  const source = code.replace(/^\uFEFF/, '');
  return variant.define ? `#define ${variant.define}\n${source}` : source;
}

/**
 * 各回の出力に `[見出し]` の行を付け、空行をはさんで 1 つにつなぐ。どの回も何も出さなければ空にする。
 * @param {GradeVariant[]} variants @param {string[]} outputs
 */
export function joinVariantOutputs(variants, outputs) {
  const normalized = outputs.map(normalizeOutput);
  if (normalized.every((output) => !output)) return '';
  return variants.map((variant, index) => `[${variant.label}]\n${normalized[index]}`).join('\n\n');
}

/**
 * ビルドの記録や例外の場所に出る行番号から、足した行の分を引いて、学習者のコードの行に戻す。
 * `ファイル名(行,列)` と `ファイル名:line 行` の形を直す。ほかの数は変えない。
 * @param {string} text @param {GradeVariant} variant @param {string} [file] 行番号の前に出るファイル名
 */
export function restoreVariantLines(text, variant, file = 'Program.cs') {
  const added = addedLines(variant);
  if (!added || !text) return text;
  const name = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(`(?<![\\w.-])(${name}(?:\\(|:line ))(\\d+)`, 'g'),
    (_, head, line) => head + Math.max(1, Number(line) - added));
}

/** 時間切れになった回の、エラーの欄に出す文。 */
export const variantTimeoutMessage = '実行時間の上限に達しました。';

/**
 * 各回の実行結果を、1 回分の結果の形にまとめる。診断と例外の行番号は、足した行の分を引いて、学習者のコードの行に戻す。
 * 診断の文の前には、どの回で出たかを `[見出し]` で付ける。どの回でも同じ診断は 1 つにまとめ、見出しを並べる。
 * エラーの欄には、回ごとに見出しを付け、時間切れになった回はそのことも書く。
 * 実行を止めた例外(`exception`)は、例外で止まった回のうち最初の回のものだけを残す。
 * @template {{ line: number, message: string }} D
 * @param {GradeVariant[]} variants
 * @param {{ ok: boolean, stdout: string, stderr: string, diagnostics: D[], timedOut: boolean, elapsedMs?: number, exception?: { type: string, line?: number, message?: string } }[]} results
 */
export function combineVariantRuns(variants, results) {
  /** @type {Map<string, { diagnostic: D, labels: string[] }>} */
  const merged = new Map();
  for (const [index, result] of results.entries()) {
    const { label } = variants[index];
    for (const diagnostic of result.diagnostics) {
      const moved = { ...diagnostic, line: Math.max(1, diagnostic.line - addedLines(variants[index])) };
      const key = JSON.stringify(moved);
      const entry = merged.get(key);
      if (!entry) merged.set(key, { diagnostic: moved, labels: [label] });
      else if (!entry.labels.includes(label)) entry.labels.push(label);
    }
  }
  const diagnostics = [...merged.values()].map(({ diagnostic, labels }) =>
    ({ ...diagnostic, message: `[${labels.join('・')}] ${diagnostic.message}` }));
  const stderr = results.map((result, index) => {
    const text = [restoreVariantLines(result.stderr, variants[index]).trimEnd(), result.timedOut ? variantTimeoutMessage : '']
      .filter((part) => part.trim()).join('\n');
    return text ? `[${variants[index].label}]\n${text}` : '';
  });
  const stopped = results.findIndex((result) => result.exception);
  const exception = stopped < 0 ? undefined : results[stopped].exception;
  const { line } = exception ?? {};
  return {
    ...(exception && { exception: line ? { ...exception, line: Math.max(1, line - addedLines(variants[stopped])) } : exception }),
    ok: results.every((result) => result.ok),
    stdout: joinVariantOutputs(variants, results.map((result) => result.stdout)),
    stderr: stderr.filter(Boolean).join('\n\n'),
    diagnostics,
    timedOut: results.some((result) => result.timedOut),
    elapsedMs: results.reduce((sum, result) => sum + (result.elapsedMs ?? 0), 0),
  };
}

/** 時間切れになった回の見出し。 @param {GradeVariant[]} variants @param {{ timedOut: boolean }[]} results */
export function timedOutLabels(variants, results) {
  return variants.filter((_, index) => results[index]?.timedOut).map((variant) => variant.label);
}
