import { errorGuide } from '../data/error-guide.mjs';

/**
 * @typedef {{ severity: 'error' | 'warning', id: string }} Diagnostic
 * @typedef {{ index: number, id: string, means: string, checks: string[], learn: string, more: boolean }} ChosenGuide
 */

const byId = new Map(errorGuide.map((entry) => [entry.id, entry]));

/** 問いの `after` に書かれたページ。 */
export const guideAfterPages = [...new Set(errorGuide.flatMap(({ checks }) =>
  checks.flatMap(({ after }) => after ? [after] : [])))];

/** 「学ぶページ」に出すページ。 */
export const guideLearnPages = [...new Set(errorGuide.map(({ learn }) => learn))];

/**
 * 診断から、補足を付けるエラーを 1 つ選ぶ。
 * 1 件目のエラーだけを見て、表に無い番号なら何も出さない(null)。
 * `reached` は、読む順で既に着いた `after` のページ。そこに無い `after` の問いは外す。
 * @param {readonly Diagnostic[]} diagnostics
 * @param {Iterable<string>} [reached]
 * @returns {ChosenGuide | null}
 */
export function chooseErrorGuide(diagnostics, reached = []) {
  const errors = diagnostics.flatMap((diagnostic, index) => diagnostic.severity === 'error' ? [{ diagnostic, index }] : []);
  const first = errors[0];
  const entry = first && byId.get(first.diagnostic.id);
  if (!entry) return null;
  const passed = new Set(reached);
  return {
    index: first.index,
    id: entry.id,
    means: entry.means,
    checks: entry.checks.filter(({ after }) => !after || passed.has(after)).map(({ text }) => text),
    learn: entry.learn,
    more: errors.length > 1,
  };
}

/**
 * `` `;` `` のようにバッククオートで囲んだ所をコードとして分ける。
 * @param {string} text
 * @returns {{ code: boolean, text: string }[]}
 */
export function splitCode(text) {
  return text.split('`').map((part, index) => ({ code: index % 2 === 1, text: part })).filter(({ text }) => text);
}
