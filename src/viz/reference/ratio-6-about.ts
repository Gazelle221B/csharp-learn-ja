import type { ConceptDiagram } from './concept-diagram';

export const aboutDiagrams = {
  run: {
    summary: 'ブラウザの実行では、初回に実行環境を読み込み、編集したコードを実行すると出力かエラーが届き、元に戻すと最初のコードから試し直せます。',
    rows: [
      [{ id: 'edit', label: 'コードを書き換える', detail: '文字や数字を変える' }],
      [{ id: 'run', label: '実行', detail: 'Ctrl / Command + Enter' }],
      [{ id: 'first', label: '初回', detail: '実行環境をダウンロード' }, { id: 'ready', label: '読み込み済み', detail: '実行環境を使う' }],
      [{ id: 'output', label: '標準出力', detail: '表示された結果を読む', tone: 'success' }, { id: 'error', label: 'エラー', detail: '直す場所を確かめる', tone: 'warning' }],
      [{ id: 'reset', label: '元に戻す', detail: '最初のコードで試し直す' }],
    ],
    edges: [['edit', 'run'], ['run', 'first'], ['run', 'ready'], ['first', 'output'], ['first', 'error'], ['ready', 'output'], ['ready', 'error'], ['output', 'reset'], ['error', 'reset']],
  },
  exercise: {
    summary: '演習はコードを直して採点し、表示した行と期待される合計: 12を比べ、合わなければヒントと出力を確かめて直します。',
    rows: [
      [{ id: 'edit', label: '初期コードを編集', detail: '表示する文字を直す' }],
      [{ id: 'grade', label: '採点', detail: 'コードを実行する' }],
      [{ id: 'actual', label: '実際に表示した行' }, { id: 'expected', label: '期待される行', detail: '合計: 12' }],
      [{ id: 'compare', label: '文字と空白を比べる', detail: 'コロンの後は半角スペース' }],
      [{ id: 'pass', label: '一致', detail: '合格', tone: 'success' }, { id: 'retry', label: '不一致', detail: 'ヒント → 編集して再採点', tone: 'warning' }],
    ],
    edges: [['edit', 'grade'], ['grade', 'actual'], ['actual', 'compare'], ['expected', 'compare'], ['compare', 'pass'], ['compare', 'retry']],
  },
  problem: {
    summary: '課題の入力は entries.txt があればファイルへ、なければ標準入力へ分かれ、どちらも空行と空白だけの行を除いて残りを数える同じ処理へ合流します。',
    rows: [
      [{ id: 'exists', label: 'entries.txt がある？' }],
      [{ id: 'file', label: 'ある', detail: 'ファイルから読む' }, { id: 'input', label: 'ない', detail: '標準入力を最後まで読む' }],
      [{ id: 'lines', label: '読み取った行' }],
      [{ id: 'empty', label: '空行・空白だけ', detail: '数えない' }, { id: 'text', label: '文字がある行', detail: '数える' }],
      [{ id: 'output', label: '残った行数を表示', tone: 'success' }],
    ],
    edges: [['exists', 'file'], ['exists', 'input'], ['file', 'lines'], ['input', 'lines'], ['lines', 'empty'], ['lines', 'text'], ['text', 'output']],
  },
  checks: {
    summary: '課題の実行は手元の標準入力を1回試す道へ進み、チェックは用意された入力を順番に試して、ファイルを読む場合も確かめる道へ進みます。',
    rows: [
      [{ id: 'edit', label: '同じ課題のコード' }],
      [{ id: 'run', label: '実行' }, { id: 'check', label: 'チェック' }],
      [{ id: 'own', label: '自分の標準入力', detail: '今試したい内容' }, { id: 'prepared', label: '用意された入力', detail: '順番に試す' }],
      [{ id: 'ownResult', label: '1 回の出力を見る' }, { id: 'files', label: 'ファイルのある場合も試す' }],
      [{ id: 'fix', label: '予想と比べて直す' }, { id: 'all', label: 'すべての結果を確かめる', tone: 'success' }],
    ],
    edges: [['edit', 'run'], ['edit', 'check'], ['run', 'own'], ['check', 'prepared'], ['own', 'ownResult'], ['prepared', 'files'], ['ownResult', 'fix'], ['files', 'all']],
  },
  local: {
    summary: 'ローカル実行では SDK を用意してコードをコピーし、app.cs として保存したフォルダーで dotnet run app.cs を実行して結果を確かめます。',
    rows: [
      [{ id: 'sdk', label: '.NET 10 SDK を用意' }],
      [{ id: 'copy', label: 'ページのコピーを押す', detail: 'コードを取得' }],
      [{ id: 'save', label: 'app.cs に保存', detail: '保存したフォルダーを開く' }],
      [{ id: 'run', label: 'ターミナルで実行', detail: 'dotnet run app.cs' }],
      [{ id: 'out', label: '実行結果を確かめる', tone: 'success' }],
    ],
    edges: [['sdk', 'copy'], ['copy', 'save'], ['save', 'run'], ['run', 'out']],
  },
  progress: {
    summary: '完了、合格、満点と課題の編集中コードは今のブラウザへ保存され、再び開いた課題へ編集内容が戻り、進捗をリセットすると学習進捗を消せます。',
    rows: [
      [{ id: 'complete', label: 'モジュール完了' }, { id: 'pass', label: '演習・課題の合格', detail: '知識チェックの満点' }],
      [{ id: 'store', label: '今のブラウザへ保存', detail: 'このブラウザだけ' }],
      [{ id: 'code', label: '課題で編集中のコード', detail: '同じブラウザに保存' }],
      [{ id: 'open', label: '課題を再び開く', detail: '編集の続きを再開' }],
      [{ id: 'reset', label: '学習進捗を消したいとき', detail: 'フッター → 進捗をリセット' }],
    ],
    edges: [['complete', 'store'], ['pass', 'store'], ['code', 'open']],
  },
  backup: {
    summary: '記録をファイルに保存して別の端末で読み込むと、中身の数を見てから選べます。読み込むとこの端末の記録に足され、やめると何も変わりません。',
    rows: [
      [{ id: 'here', label: 'この端末の記録', detail: '完了・合格・復習の予定' }],
      [{ id: 'save', label: '記録をファイルに保存', detail: 'cslearn-kiroku-日付.json' }],
      [{ id: 'other', label: '別の端末で読み込む', detail: 'ファイルを選ぶ' }],
      [{ id: 'counts', label: '中身の数を見る', detail: '完了したページ 42 など' }],
      [{ id: 'add', label: '読み込む', detail: '記録を足す', tone: 'success' }, { id: 'stop', label: 'やめる', detail: '何も変わらない' }],
    ],
    edges: [['here', 'save'], ['save', 'other'], ['other', 'counts'], ['counts', 'add'], ['counts', 'stop']],
  },
  ai: {
    summary: 'AI への質問では、質問と現在の本文と最後のエディタのコード・実行結果が、API キーとともにブラウザから設定した AI サービスへ直接送られます。',
    rows: [
      [{ id: 'question', label: '質問', detail: '聞きたい内容' }, { id: 'page', label: '今のページ', detail: '本文' }, { id: 'editor', label: '最後のエディタ', detail: 'コード・実行結果' }],
      [{ id: 'browser', label: 'ブラウザから送信', detail: '設定した接続先へ直接' }],
      [{ id: 'service', label: 'AI サービス', detail: '自分のアカウントで利用' }],
      [{ id: 'answer', label: '回答を読む', detail: '会話はページを移ると消える' }],
    ],
    edges: [['question', 'browser'], ['page', 'browser'], ['editor', 'browser'], ['browser', 'service'], ['service', 'answer']],
  },
  key: {
    summary: 'API キーは既定ではタブを閉じるまで保存され、端末への保存を選ぶとタブを閉じた後も使え、保存したキーは設定から消せます。',
    rows: [
      [{ id: 'key', label: 'API キーを入力', detail: '秘密の文字列' }],
      [{ id: 'default', label: '既定の保存', detail: 'タブを閉じるまで' }, { id: 'device', label: 'この端末に保存する', detail: '自分の PC で選ぶ' }],
      [{ id: 'close', label: 'タブを閉じる' }, { id: 'keep', label: 'タブを閉じた後も使う' }],
      [{ id: 'gone', label: 'タブ用のキーは消える' }, { id: 'delete', label: '設定のキーを消す', detail: '保存したキーを削除' }],
    ],
    edges: [['key', 'default'], ['key', 'device'], ['default', 'close'], ['device', 'keep'], ['close', 'gone'], ['keep', 'delete']],
  },
} satisfies Record<string, ConceptDiagram>;
