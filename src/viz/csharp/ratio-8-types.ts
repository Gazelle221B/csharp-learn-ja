import type { ConceptDiagram } from '../reference/concept-diagram';

/** 「型をもっと知る」の演習で、入力ごとに何が起きるかをたどる図。 */
export const typesPracticeDiagrams = {
  writeBack: {
    summary: 'リストから取り出した score はコピーなので、Value を 45 にしただけでは要素は 40 のままです。同じ場所へ書き戻すと、要素も 45 になります。',
    rows: [
      [{ id: 'item', label: 'list[0]', detail: 'Aki ／ 40', tone: 'value' }],
      [{ id: 'copy', label: 'score に取り出す', detail: 'コピー: Aki ／ 40' }],
      [{ id: 'change', label: 'score.Value += 5', detail: 'コピーだけが 45' }],
      [{ id: 'forget', label: 'ここで終わると', detail: 'list[0] は 40 のまま', tone: 'warning' }, { id: 'write', label: 'list[0] = score', detail: '要素を置き換える' }],
      [{ id: 'lost', label: 'コピーの 45', detail: 'どこにも残らない' }, { id: 'after', label: 'list[0]', detail: 'Aki ／ 45', tone: 'success' }],
    ],
    edges: [['item', 'copy'], ['copy', 'change'], ['change', 'forget'], ['change', 'write'], ['forget', 'lost'], ['write', 'after']],
  },
  copyOrShare: {
    summary: 'struct の b は a の写しなので、どちらを変えても相手は変わりません。class の d は c と同じオブジェクトを指すので、どちらから変えても両方に見えます。',
    rows: [
      [{ id: 'a', label: 'a', detail: 'Value = 10', tone: 'value' }, { id: 'c', label: 'c', detail: 'Value = 10', tone: 'reference' }],
      [{ id: 'b', label: 'b = a', detail: '中身を写す\n別々の 2 つ' }, { id: 'd', label: 'd = c', detail: '場所を写す\n同じ 1 つ' }],
      [{ id: 'bAdd', label: 'b に 40 を足す', detail: 'a は 10\nb は 50' }, { id: 'dAdd', label: 'd に 40 を足す', detail: 'c は 50\nd も 50' }],
      [{ id: 'aSet', label: 'a を 20 にする', detail: 'a は 20\nb は 50 のまま' }, { id: 'cSet', label: 'c を 20 にする', detail: 'c は 20\nd も 20' }],
      [{ id: 'left', label: 'struct の行', detail: 'a=20, b=50', tone: 'success' }, { id: 'right', label: 'class の行', detail: 'c=20, d=20', tone: 'success' }],
    ],
    edges: [['a', 'b'], ['c', 'd'], ['b', 'bAdd'], ['d', 'dAdd'], ['bAdd', 'aSet'], ['dAdd', 'cSet'], ['aSet', 'left'], ['cSet', 'right']],
  },
  paramRules: {
    summary: 'ref・out・in は、どれも変数そのものを見せます。ref は読み書きでき、out は必ず値を入れ、in は読むだけです。',
    rows: [
      [{ id: 'ref', label: 'ref x', tone: 'reference' }, { id: 'out', label: 'out x', tone: 'reference' }, { id: 'in', label: 'in x', tone: 'reference' }],
      [{ id: 'refBefore', label: '呼ぶ前の値', detail: '必要' }, { id: 'outBefore', label: '呼ぶ前の値', detail: 'なくてよい' }, { id: 'inBefore', label: '呼ぶ前の値', detail: '必要' }],
      [{ id: 'refInside', label: 'メソッドの中', detail: '読める\n書ける' }, { id: 'outInside', label: 'メソッドの中', detail: '必ず\n値を入れる' }, { id: 'inInside', label: 'メソッドの中', detail: '読むだけ' }],
      [{ id: 'refAfter', label: '戻った後の x', detail: '変わることがある' }, { id: 'outAfter', label: '戻った後の x', detail: '入れた値になる' }, { id: 'inAfter', label: '戻った後の x', detail: '元のまま' }],
    ],
    edges: [['ref', 'refBefore'], ['out', 'outBefore'], ['in', 'inBefore'], ['refBefore', 'refInside'], ['outBefore', 'outInside'], ['inBefore', 'inInside'], ['refInside', 'refAfter'], ['outInside', 'outAfter'], ['inInside', 'inAfter']],
  },
  tryCell: {
    summary: '1 番は配列の中なので要素を返します。-1 番と 3 番は範囲の外なので、cell に既定値を入れて False を返します。',
    rows: [
      [{ id: 'inside', label: 'index', detail: '1' }, { id: 'low', label: 'index', detail: '-1' }, { id: 'high', label: 'index', detail: '3' }],
      [{ id: 'insideCheck', label: '0 以上で 3 未満', detail: '範囲の中' }, { id: 'lowCheck', label: '0 より小さい', detail: '範囲の外' }, { id: 'highCheck', label: '長さ 3 と同じ', detail: '範囲の外' }],
      [{ id: 'insideOut', label: 'cell に入れる', detail: 'source[1]', tone: 'value' }, { id: 'lowOut', label: 'cell に入れる', detail: '既定値', tone: 'value' }, { id: 'highOut', label: 'cell に入れる', detail: '既定値', tone: 'value' }],
      [{ id: 'insideEnd', label: 'True', detail: '2-9 [売店]', tone: 'success' }, { id: 'lowEnd', label: 'False', detail: '0-0 []', tone: 'success' }, { id: 'highEnd', label: 'False', detail: '0-0 []', tone: 'success' }],
    ],
    edges: [['inside', 'insideCheck'], ['low', 'lowCheck'], ['high', 'highCheck'], ['insideCheck', 'insideOut'], ['lowCheck', 'lowOut'], ['highCheck', 'highOut'], ['insideOut', 'insideEnd'], ['lowOut', 'lowEnd'], ['highOut', 'highEnd']],
  },
  emptyOrNull: {
    summary: '空の文字列も null も、[ ] の中に表示すると空に見えます。is null で調べると、0 文字の文字列があるのか、文字列そのものがないのかを見分けられます。',
    rows: [
      [{ id: 'empty', label: 'label', detail: '""', tone: 'value' }, { id: 'none', label: 'label', detail: 'null', tone: 'reference' }],
      [{ id: 'emptyBody', label: '指している文字列', detail: 'ある（0 文字）' }, { id: 'noneBody', label: '指している文字列', detail: 'ない' }],
      [{ id: 'emptyShow', label: '[ ] の中に表示', detail: '[]' }, { id: 'noneShow', label: '[ ] の中に表示', detail: '[]' }],
      [{ id: 'emptyOut', label: 'label is null', detail: 'False', tone: 'success' }, { id: 'noneOut', label: 'label is null', detail: 'True', tone: 'success' }],
    ],
    edges: [['empty', 'emptyBody'], ['none', 'noneBody'], ['emptyBody', 'emptyShow'], ['noneBody', 'noneShow'], ['emptyShow', 'emptyOut'], ['noneShow', 'noneOut']],
  },
  levelGaps: {
    summary: '20 には Mid という名前があります。15 は 10 と 30 の間にありますが、名前がありません。0 も、Level の既定値なのに名前がありません。',
    rows: [
      [{ id: 'mid', label: 'number', detail: '20' }, { id: 'gap', label: 'number', detail: '15' }, { id: 'zero', label: 'number', detail: '0' }],
      [{ id: 'midCast', label: 'Level へ変換', detail: '通る' }, { id: 'gapCast', label: 'Level へ変換', detail: '通る' }, { id: 'zeroCast', label: 'Level へ変換', detail: '通る' }],
      [{ id: 'midCheck', label: '定義にあるか', detail: 'True' }, { id: 'gapCheck', label: '定義にあるか', detail: 'False', tone: 'warning' }, { id: 'zeroCheck', label: '定義にあるか', detail: 'False', tone: 'warning' }],
      [{ id: 'midOut', label: '返す文字列', detail: 'Mid', tone: 'success' }, { id: 'gapOut', label: '返す文字列', detail: '不明', tone: 'success' }, { id: 'zeroOut', label: '返す文字列', detail: '不明', tone: 'success' }],
    ],
    edges: [['mid', 'midCast'], ['gap', 'gapCast'], ['zero', 'zeroCast'], ['midCast', 'midCheck'], ['gapCast', 'gapCheck'], ['zeroCast', 'zeroCheck'], ['midCheck', 'midOut'], ['gapCheck', 'gapOut'], ['zeroCheck', 'zeroOut']],
  },
  editPermissions: {
    summary: 'Read だけでは Write の桁が足りません。Read と Write がそろえば True です。Execute が加わっても、必要な 2 つはそろったままなので True です。',
    rows: [
      [{ id: 'one', label: 'Read', detail: '001', tone: 'value' }, { id: 'two', label: 'Read, Write', detail: '011', tone: 'value' }, { id: 'three', label: '3 つすべて', detail: '111', tone: 'value' }],
      [{ id: 'oneNeed', label: '必要な桁', detail: '右の 2 桁' }, { id: 'twoNeed', label: '必要な桁', detail: '右の 2 桁' }, { id: 'threeNeed', label: '必要な桁', detail: '右の 2 桁' }],
      [{ id: 'oneBits', label: 'その 2 桁', detail: '01' }, { id: 'twoBits', label: 'その 2 桁', detail: '11' }, { id: 'threeBits', label: 'その 2 桁', detail: '11' }],
      [{ id: 'oneOut', label: 'CanEdit', detail: 'False', tone: 'warning' }, { id: 'twoOut', label: 'CanEdit', detail: 'True', tone: 'success' }, { id: 'threeOut', label: 'CanEdit', detail: 'True', tone: 'success' }],
    ],
    edges: [['one', 'oneNeed'], ['two', 'twoNeed'], ['three', 'threeNeed'], ['oneNeed', 'oneBits'], ['twoNeed', 'twoBits'], ['threeNeed', 'threeBits'], ['oneBits', 'oneOut'], ['twoBits', 'twoOut'], ['threeBits', 'threeOut']],
  },
  styleSteps: {
    summary: '太字は 001、斜体は 010、下線は 100 です。追加は桁を 1 に、外す操作は桁を 0 にします。もう 1 の桁への追加や、もう 0 の桁を外す操作では、何も変わりません。',
    rows: [
      [{ id: 'start', label: '最初', detail: '000' }],
      [{ id: 'add', label: '太字と下線を追加', detail: '101', tone: 'value' }],
      [{ id: 'italic', label: '斜体を追加', detail: '111', tone: 'value' }],
      [{ id: 'again', label: '斜体をもう一度追加', detail: '111 のまま' }],
      [{ id: 'remove', label: '斜体を外す', detail: '101', tone: 'value' }],
      [{ id: 'removeAgain', label: '斜体をもう一度外す', detail: '101 のまま' }],
      [{ id: 'end', label: '太字と斜体を外す', detail: '100 → Underline', tone: 'success' }],
    ],
    edges: [['start', 'add'], ['add', 'italic'], ['italic', 'again'], ['again', 'remove'], ['remove', 'removeAgain'], ['removeAgain', 'end']],
  },
  compareNull: {
    summary: 'score >= 60 が False という結果だけでは、60 点未満と未受験を区別できません。40 点でも null でも False だからです。score.Value で点数を読むときは、先に null かどうかを調べます。',
    rows: [
      [{ id: 'high', label: 'score', detail: '75', tone: 'value' }, { id: 'low', label: 'score', detail: '40', tone: 'value' }, { id: 'none', label: 'score', detail: 'null' }],
      [{ id: 'highOver', label: 'score >= 60', detail: 'True' }, { id: 'lowOver', label: 'score >= 60', detail: 'False' }, { id: 'noneOver', label: 'score >= 60', detail: 'False', tone: 'warning' }],
      [{ id: 'highUnder', label: 'score < 60', detail: 'False' }, { id: 'lowUnder', label: 'score < 60', detail: 'True' }, { id: 'noneUnder', label: 'score < 60', detail: 'False', tone: 'warning' }],
      [{ id: 'highOut', label: 'わかること', detail: '60 点以上', tone: 'success' }, { id: 'lowOut', label: 'わかること', detail: '60 点未満', tone: 'success' }, { id: 'noneOut', label: '両方とも False', detail: '点数がない', tone: 'warning' }],
    ],
    edges: [['high', 'highOver'], ['low', 'lowOver'], ['none', 'noneOver'], ['highOver', 'highUnder'], ['lowOver', 'lowUnder'], ['noneOver', 'noneUnder'], ['highUnder', 'highOut'], ['lowUnder', 'lowOut'], ['noneUnder', 'noneOut']],
  },
  judgeStates: {
    summary: 'score.Value を読む前に、値があるかを調べます。値がない人は、ここで未受験と決まります。0 点の人には値があるので、60 点と比べて不合格になります。',
    rows: [
      [{ id: 'pass', label: 'score', detail: '85', tone: 'value' }, { id: 'none', label: 'score', detail: 'null' }, { id: 'zero', label: 'score', detail: '0', tone: 'value' }],
      [{ id: 'passHas', label: 'HasValue', detail: 'True' }, { id: 'noneHas', label: 'HasValue', detail: 'False' }, { id: 'zeroHas', label: 'HasValue', detail: 'True' }],
      [{ id: 'passCheck', label: '60 以上か', detail: 'はい' }, { id: 'noneCheck', label: '点数を読まない', detail: 'ここで決まる' }, { id: 'zeroCheck', label: '60 以上か', detail: 'いいえ' }],
      [{ id: 'passOut', label: '結果', detail: '合格', tone: 'success' }, { id: 'noneOut', label: '結果', detail: '未受験', tone: 'success' }, { id: 'zeroOut', label: '結果', detail: '不合格', tone: 'success' }],
    ],
    edges: [['pass', 'passHas'], ['none', 'noneHas'], ['zero', 'zeroHas'], ['passHas', 'passCheck'], ['noneHas', 'noneCheck'], ['zeroHas', 'zeroCheck'], ['passCheck', 'passOut'], ['noneCheck', 'noneOut'], ['zeroCheck', 'zeroOut']],
  },
  cityChain: {
    summary: '人や住所が null なら、その先をたどらず不明になります。都市が空の文字列の人は、null ではないので、空の文字列がそのまま返ります。',
    rows: [
      [{ id: 'noPerson', label: '2 人目', detail: '人が null' }, { id: 'noAddress', label: '3 人目', detail: '住所が null' }, { id: 'empty', label: '5 人目', detail: '都市が ""' }],
      [{ id: 'stopPerson', label: '人を調べる', detail: 'ここで止まる' }, { id: 'readPerson', label: '人を調べる', detail: '先へ進む' }, { id: 'readPerson2', label: '人を調べる', detail: '先へ進む' }],
      [{ id: 'skip', label: '住所は見ない', detail: '結果は null' }, { id: 'stopAddress', label: '住所を調べる', detail: 'ここで止まる' }, { id: 'readAddress', label: '住所を調べる', detail: '都市を読む' }],
      [{ id: 'fallback1', label: '??', detail: '右側を選ぶ' }, { id: 'fallback2', label: '??', detail: '右側を選ぶ' }, { id: 'keep', label: '??', detail: '左側を使う' }],
      [{ id: 'out1', label: '返す文字列', detail: '不明', tone: 'success' }, { id: 'out2', label: '返す文字列', detail: '不明', tone: 'success' }, { id: 'out3', label: '返す文字列', detail: '空のまま', tone: 'success' }],
    ],
    edges: [['noPerson', 'stopPerson'], ['noAddress', 'readPerson'], ['empty', 'readPerson2'], ['stopPerson', 'skip'], ['readPerson', 'stopAddress'], ['readPerson2', 'readAddress'], ['skip', 'fallback1'], ['stopAddress', 'fallback2'], ['readAddress', 'keep'], ['fallback1', 'out1'], ['fallback2', 'out2'], ['keep', 'out3']],
  },
  longestWord: {
    summary: '先頭の map を仮の答えにし、もっと長い treasure が来たときだけ入れ替えます。最後に、語と文字数を 1 組にして返します。',
    rows: [
      [{ id: 'start', label: '仮の答え', detail: 'map（3 文字）' }],
      [{ id: 'first', label: 'map と比べる', detail: '3 > 3 → False' }],
      [{ id: 'second', label: 'treasure と比べる', detail: '8 > 3 → True。入れ替える', tone: 'value' }],
      [{ id: 'third', label: 'key と比べる', detail: '3 > 8 → False' }],
      [{ id: 'word', label: 'Word', detail: 'treasure' }, { id: 'length', label: 'Length', detail: '8' }],
      [{ id: 'return', label: '返す 1 組', detail: '(treasure, 8)', tone: 'success' }],
    ],
    edges: [['start', 'first'], ['first', 'second'], ['second', 'third'], ['third', 'word'], ['third', 'length'], ['word', 'return'], ['length', 'return']],
  },
  sortPair: {
    summary: '8 と 3 は左のほうが大きいので、右辺に (3, 8) をそろえてから入れ替えます。2 と 9 は、もう順番どおりなので入れ替えません。',
    rows: [
      [{ id: 'swapIn', label: 'a と b', detail: '8 ／ 3' }, { id: 'keepIn', label: 'a と b', detail: '2 ／ 9' }],
      [{ id: 'swapCheck', label: 'a > b', detail: 'True' }, { id: 'keepCheck', label: 'a > b', detail: 'False' }],
      [{ id: 'swap', label: '右辺を先にそろえる', detail: '(3, 8)', tone: 'value' }, { id: 'keep', label: '入れ替えない', detail: '2 ／ 9 のまま' }],
      [{ id: 'swapOut', label: '返す組', detail: '(3, 8)', tone: 'success' }, { id: 'keepOut', label: '返す組', detail: '(2, 9)', tone: 'success' }],
    ],
    edges: [['swapIn', 'swapCheck'], ['keepIn', 'keepCheck'], ['swapCheck', 'swap'], ['keepCheck', 'keep'], ['swap', 'swapOut'], ['keep', 'keepOut']],
  },
  rotation: {
    summary: '右辺に「今の 2 番目・3 番目・1 番目」を先にそろえてから、3 つの変数へ入れます。3 回くり返すと、最初の並びに戻ります。',
    rows: [
      [{ id: 'a0', label: 'first', detail: 'りんご' }, { id: 'b0', label: 'second', detail: 'みかん' }, { id: 'c0', label: 'third', detail: 'ぶどう' }],
      [{ id: 'right', label: '右辺を先にそろえる', detail: '(みかん, ぶどう, りんご)', tone: 'value' }],
      [{ id: 'a1', label: 'first', detail: 'みかん', tone: 'success' }, { id: 'b1', label: 'second', detail: 'ぶどう', tone: 'success' }, { id: 'c1', label: 'third', detail: 'りんご', tone: 'success' }],
      [{ id: 'next', label: 'もう 2 回くり返す', detail: '最初の並びに戻る' }],
    ],
    edges: [['a0', 'right'], ['b0', 'right'], ['c0', 'right'], ['right', 'a1'], ['right', 'b1'], ['right', 'c1'], ['a1', 'next'], ['b1', 'next'], ['c1', 'next']],
  },
  sameCards: {
    summary: 'ハートの 3 を探すと、絵柄と数の両方が同じ札だけを数えるので 2 枚です。絵柄だけ、数だけが同じ札は数えません。',
    rows: [
      [{ id: 'target', label: '探す札', detail: 'ハート ／ 3' }],
      [{ id: 'one', label: 'ハート ／ 3', detail: '両方同じ → 1 枚', tone: 'value' }],
      [{ id: 'two', label: 'ハート ／ 5', detail: '数が違う → 1 枚のまま' }],
      [{ id: 'three', label: 'スペード ／ 3', detail: '絵柄が違う → 1 枚のまま' }],
      [{ id: 'four', label: 'ハート ／ 3', detail: '両方同じ → 2 枚', tone: 'value' }],
      [{ id: 'out', label: '表示', detail: 'ハートの 3: 2 枚', tone: 'success' }],
    ],
    edges: [['target', 'one'], ['one', 'two'], ['two', 'three'], ['three', 'four'], ['four', 'out']],
  },
  movePoint: {
    summary: 'record struct は値型なので、Move に渡るのは start のコピーです。p を動かしても start は変わらず、動かした後の値だけが戻り値で届きます。',
    rows: [
      [{ id: 'start', label: 'start', detail: 'X = 1 ／ Y = 2', tone: 'value' }],
      [{ id: 'keep', label: '呼び出し元の start', detail: 'X = 1 ／ Y = 2' }, { id: 'copy', label: 'Move の p', detail: 'コピー: X = 1 ／ Y = 2' }],
      [{ id: 'same', label: '変更なし', detail: 'X = 1 ／ Y = 2' }, { id: 'change', label: 'X に 3、Y に 0 を足す', detail: 'X = 4 ／ Y = 2' }],
      [{ id: 'left', label: '矢印の左に表示', detail: 'X = 1 ／ Y = 2', tone: 'success' }, { id: 'right', label: '矢印の右に表示', detail: 'X = 4 ／ Y = 2', tone: 'success' }],
    ],
    edges: [['start', 'keep'], ['start', 'copy'], ['keep', 'same'], ['copy', 'change'], ['same', 'left'], ['change', 'right']],
  },
  settingsCopies: {
    summary: 'big と toggled は、どちらも元の設定から作ります。big は文字の大きさだけ、toggled は DarkMode だけが違い、元の設定は変わりません。',
    rows: [
      [{ id: 'original', label: 'original', detail: 'ja ／ 14 ／ False', tone: 'reference' }],
      [{ id: 'bigWith', label: 'FontSize だけ変える', detail: '14 + 4' }, { id: 'toggleWith', label: 'DarkMode だけ変える', detail: 'False の逆' }],
      [{ id: 'big', label: 'big', detail: 'ja ／ 18 ／ False', tone: 'reference' }, { id: 'toggled', label: 'toggled', detail: 'ja ／ 14 ／ True', tone: 'reference' }],
      [{ id: 'after', label: '作った後の original', detail: 'ja ／ 14 ／ False のまま', tone: 'success' }],
    ],
    edges: [['original', 'bigWith'], ['original', 'toggleWith'], ['bigWith', 'big'], ['toggleWith', 'toggled'], ['big', 'after'], ['toggled', 'after']],
  },
  labelOrder: {
    summary: '整数の 0 は 0 の行で、文字列の "0" は string の行で決まります。見た目が同じ 0 でも、種類が違えば別の行へ進みます。',
    rows: [
      [{ id: 'zero', label: '値', detail: '整数の 0' }, { id: 'minus', label: '値', detail: '整数の -3' }, { id: 'text', label: '値', detail: '文字列 "0"' }],
      [{ id: 'zeroNull', label: 'null か', detail: 'いいえ' }, { id: 'minusNull', label: 'null か', detail: 'いいえ' }, { id: 'textNull', label: 'null か', detail: 'いいえ' }],
      [{ id: 'zeroHit', label: '整数の 0 か', detail: 'はい' }, { id: 'minusZero', label: '整数の 0 か', detail: 'いいえ' }, { id: 'textZero', label: '整数の 0 か', detail: 'いいえ' }],
      [{ id: 'zeroOut', label: '結果', detail: 'ゼロ', tone: 'success' }, { id: 'minusInt', label: 'int n の行', detail: 'n = -3' }, { id: 'textInt', label: 'int n の行', detail: '合わない' }],
      [{ id: 'stop', label: '後ろの行', detail: '調べない' }, { id: 'minusOut', label: '結果', detail: '整数 -3', tone: 'success' }, { id: 'textOut', label: 'string s の行', detail: '文字 1 個', tone: 'success' }],
    ],
    edges: [['zero', 'zeroNull'], ['minus', 'minusNull'], ['text', 'textNull'], ['zeroNull', 'zeroHit'], ['minusNull', 'minusZero'], ['textNull', 'textZero'], ['zeroHit', 'zeroOut'], ['minusZero', 'minusInt'], ['textZero', 'textInt'], ['zeroOut', 'stop'], ['minusInt', 'minusOut'], ['textInt', 'textOut']],
  },
  feelBoundaries: {
    summary: '19 は 20 未満の行で止まります。20 はその行を通り過ぎて 30 未満の行へ、30 はさらに通り過ぎて最後の行へ進みます。',
    rows: [
      [{ id: 't19', label: 't', detail: '19' }, { id: 't20', label: 't', detail: '20' }, { id: 't30', label: 't', detail: '30' }],
      [{ id: 'a19', label: '< 20', detail: '合う' }, { id: 'a20', label: '< 20', detail: '合わない' }, { id: 'a30', label: '< 20', detail: '合わない' }],
      [{ id: 'b19', label: '結果', detail: '涼しい', tone: 'success' }, { id: 'b20', label: '< 30', detail: '合う' }, { id: 'b30', label: '< 30', detail: '合わない' }],
      [{ id: 'c19', label: '後ろの行', detail: '調べない' }, { id: 'c20', label: '結果', detail: '快適', tone: 'success' }, { id: 'c30', label: '_ の結果', detail: '暑い', tone: 'success' }],
    ],
    edges: [['t19', 'a19'], ['t20', 'a20'], ['t30', 'a30'], ['a19', 'b19'], ['a20', 'b20'], ['a30', 'b30'], ['b19', 'c19'], ['b20', 'c20'], ['b30', 'c30']],
  },
  ticketOrder: {
    summary: '5 歳の学生は年齢の行で、70 歳の学生は学生の行で決まります。学生ではない 80 歳は、65 歳以上の行まで進みます。',
    rows: [
      [{ id: 'child', label: '5 歳', detail: '学生' }, { id: 'student', label: '70 歳', detail: '学生' }, { id: 'senior', label: '80 歳', detail: '学生ではない' }],
      [{ id: 'childAge', label: '6 歳未満か', detail: 'はい' }, { id: 'studentAge', label: '6 歳未満か', detail: 'いいえ' }, { id: 'seniorAge', label: '6 歳未満か', detail: 'いいえ' }],
      [{ id: 'childOut', label: '結果', detail: '0 円', tone: 'success' }, { id: 'studentCheck', label: '学生か', detail: 'はい' }, { id: 'seniorStudent', label: '学生か', detail: 'いいえ' }],
      [{ id: 'childStop', label: '500 円の行', detail: '使わない' }, { id: 'studentOut', label: '結果', detail: '500 円', tone: 'success' }, { id: 'seniorCheck', label: '65 歳以上か', detail: 'はい' }],
      [{ id: 'childEnd', label: '700 円の行', detail: '使わない' }, { id: 'studentStop', label: '700 円の行', detail: '使わない' }, { id: 'seniorOut', label: '結果', detail: '700 円', tone: 'success' }],
    ],
    edges: [['child', 'childAge'], ['student', 'studentAge'], ['senior', 'seniorAge'], ['childAge', 'childOut'], ['studentAge', 'studentCheck'], ['seniorAge', 'seniorStudent'], ['childOut', 'childStop'], ['studentCheck', 'studentOut'], ['seniorStudent', 'seniorCheck'], ['childStop', 'childEnd'], ['studentOut', 'studentStop'], ['seniorCheck', 'seniorOut']],
  },
  commandShapes: {
    summary: 'add の後ろがちょうど 1 個なら 1 つ目の行で決まります。0 個や 2 個なら次の行へ進み、残りを items にまとめて数えます。',
    rows: [
      [{ id: 'zero', label: '["add"]', detail: '後ろは 0 個' }, { id: 'one', label: '["add", "milk"]', detail: '後ろは 1 個' }, { id: 'two', label: '["add", "bread", "butter"]', detail: '後ろは 2 個' }],
      [{ id: 'zeroExact', label: 'ちょうど 1 個の行', detail: '合わない' }, { id: 'oneExact', label: 'ちょうど 1 個の行', detail: 'item = "milk"', tone: 'value' }, { id: 'twoExact', label: 'ちょうど 1 個の行', detail: '合わない' }],
      [{ id: 'zeroRest', label: '残り全部の行', detail: 'items は空', tone: 'value' }, { id: 'oneOut', label: '結果', detail: '追加: milk', tone: 'success' }, { id: 'twoRest', label: '残り全部の行', detail: 'items は 2 個', tone: 'value' }],
      [{ id: 'zeroOut', label: '結果', detail: 'まとめて追加: 0 個', tone: 'success' }, { id: 'oneStop', label: '後ろの行', detail: '調べない' }, { id: 'twoOut', label: '結果', detail: 'まとめて追加: 2 個', tone: 'success' }],
    ],
    edges: [['zero', 'zeroExact'], ['one', 'oneExact'], ['two', 'twoExact'], ['zeroExact', 'zeroRest'], ['oneExact', 'oneOut'], ['twoExact', 'twoRest'], ['zeroRest', 'zeroOut'], ['oneOut', 'oneStop'], ['twoRest', 'twoOut']],
  },
  parcelChoices: {
    summary: '重さと割れ物かどうかの組み合わせは 4 通りです。両方に当てはまる荷物の行を、重さだけを調べる行より上に置きます。',
    rows: [
      [{ id: 'both', label: '10 kg 以上の割れ物', detail: '両方の条件に合う' }, { id: 'heavy', label: '10 kg 以上', detail: '割れ物ではない' }],
      [{ id: 'bothOut', label: '1 行目で決まる', detail: '2 人で運ぶ', tone: 'success' }, { id: 'heavyOut', label: '2 行目で決まる', detail: '台車で運ぶ', tone: 'success' }],
      [{ id: 'fragile', label: '10 kg 未満の割れ物', detail: '重さの条件に合わない' }, { id: 'plain', label: '10 kg 未満', detail: '割れ物ではない' }],
      [{ id: 'fragileOut', label: '3 行目で決まる', detail: '両手で運ぶ', tone: 'success' }, { id: 'plainOut', label: '最後の行で決まる', detail: 'そのまま運ぶ', tone: 'success' }],
    ],
    edges: [['both', 'bothOut'], ['heavy', 'heavyOut'], ['fragile', 'fragileOut'], ['plain', 'plainOut']],
  },
  seatFields: {
    summary: '席が等しいのは、列と番号の両方が同じときだけです。どちらか片方しか比べないと、B1 や A2 まで A1 と同じ席になってしまいます。',
    rows: [
      [{ id: 'same', label: 'A1 と A1', detail: '別々に new した席' }, { id: 'row', label: 'A1 と B1', detail: '列だけ違う' }, { id: 'number', label: 'A1 と A2', detail: '番号だけ違う' }],
      [{ id: 'sameRow', label: '列', detail: '同じ' }, { id: 'rowRow', label: '列', detail: '違う', tone: 'warning' }, { id: 'numberRow', label: '列', detail: '同じ' }],
      [{ id: 'sameNumber', label: '番号', detail: '同じ' }, { id: 'rowStop', label: '番号', detail: '調べなくてよい' }, { id: 'numberNumber', label: '番号', detail: '違う', tone: 'warning' }],
      [{ id: 'sameOut', label: 'Equals', detail: 'True', tone: 'success' }, { id: 'rowOut', label: 'Equals', detail: 'False', tone: 'success' }, { id: 'numberOut', label: 'Equals', detail: 'False', tone: 'success' }],
    ],
    edges: [['same', 'sameRow'], ['row', 'rowRow'], ['number', 'numberRow'], ['sameRow', 'sameNumber'], ['rowRow', 'rowStop'], ['numberRow', 'numberNumber'], ['sameNumber', 'sameOut'], ['rowStop', 'rowOut'], ['numberNumber', 'numberOut']],
  },
  durationCarry: {
    summary: '2 分 50 秒と 1 分 25 秒を足すと、秒は 75 になります。60 秒ぶんを 1 分へ移すので、答えは 4 分 15 秒です。',
    rows: [
      [{ id: 'minutes', label: '分を足す', detail: '2 + 1 → 3' }, { id: 'seconds', label: '秒を足す', detail: '50 + 25 → 75' }],
      [{ id: 'keep', label: '分の合計', detail: '3' }, { id: 'carry', label: '繰り上げる分', detail: '75 / 60 → 1' }, { id: 'rest', label: '残りの秒', detail: '75 % 60 → 15' }],
      [{ id: 'sum', label: '分に足す', detail: '3 + 1 → 4' }, { id: 'left', label: '秒', detail: '15' }],
      [{ id: 'out', label: '新しい Duration', detail: '4 分 15 秒', tone: 'success' }],
    ],
    edges: [['minutes', 'keep'], ['seconds', 'carry'], ['seconds', 'rest'], ['keep', 'sum'], ['carry', 'sum'], ['rest', 'left'], ['sum', 'out'], ['left', 'out']],
  },
  nullSides: {
    summary: '左側が null なら、右側も null かどうかで答えが決まります。左側が null でないときだけ Equals を呼ぶので、例外は起きません。',
    rows: [
      [{ id: 'both', label: 'none == null', detail: '両方とも null' }, { id: 'left', label: 'null == a', detail: '左側が null' }, { id: 'right', label: 'a == null', detail: '右側が null' }],
      [{ id: 'bothLeft', label: 'left is null', detail: 'True' }, { id: 'leftLeft', label: 'left is null', detail: 'True' }, { id: 'rightLeft', label: 'left is null', detail: 'False' }],
      [{ id: 'bothRight', label: 'right is null', detail: 'True' }, { id: 'leftRight', label: 'right is null', detail: 'False' }, { id: 'rightEquals', label: 'left.Equals', detail: '右側が null → False' }],
      [{ id: 'bothOut', label: '結果', detail: 'True', tone: 'success' }, { id: 'leftOut', label: '結果', detail: 'False', tone: 'success' }, { id: 'rightOut', label: '結果', detail: 'False', tone: 'success' }],
    ],
    edges: [['both', 'bothLeft'], ['left', 'leftLeft'], ['right', 'rightLeft'], ['bothLeft', 'bothRight'], ['leftLeft', 'leftRight'], ['rightLeft', 'rightEquals'], ['bothRight', 'bothOut'], ['leftRight', 'leftOut'], ['rightEquals', 'rightOut']],
  },
  gridIndex: {
    summary: '幅 3、高さ 2 の盤を、上の行から 1 列に並べます。下の行は 3 番から始まるので、grid[1, 1] は 1 × 3 + 1 で 4 番です。',
    rows: [
      [{ id: 'a', label: '[0, 0]', detail: '0 番' }, { id: 'b', label: '[1, 0]', detail: '1 番' }, { id: 'c', label: '[2, 0]', detail: '2 番' }],
      [{ id: 'd', label: '[0, 1]', detail: '3 番' }, { id: 'e', label: '[1, 1]', detail: '4 番', tone: 'value' }, { id: 'f', label: '[2, 1]', detail: '5 番' }],
      [{ id: 'formula', label: 'y × 幅 + x', detail: '1 × 3 + 1 → 4' }],
      [{ id: 'cell', label: '読み書きする場所', detail: '_cells[4]', tone: 'success' }],
    ],
    edges: [['e', 'formula'], ['formula', 'cell']],
  },
} satisfies Record<string, ConceptDiagram>;
