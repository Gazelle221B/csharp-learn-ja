import type { ConceptDiagram } from '../reference/concept-diagram';

export const asyncOverviewDiagrams = {
  cleanup: {
    summary: '「リソースの破棄」の机のライトは、途中で停電の例外が起きても、片付けを終えてから catch へ移ります。',
    rows: [
      [{ id: 'lesson', label: '01 リソースの破棄', detail: '机のライトの例' }],
      [{ id: 'ready', label: '用意して使う', detail: '用意した → 点灯' }],
      [{ id: 'failure', label: '途中で例外が起きる', detail: '停電', tone: 'warning' }],
      [{ id: 'cleanup', label: '先に後片付けする', detail: '消灯して片付けた', tone: 'success' }],
      [{ id: 'caught', label: 'その後で catch へ', detail: '捕まえた: 停電' }],
    ],
    edges: [['lesson', 'ready'], ['ready', 'failure'], ['failure', 'cleanup'], ['cleanup', 'caught']],
  },
  wait: {
    summary: '「非同期処理 async/await」の例では、呼ばれた処理が待つ間に呼び出す側へ戻り、待ちが終わると再開して結果の 42 が届きます。',
    rows: [
      [{ id: 'lesson', label: '02 非同期処理 async/await', detail: '結果 42 が届くまで' }],
      [{ id: 'call', label: '呼び出す側', detail: '① 処理を呼ぶ' }],
      [{ id: 'start', label: '呼ばれた処理', detail: '② 開始して待ちに入る' }],
      [{ id: 'back', label: '呼び出す側へ戻る', detail: '③ 戻ってきたと表示' }],
      [{ id: 'resume', label: '待ちが終わる', detail: '④ 呼ばれた処理が再開' }],
      [{ id: 'result', label: '呼び出す側が結果を受け取る', detail: '⑤ 結果 = 42', tone: 'success' }],
    ],
    edges: [['lesson', 'call'], ['call', 'start'], ['start', 'back'], ['back', 'resume'], ['resume', 'result']],
  },
  stop: {
    summary: '「非同期ストリームとキャンセル」では、前のレッスンの待ち方を使い、1・2・3 を受け取った後の中止要求で次の値を待つ処理が止まります。',
    rows: [
      [{ id: 'lesson', label: '03 非同期ストリームとキャンセル', detail: '02 で学ぶ待ち方を使う' }],
      [{ id: 'one', label: '待ってから受け取る', detail: '受信: 1' }],
      [{ id: 'two', label: '次の値を待つ', detail: '受信: 2' }],
      [{ id: 'three', label: '3 を受け取ったら中止を頼む', detail: '受信: 3' }],
      [{ id: 'stop', label: '次の待ちが中止される', detail: '4 は受け取らずに終わる', tone: 'success' }],
    ],
    edges: [['lesson', 'one'], ['one', 'two'], ['two', 'three'], ['three', 'stop']],
  },
} satisfies Record<string, ConceptDiagram>;

export const functionalOverviewDiagrams = {
  scores: {
    summary: '「LINQ の基本」の点数の例では、60 点以上かを一つずつ調べ、合う点数の元の順番を保って 72・88・60・95 を取り出します。',
    rows: [
      [{ id: 'input', label: '05 LINQ の基本', detail: '72, 45, 88, 60, 95, 31' }],
      [{ id: 'condition', label: '一つずつ同じ条件で調べる', detail: '60 点以上か' }],
      [{ id: 'yes', label: '条件に合う', detail: '72, 88, 60, 95', tone: 'success' }, { id: 'no', label: '条件に合わない', detail: '45, 31' }],
      [{ id: 'result', label: '合う点数だけを元の順番で表示', detail: '72,88,60,95', tone: 'success' }],
    ],
    edges: [['input', 'condition'], ['condition', 'yes'], ['condition', 'no'], ['yes', 'result']],
  },
  transform: {
    summary: '「デリゲートとラムダ式」では、同じ 1〜6 の配列に渡す計算だけを変えると、10 倍した結果と 1 を足した結果を同じ繰り返しで作れます。',
    rows: [
      [{ id: 'input', label: '01 デリゲートとラムダ式', detail: '1, 2, 3, 4, 5, 6' }],
      [{ id: 'multiply', label: '渡す計算', detail: '一つずつ 10 倍する' }, { id: 'add', label: '渡す計算', detail: '一つずつ 1 を足す' }],
      [{ id: 'firstTen', label: '最初の値 1', detail: '1 × 10 → 10' }, { id: 'firstTwo', label: '最初の値 1', detail: '1 + 1 → 2' }],
      [{ id: 'tens', label: '同じ繰り返しで残りも計算', detail: '10, 20, 30, 40, 50, 60', tone: 'success' }, { id: 'next', label: '同じ繰り返しで残りも計算', detail: '2, 3, 4, 5, 6, 7', tone: 'success' }],
    ],
    edges: [['input', 'multiply'], ['input', 'add'], ['multiply', 'firstTen'], ['add', 'firstTwo'], ['firstTen', 'tens'], ['firstTwo', 'next']],
  },
  names: {
    summary: '「LINQ の基本」の商品の例では、商品と値段の組から名前だけを取り出しても、元の商品には名前と値段の両方が残ります。',
    rows: [
      [{ id: 'input', label: '05 LINQ の基本', detail: 'ペン 120 円・ノート 250 円・消しゴム 80 円' }],
      [{ id: 'choose', label: '各商品から名前を取り出す', detail: 'ペン ／ ノート ／ 消しゴム' }],
      [{ id: 'output', label: '取り出した名前を表示', detail: 'ペン/ノート/消しゴム', tone: 'success' }, { id: 'original', label: '元の商品も残る', detail: '名前と値段の組' }],
    ],
    edges: [['input', 'choose'], ['choose', 'output'], ['choose', 'original']],
  },
} satisfies Record<string, ConceptDiagram>;

