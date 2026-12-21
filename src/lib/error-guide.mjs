import { errorGuide } from '../data/error-guide.mjs';

/**
 * @typedef {{ severity: 'error' | 'warning', id: string }} Diagnostic
 * @typedef {{ id: string, means: string, checks: string[], learn: string, section: string }} GuideContent
 * @typedef {GuideContent & { index: number, more: boolean }} ChosenGuide
 * @typedef {GuideContent & { line?: number }} RuntimeGuide
 * @typedef {{ id: string, line?: number }} RuntimeError
 * @typedef {{ page: string } | { anchor: string, section: string }} LearnLink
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
  return { index: first.index, ...guideContent(entry, reached), more: errors.length > 1 };
}

/**
 * 表の 1 行から、出す中身を作る。`reached` に無い `after` の問いは外す。
 * @param {import('../data/error-guide.mjs').ErrorGuideEntry} entry
 * @param {Iterable<string>} reached
 * @returns {GuideContent}
 */
function guideContent(entry, reached) {
  const passed = new Set(reached);
  return {
    id: entry.id,
    means: entry.means,
    checks: entry.checks.filter(({ after }) => !after || passed.has(after)).map(({ text }) => text),
    learn: entry.learn,
    section: entry.section,
  };
}

// ランナーは止まった例外を `System.FormatException: (英語の文)` の行で書き、その下に
// `  at Program.cs:line 5` や `  at Show() in Program.cs:line 5` を、止まった所から順に書く
const exceptionLine = /^([\w.`+]+Exception)(?::\s|\s*$)/;
const userFrame = /^\s+at\s.*\bProgram\.cs:line (\d+)\s*$/;

/**
 * 標準エラーから、1 つ目の例外の型の名前と、止まった行を読む。
 * 行は、その例外の下にある 1 つ目の `Program.cs:line N`。無ければ `line` を付けない。
 * 例外の行が無ければ null。
 * @param {string} stderr
 * @returns {RuntimeError | null}
 */
export function parseRuntimeError(stderr) {
  const lines = stderr.split(/\r?\n/);
  const start = lines.findIndex((text) => exceptionLine.test(text));
  if (start < 0) return null;
  const id = /** @type {RegExpMatchArray} */ (lines[start].match(exceptionLine))[1];
  for (const text of lines.slice(start + 1)) {
    if (exceptionLine.test(text)) break;
    const frame = text.match(userFrame);
    if (frame) return { id, line: Number(frame[1]) };
  }
  return { id };
}

/**
 * 実行の結果から、補足を付ける例外を選ぶ。
 * 失敗した実行の、1 つ目の例外だけを見る。表に無い型なら何も出さない(null)。
 * 成功した実行の標準エラーに例外の文があっても(自分で書き出したなど)、止まってはいないので出さない。
 * @param {{ ok: boolean, stderr: string }} result
 * @param {Iterable<string>} [reached]
 * @returns {RuntimeGuide | null}
 */
export function chooseRuntimeGuide({ ok, stderr }, reached = []) {
  if (ok) return null;
  const error = parseRuntimeError(stderr);
  const entry = error && byId.get(error.id);
  if (!entry) return null;
  const guide = guideContent(entry, reached);
  return error.line ? { ...guide, line: error.line } : guide;
}

/** 止まった行を伝える 1 文。 @param {number} line */
export function stoppedAtText(line) {
  return `${line} 行目で止まりました。`;
}

/**
 * 「学ぶページ」へのリンクの行き先を決める。
 * 別のページなら、そのページを開く(`page`)。
 * 今いるページなら、開き直すと書いたコードと診断が消えるので、その見出しへ移る(`anchor`)。
 * 見出しの位置が分からなければ、リンクを出さない(null)。
 * @param {Pick<ChosenGuide, 'learn' | 'section'>} guide
 * @param {string | undefined} here 今いるページ
 * @param {Record<string, string>} anchors 今いるページの見出しの文字から、その位置(id)への表
 * @returns {LearnLink | null}
 */
export function learnLink(guide, here, anchors) {
  if (guide.learn !== here) return { page: guide.learn };
  const anchor = Object.hasOwn(anchors, guide.section) ? anchors[guide.section] : undefined;
  return anchor ? { anchor, section: guide.section } : null;
}

/**
 * `` `;` `` のようにバッククオートで囲んだ所をコードとして分ける。
 * @param {string} text
 * @returns {{ code: boolean, text: string }[]}
 */
export function splitCode(text) {
  return text.split('`').map((part, index) => ({ code: index % 2 === 1, text: part })).filter(({ text }) => text);
}
