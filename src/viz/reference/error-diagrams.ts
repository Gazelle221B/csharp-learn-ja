// リファレンス「エラーの読み方」の図。日本語の文と問いは、エラーの補足の表(src/data/error-guide.mjs)から取る。
import { errorGuide } from '../../data/error-guide.mjs';
import type { ConceptDiagram } from './concept-diagram';

function entry(id: string) {
  const found = errorGuide.find((item) => item.id === id);
  if (!found) throw new Error(`エラーの補足の表に ${id} がありません。`);
  return found;
}

const plain = (text: string) => text.replaceAll('`', '');
const nameError = entry('CS0103');
const divideError = entry('System.DivideByZeroException');
// 前提なしの問い(どのページでも出る問い)の 1 つ目
const divideCheck = divideError.checks.find(({ after, from }) => !after && !from);
if (!divideCheck) throw new Error('System.DivideByZeroException に前提なしの問いがありません。');

/** コンパイル診断の 1 行を、場所・番号・英語の文に分け、すぐ下の日本語の 1 文へつなぐ(段階つき)。 */
export const errorLineMap = {
  title: 'エラーの 1 行を、前から順に読む',
  summary: `「3 行 5 列・エラー CS0103 — The name 'console' does not exist in the current context」を、場所、番号、英語の文に分けて読み、すぐ下の日本語の 1 文で意味をつかみます。`,
  rows: [
    [{ id: 'line', label: '画面に出る 1 行', detail: `3 行 5 列・エラー CS0103 — The name 'console' does not exist in the current context`, code: true, screen: true }],
    [
      { id: 'place', label: 'どこで', detail: '3 行目の、左から 5 文字目' },
      { id: 'number', label: '番号', detail: 'CS0103' },
      { id: 'english', label: '英語の文', detail: `'console' の所が手がかり` },
    ],
    [{ id: 'means', label: 'すぐ下に出る日本語の 1 文', detail: plain(nameError.means), tone: 'accent' as const }],
    [
      { id: 'checks', label: '「まず確かめる所」を開く', detail: '見る場所の問いと、学ぶページ' },
      { id: 'list', label: 'この一覧で番号を探す', detail: '同じ 1 文と問いを読める', tone: 'success' as const },
    ],
  ],
  edges: [['line', 'place'], ['line', 'number'], ['line', 'english'], ['place', 'means'], ['number', 'means'], ['english', 'means'], ['means', 'checks'], ['means', 'list']] as [string, string][],
  steps: [
    { note: '最初に「3 行 5 列」を見ます。コードの 3 行目の、左から 5 文字目のあたりで困った、という意味です。', active: ['line', 'place'] },
    { note: "「CS0103」がエラーの番号です。英語の文は、「'」で挟まれた名前（ここでは console）を手がかりに読みます。", active: ['line', 'number', 'english'] },
    { note: 'すぐ下の日本語の 1 文で意味をつかみ、「まず確かめる所」を開いて、見る場所を確かめます。', active: ['means', 'checks'] },
    { note: 'このページでは、番号ごとに同じ 1 文と問いを読めます。エラーが 2 つ以上なら、1 つ目から直します。', active: ['number', 'means', 'list'] },
  ],
};

/** 実行時の例外で止まったときの流れ: 英語の文と止まった行 → まず確かめる所 → 学ぶページ。 */
export const runtimeFlow: ConceptDiagram = {
  summary: '例外で止まったら、英語の文と止まった行を見て、日本語の 1 文で意味をつかみ、「まず確かめる所」の問いでコードを見直し、足りなければ学ぶページを開きます。',
  rows: [
    [{ id: 'error', label: '止まった例外', detail: `${divideError.id}: ${divideError.english}`, code: true, tone: 'warning' }],
    [
      { id: 'line', label: '止まった行', detail: '2 行目で止まりました。' },
      { id: 'means', label: '日本語の 1 文', detail: plain(divideError.means) },
    ],
    [{ id: 'check', label: 'まず確かめる所', detail: plain(divideCheck.text) }],
    [{ id: 'learn', label: '学ぶページ', detail: 'まだ迷うなら、書き方を読み直す', tone: 'success' }],
  ],
  edges: [['error', 'line'], ['error', 'means'], ['line', 'check'], ['means', 'check'], ['check', 'learn']],
};
