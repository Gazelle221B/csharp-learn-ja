import type { ConceptDiagram } from '../reference/concept-diagram';

export const projectDiagrams = {
  pots: {
    summary: '登録した二つの鉢を同じ 3 日以上の条件に通すと、1 日の鉢は表示から外れ、4 日の鉢だけが確認する一覧に残ります。',
    rows: [
      [{ id: 'record', label: '二つの鉢を登録' }],
      [
        { id: 'one', label: '水やりから', detail: '1 日' },
        { id: 'four', label: '水やりから', detail: '4 日' },
      ],
      [
        { id: 'skip', label: '3 日未満', detail: '確認はまだ' },
        { id: 'keep', label: '3 日以上', detail: '確認が必要' },
      ],
      [
        { id: 'hidden', label: '一覧には出ない', detail: '1 日の鉢', tone: 'neutral' },
        { id: 'shown', label: '一覧に残る', detail: '4 日の鉢', tone: 'success' },
      ],
    ],
    edges: [
      ['record', 'one'], ['record', 'four'],
      ['one', 'skip'], ['four', 'keep'],
      ['skip', 'hidden'], ['keep', 'shown'],
    ],
  },
  start: {
    summary: '作業場所に BonsaiCare を作った直後の実行で Hello, World! が出れば、自分の機能を書く前に起動できることを確かめられます。',
    rows: [
      [{ id: 'terminal', label: 'ターミナル', detail: '作業用フォルダーで開く' }],
      [{ id: 'new', label: '作品のフォルダーを作る', detail: 'dotnet new console -o BonsaiCare', code: true }],
      [{ id: 'cd', label: 'BonsaiCare に入る', detail: 'cd BonsaiCare', code: true }],
      [{ id: 'run', label: '最初の状態で動かす', detail: 'dotnet run', code: true }],
      [{ id: 'hello', label: '最初の画面', detail: 'Hello, World!', code: true, tone: 'success' }],
    ],
    edges: [
      ['terminal', 'new'],
      ['new', 'cd'],
      ['cd', 'run'],
      ['run', 'hello'],
    ],
  },
  feature: {
    summary: '作った機能を動かして出力を見比べ、その場で直す場合と、同じ結果を出せる入力例を README.md に残す場合に分かれます。',
    rows: [
      [{ id: 'edit', label: '機能を 1 つ書く', detail: 'Program.cs', code: true }],
      [{ id: 'save', label: '変更を保存' }],
      [{ id: 'run', label: '決めた入力で動かす', detail: 'dotnet run', code: true }],
      [{ id: 'compare', label: 'メモと比べる', detail: '期待する出力・実際の出力' }],
      [
        { id: 'fix', label: '違う', detail: '機能を直して再実行', tone: 'warning' },
        { id: 'doc', label: '同じ', detail: '入力と出力の例を README.md へ', tone: 'success' },
      ],
    ],
    edges: [
      ['edit', 'save'],
      ['save', 'run'],
      ['run', 'compare'],
      ['compare', 'fix'], ['compare', 'doc'],
    ],
  },
  record: {
    summary: '公開候補のファイルは、手元の作業場所から記録する候補へ入り、追加後の一覧で見てから変更として記録します。',
    rows: [
      [{ id: 'folder', label: '手元の作業場所', detail: 'BonsaiCare', code: true }],
      [{ id: 'status', label: '公開候補を確認', detail: 'git status --short', code: true }],
      [
        { id: 'add', label: '記録の候補へ', detail: 'git add .', code: true },
        { id: 'ignored', label: '最初から候補の外', detail: 'bin/・obj/', code: true },
      ],
      [{ id: 'review', label: '候補に入ったファイルを確認', detail: 'git diff --cached --stat', code: true }],
      [{ id: 'saved', label: '手元に変更を記録', detail: 'git commit', code: true, tone: 'success' }],
    ],
    edges: [
      ['folder', 'status'],
      ['status', 'add'], ['status', 'ignored'],
      ['add', 'review'],
      ['review', 'saved'],
    ],
  },
  publish: {
    summary: 'GitHub で作った空の置き場へ送るときは、その URL を手元の記録と結び、送った後にブラウザで三種類のファイルがそろったことを確かめます。',
    rows: [
      [
        { id: 'local', label: '自分のパソコン', detail: '手元の変更の記録' },
        { id: 'github', label: 'GitHub', detail: '空のリポジトリ' },
      ],
      [{ id: 'link', label: 'GitHub の HTTPS URL を登録', detail: 'git remote add origin', code: true }],
      [{ id: 'check', label: '登録した場所を確認', detail: 'git remote -v', code: true }],
      [{ id: 'push', label: '記録を GitHub へ送る', detail: 'git push -u origin main', code: true }],
      [{ id: 'visible', label: 'ブラウザで開く', detail: '共有するページ' }],
      [
        { id: 'readme', label: 'README.md', tone: 'success' },
        { id: 'project', label: '.csproj', tone: 'success' },
        { id: 'code', label: '.cs', tone: 'success' },
      ],
    ],
    edges: [
      ['local', 'link'], ['github', 'link'],
      ['link', 'check'],
      ['check', 'push'],
      ['push', 'visible'],
      ['visible', 'readme'], ['visible', 'project'], ['visible', 'code'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;
