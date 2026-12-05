import type { ConceptDiagram } from '../reference/concept-diagram';

export const testDiagrams = {
  firstCheck: {
    summary: '決まりから用意した 600 と WorkshopFee(3) が計算した 600 が、比較のところで初めて合流して OK になります。',
    rows: [
      [
        { id: 'rule', label: '料金の決まり', detail: '1 人 200 円' },
        { id: 'input', label: '計算に渡す人数', detail: '3 人' },
      ],
      [
        { id: 'expected', label: '先に用意した答え', detail: 'expected: 600', code: true },
        { id: 'call', label: 'WorkshopFee(3)', detail: '3 × 200', code: true },
      ],
      [
        { id: 'ready', label: '比べる側に残る', detail: '600' },
        { id: 'actual', label: '計算から戻る', detail: 'actual: 600', code: true },
      ],
      [{ id: 'compare', label: 'expected == actual', detail: '600 と 600', code: true }],
      [{ id: 'out', label: '表示', detail: 'OK', code: true, tone: 'success' }],
    ],
    edges: [
      ['rule', 'expected'], ['input', 'call'],
      ['expected', 'ready'], ['call', 'actual'],
      ['ready', 'compare'], ['actual', 'compare'],
      ['compare', 'out'],
    ],
  },
  checkFunction: {
    summary: '三つの呼び出しは、それぞれの名前と期待値に参加費の計算結果を合わせ、Check が呼ばれた順に 1 行ずつ表示します。',
    rows: [
      [
        { id: 'zero', label: '1 回目・0 人' },
        { id: 'one', label: '2 回目・1 人' },
        { id: 'three', label: '3 回目・3 人' },
      ],
      [
        { id: 'fee0', label: '料金を計算', detail: '0 × 200 = 0' },
        { id: 'fee1', label: '料金を計算', detail: '1 × 200 = 200' },
        { id: 'fee3', label: '料金を計算', detail: '3 × 200 = 600' },
      ],
      [
        { id: 'check0', label: 'Check で比較', detail: '期待 0・実際 0' },
        { id: 'check1', label: 'Check で比較', detail: '期待 200・実際 200' },
        { id: 'check3', label: 'Check で比較', detail: '期待 600・実際 600' },
      ],
      [
        { id: 'out0', label: '1 行目', detail: 'OK 参加者なし', code: true, tone: 'success' },
        { id: 'out1', label: '2 行目', detail: 'OK 1 人', code: true, tone: 'success' },
        { id: 'out3', label: '3 行目', detail: 'OK 3 人', code: true, tone: 'success' },
      ],
    ],
    edges: [
      ['zero', 'fee0'], ['one', 'fee1'], ['three', 'fee3'],
      ['fee0', 'check0'], ['fee1', 'check1'], ['fee3', 'check3'],
      ['check0', 'out0'], ['check1', 'out1'], ['check3', 'out3'],
    ],
  },
  boundaries: {
    summary: '4 人、5 人、6 人を同じ流れに並べると、5 人から 100 円引きが始まっても、どの料金も期待値と合うことが分かります。',
    rows: [
      [
        { id: 'four', label: '4 人' },
        { id: 'five', label: '5 人' },
        { id: 'six', label: '6 人' },
      ],
      [
        { id: 'fee4', label: '割引前', detail: '800 円' },
        { id: 'fee5', label: '割引前', detail: '1000 円' },
        { id: 'fee6', label: '割引前', detail: '1200 円' },
      ],
      [
        { id: 'no', label: '5 人未満', detail: 'そのまま' },
        { id: 'yes5', label: '5 人以上', detail: '100 円引き' },
        { id: 'yes6', label: '5 人以上', detail: '100 円引き' },
      ],
      [
        { id: 'test4', label: '期待と実際', detail: '800 = 800' },
        { id: 'test5', label: '期待と実際', detail: '900 = 900' },
        { id: 'test6', label: '期待と実際', detail: '1100 = 1100' },
      ],
      [
        { id: 'out4', label: '1 行目', detail: 'OK 4 人', code: true, tone: 'success' },
        { id: 'out5', label: '2 行目', detail: 'OK 5 人', code: true, tone: 'success' },
        { id: 'out6', label: '3 行目', detail: 'OK 6 人', code: true, tone: 'success' },
      ],
    ],
    edges: [
      ['four', 'fee4'], ['five', 'fee5'], ['six', 'fee6'],
      ['fee4', 'no'], ['fee5', 'yes5'], ['fee6', 'yes6'],
      ['no', 'test4'], ['yes5', 'test5'], ['yes6', 'test6'],
      ['test4', 'out4'], ['test5', 'out5'], ['test6', 'out6'],
    ],
  },
  changedBoundary: {
    summary: '条件から等号を外したとき、4 人と 6 人で料金が変わらない一方、5 人だけ割引されず、残しておいた境目の比較が違いを見つけます。',
    rows: [
      [
        { id: 'gte', label: '元の条件', detail: 'people >= 5', code: true },
        { id: 'gt', label: '変えて試す条件', detail: 'people > 5', code: true },
      ],
      [
        { id: 'gte5', label: '5 人を渡す', detail: '割引あり' },
        { id: 'gt5', label: '5 人を渡す', detail: '割引なし' },
      ],
      [
        { id: 'fee900', label: '戻り値', detail: '900 円' },
        { id: 'fee1000', label: '戻り値', detail: '1000 円' },
      ],
      [
        { id: 'match', label: '期待値は 900 円', detail: '一致' },
        { id: 'miss', label: '期待値は 900 円', detail: '不一致' },
      ],
      [
        { id: 'ok', label: '5 人の表示', detail: 'OK 5 人', code: true, tone: 'success' },
        { id: 'ng', label: '5 人の表示', detail: 'NG 5 人 期待=900 実際=1000', code: true, tone: 'warning' },
      ],
    ],
    edges: [
      ['gte', 'gte5'], ['gt', 'gt5'],
      ['gte5', 'fee900'], ['gt5', 'fee1000'],
      ['fee900', 'match'], ['fee1000', 'miss'],
      ['match', 'ok'], ['miss', 'ng'],
    ],
  },
  failure: {
    summary: '5 人の確認では期待値に入れた 1000 と割引後の 900 が食い違い、その両方が表示されたあとに 6 人の確認が続きます。',
    rows: [
      [
        { id: 'given', label: '5 人の確認' },
        { id: 'next', label: '次は 6 人の確認' },
      ],
      [
        { id: 'calculate', label: '計算では 100 円引き', detail: '1000 − 100 = 900' },
        { id: 'calculate6', label: '計算では 100 円引き', detail: '1200 − 100 = 1100' },
      ],
      [
        { id: 'wrong', label: '期待と実際', detail: '1000 と 900' },
        { id: 'right', label: '期待と実際', detail: '1100 と 1100' },
      ],
      [
        { id: 'failed', label: '1 行目', detail: 'NG 5 人 期待=1000 実際=900', code: true, tone: 'warning' },
        { id: 'passed', label: '2 行目', detail: 'OK 6 人', code: true, tone: 'success' },
      ],
    ],
    edges: [
      ['given', 'calculate'], ['next', 'calculate6'],
      ['calculate', 'wrong'], ['calculate6', 'right'],
      ['wrong', 'failed'], ['right', 'passed'],
    ],
  },
  separateIo: {
    summary: '受付の表示でも確認でも同じ WorkshopFee に 5 を渡して 900 を受け取り、返った値を呼び出した側でそれぞれ使います。',
    rows: [
      [
        { id: 'desk', label: '受付の表示', detail: 'people: 5', code: true },
        { id: 'test', label: '5 人の計算を確認', detail: '人数 5・期待 900' },
      ],
      [{ id: 'shared', label: 'どちらも呼ぶ計算', detail: 'WorkshopFee(5)', code: true }],
      [{ id: 'returned', label: '計算が返す値', detail: '900 円' }],
      [
        { id: 'fee', label: '受付の表示へ', detail: '参加費: 900 円', tone: 'success' },
        { id: 'checked', label: '比較して表示', detail: 'OK 5 人の計算', tone: 'success' },
      ],
    ],
    edges: [
      ['desk', 'shared'], ['test', 'shared'],
      ['shared', 'returned'],
      ['returned', 'fee'], ['returned', 'checked'],
    ],
  },
  xunit: {
    summary: '5 人と期待値 900 の組は、それぞれ人数と期待値に届き、計算して戻った 900 と期待値が最後に照合されます。',
    rows: [
      [{ id: 'data', label: '5 人の組', detail: '[InlineData(5, 900)]', code: true }],
      [
        { id: 'people', label: '人数', detail: 'people: 5', code: true },
        { id: 'expected', label: '期待値', detail: 'expected: 900', code: true },
      ],
      [
        { id: 'call', label: '参加費を計算', detail: 'WorkshopFee(5)', code: true },
        { id: 'keep', label: '比較まで同じ値', detail: '900' },
      ],
      [
        { id: 'actual', label: '計算から戻る', detail: 'actual: 900', code: true },
        { id: 'kept', label: '期待値', detail: '900' },
      ],
      [{ id: 'equal', label: 'Assert.Equal', detail: '期待 900・実際 900' }],
      [{ id: 'pass', label: '5 人の確認', detail: '成功', tone: 'success' }],
    ],
    edges: [
      ['data', 'people'], ['data', 'expected'],
      ['people', 'call'], ['expected', 'keep'],
      ['call', 'actual'], ['keep', 'kept'],
      ['actual', 'equal'], ['kept', 'equal'],
      ['equal', 'pass'],
    ],
  },
  xunitRun: {
    summary: 'dotnet test は実行できる形を作ってから四つの確認を動かすので、準備で止まる場合と、答えの比較で失敗する場合を見分けられます。',
    rows: [
      [{ id: 'run', label: 'ターミナル', detail: 'dotnet test', code: true }],
      [{ id: 'prepare', label: '実行できる形を作る', detail: '必要な道具をそろえる' }],
      [
        { id: 'ready', label: '準備ができた', detail: '確認へ' },
        { id: 'halt', label: '準備で止まった', detail: 'ファイル名や接続を確認', tone: 'warning' },
      ],
      [{ id: 'find', label: '確認を見つけて動かす', detail: '人数 0・4・5・6' }],
      [{ id: 'result', label: '四つの組を数える', detail: '成功 4・失敗 0', tone: 'success' }],
    ],
    edges: [
      ['run', 'prepare'],
      ['prepare', 'ready'], ['prepare', 'halt'],
      ['ready', 'find'],
      ['find', 'result'],
    ],
  },
  changedFee: {
    summary: '3 人と期待値 600 を同じにしたまま、1 人分を 210 に変えると実際の値だけが 630 に変わるので、確認は NG に変わります。',
    rows: [
      [{ id: 'same', label: '変えない値', detail: '3 人、期待 600' }],
      [
        { id: 'original', label: '元の計算', detail: '1 人 200 円' },
        { id: 'edited', label: '一度変えた計算', detail: '1 人 210 円' },
      ],
      [
        { id: 'plain', label: 'WorkshopFee(3)', detail: '3 × 200 → 600', code: true },
        { id: 'changed', label: 'WorkshopFee(3)', detail: '3 × 210 → 630', code: true },
      ],
      [
        { id: 'okay', label: '600 と 600', detail: '一致' },
        { id: 'diff', label: '600 と 630', detail: '不一致' },
      ],
      [
        { id: 'ok', label: '画面', detail: 'OK', code: true, tone: 'success' },
        { id: 'ng', label: '画面', detail: 'NG', code: true, tone: 'warning' },
      ],
    ],
    edges: [
      ['same', 'original'], ['same', 'edited'],
      ['original', 'plain'], ['edited', 'changed'],
      ['plain', 'okay'], ['changed', 'diff'],
      ['okay', 'ok'], ['diff', 'ng'],
    ],
  },
  followRule: {
    summary: '5 人の確認が失敗したら、まず料金の決まりから 900 円を求め直すことで、直す場所が期待値の側だと分かります。',
    rows: [
      [{ id: 'rule', label: '料金を見直す', detail: '5 人以上は 100 円引き' }],
      [{ id: 'result', label: '決まりから求める', detail: '5 × 200 − 100 = 900' }],
      [
        { id: 'expected', label: '900 円と比べる', detail: '書かれていた期待値\n1000 円' },
        { id: 'actual', label: '900 円と比べる', detail: 'WorkshopFee(5) の戻り値\n900 円' },
      ],
      [
        { id: 'fix', label: '決まりと違う', detail: '期待値を 900 円へ', tone: 'warning' },
        { id: 'keep', label: '決まりと合う', detail: '計算結果は 900 円', tone: 'success' },
      ],
      [{ id: 'compare', label: '再び比べる', detail: '期待 900・実際 900' }],
      [{ id: 'pass', label: '5 人の確認', detail: 'OK 5 人', code: true, tone: 'success' }],
    ],
    edges: [
      ['rule', 'result'],
      ['result', 'expected'], ['result', 'actual'],
      ['expected', 'fix'], ['actual', 'keep'],
      ['fix', 'compare'], ['keep', 'compare'],
      ['compare', 'pass'],
    ],
  },
  repeatChecks: {
    summary: '5 人ちょうどの確認を残し、直したあとに前から通っていた確認も動かすと、以前の誤りと修正の影響を見分けられます。',
    rows: [
      [{ id: 'fail', label: '見つかった間違い', detail: '5 人ちょうどで割引されない', tone: 'warning' }],
      [{ id: 'keep', label: '直したあとも残す', detail: '5 人の確認' }],
      [{ id: 'again', label: '修正後に動かす', detail: '用意した確認を全部' }],
      [
        { id: 'five', label: '5 人の結果', detail: '境目で割引されるか' },
        { id: 'four', label: '前から通った確認', detail: '4 人の料金も合うか' },
      ],
      [
        { id: 'rule', label: '合っていれば', detail: '境目の決まりどおり', tone: 'success' },
        { id: 'others', label: '合っていれば', detail: '修正後も確認が通る', tone: 'success' },
      ],
    ],
    edges: [
      ['fail', 'keep'],
      ['keep', 'again'],
      ['again', 'five'], ['again', 'four'],
      ['five', 'rule'], ['four', 'others'],
    ],
  },
  ioFailures: {
    summary: '受付では文字を整数にできるかを先に調べ、通った入力だけを料金計算に送るため、読み取りと料金の誤りを別の場所で調べられます。',
    rows: [
      [{ id: 'incoming', label: '受付で受け取る', detail: '人数を表す文字' }],
      [{ id: 'convert', label: '読み取る側', detail: '整数になるか確認' }],
      [
        { id: 'stop', label: '数に直せない', detail: '受付側で知らせる', tone: 'warning' },
        { id: 'forward', label: '数に直せた', detail: '人数を渡す' },
      ],
      [{ id: 'fee', label: '料金を計算する側', detail: '5 人以上なら 100 円引き' }],
      [{ id: 'return', label: '計算から戻る値', detail: '料金' }],
      [{ id: 'display', label: '受付の画面', detail: '料金を表示', tone: 'success' }],
    ],
    edges: [
      ['incoming', 'convert'],
      ['convert', 'stop'], ['convert', 'forward'],
      ['forward', 'fee'],
      ['fee', 'return'],
      ['return', 'display'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;
