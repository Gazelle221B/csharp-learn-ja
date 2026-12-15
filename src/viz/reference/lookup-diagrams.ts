import type { ConceptDiagram } from './concept-diagram';

export const lookupDiagrams = {
  sameGoal: {
    summary: '「数字の並びから偶数だけを残す」という一つの目的に、Python の内包表記と C# の Where からたどり着きます。',
    rows: [
      [{ id: 'input', label: '同じ入力', detail: '1, 2, 3, 4' }],
      [{ id: 'py', label: 'Python の条件', detail: 'if n % 2 == 0', code: true },
       { id: 'cs', label: 'C# の条件', detail: 'Where(n => n % 2 == 0)', code: true }],
      [{ id: 'keep', label: 'どちらも、2 で割った余りが 0 の数を残す', detail: '2, 4', tone: 'success' }],
    ],
    edges: [['input', 'py'], ['input', 'cs'], ['py', 'keep'], ['cs', 'keep']],
  },
  divide: {
    summary: '7 と 4 を整数のまま割った後で小数に直しても、すでに落ちた小数部分は戻りません。片方を先に double にします。',
    rows: [
      [{ id: 'n', label: '7 個を 4 等分したい', detail: 'int n = 7;' }],
      [{ id: 'late', label: '割ってから変換', detail: '(double)(n / 4)', code: true },
       { id: 'early', label: '先に変換', detail: '(double)n / 4', code: true }],
      [{ id: 'floor', label: '整数で除算', detail: '7 / 4 → 1' },
       { id: 'real', label: '小数で除算', detail: '7.0 / 4 → 1.75' }],
      [{ id: 'a', label: '1.0', detail: '余りは戻らない', tone: 'warning' },
       { id: 'b', label: '1.75', detail: '小数部分も残る', tone: 'success' }],
    ],
    edges: [['n', 'late'], ['n', 'early'], ['late', 'floor'], ['early', 'real'], ['floor', 'a'], ['real', 'b']],
  },
  range: {
    summary: '範囲 1..3 では、先頭から数えて 1 番と 2 番が残ります。右端の 3 番は含めません。',
    rows: [
      [{ id: 'a', label: '0 番', detail: '月' }, { id: 'b', label: '1 番', detail: '火', tone: 'value' },
       { id: 'c', label: '2 番', detail: '水', tone: 'value' }, { id: 'd', label: '3 番', detail: '木' }],
      [{ id: 'pick', label: '1 番から 3 番の手前まで', detail: 'days[1..3]', code: true }],
      [{ id: 'out', label: '残る 2 個', detail: '火、水', tone: 'success' }],
    ],
    edges: [['b', 'pick'], ['c', 'pick'], ['pick', 'out']],
  },
  check: {
    summary: '同じ一覧でも、負の数の有無だけを知りたい場合と、該当する数をすべて使いたい場合で選ぶ処理が変わります。',
    rows: [
      [{ id: 'input', label: '一覧', detail: '4, −2, 3, −1' }],
      [{ id: 'any', label: 'ある？', detail: 'Any(n => n < 0)', code: true },
       { id: 'where', label: 'どれ？', detail: 'Where(n => n < 0)', code: true }],
      [{ id: 'yes', label: '有無', detail: 'true', tone: 'success' },
       { id: 'values', label: '条件に合う数', detail: '−2, −1', tone: 'value' }],
    ],
    edges: [['input', 'any'], ['input', 'where'], ['any', 'yes'], ['where', 'values']],
  },
} satisfies Record<string, ConceptDiagram>;
