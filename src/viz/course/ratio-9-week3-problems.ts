import type { ConceptDiagram } from '../reference/concept-diagram';

export const donationDiagrams = {
  zeroCounts: {
    summary: '例1では 100 円、0 円、250 円のすべてが受付件数を増やし、0 円を含めた 3 件で合計 350 円になります。',
    rows: [
      [{ id: 'start', label: '受付前', detail: '0 件・0 円' }],
      [{ id: 'first', label: '100 円を受け付ける', detail: '1 件・100 円' }],
      [{ id: 'zero', label: '0 円も受け付ける', detail: '2 件・100 円', tone: 'accent' }],
      [{ id: 'third', label: '250 円を受け付ける', detail: '3 件・350 円' }],
      [{ id: 'enough', label: '正しい金額が 3 件', detail: '受付がそろった' }],
      [{ id: 'out', label: '最後の表示', detail: '合計: 350 円', tone: 'success' }],
    ],
    edges: [['start', 'first'], ['first', 'zero'], ['zero', 'third'], ['third', 'enough'], ['enough', 'out']],
  },
  rejectedEntries: {
    summary: '例2の「百」と -1 はそれぞれ違う案内で聞き直しとなり、件数と合計を変えず、100 円、0 円、250 円の 3 件だけが残ります。',
    rows: [
      [{ id: 'start', label: '受付前', detail: '0 件・0 円' }],
      [{ id: 'text', label: '百 → 整数として読めない', detail: '整数で入力してください', tone: 'warning' }],
      [{ id: 'hundred', label: '100 → 正しい金額', detail: '1 件・100 円' }],
      [{ id: 'negative', label: '-1 → 範囲外', detail: '0～10000 円で入力してください', tone: 'warning' }],
      [{ id: 'unchanged', label: '聞き直す時点', detail: '1 件・100 円のまま' }],
      [{ id: 'zero', label: '0 → 正しい金額', detail: '2 件・100 円' }],
      [{ id: 'last', label: '250 → 正しい金額', detail: '3 件・350 円' }],
      [{ id: 'out', label: '最後の表示', detail: '合計: 350 円', tone: 'success' }],
    ],
    edges: [['start', 'text'], ['text', 'hundred'], ['hundred', 'negative'], ['negative', 'unchanged'], ['unchanged', 'zero'], ['zero', 'last'], ['last', 'out']],
  },
  stopped: {
    summary: '例3は 100 円の 1 件を受け付けたあと、次の入力を読む前の案内を出し、入力終了で受付中止になります。',
    rows: [
      [{ id: 'firstPrompt', label: '最初に表示', detail: '寄付額を入力してください' }],
      [{ id: 'first', label: '入力 100', detail: '1 件・100 円' }],
      [{ id: 'nextPrompt', label: '次を読む直前に表示', detail: '寄付額を入力してください' }],
      [{ id: 'end', label: '次の行がない', detail: 'null', code: true, tone: 'warning' }],
      [{ id: 'out', label: '合計表示へ進まず終了', detail: '受付中止', tone: 'warning' }],
    ],
    edges: [['firstPrompt', 'first'], ['first', 'nextPrompt'], ['nextPrompt', 'end'], ['end', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