export const practiceOverviewDiagrams = {
  janken: {
    summary: 'じゃんけんの第 2 段階では、入力 2 はパーとして相手のグーに勝ち、範囲外の入力 3 は勝敗を決める前に入力エラーになります。',
    rows: [
      [{ id: 'valid', label: '入力 2', detail: 'じゃんけん・第 2 段階' }, { id: 'invalid', label: '入力 3', detail: 'じゃんけん・第 2 段階' }],
      [{ id: 'parse', label: '手の番号を確かめる', detail: '0〜2 の範囲内' }, { id: 'reject', label: '手の番号を確かめる', detail: '0〜2 の範囲外', tone: 'warning' }],
      [{ id: 'compare', label: 'あなたと相手の手を比べる', detail: 'パー ／ グー' }, { id: 'error', label: '勝敗を決めずに終える', detail: '手の入力エラー', tone: 'warning' }],
      [{ id: 'win', label: '勝敗を表示', detail: '勝ち', tone: 'success' }],
    ],
    edges: [['valid', 'parse'], ['invalid', 'reject'], ['parse', 'compare'], ['reject', 'error'], ['compare', 'win']],
  },
  todo: {
    summary: 'ToDo リストの第 2 段階では、水やりを登録して完了にすると同じ用事の印が変わり、未登録の番号には完了の印を付けません。',
    rows: [
      [{ id: 'add', label: '用事を登録', detail: 'add 1 → 水やり' }, { id: 'missing', label: '未登録の番号', detail: 'done 2' }],
      [{ id: 'before', label: '登録直後の状態', detail: '1 未完 水やり' }, { id: 'reject', label: '番号を探しても見つからない', detail: '未登録です', tone: 'warning' }],
      [{ id: 'done', label: '完了にする', detail: 'done 1' }],
      [{ id: 'after', label: '同じ用事の印が変わる', detail: '1 完了 水やり', tone: 'success' }],
    ],
    edges: [['add', 'before'], ['missing', 'reject'], ['before', 'done'], ['done', 'after']],
  },
  totals: {
    summary: '家計簿の第 4 段階では、離れた二つの食費 120.50 円と 79.50 円をまとめて 200.00 円にし、交通と日用品も合わせて 700.00 円にします。',
    rows: [
      [{ id: 'input', label: '家計簿・第 4 段階の記録', detail: '食費 120.50 円 → 交通 200 円\n食費 79.50 円 → 日用品 300 円' }],
      [{ id: 'foodRows', label: '離れた同じ費目を集める', detail: '食費 120.50 円・79.50 円' }, { id: 'otherRows', label: 'それぞれ別の費目', detail: '交通 200 円・日用品 300 円' }],
      [{ id: 'food', label: '食費の金額を足す', detail: '120.50 + 79.50 → 200.00 円' }, { id: 'others', label: 'ほかの費目の金額', detail: '交通 200 円・日用品 300 円' }],
      [{ id: 'total', label: '費目ごとの金額を合わせる', detail: '200 + 200 + 300 → 700.00 円', tone: 'success' }],
    ],
    edges: [['input', 'foodRows'], ['input', 'otherRows'], ['foodRows', 'food'], ['otherRows', 'others'], ['food', 'total'], ['others', 'total']],
  },
} satisfies Record<string, ConceptDiagram>;
