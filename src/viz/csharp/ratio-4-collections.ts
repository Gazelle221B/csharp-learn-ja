import type { ConceptDiagram, DiagramNode } from '../reference/concept-diagram';

function trace(summary: string, steps: [label: string, detail: string, tone?: DiagramNode['tone']][]): ConceptDiagram {
  const rows = steps.map(([label, detail, tone], index) => [{ id: String(index), label, detail, tone }]);
  const edges: [string, string][] = rows.slice(1).map(([node], index) => [String(index), node.id]);
  return { summary, rows, edges };
}

export const collectionDiagrams = {
  sameInput: {
    summary: '同じ入力でも、集め方を変えると後から答えられる質問が変わります。',
    rows: [
      [{ id: 'input', label: '先ほどの 6 語', detail: 'red, blue, red, green, blue, red' }],
      [{ id: 'position', label: '順番を残す', detail: 'List', tone: 'value' },
       { id: 'unique', label: '種類を残す', detail: 'HashSet', tone: 'reference' },
       { id: 'count', label: '回数を残す', detail: 'Dictionary', tone: 'stack' }],
      [{ id: 'second', label: '2 番目は？', detail: '添字は 1', tone: 'value' },
       { id: 'kinds', label: '何種類？', detail: '重なりは除く', tone: 'reference' },
       { id: 'red', label: 'red は何回？', detail: 'キーは red', tone: 'stack' }],
      [{ id: 'blue', label: 'blue', tone: 'value' },
       { id: 'three', label: '3 種類', tone: 'reference' },
       { id: 'times', label: '3 回', tone: 'stack' }],
    ],
    edges: [['input', 'position'], ['input', 'unique'], ['input', 'count'], ['position', 'second'], ['unique', 'kinds'], ['count', 'red'], ['second', 'blue'], ['kinds', 'three'], ['red', 'times']],
  },
  listEdit: {
    summary: 'todo にメール返信を差し込むと後ろの項目がずれ、買い物と先頭の洗濯を消すと掃除の添字が 1 に変わります。',
    rows: [
      [{ id: 'empty', label: '作った直後の todo', detail: 'Count = 0', tone: 'value' }],
      [{ id: 'add', label: 'Add で洗濯・買い物・掃除を順に足す', detail: 'Count = 3' }],
      [{ id: 'wash', label: '[0]', detail: '洗濯' }, { id: 'shop', label: '[1]', detail: '買い物' }, { id: 'clean', label: '[2]', detail: '掃除' }],
      [{ id: 'insert', label: 'Insert(1, …) の後', detail: 'メール返信が [1] に入る' }],
      [{ id: 'wash2', label: '[0]', detail: '洗濯' }, { id: 'mail2', label: '[1]', detail: 'メール返信', tone: 'value' }, { id: 'shop2', label: '[2]', detail: '買い物' }, { id: 'clean2', label: '[3]', detail: '掃除' }],
      [{ id: 'remove', label: 'Remove で「買い物」を探して消す', detail: '洗濯・メール返信・掃除' }],
      [{ id: 'removeAt', label: 'RemoveAt(0) で先頭の「洗濯」を消す', detail: '後ろが 1 つずつ前へ' }],
      [{ id: 'mail', label: '[0]', detail: 'メール返信' }, { id: 'last', label: '[1]', detail: '掃除', tone: 'value' }],
      [{ id: 'write', label: 'todo[0] に代入', detail: 'メール返信(済)' }, { id: 'find', label: '掃除の位置を調べた結果', detail: 'IndexOf → 1', tone: 'success' }],
    ],
    edges: [['empty', 'add'], ['add', 'wash'], ['add', 'shop'], ['add', 'clean'], ['wash', 'insert'], ['shop', 'insert'], ['clean', 'insert'], ['insert', 'wash2'], ['insert', 'mail2'], ['insert', 'shop2'], ['insert', 'clean2'], ['wash2', 'remove'], ['mail2', 'remove'], ['shop2', 'remove'], ['clean2', 'remove'], ['remove', 'removeAt'], ['removeAt', 'mail'], ['removeAt', 'last'], ['mail', 'write'], ['last', 'find']],
  },
  listOrder: trace('numbers を Sort で小さい順にしたあと、同じリストを Reverse で逆向きにします。', [
    ['numbers を作る', '[5, 2, 8, 1]'],
    ['Sort の後', '[1, 2, 5, 8]', 'value'],
    ['最初の表示', '1 2 5 8', 'success'],
    ['Reverse の後', '[8, 5, 2, 1]', 'value'],
    ['次の表示', '8 5 2 1', 'success'],
  ]),
  stockChange: {
    summary: '在庫の例ではりんごに 5 を足す間は種類数が 3 のままで、ぶどうの組を取り除いたときに 2 になります。',
    rows: [
      [{ id: 'empty', label: 'stock を作る', detail: '種類 0' }],
      [{ id: 'adds', label: '商品名をキーに 3 組登録' }],
      [{ id: 'apple', label: 'りんご', detail: '10' }, { id: 'orange', label: 'みかん', detail: '4' }, { id: 'grape', label: 'ぶどう', detail: '7' }],
      [{ id: 'plus', label: 'りんごの在庫に 5 を足す', detail: '10 → 15', tone: 'value' }, { id: 'keepOrange', label: 'みかん', detail: '4' }, { id: 'hasGrape', label: 'ぶどうがあるか調べる', detail: 'True' }],
      [{ id: 'keepApple', label: '残る組', detail: 'りんご → 15' }, { id: 'newOrange', label: '残る組', detail: 'みかん → 4' }, { id: 'removeGrape', label: 'ぶどうの組を除く', tone: 'warning' }],
      [{ id: 'after', label: '削除後の種類を表示', detail: 'Count = 2', tone: 'success' }],
    ],
    edges: [['empty', 'adds'], ['adds', 'apple'], ['adds', 'orange'], ['adds', 'grape'], ['apple', 'plus'], ['orange', 'keepOrange'], ['grape', 'hasGrape'], ['plus', 'keepApple'], ['keepOrange', 'newOrange'], ['hasGrape', 'removeGrape'], ['keepApple', 'after'], ['newOrange', 'after']],
  },
  stockLookup: {
    summary: 'TryGetValue は商品が見つかったかと個数を別々に渡すので、ももでは未登録の案内、みかんでは在庫 4 の表示へ進みます。',
    rows: [
      [{ id: 'stock', label: '在庫を引く stock', detail: 'りんご・みかん・ぶどう' }],
      [{ id: 'peachKey', label: '最初に探すキー', detail: 'もも' }, { id: 'orangeKey', label: '次に探すキー', detail: 'みかん' }],
      [{ id: 'peachCall', label: 'TryGetValue', detail: 'ももの組がない' }, { id: 'orangeCall', label: 'TryGetValue', detail: 'みかんの組がある' }],
      [{ id: 'peachReturn', label: '返る真偽と out の値', detail: 'false ／ peach = 0', tone: 'warning' }, { id: 'orangeReturn', label: '返る真偽と out の値', detail: 'true ／ orange = 4', tone: 'value' }],
      [{ id: 'fail', label: 'else の枝へ', detail: 'peach は使わない' }, { id: 'pass', label: 'if の枝へ', detail: 'orange を読む' }],
      [{ id: 'notice', label: '案内を表示', detail: 'もも は登録されていません' }, { id: 'qty', label: '個数を表示', detail: 'みかんの在庫: 4', tone: 'success' }],
    ],
    edges: [['stock', 'peachKey'], ['stock', 'orangeKey'], ['peachKey', 'peachCall'], ['orangeKey', 'orangeCall'], ['peachCall', 'peachReturn'], ['orangeCall', 'orangeReturn'], ['peachReturn', 'fail'], ['orangeReturn', 'pass'], ['fail', 'notice'], ['pass', 'qty']],
  },
  stockPairs: {
    summary: 'ぶどうを削除したあとの stock を回ると、item.Key と item.Value は同じ組から取り出され、りんごと 15、みかんと 4 がそれぞれ 1 行になります。',
    rows: [
      [{ id: 'loop', label: 'foreach が stock の組を 1 つずつ渡す', detail: '2 組 ／ どちらが先かは決めない' }],
      [{ id: 'apple', label: 'りんごの組を受け取った回', detail: 'item = りんごと 15' }, { id: 'orange', label: 'みかんの組を受け取った回', detail: 'item = みかんと 4' }],
      [{ id: 'appleKey', label: 'item.Key', detail: 'りんご', tone: 'reference' }, { id: 'appleValue', label: 'item.Value', detail: '15', tone: 'value' }, { id: 'orangeKey', label: 'item.Key', detail: 'みかん', tone: 'reference' }, { id: 'orangeValue', label: 'item.Value', detail: '4', tone: 'value' }],
      [{ id: 'appleLine', label: 'その回の表示', detail: 'りんご: 15', tone: 'success' }, { id: 'orangeLine', label: 'その回の表示', detail: 'みかん: 4', tone: 'success' }],
    ],
    edges: [['loop', 'apple'], ['loop', 'orange'], ['apple', 'appleKey'], ['apple', 'appleValue'], ['orange', 'orangeKey'], ['orange', 'orangeValue'], ['appleKey', 'appleLine'], ['appleValue', 'appleLine'], ['orangeKey', 'orangeLine'], ['orangeValue', 'orangeLine']],
  },
  wordCount: trace('words を 1 個ずつ読むと、初登場の単語は 1 で登録され、再登場の単語だけが増えて red 3・blue 2・green 1 になります。', [
    ['読み始める前', 'counts は空'],
    ['1 回目: red', '未登録 → red = 1', 'value'],
    ['2 回目: blue', '未登録 → blue = 1', 'value'],
    ['3 回目: red', 'current = 1 → red = 2'],
    ['4 回目: green', '未登録 → green = 1', 'value'],
    ['5 回目: blue', 'current = 1 → blue = 2'],
    ['6 回目: red', 'current = 2 → red = 3'],
    ['キーを指定して表示', 'red: 3 ／ blue: 2 ／ green: 1', 'success'],
  ]),
  tagAdd: trace('同じ c# をもう一度 Add すると false が返って件数が増えず、dotnet が含まれるかを調べても中身は変わりません。', [
    ['tags を作る', '空'],
    ['Add("c#")', 'True ／ {c#}', 'value'],
    ['Add("dotnet")', 'True ／ {c#, dotnet}', 'value'],
    ['もう一度 Add("c#")', 'False ／ {c#, dotnet}', 'warning'],
    ['Count を読む', '件数: 2'],
    ['Contains("dotnet")', 'True ／ {c#, dotnet}', 'success'],
  ]),
  setOperations: {
    summary: 'a をコピーして作った別々の集まりで、UnionWith は b にしかない 5 を足し、IntersectWith は両方にある 3 と 4 を残します。',
    rows: [
      [{ id: 'a', label: 'a', detail: '{1, 2, 3, 4}', tone: 'value' }],
      [{ id: 'both', label: 'a をコピーした both', detail: '{1, 2, 3, 4}' }, { id: 'b', label: '照らし合わせる b', detail: '{3, 4, 5}', tone: 'reference' }, { id: 'common', label: 'a をコピーした common', detail: '{1, 2, 3, 4}' }],
      [{ id: 'union', label: 'UnionWith(b)', detail: '5 を足す' }, { id: 'intersection', label: 'IntersectWith(b)', detail: '1 と 2 を外す' }],
      [{ id: 'unionEnd', label: 'both の中身', detail: '{1, 2, 3, 4, 5}', tone: 'success' }, { id: 'interEnd', label: 'common の中身', detail: '{3, 4}', tone: 'success' }],
      [{ id: 'unionCount', label: '和集合の件数', detail: '5' }, { id: 'commonCount', label: '共通部分の件数', detail: '2' }],
    ],
    edges: [['a', 'both'], ['a', 'common'], ['both', 'union'], ['b', 'union'], ['b', 'intersection'], ['common', 'intersection'], ['union', 'unionEnd'], ['intersection', 'interEnd'], ['unionEnd', 'unionCount'], ['interEnd', 'commonCount']],
  },
  uniqueValues: {
    summary: 'data の 6 個を値ごとにまとめると、3 は 3 回、1 は 2 回、2 は 1 回現れ、unique は 3 個になります。',
    rows: [
      [{ id: 'data', label: 'data の並び', detail: '[3, 1, 3, 2, 1, 3]' }],
      [{ id: 'three', label: '値が 3', detail: '[0] [2] [5]' }, { id: 'one', label: '値が 1', detail: '[1] [4]' }, { id: 'two', label: '値が 2', detail: '[3]' }],
      [{ id: 'threeOut', label: '1 個だけ受け取る', detail: '3', tone: 'value' }, { id: 'oneOut', label: '1 個だけ受け取る', detail: '1', tone: 'value' }, { id: 'twoOut', label: '1 個受け取る', detail: '2', tone: 'value' }],
      [{ id: 'set', label: 'unique に入る 3 種類', detail: '{1, 2, 3} ／ Count = 3', tone: 'success' }],
    ],
    edges: [['data', 'three'], ['data', 'one'], ['data', 'two'], ['three', 'threeOut'], ['one', 'oneOut'], ['two', 'twoOut'], ['threeOut', 'set'], ['oneOut', 'set'], ['twoOut', 'set']],
  },
  removeOrder: {
    summary: 'キューとスタックは 3 個ずつ入れても取り出す側が違い、Peek で減らさずに見た Aさん と 3 がそれぞれ最初に出ます。',
    rows: [
      [{ id: 'queue', label: 'Queue: 入れた順', detail: 'Aさん → Bさん → Cさん' }, { id: 'stack', label: 'Stack: 積んだ順', detail: '1 → 2 → 3' }],
      [{ id: 'qStore', label: '先頭から奥へ', detail: '【Aさん】 Bさん Cさん' }, { id: 'sStore', label: '上から下へ', detail: '【3】／2／1' }],
      [{ id: 'qPeek', label: 'Peek で Aさん を見る', detail: '残り 3 人', tone: 'value' }, { id: 'sPeek', label: 'Peek で 3 を見る', detail: '残り 3 個', tone: 'value' }],
      [{ id: 'qFirst', label: 'Dequeue → Aさん', detail: '【Bさん】 Cさん' }, { id: 'sFirst', label: 'Pop → 3', detail: '【2】／1' }],
      [{ id: 'qSecond', label: 'Dequeue → Bさん', detail: '【Cさん】' }, { id: 'sSecond', label: 'Pop → 2', detail: '【1】' }],
      [{ id: 'qEnd', label: 'Count を読む', detail: '1 人', tone: 'success' }, { id: 'sEnd', label: 'Count を読む', detail: '1 個', tone: 'success' }],
    ],
    edges: [['queue', 'qStore'], ['stack', 'sStore'], ['qStore', 'qPeek'], ['sStore', 'sPeek'], ['qPeek', 'qFirst'], ['sPeek', 'sFirst'], ['qFirst', 'qSecond'], ['sFirst', 'sSecond'], ['qSecond', 'qEnd'], ['sSecond', 'sEnd']],
  },
  emptyQueue: trace('空のキューで TryDequeue が false を返すと、! で条件が true になり、取り出せなかったことが表示されます。', [
    ['empty を作る', 'Count = 0'],
    ['TryDequeue で取り出しを試す', '先頭の要素がない', 'warning'],
    ['返る真偽と out の値', 'false ／ value = 0'],
    ['if が調べる条件', '!false → true', 'value'],
    ['if の中から表示', '空なので取り出せませんでした', 'success'],
  ]),
  expressionTypes: {
    summary: 'コレクション式で配列・リスト・重複しない集まりを作ると、代入先に合わせて値が入り、3 つとも件数は 3 と表示されます。',
    rows: [
      [{ id: 'arrayIn', label: 'array に渡す', detail: '[1, 2, 3]' }, { id: 'listIn', label: 'list に渡す', detail: '[1, 2, 3]' }, { id: 'setIn', label: 'set に渡す', detail: '[1, 2, 2, 3]' }],
      [{ id: 'arrayType', label: '代入先: int[]', detail: '並びを作る' }, { id: 'listType', label: '代入先: List<int>', detail: '後で増減できる' }, { id: 'setType', label: '代入先: HashSet<int>', detail: '2 が 1 つになる' }],
      [{ id: 'arrayOut', label: '中身', detail: '[1, 2, 3]' }, { id: 'listOut', label: '中身', detail: '[1, 2, 3]' }, { id: 'setOut', label: '中身', detail: '{1, 2, 3}' }],
      [{ id: 'length', label: 'Length', detail: '3' }, { id: 'listCount', label: 'Count', detail: '3' }, { id: 'setCount', label: 'Count', detail: '3' }],
      [{ id: 'print', label: 'まとめて表示', detail: '3 3 3', tone: 'success' }],
    ],
    edges: [['arrayIn', 'arrayType'], ['listIn', 'listType'], ['setIn', 'setType'], ['arrayType', 'arrayOut'], ['listType', 'listOut'], ['setType', 'setOut'], ['arrayOut', 'length'], ['listOut', 'listCount'], ['setOut', 'setCount'], ['length', 'print'], ['listCount', 'print'], ['setCount', 'print']],
  },
  spreadArray: {
    summary: 'all の式の 0 と 99 の間に first の 3 個、99 のあとに second の 2 個が入り、全部で 7 個の値が並びます。',
    rows: [
      [{ id: 'first', label: 'first の中身', detail: '[1, 2, 3]', tone: 'value' }, { id: 'second', label: 'second の中身', detail: '[10, 20]', tone: 'reference' }],
      [{ id: 'firstSpread', label: '..first', detail: '1 → 2 → 3', tone: 'value' }, { id: 'secondSpread', label: '..second', detail: '10 → 20', tone: 'reference' }],
      [{ id: 'zero', label: '[0]', detail: '0' }, { id: 'firstSlot', label: '[1] から [3]', detail: '1, 2, 3', tone: 'value' }, { id: 'ninetyNine', label: '[4]', detail: '99' }, { id: 'secondSlot', label: '[5] から [6]', detail: '10, 20', tone: 'reference' }],
      [{ id: 'all', label: 'all を順に表示', detail: '0, 1, 2, 3, 99, 10, 20', tone: 'success' }],
    ],
    edges: [['first', 'firstSpread'], ['second', 'secondSpread'], ['firstSpread', 'firstSlot'], ['secondSpread', 'secondSlot'], ['zero', 'all'], ['firstSlot', 'all'], ['ninetyNine', 'all'], ['secondSlot', 'all']],
  },
  spreadList: {
    summary: 'basic からパンと牛乳を party へコピーし、party にだけケーキとジュースを足すので、basic は 2 件、party は 4 件です。',
    rows: [
      [{ id: 'basic', label: '元の basic', detail: 'パン・牛乳', tone: 'value' }],
      [{ id: 'keep', label: 'basic に残る', detail: 'パン・牛乳' }, { id: 'spread', label: '..basic が渡す値', detail: 'パン → 牛乳', tone: 'value' }],
      [{ id: 'basicCount', label: '元の件数', detail: 'basic.Count = 2', tone: 'success' }, { id: 'partySeed', label: '新しい party の先頭', detail: '[0] パン ／ [1] 牛乳' }, { id: 'extra', label: '式に書いた残りの値', detail: 'ケーキ・ジュース' }],
      [{ id: 'party', label: 'party の後ろに追加', detail: '[2] ケーキ ／ [3] ジュース' }],
      [{ id: 'partyCount', label: '新しい件数', detail: 'party.Count = 4', tone: 'success' }],
    ],
    edges: [['basic', 'keep'], ['basic', 'spread'], ['keep', 'basicCount'], ['spread', 'partySeed'], ['partySeed', 'party'], ['extra', 'party'], ['party', 'partyCount']],
  },
  stockArrival: {
    summary: 'りんごは 1 回目に新しく登録し、2 回目は今の 3 個に 4 個を足します。みかんは、はじめの 1 個に 5 個を足します。',
    rows: [
      [{ id: 'start', label: 'はじめの stock', detail: 'みかん 1', tone: 'value' }],
      [{ id: 'apple', label: '0 番が届く', detail: 'りんご 3 個' }, { id: 'register', label: '辞書にない', detail: '3 で登録する' }],
      [{ id: 'orange', label: '1 番が届く', detail: 'みかん 5 個' }, { id: 'addOrange', label: '辞書に 1 がある', detail: '1 + 5 → 6' }],
      [{ id: 'again', label: '2 番が届く', detail: 'りんご 4 個' }, { id: 'addApple', label: '辞書に 3 がある', detail: '3 + 4 → 7' }],
      [{ id: 'end', label: '終わりの stock', detail: 'みかん 6 ／ りんご 7', tone: 'success' }],
    ],
    edges: [['start', 'apple'], ['apple', 'register'], ['register', 'orange'], ['orange', 'addOrange'], ['addOrange', 'again'], ['again', 'addApple'], ['addApple', 'end']],
  },
  chooseCollection: {
    summary: '「何を手がかりに取り出すか」で選びます。番号なら List、名前などのキーなら Dictionary、有無だけなら HashSet です。先に入れたものからなら Queue、後に入れたものからなら Stack を選びます。',
    rows: [
      [{ id: 'ask', label: '何を手がかりに取り出すか' }],
      [{ id: 'position', label: '何番目か', detail: 'List', tone: 'success' }, { id: 'key', label: '名前や ID', detail: 'Dictionary', tone: 'success' }, { id: 'exists', label: 'あるかないか', detail: 'HashSet', tone: 'success' }],
      [{ id: 'order', label: '入れた順番' }],
      [{ id: 'oldest', label: '先に入れた物から', detail: 'Queue', tone: 'success' }, { id: 'newest', label: '後に入れた物から', detail: 'Stack', tone: 'success' }],
    ],
    edges: [['ask', 'position'], ['ask', 'key'], ['ask', 'exists'], ['order', 'oldest'], ['order', 'newest']],
  },
  removeInLoop: {
    summary: '5・8・8 から 8 を消す例です。前から進むと、詰めて移動した 2 つ目の 8 を見落とします。後ろから進めば、まだ見ていない要素の位置は変わりません。',
    rows: [
      [{ id: 'list', label: '8 を全部消したい', detail: '[0] 5 ／ [1] 8 ／ [2] 8', tone: 'value' }],
      [{ id: 'front', label: '前から進む', detail: '[1] の 8 を消す' }, { id: 'back', label: '後ろから進む', detail: '[2] の 8 を消す' }],
      [{ id: 'shift', label: '後ろの 8 が前へずれる', detail: '[0] 5 ／ [1] 8' }, { id: 'stay', label: '前の要素はずれない', detail: '[0] 5 ／ [1] 8' }],
      [{ id: 'skip', label: '次に見るのは [2]', detail: '[1] の 8 をとばす' }, { id: 'again', label: '次に見るのは [1]', detail: '残りの 8 も消す' }],
      [{ id: 'left', label: '8 が残る', detail: '5 ／ 8', tone: 'warning' }, { id: 'done', label: '8 が全部消える', detail: '5', tone: 'success' }],
    ],
    edges: [['list', 'front'], ['list', 'back'], ['front', 'shift'], ['back', 'stay'], ['shift', 'skip'], ['stay', 'again'], ['skip', 'left'], ['again', 'done']],
  },
  addOrAssign: {
    summary: 'りんごが 10 個で登録済みのとき、[ ] への代入は 5 に上書きします。Add は同じキーを受け付けず、例外になります。',
    rows: [
      [{ id: 'dict', label: '登録済みの組', detail: 'りんご → 10', tone: 'value' }],
      [{ id: 'assign', label: '[ ] で代入', detail: 'dict["りんご"] = 5;', code: true }, { id: 'add', label: 'Add で追加', detail: 'dict.Add("りんご", 5);', code: true }],
      [{ id: 'same', label: '同じキーがある', detail: '値を置き換える' }, { id: 'reject', label: '同じキーがある', detail: '二重には登録しない' }],
      [{ id: 'after', label: '上書きされる', detail: 'りんご → 5', tone: 'success' }, { id: 'error', label: '例外が起きる', detail: 'ArgumentException', tone: 'warning' }],
    ],
    edges: [['dict', 'assign'], ['dict', 'add'], ['assign', 'same'], ['add', 'reject'], ['same', 'after'], ['reject', 'error']],
  },
} satisfies Record<string, ConceptDiagram>;
