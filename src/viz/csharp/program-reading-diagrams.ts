import type { ConceptDiagram } from '../reference/concept-diagram';

// 古い書き方を読む追補の、動かない図。値と診断番号は code/ の例と、それを 1 か所変えた結果に合わせています。
export const programReadingDiagrams = {
  noticeTime: {
    summary: '同じ 3 行を書いても、ArrayList は取り出すときまで間違いに気づけず、List<int> は実行する前に CS1503 で分かります。',
    rows: [
      [{ id: 'old', label: 'ArrayList', detail: 'object として受け取る' }, { id: 'list', label: 'List<int>', detail: 'int だけを受け取る' }],
      [{ id: 'oldFirst', label: 'Add(3200)', detail: '入る' }, { id: 'newFirst', label: 'Add(3200)', detail: '入る' }],
      [{ id: 'oldSecond', label: 'Add("4100")', detail: 'これも入ってしまう' }, { id: 'newSecond', label: 'Add("4100")', detail: '実行する前に CS1503', tone: 'success' }],
      [{ id: 'oldRead', label: '1 つ目を取り出す', detail: '3200 歩' }, { id: 'newFix', label: 'その行を直す', detail: 'Add(4100)' }],
      [{ id: 'oldStop', label: '2 つ目を取り出す', detail: '例外で、やっと気づく', tone: 'warning' }, { id: 'newRead', label: '2 つとも取り出す', detail: '3200 歩、4100 歩', tone: 'success' }],
    ],
    edges: [['old', 'oldFirst'], ['oldFirst', 'oldSecond'], ['oldSecond', 'oldRead'], ['oldRead', 'oldStop'],
      ['list', 'newFirst'], ['newFirst', 'newSecond'], ['newSecond', 'newFix'], ['newFix', 'newRead']],
  },
  boxNullable: {
    summary: '値があれば int の写しだけが入り、int? だったことは残りません。値がなければ、入れ物は作られず null になります。',
    rows: [
      [{ id: 'some', label: 'int? seat = 12', detail: 'HasValue は true' }, { id: 'none', label: 'int? empty = null', detail: 'HasValue は false' }],
      [{ id: 'someIn', label: 'object? a = seat', detail: '12 だけを写す' }, { id: 'noneIn', label: 'object? b = empty', detail: '写す値がない' }],
      [{ id: 'someBox', label: 'a が指す物', detail: '入れ物（中は int の 12）' }, { id: 'noneBox', label: 'b が指す物', detail: 'なし（b は null）' }],
    ],
    edges: [['some', 'someIn'], ['none', 'noneIn'], ['someIn', 'someBox'], ['noneIn', 'noneBox']],
  },
  pasteMain: {
    summary: 'using を先頭に置いた場合の比較です。直接書いた文を残したまま Main を貼ると、Main が使われないか、ビルドが止まります。直接書いた文を消すと、貼った Main が入口になります。',
    rows: [
      [{ id: 'both', label: '文を残して貼る', detail: 'using は先頭へ\nnamespace の中の Main' }, { id: 'plain', label: '文を残して貼る', detail: 'class Program だけの Main' }, { id: 'clean', label: '文を消して貼る', detail: 'どちらの Main でも' }],
      [{ id: 'bothCheck', label: '実行する前', detail: '警告 CS7022', tone: 'warning' }, { id: 'plainCheck', label: '実行する前', detail: 'エラー CS0260', tone: 'warning' }, { id: 'cleanCheck', label: '実行する前', detail: '問題なし' }],
      [{ id: 'bothRun', label: '動くのは', detail: '直接書いた文' }, { id: 'plainRun', label: '動くのは', detail: 'なし（止まる）' }, { id: 'cleanRun', label: '動くのは', detail: '貼った Main', tone: 'success' }],
    ],
    edges: [['both', 'bothCheck'], ['plain', 'plainCheck'], ['clean', 'cleanCheck'], ['bothCheck', 'bothRun'], ['plainCheck', 'plainRun'], ['cleanCheck', 'cleanRun']],
  },
} satisfies Record<string, ConceptDiagram>;
