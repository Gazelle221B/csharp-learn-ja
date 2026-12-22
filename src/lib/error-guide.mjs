import { errorGuide } from '../data/error-guide.mjs';

/**
 * @typedef {{ severity: 'error' | 'warning', id: string }} Diagnostic
 * @typedef {{ type: string, line?: number, message?: string }} StoppedBy ランナーが返す、実行を止めた例外
 * @typedef {{ id: string, means: string, checks: string[], learn?: string, section?: string }} GuideContent
 *   `learn` と `section` は、着いた候補が無ければ表の `learn` のもの。
 * @typedef {GuideContent & { kind: 'compile', index: number, more: boolean }} ChosenGuide
 * @typedef {GuideContent & { kind: 'runtime', line?: number }} RuntimeGuide
 * @typedef {{ page: string } | { anchor: string, section: string }} LearnLink
 * @typedef {import('../data/error-guide.mjs').LaterLearn} LearnCandidate
 */

const byId = new Map(errorGuide.map((entry) => [entry.id, entry]));

/**
 * 表の 1 行の学ぶページの候補を、選ぶ順に並べる: `later` を上から、最後に `learn`。
 * @param {Pick<import('../data/error-guide.mjs').ErrorGuideEntry, 'learn' | 'section' | 'later'>} entry
 * @returns {LearnCandidate[]}
 */
export function learnCandidates({ learn, section, later = [] }) {
  return [...later, { learn, section }];
}

/**
 * 読む順で着いたかを調べるページ: 問いの `after` と `from`、学ぶページの候補。
 * `reachedGuidePages` が、この中から今のページより前に読んだページを選ぶ。
 */
export const guideReachPages = [...new Set(errorGuide.flatMap((entry) => [
  ...entry.checks.flatMap(({ after, from }) => [after, from].filter((page) => page !== undefined)),
  ...learnCandidates(entry).map(({ learn }) => learn),
]))];

/** 「学ぶページ」に出すページ(`later` の学ぶページも含む)。 */
export const guideLearnPages = [...new Set(errorGuide.flatMap((entry) => learnCandidates(entry).map(({ learn }) => learn)))];

/**
 * 診断から、補足を付けるエラーを 1 つ選ぶ。
 * 1 件目のエラーだけを見て、表に無い番号なら何も出さない(null)。
 * `reached` は、読む順で既に着いたページ(今のページは含まない)。`here` は今のページ。
 * @param {readonly Diagnostic[]} diagnostics
 * @param {Iterable<string>} [reached]
 * @param {string} [here]
 * @returns {ChosenGuide | null}
 */
export function chooseErrorGuide(diagnostics, reached = [], here = undefined) {
  const errors = diagnostics.flatMap((diagnostic, index) => diagnostic.severity === 'error' ? [{ diagnostic, index }] : []);
  const first = errors[0];
  const entry = first && byId.get(first.diagnostic.id);
  if (!entry) return null;
  return { kind: 'compile', index: first.index, ...guideContent(entry, reached, here), more: errors.length > 1 };
}

/**
 * 表の 1 行から、出す中身を作る。
 * `after` の問いは、そのページを読み終えてから(そのページより後で)出す。
 * `from` の問いは、そのページから(そのページの中でも)出す。
 * 学ぶページは、候補を選ぶ順に見て、今いるページか読み終えたページの最初の 1 つ。
 * `message` の付いた候補は、止まった例外の文が同じときだけ選ぶ。どれにも着いていなければ `learn` へ送る。
 * @param {import('../data/error-guide.mjs').ErrorGuideEntry} entry
 * @param {Iterable<string>} reached
 * @param {string | undefined} here
 * @param {string} [message] 止まった例外の文(実行時の例外のときだけ)
 * @returns {GuideContent}
 */
function guideContent(entry, reached, here, message = undefined) {
  const passed = new Set(reached);
  const at = (/** @type {string} */ page) => passed.has(page) || page === here;
  // Before the reader reaches any candidate, the link still goes to `learn`, the page that teaches it:
  // a page that teaches the thing is a fine place to send someone ahead to, only not when a page
  // already read (or this one) teaches it too.
  const link = learnCandidates(entry).find((candidate) =>
    at(candidate.learn) && (candidate.message === undefined || candidate.message === message))
    ?? { learn: entry.learn, section: entry.section };
  return {
    id: entry.id,
    means: entry.means,
    checks: entry.checks.filter(({ after, from }) => (!after || passed.has(after)) && (!from || at(from))).map(({ text }) => text),
    learn: link.learn, section: link.section,
  };
}

/**
 * 実行を止めた例外から、補足を選ぶ。表に無い型や、止まっていない実行では何も出さない(null)。
 * 例外はランナーが標準エラーとは別に返す(`exception`)。標準エラーの文字は読まない。
 * プログラムは標準エラーに何でも書けるうえ、例外の文は何行にもなりうるので、
 * 文字からは「どの例外で止まったか」「どの行で止まったか」を確かめられないため。
 * @param {{ exception?: StoppedBy }} result
 * @param {Iterable<string>} [reached]
 * @param {string} [here]
 * @returns {RuntimeGuide | null}
 */
