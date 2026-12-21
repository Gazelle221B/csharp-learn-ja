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
 * 各回の実行結果を、1 回分の結果の形にまとめる。診断の行番号は、足した行の分を引いて、学習者のコードの行に戻す。
 * @template {{ line: number }} D
 * @param {GradeVariant[]} variants
 * @param {{ ok: boolean, stdout: string, stderr: string, diagnostics: D[], timedOut: boolean, elapsedMs?: number }[]} results
 */
export function combineVariantRuns(variants, results) {
  const seen = new Set();
  /** @type {D[]} */
  const diagnostics = [];
  for (const [index, result] of results.entries()) {
    for (const diagnostic of result.diagnostics) {
      const moved = { ...diagnostic, line: Math.max(1, diagnostic.line - addedLines(variants[index])) };
      const key = JSON.stringify(moved);
      if (seen.has(key)) continue;
      seen.add(key);
      diagnostics.push(moved);
    }
  }
  return {
    ok: results.every((result) => result.ok),
    stdout: joinVariantOutputs(variants, results.map((result) => result.stdout)),
    stderr: results.map((result, index) => result.stderr.trim() ? `[${variants[index].label}]\n${result.stderr.trimEnd()}` : '')
      .filter(Boolean).join('\n\n'),
    diagnostics,
    timedOut: results.some((result) => result.timedOut),
    elapsedMs: results.reduce((sum, result) => sum + (result.elapsedMs ?? 0), 0),
  };
}
