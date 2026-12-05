import type { ConceptDiagram } from '../reference/concept-diagram';

export const courseOverviewDiagrams = {
  practice: {
    summary: '講義で値を変えて試してから課題へ進み、自動チェックで出力が合わないときは違いを手がかりにして試し直します。',
    rows: [
      [{ id: 'lesson', label: '講義の「実行」', detail: '値を変えて結果を見る', tone: 'value' }],
      [{ id: 'try', label: '課題の「実行」', detail: '自分で選んだ入力を試す', tone: 'value' }],
      [{ id: 'check', label: '課題の「チェック」', detail: '用意された入力で出力を確かめる' }],
      [
        { id: 'mismatch', label: '合わないケースがある', detail: '期待された出力と比べる', tone: 'warning' },
        { id: 'match', label: 'すべて合う', detail: '課題をクリア', tone: 'success' },
      ],
      [
        { id: 'retry', label: '違いの出た入力で試す', detail: '課題の「実行」に戻る' },
        { id: 'progress', label: '課題の進み具合', detail: '使ったブラウザに保存' },
      ],
    ],
    edges: [['lesson', 'try'], ['try', 'check'], ['check', 'mismatch'], ['check', 'match'], ['mismatch', 'retry'], ['match', 'progress']],
  },
  reuse: {
    summary: '入力に応じて動きを変える練習と、いくつかの入力で結果を確かめる練習が、自由制作の動きを決めて試す場面につながります。',
    rows: [
      [{ id: 'input', label: '第0週', detail: '入力を受け取り、結果を出す', tone: 'value' }],
      [
        { id: 'branch', label: '第1週', detail: '入力に応じて動きを変える' },
        { id: 'check', label: '第5週', detail: '入力ごとに結果を確かめる' },
      ],
      [
        { id: 'handling', label: '第3週で使う', detail: '読めない入力なら聞き直す' },
        { id: 'cases', label: '自由制作で使う', detail: '普段・境目・誤りの入力を試す' },
      ],
      [{ id: 'project', label: '自分のプログラム', detail: '入力ごとの動きを決め、確かめる', tone: 'success' }],
    ],
    edges: [['input', 'branch'], ['input', 'check'], ['branch', 'handling'], ['check', 'cases'], ['handling', 'project'], ['cases', 'project']],
  },
} satisfies Record<string, ConceptDiagram>;