export function chooseRuntimeGuide({ exception }, reached = [], here = undefined) {
  // 表の例外の型は、どれも名前が Exception で終わる(コンパイルエラーの番号は引かない)
  const entry = exception?.type.endsWith('Exception') ? byId.get(exception.type) : undefined;
  if (!entry) return null;
  const guide = { kind: /** @type {const} */ ('runtime'), ...guideContent(entry, reached, here, exception.message) };
  return exception.line ? { ...guide, line: exception.line } : guide;
}

/**
 * 1 回の実行(何回か動かす演習では、まとめた結果)に付ける補足を 1 つだけ選ぶ。
 * コンパイルエラーがあれば、その 1 件目だけを見る(表に無い番号なら何も出さない)。
 * コンパイルエラーが無ければ、実行を止めた例外を見る。
 * @param {{ diagnostics: readonly Diagnostic[], exception?: StoppedBy }} result
 * @param {Iterable<string>} [reached]
 * @param {string} [here]
 * @returns {ChosenGuide | RuntimeGuide | null}
 */
export function chooseGuide(result, reached = [], here = undefined) {
  if (result.diagnostics.some(({ severity }) => severity === 'error')) return chooseErrorGuide(result.diagnostics, reached, here);
  return chooseRuntimeGuide(result, reached, here);
}

/**
 * 表の 1 行が実行時の例外か(型の名前は、どれも Exception で終わる)。
 * @param {Pick<import('../data/error-guide.mjs').ErrorGuideEntry, 'id'>} entry
 */
export function isRuntimeEntry({ id }) {
  return id.endsWith('Exception');
}

/**
 * 一覧ページで 1 つの番号や例外に付ける見出しの位置(id)。`CS0103` → `cs0103`、
 * `System.FormatException` → `system-formatexception`。
 * @param {string} id
 */
export function errorAnchor(id) {
  return id.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/**
 * @typedef {GuideContent & { kind: 'compile' | 'runtime', anchor: string, english: string, messages: string[], learn: string, section: string }} ListedGuide
 *   `messages` は画面に出うる英語の文のすべて: `english` と、`later` の `message` と `alsoShown`(同じ型で原因の違う文)。
 *   一覧のページに全部を載せ、検索で見つかるようにする。
 */

/**
 * リファレンスの「エラーの読み方の一覧」に載せる行。表のすべてを、コンパイルエラーと実行時の例外に分ける。
 * 中身はリファレンスのページで補足に出るものと同じ: 読む順が決まらないので `after`・`from` 付きの問いは出さず、
 * 学ぶページは `learn`。コンパイルエラーは番号の順、例外は型の名前(最後の `.` より後)の順に並べる(探しやすいように)。
 * @param {readonly import('../data/error-guide.mjs').ErrorGuideEntry[]} [entries]
 * @returns {{ compile: ListedGuide[], runtime: ListedGuide[] }}
 */
export function errorGuideList(entries = errorGuide) {
  const key = (/** @type {{ id: string }} */ { id }) => id.slice(id.lastIndexOf('.') + 1);
  /** @param {import('../data/error-guide.mjs').ErrorGuideEntry} entry @returns {ListedGuide} */
  const row = (entry) => ({
    ...guideContent(entry, [], undefined),
    kind: isRuntimeEntry(entry) ? 'runtime' : 'compile',
    anchor: errorAnchor(entry.id),
    english: entry.english,
    messages: [...new Set([
      entry.english,
      ...(entry.later ?? []).flatMap(({ message }) => message === undefined ? [] : [message]),
      ...(entry.alsoShown ?? []).map(({ english }) => english),
    ])],
    learn: entry.learn,
    section: entry.section,
  });
  const sorted = [...entries].sort((a, b) => key(a).localeCompare(key(b), 'en'));
  return {
    compile: sorted.filter((entry) => !isRuntimeEntry(entry)).map(row),
    runtime: sorted.filter(isRuntimeEntry).map(row),
  };
}

/** 止まった行を伝える 1 文。 @param {number} line */
export function stoppedAtText(line) {
  return `${line} 行目で止まりました。`;
}

/**
 * 「学ぶページ」へのリンクの行き先を決める。学ぶページが無ければリンクを出さない(null)。
 * 別のページなら、そのページを開く(`page`)。
 * 今いるページなら、開き直すと書いたコードと診断が消えるので、その見出しへ移る(`anchor`)。
 * 見出しの位置が分からなければ、リンクを出さない(null)。
 * @param {Pick<GuideContent, 'learn' | 'section'>} guide
 * @param {string | undefined} here 今いるページ
 * @param {Record<string, string>} anchors 今いるページの見出しの文字から、その位置(id)への表
 * @returns {LearnLink | null}
 */
export function learnLink(guide, here, anchors) {
  if (!guide.learn || !guide.section) return null;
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
