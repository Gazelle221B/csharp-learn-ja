import type { ConceptDiagram } from '../reference/concept-diagram';

export const persistingDiagrams = {
  input: {
    summary: '毎フレームのUpdateは作成・リセット・保存・読み込みの順に入力を調べ、最初に当てはまる操作だけを呼びます。',
    rows: [
      [{ id: 'frame', label: 'Update', detail: '今回押されたボタンを読む' }],
      [{ id: 'create', label: 'C が押された', detail: 'CreateShape' }, { id: 'next', label: 'C は押されていない', detail: 'N → S → L の順に調べる' }],
      [{ id: 'add', label: '作る操作', detail: '複製 → 置き方 → 一覧へ追加', tone: 'value' }, { id: 'choose', label: '最初に当てはまる操作', detail: '片付ける・保存・読み込み' }],
      [{ id: 'end', label: '今回の入力処理が終わる', detail: 'else if で一つに決まる' }],
    ],
    edges: [['frame', 'create'], ['frame', 'next'], ['create', 'add'], ['next', 'choose'], ['add', 'end'], ['choose', 'end']],
  },
  placement: {
    summary: '作った立方体には球の内側の点を5倍した位置、Random.rotationの向き、同じ倍率のX・Y・Zを順に設定して一覧へ追加します。',
    rows: [
      [{ id: 'copy', label: 'Instantiate(prefab)', detail: '複製の PersistableObject', code: true }],
      [{ id: 'position', label: '位置を選ぶ', detail: 'insideUnitSphere × 5' }],
      [{ id: 'rotation', label: '向きを選ぶ', detail: 'Random.rotation', code: true }],
      [{ id: 'scale', label: '大きさを選ぶ', detail: '0.1〜1 の一つの倍率' }],
      [{ id: 'axes', label: '同じ倍率を三つの軸へ', detail: 'Vector3.one × 倍率', tone: 'value' }],
      [{ id: 'list', label: 'shapes.Add(shape)', detail: '置き方を変えた物を覚える', code: true }],
    ],
    edges: [['copy', 'position'], ['position', 'rotation'], ['rotation', 'scale'], ['scale', 'axes'], ['axes', 'list']],
  },
  reset: {
    summary: '新しいゲームでは一覧の各gameObjectをDestroyしてからClearで参照も取り除き、画面と一覧の両方を空にします。',
    rows: [
      [{ id: 'start', label: 'N → BeginNewGame', detail: 'shapes を先頭からたどる' }],
      [{ id: 'object', label: '一覧に覚えた部品', detail: 'shape.gameObject を渡す' }],
      [{ id: 'destroy', label: 'Destroy', detail: '立方体全体を消す', tone: 'warning' }],
      [{ id: 'clear', label: '全件をたどり終える', detail: 'shapes.Clear()' }],
      [{ id: 'done', label: '次の作成・保存へ', detail: '一覧の個数も 0', tone: 'success' }],
    ],
    edges: [['start', 'object'], ['object', 'destroy'], ['destroy', 'clear'], ['clear', 'done']],
  },
  bytes: {
    summary: '一つの立方体は位置3個・回転4個・大きさ3個の小数を使い、三つの記録なら個数の後ろに120バイト必要です。',
    rows: [
      [{ id: 'position', label: '位置', detail: 'X・Y・Z の3個' }, { id: 'rotation', label: '回転', detail: 'X・Y・Z・W\nの4個' }, { id: 'scale', label: '大きさ', detail: 'X・Y・Z の3個' }],
      [{ id: 'floats', label: '一つの立方体', detail: '3 ＋ 4 ＋ 3 = 10個の小数' }],
      [{ id: 'record', label: '小数一つは4バイト', detail: '10 × 4 = 40バイト' }],
      [{ id: 'three', label: '本文の三つの立方体', detail: '3 × 40 = 120バイト', tone: 'value' }],
      [{ id: 'test', label: 'RequireRecords', detail: '個数の後ろの残りと一致？' }],
    ],
    edges: [['position', 'floats'], ['rotation', 'floats'], ['scale', 'floats'], ['floats', 'record'], ['record', 'three'], ['three', 'test']],
  },
  vector: {
    summary: 'Vector3はX・Y・Zの順に三つの小数へ分かれてファイルに入り、同じ順に三つ読まれると元のVector3へ戻ります。',
    rows: [
      [{ id: 'source', label: 'Write(Vector3)', detail: '一つの位置を渡す' }],
      [{ id: 'x', label: '先に書く', detail: 'value.x' }, { id: 'y', label: '次に書く', detail: 'value.y' }, { id: 'z', label: '最後に書く', detail: 'value.z' }],
      [{ id: 'rx', label: '1回目の ReadFloat', detail: 'X の値' }, { id: 'ry', label: '2回目の ReadFloat', detail: 'Y の値' }, { id: 'rz', label: '3回目の ReadFloat', detail: 'Z の値' }],
      [{ id: 'target', label: 'ReadVector3()', detail: 'X・Y・Z をまとめ直す', tone: 'value' }],
    ],
    edges: [['source', 'x'], ['source', 'y'], ['source', 'z'], ['x', 'rx'], ['y', 'ry'], ['z', 'rz'], ['rx', 'target'], ['ry', 'target'], ['rz', 'target']],
  },
  read: {
    summary: '読み込みは件数と全件のTransformDataを先に確かめ、成功した場合だけ今の物を片付けて記録の置き方を適用します。',
    rows: [
      [{ id: 'read', label: 'TryLoad', detail: '個数 → 長さの検査 → 全件を読む' }],
      [{ id: 'bad', label: '読み込み失敗', detail: 'false', tone: 'warning' }, { id: 'good', label: '読み込み成功', detail: 'TransformData[] がそろう', tone: 'value' }],
      [{ id: 'keep', label: '今の物を保つ', detail: 'BeginNewGame へ進まない' }, { id: 'reset', label: 'BeginNewGame', detail: '今の物を片付ける' }],
      [{ id: 'restore', label: '成功側だけ復元', detail: '複製 → ApplyTo → 一覧へ追加', tone: 'success' }],
    ],
    edges: [['read', 'bad'], ['read', 'good'], ['bad', 'keep'], ['good', 'reset'], ['reset', 'restore']],
  },
  delegate: {
    summary: 'Gameが渡した保存処理はStorageがファイルを開いた後に呼ばれ、個数を書いてから一覧の各PersistableObjectへ保存を頼みます。',
    rows: [
      [{ id: 'game', label: 'Game.SaveGame', detail: '保存する処理を Storage へ渡す' }],
      [{ id: 'storage', label: 'Storage.Save', detail: 'ファイルと writer を用意' }],
      [{ id: 'callback', label: '渡された処理を呼ぶ', detail: 'writer.Write(shapes.Count)' }],
      [{ id: 'shape', label: '一覧の各 shape.Save', detail: '位置 → 回転 → 大きさ' }],
      [{ id: 'done', label: 'Storage へ戻る', detail: '書き込み用の道具を閉じる' }],
    ],
    edges: [['game', 'storage'], ['storage', 'callback'], ['callback', 'shape'], ['shape', 'done']],
  },
  temporary: {
    summary: '保存は一時ファイルへ最後まで書いて閉じた後に本来の保存と置き換え、後片付けで一時ファイルを取り除きます。',
    rows: [
      [{ id: 'old', label: '前の保存を残して開始', detail: 'object-management.save' }],
      [{ id: 'tmp', label: '今回の書き込み先', detail: 'object-management.save.tmp', tone: 'value' }],
      [{ id: 'close', label: '全件を書き終わる', detail: 'using を抜けて閉じる' }],
      [{ id: 'replace', label: '前の保存がある', detail: 'File.Replace' }, { id: 'move', label: '初めて保存する', detail: 'File.Move' }],
      [{ id: 'clean', label: 'finally', detail: '一時ファイルを片付ける' }],
    ],
    edges: [['old', 'tmp'], ['tmp', 'close'], ['close', 'replace'], ['close', 'move'], ['replace', 'clean'], ['move', 'clean']],
  },
  replace: {
    summary: '課題の二つを保存してから一つ増やした場面では、読み込むたびに現在の一覧を片付けるため、Lを二度押しても二つへ戻ります。',
    rows: [
      [{ id: 'save', label: '二つ作って S', detail: 'ファイルの個数は 2' }],
      [{ id: 'create', label: 'さらに一つ作る', detail: '画面の個数は 3' }],
      [{ id: 'first', label: '1回目の L', detail: '3個を片付け → 2個を復元', tone: 'value' }],
      [{ id: 'second', label: '2回目の L', detail: '2個を片付け → 2個を復元', tone: 'success' }],
    ],
    edges: [['save', 'create'], ['create', 'first'], ['first', 'second']],
  },
} satisfies Record<string, ConceptDiagram>;

export const reusingDiagrams = {
  remove: {
    summary: '本文のA・B・C・DからBを回収するとDをその欄へ写し、末尾のDを削るためA・D・Cだけが残ります。',
    rows: [
      [{ id: 'a', label: '添字0', detail: 'A' }, { id: 'b', label: '添字1・回収', detail: 'B', tone: 'warning' }, { id: 'c', label: '添字2', detail: 'C' }, { id: 'd', label: '添字3・末尾', detail: 'D' }],
      [{ id: 'copy', label: 'shapes[index] = shapes[last]', detail: 'A・D・C・D', code: true }],
      [{ id: 'delete', label: 'RemoveAt(last)', detail: '末尾の欄を取り除く' }],
      [{ id: 'result', label: '残った一覧', detail: 'A・D・C', tone: 'success' }],
    ],
    edges: [['a', 'copy'], ['b', 'copy'], ['c', 'copy'], ['d', 'copy'], ['copy', 'delete'], ['delete', 'result']],
  },
  progress: {
    summary: '本文の2.3個分がたまった例ではwhileを二回通って二つ作り、0.3個分を次の更新へ残します。',
    rows: [
      [{ id: 'begin', label: 'creationProgress', detail: '2.3', tone: 'value' }],
      [{ id: 'first', label: '1以上 → 1を引いて作る', detail: '2.3 − 1 = 1.3' }],
      [{ id: 'second', label: 'まだ1以上 → もう一つ作る', detail: '1.3 − 1 = 0.3' }],
      [{ id: 'end', label: '1未満 → while を抜ける', detail: '作った数 2・残る進み 0.3', tone: 'success' }],
    ],
    edges: [['begin', 'first'], ['first', 'second'], ['second', 'end']],
  },
  advance: {
    summary: 'Updateは押した操作を処理した後でAdvanceを呼び、生成の進みと回収の進みを別々に加算して生成から先に繰り返します。',
    rows: [
      [{ id: 'input', label: 'Update', detail: 'HandlePoolInput()' }],
      [{ id: 'advance', label: 'Advance(Time.deltaTime)', detail: '今回の経過時間を渡す' }],
      [{ id: 'create', label: '先に生成を進める', detail: 'CreationSpeed × deltaTime' }],
      [{ id: 'create-loop', label: '生成の while', detail: '1個分ごとに CreateShape' }],
      [{ id: 'destroy', label: '次に回収を進める', detail: 'DestructionSpeed × deltaTime' }],
      [{ id: 'destroy-loop', label: '回収の while', detail: '1個分ごとに DestroyShape' }],
    ],
    edges: [['input', 'advance'], ['advance', 'create'], ['create', 'create-loop'], ['create-loop', 'destroy'], ['destroy', 'destroy-loop']],
  },
  slider: {
    summary: 'CreationSpeedのスライダーを動かすと現在値がSetCreationSpeedへ届き、0から10に収められた速さがAdvanceの生成計算に使われます。',
    rows: [
      [{ id: 'ui', label: 'CreationSpeed の Slider', detail: 'Min 0・Max 10' }],
      [{ id: 'change', label: 'On Value Changed', detail: 'Dynamic float で現在値を渡す' }],
      [{ id: 'method', label: 'SetCreationSpeed(value)', detail: 'CreationSpeed へ代入', code: true }],
      [{ id: 'clamp', label: 'Mathf.Clamp', detail: '0〜10 の範囲へ収める' }],
      [{ id: 'calc', label: '次の Advance', detail: '現在の速さ × deltaTime', tone: 'value' }],
    ],
    edges: [['ui', 'change'], ['change', 'method'], ['method', 'clamp'], ['clamp', 'calc']],
  },
  take: {
    summary: '工場は頼まれた種類のプールを調べ、残った形を末尾から取り出すか、空ならプレハブを複製してから有効にします。',
    rows: [
      [{ id: 'request', label: 'Get(shapeId, materialId)', detail: 'TakeShape(shapeId) へ' }],
      [{ id: 'available', label: '取り置きがある', detail: 'その種類の末尾を取り出す' }, { id: 'empty', label: '取り置きが空', detail: 'プレハブを複製する' }],
      [{ id: 'remove', label: 'プールの欄から削る', detail: 'RemoveAt(last)' }, { id: 'new', label: '新しい Shape', detail: 'Instantiate' }],
      [{ id: 'configure', label: 'Get へ戻る', detail: '材質・色 → SetActive(true)', tone: 'success' }],
      [{ id: 'game', label: 'Game が受け取る', detail: '位置・向き・大きさを設定' }],
    ],
    edges: [['request', 'available'], ['request', 'empty'], ['available', 'remove'], ['empty', 'new'], ['remove', 'configure'], ['new', 'configure'], ['configure', 'game']],
  },
  reclaim: {
    summary: '回収は作り元と有効状態を先に調べ、Recycleがオンなら種類別プールへ足して無効にするため二度目の返却は登録されません。',
    rows: [
      [{ id: 'request', label: 'Reclaim(shape)', detail: '作り元が自分・有効な形？' }],
      [{ id: 'reject', label: '違う工場・すでに無効', detail: 'ここで戻る', tone: 'warning' }, { id: 'valid', label: '自分の有効な形', detail: 'Recycle を調べる' }],
      [{ id: 'destroy', label: 'Recycle オフ', detail: 'Destroy' }, { id: 'pool', label: 'Recycle オン', detail: 'pools[ShapeId].Add(shape)' }],
      [{ id: 'inactive', label: '取り置いた形を無効にする', detail: 'SetActive(false)', tone: 'value' }],
      [{ id: 'repeat', label: '同じ物をもう一度返す', detail: '先頭の検査で戻る' }],
    ],
    edges: [['request', 'reject'], ['request', 'valid'], ['valid', 'destroy'], ['valid', 'pool'], ['pool', 'inactive'], ['inactive', 'repeat']],
  },
  lists: {
    summary: '使用中のGameの一覧から回収した形は工場の種類別プールへ移り、次の生成でプールから使用中へ戻るので待機中は保存されません。',
    rows: [
      [{ id: 'active', label: 'Game の shapes', detail: '使用中・保存する対象' }],
      [{ id: 'return', label: 'X → DestroyShape', detail: '工場へ返す → 一覧から外す' }],
      [{ id: 'pool', label: '工場の pools[ShapeId]', detail: '待機中・無効・保存対象外', tone: 'value' }],
      [{ id: 'take', label: '同じ種類の生成', detail: 'プールから削る → 有効にする' }],
      [{ id: 'again', label: 'Game の shapes へ追加', detail: '使用中・保存する対象に戻る', tone: 'success' }],
    ],
    edges: [['active', 'return'], ['return', 'pool'], ['pool', 'take'], ['take', 'again']],
  },
  empty: {
    summary: 'DestroyShapeは個数が0なら番号を選ばず戻り、一つ以上あるときだけ回収して末尾で欄を埋めるためXを多く押しても存在しない要素を読みません。',
    rows: [
      [{ id: 'request', label: 'X → DestroyShape', detail: 'shapes.Count == 0？' }],
      [{ id: 'empty', label: '0個', detail: 'return', tone: 'warning' }, { id: 'some', label: '1個以上', detail: 'Random.Range(0, shapes.Count)' }],
      [{ id: 'keep', label: '空のまま操作を終える', detail: '番号は選ばない' }, { id: 'return', label: '選ばれた形', detail: 'OriginFactory.Reclaim' }],
      [{ id: 'update', label: '一覧を一つ減らす', detail: '末尾を写す → 末尾を削る' }],
    ],
    edges: [['request', 'empty'], ['request', 'some'], ['empty', 'keep'], ['some', 'return'], ['return', 'update']],
  },
} satisfies Record<string, ConceptDiagram>;

export const sceneDiagrams = {
  travel: {
    summary: '使用中の形は今のレベルに所属し、回収時にプールシーンへ移って無効になり、取り出すと再び今のレベルへ移ります。',
    rows: [
      [{ id: 'active', label: '今のレベル', detail: '使用中の形' }],
      [{ id: 'return', label: 'Reclaim → StoreShape', detail: 'プールのシーンへ移す' }],
      [{ id: 'pool', label: 'プールのシーン', detail: 'SetActive(false) で待機', tone: 'value' }],
      [{ id: 'get', label: 'TakeShape', detail: '取り出した形を選択中のシーンへ' }],
      [{ id: 'use', label: '今のレベルへ復帰', detail: 'Get で有効にして使う', tone: 'success' }],
    ],
    edges: [['active', 'return'], ['return', 'pool'], ['pool', 'get'], ['get', 'use']],
  },
  restorePool: {
    summary: 'スクリプトの読み直し後は既存のプールシーンに残る最上位の物を調べ、無効で同じ工場のShapeだけを種類別リストへ戻します。',
    rows: [
      [{ id: 'find', label: 'GetSceneByName(PoolName)', detail: '同じ工場のシーンを探す' }],
      [{ id: 'roots', label: 'GetRootGameObjects()', detail: '親を持たない物を一つずつ調べる' }],
      [{ id: 'test', label: '無効 ＋ Shape がある ＋ 作り元が自分', detail: '三つとも当てはまる？' }],
      [{ id: 'accept', label: '当てはまる物', detail: 'lists[ShapeId].Add(shape)', tone: 'value' }, { id: 'skip', label: '当てはまらない物', detail: 'リストへ入れない' }],
      [{ id: 'ready', label: '次の注文へ', detail: '残っていた形を再び取り出せる', tone: 'success' }],
    ],
    edges: [['find', 'roots'], ['roots', 'test'], ['test', 'accept'], ['test', 'skip'], ['accept', 'ready']],
  },
  ownership: {
    summary: '共通のGameとカメラをMain Sceneに残し、各レベルの光と使用中の形を切り替えるので読み込みを進めるGameは残ります。',
    rows: [
      [{ id: 'main', label: 'Main Scene', detail: 'Game・Storage・カメラ・UI' }, { id: 'level', label: '今のレベル', detail: '光・使用中の形' }],
      [{ id: 'keep', label: 'Game が切り替えを進める', detail: '共通のシーンは開いたまま' }, { id: 'clear', label: '使用中の形を返す', detail: 'プールシーンへ移す' }],
      [{ id: 'next', label: '読み込みを続ける', detail: 'Main Scene の Game' }, { id: 'close', label: '今のレベルを閉じる', detail: 'レベルに直接置いた物も消える' }],
      [{ id: 'open', label: '次のレベルを追加で開く', detail: '共通のカメラで新しい光を見る' }],
    ],
    edges: [['main', 'keep'], ['level', 'clear'], ['keep', 'next'], ['clear', 'close'], ['next', 'open'], ['close', 'open']],
  },
  indexes: {
    summary: '教材だけの登録例では選択2がLevel Scenesの添字1を読み、名前Level 2からScene Listの登録番号2を探して読み込みます。',
    rows: [
      [{ id: 'input', label: '2 を押す', detail: 'SwitchLevel(2)' }],
      [{ id: 'array', label: 'Level Scenes の添字', detail: 'level − 1 = 1' }],
      [{ id: 'name', label: 'levelScenes[1]', detail: 'Level 2' }],
      [{ id: 'lookup', label: 'Scene List で名前を探す', detail: '教材だけの登録例では番号2' }],
      [{ id: 'load', label: 'LoadLevel', detail: '設定内の順番2・登録番号2' }],
      [{ id: 'record', label: '保存に使う番号', detail: 'LevelScene.buildIndex', tone: 'value' }],
    ],
    edges: [['input', 'array'], ['array', 'name'], ['name', 'lookup'], ['lookup', 'load'], ['load', 'record']],
  },
  load: {
    summary: 'LoadLevelはIsLoadingをtrueにし、まだ開いていないレベルだけ非同期の完了を待って読み込み、レベルをアクティブにしてからIsLoadingをfalseへ戻します。',
    rows: [
      [{ id: 'lock', label: 'LoadLevel 開始', detail: 'IsLoading = true' }],
      [{ id: 'wait', label: 'まだ開いていない', detail: 'LoadSceneAsync(Additive)\nyield return で完了を待つ' }, { id: 'skip', label: 'もう開いている', detail: 'scene.isLoaded\n読み込みを飛ばす' }],
      [{ id: 'activate', label: 'ActivateLevel', detail: 'SetActiveScene(scene)' }],
      [{ id: 'remember', label: '今のレベルを覚える', detail: '登録番号・CurrentLevel' }],
      [{ id: 'unlock', label: 'finally', detail: 'IsLoading = false', tone: 'success' }],
    ],
    edges: [['lock', 'wait'], ['lock', 'skip'], ['wait', 'activate'], ['skip', 'activate'], ['activate', 'remember'], ['remember', 'unlock']],
  },
  switching: {
    summary: '切り替えでは使用中の形を先に回収してから旧レベルを閉じ、完了後に新レベルを追加読み込みするので取り置きした形が残ります。',
    rows: [
      [{ id: 'request', label: 'SwitchLevel', detail: '選択したレベルを検査' }],
      [{ id: 'reclaim', label: 'BeginNewGame', detail: '使用中の形をプールへ回収' }],
      [{ id: 'close', label: 'UnloadSceneAsync', detail: '旧レベルを閉じ終わるまで待つ' }],
      [{ id: 'open', label: 'LoadSceneAsync(Additive)', detail: 'まだ開いていなければ\n次のレベルを開き終わるまで待つ' }],
      [{ id: 'activate', label: 'ActivateLevel', detail: '次のレベルを使う', tone: 'success' }],
    ],
    edges: [['request', 'reclaim'], ['reclaim', 'close'], ['close', 'open'], ['open', 'activate']],
  },
  savedLevel: {
    summary: '2版は保存した登録番号を検査し、0版と1版は最初の設定済みレベルを調べてから、全件のShapeDataを読みます。',
    rows: [
      [{ id: 'version', label: '保存形式の版を読む', detail: 'TryLoad(2, …)' }],
      [{ id: 'old', label: '0版・1版', detail: 'FindBuildIndex(1)' }, { id: 'new', label: '2版', detail: 'reader.ReadInt() で登録番号' }],
      [{ id: 'find', label: 'FindLevel(index)', detail: '設定されたレベルに含まれる？' }],
      [{ id: 'stop', label: '不正な登録番号', detail: '現在の場面を保って失敗', tone: 'warning' }, { id: 'data', label: '正しい登録番号', detail: '全件の ShapeData を読む' }],
      [{ id: 'ready', label: '全件の読み込みが成功', detail: 'ここから場面を変えられる', tone: 'value' }],
    ],
    edges: [['version', 'old'], ['version', 'new'], ['old', 'find'], ['new', 'find'], ['find', 'stop'], ['find', 'data'], ['data', 'ready']],
  },
  savedShapes: {
    summary: '保存の読み込みが成功すると現在の形を回収し、保存されたレベルの読み込みと選択が終わってからShapeDataの形を復元します。',
    rows: [
      [{ id: 'read', label: '全件の ShapeData', detail: '先に検査して読み終える' }],
      [{ id: 'reclaim', label: 'BeginNewGame', detail: '今の形を回収する' }],
      [{ id: 'wait', label: 'LoadLevel(level, index, saved)', detail: 'レベルの切り替えを待つ' }],
      [{ id: 'activate', label: 'ActivateLevel', detail: '保存されたレベルを選ぶ' }],
      [{ id: 'restore', label: 'RestoreShapes(saved)', detail: '選んだレベルへ形を戻す', tone: 'success' }],
    ],
    edges: [['read', 'reclaim'], ['reclaim', 'wait'], ['wait', 'activate'], ['activate', 'restore']],
  },
  guards: {
    summary: 'Updateは読み込み中か未読のレベルなら戻り、通常時だけ入力を調べ、切り替えを始めた回は自動生成へ進みません。',
    rows: [
      [{ id: 'update', label: 'Update', detail: 'IsLoading または未読のレベル？' }],
      [{ id: 'return', label: '当てはまる', detail: '入力と Advance を呼ばず戻る' }, { id: 'ready', label: '使えるレベル', detail: 'HandlePoolInput()' }],
      [{ id: 'switch', label: '入力がレベル切り替え', detail: 'SwitchLevel が成功 → 戻る' }, { id: 'normal', label: '切り替えを始めていない', detail: 'IsLoading をもう一度調べる' }],
      [{ id: 'advance', label: '読み込み中でなければ', detail: 'Advance(Time.deltaTime)', tone: 'value' }],
    ],
    edges: [['update', 'return'], ['update', 'ready'], ['ready', 'switch'], ['ready', 'normal'], ['normal', 'advance']],
  },
} satisfies Record<string, ConceptDiagram>;

export const zoneDiagrams = {
  sphere: {
    summary: '球の生成ゾーンはSurface Onlyで内側か表面かを選び、選んだ点へ同じTransformPointを掛けてゾーンの置き方を反映します。',
    rows: [
      [{ id: 'request', label: 'SphereSpawnZone.SpawnPoint', detail: 'surfaceOnly を調べる' }],
      [{ id: 'inside', label: 'オフ・球の内側', detail: 'Random.insideUnitSphere' }, { id: 'surface', label: 'オン・球の表面', detail: 'Random.onUnitSphere' }],
      [{ id: 'local', label: '半径1の球で選んだ点', detail: 'まだゾーン自身の置き方を含まない' }],
      [{ id: 'transform', label: 'TransformPoint', detail: 'Scale → Rotation → Position' }],
      [{ id: 'result', label: 'Game が使う生成位置', detail: '傾きや広がりが反映された点', tone: 'value' }],
    ],
    edges: [['request', 'inside'], ['request', 'surface'], ['inside', 'local'], ['surface', 'local'], ['local', 'transform'], ['transform', 'result']],
  },
  gizmo: {
    summary: '生成点のTransformPointと枠線のGizmos.matrixへ同じTransformの情報を使うため、球ゾーンの傾きと広がりが一致します。',
    rows: [
      [{ id: 'transform', label: 'Spawn Zone の Transform', detail: '本文の Scale (4.5, 3.2, 4.5)' }],
      [{ id: 'point', label: '生成する点の側', detail: 'transform.TransformPoint' }, { id: 'wire', label: '枠線を描く側', detail: 'Gizmos.matrix に同じ置き方' }],
      [{ id: 'p', label: '半径1の球の点を変換', detail: '位置・傾き・広がりを反映' }, { id: 'w', label: 'DrawWireSphere', detail: '原点・半径1の枠を変換' }],
      [{ id: 'match', label: '同じだ円体の範囲', detail: '生成結果と Scene ビューの枠', tone: 'success' }],
    ],
    edges: [['transform', 'point'], ['transform', 'wire'], ['point', 'p'], ['wire', 'w'], ['p', 'match'], ['w', 'match']],
  },
  bridge: {
    summary: 'Main SceneのGameがInstanceを設定し、レベル内のGameLevelがStartで同じレベルのゾーンをGameのSpawnZoneOfLevelへ渡します。',
    rows: [
      [{ id: 'game', label: 'Main Scene の Game', detail: 'Awake\nInstance = this' }, { id: 'zone', label: 'レベル内の Spawn Zone', detail: '同じレベルの欄で結び付ける' }],
      [{ id: 'entry', label: 'Game.Instance', detail: '実行中に届く入り口' }, { id: 'level', label: '同じレベルの GameLevel', detail: 'spawnZone に覚える' }],
      [{ id: 'start', label: 'GameLevel.Start', detail: 'Game.Instance があれば渡す' }],
      [{ id: 'assigned', label: 'Game.SpawnZoneOfLevel', detail: '今のレベルのゾーンを覚える', tone: 'value' }],
      [{ id: 'create', label: '次の CreateShape', detail: '覚えたゾーンの SpawnPoint を読む' }],
    ],
    edges: [['game', 'entry'], ['zone', 'level'], ['entry', 'start'], ['level', 'start'], ['start', 'assigned'], ['assigned', 'create']],
  },
  cube: {
    summary: '箱の表面ではX・Y・Zのうち一軸だけを選び、その成分を符号に合わせてマイナス0.5か0.5にするため六面の一つに乗ります。',
    rows: [
      [{ id: 'random', label: 'p.x・p.y・p.z を選ぶ', detail: 'それぞれ −0.5〜0.5' }],
      [{ id: 'axis', label: 'surfaceOnly がオン', detail: 'Random.Range(0, 3) で一軸を選ぶ' }],
      [{ id: 'negative', label: '選んだ成分が負', detail: 'p[axis] = −0.5' }, { id: 'positive', label: '選んだ成分が0以上', detail: 'p[axis] = 0.5' }],
      [{ id: 'face', label: '一軸だけが面の位置', detail: 'ほかの二成分は元の値を保つ' }],
      [{ id: 'world', label: 'TransformPoint(p)', detail: '箱の位置・向き・大きさを反映', tone: 'value' }],
    ],
    edges: [['random', 'axis'], ['axis', 'negative'], ['axis', 'positive'], ['negative', 'face'], ['positive', 'face'], ['face', 'world']],
  },
  composite: {
    summary: '複合ゾーンは四つの子から一つの番号を選び、選ばれた子にだけSpawnPointを求めて、その点をそのままGameへ返します。',
    rows: [
      [{ id: 'request', label: '複合ゾーンの SpawnPoint', detail: '本文の Spawn Zones は4個' }],
      [{ id: 'choose', label: 'Random.Range(0, 4)', detail: '0・1・2・3 のどれか一つ' }],
      [{ id: 'child', label: 'spawnZones[index]', detail: '選ばれた球か箱のゾーン' }],
      [{ id: 'point', label: '子の SpawnPoint', detail: 'その子が生成位置を計算' }],
      [{ id: 'result', label: '複合ゾーンから返す', detail: '子が返した点をそのまま使う', tone: 'value' }],
    ],
    edges: [['request', 'choose'], ['choose', 'child'], ['child', 'point'], ['point', 'result']],
  },
  parent: {
    summary: '複合ゾーンの子にしたゾーンは親の移動や回転に付いて動き、生成点のTransformPointにはその親子の置き方も反映されます。',
    rows: [
      [{ id: 'parent', label: 'Composite Spawn Zone', detail: '親を動かす・回す' }],
      [{ id: 'sphere', label: '子の球ゾーン', detail: '親に付いて動く' }, { id: 'cube', label: '子の箱ゾーン', detail: '親に付いて動く' }],
      [{ id: 'sphere-point', label: '球で選んだ点', detail: '子の TransformPoint' }, { id: 'cube-point', label: '箱で選んだ点', detail: '子の TransformPoint' }],
      [{ id: 'result', label: '生成する全体の配置', detail: '親子の位置・回転を含む点', tone: 'value' }],
    ],
    edges: [['parent', 'sphere'], ['parent', 'cube'], ['sphere', 'sphere-point'], ['cube', 'cube-point'], ['sphere-point', 'result'], ['cube-point', 'result']],
  },
  create: {
    summary: 'CreateShapeは工場から形を受け取り、ゾーンがあればその生成点、なければ以前の半径5の球を使ってから向き・大きさ・色を設定します。',
    rows: [
      [{ id: 'factory', label: 'shapeFactory.GetRandom()', detail: '有効な Shape を受け取る' }],
      [{ id: 'zone', label: 'SpawnZoneOfLevel がある', detail: 'ゾーンの SpawnPoint' }, { id: 'fallback', label: 'まだゾーンがない', detail: 'insideUnitSphere\n× 5' }],
      [{ id: 'position', label: 't.localPosition', detail: 'どちらか一つの点を代入' }],
      [{ id: 'appearance', label: '向き・大きさ・色', detail: 'rotation → scale → SetColor' }],
      [{ id: 'list', label: 'shapes.Add(shape)', detail: '使用中の一覧へ追加', tone: 'success' }],
    ],
    edges: [['factory', 'zone'], ['factory', 'fallback'], ['zone', 'position'], ['fallback', 'position'], ['position', 'appearance'], ['appearance', 'list']],
  },
  switching: {
    summary: 'レベルを切り替えると古いSpawnZoneOfLevelをnullに戻し、新しいレベルのGameLevelが渡したゾーンを次の生成で使います。',
    rows: [
      [{ id: 'old', label: '古いレベルのゾーン', detail: 'SpawnZoneOfLevel に記録中' }],
      [{ id: 'reset', label: 'LoadLevel 開始', detail: 'SpawnZoneOfLevel = null' }],
      [{ id: 'load', label: '旧レベルを閉じて新レベルを開く', detail: 'IsLoading 中は生成を止める' }],
      [{ id: 'start', label: '新しい GameLevel.Start', detail: '新しいレベルのゾーンを渡す' }],
      [{ id: 'next', label: '次の C', detail: '今のレベルの SpawnPoint', tone: 'success' }],
    ],
    edges: [['old', 'reset'], ['reset', 'load'], ['load', 'start'], ['start', 'next']],
  },
  nested: {
    summary: '課題の入れ子では外側が内側の複合ゾーンを選んだ場合だけ二度目の選択が起き、内側の二つの球の片方から点が返ります。',
    rows: [
      [{ id: 'outer', label: '外側の複合ゾーン', detail: '配列から一つ選ぶ' }],
      [{ id: 'inner', label: '内側の複合ゾーンを選ぶ', detail: '内側の SpawnPoint へ' }, { id: 'other', label: '別のゾーンを選ぶ', detail: 'そのゾーンの SpawnPoint へ' }],
      [{ id: 'choose', label: '内側の二つの球', detail: 'もう一度、一つだけ選ぶ' }, { id: 'direct', label: '別のゾーンの生成位置', detail: 'ここでは再選択しない' }],
      [{ id: 'point', label: '内側で選ばれた球', detail: 'その球の生成位置を返す' }],
      [{ id: 'result', label: '外側へ戻る', detail: '最終的に一つの点を返す', tone: 'value' }],
    ],
    edges: [['outer', 'inner'], ['outer', 'other'], ['inner', 'choose'], ['other', 'direct'], ['choose', 'point'], ['point', 'result']],
  },
} satisfies Record<string, ConceptDiagram>;
export const transformApplyDiagram = {
  summary: 'TransformDataは読み取った位置・回転・大きさを保持し、ApplyToで同じ三つの欄へ順に戻すため、復元時にランダムな置き方は作りません。',
  rows: [
    [{ id: 'read', label: 'TransformData.Read', detail: 'ReadVector3 → ReadQuaternion → ReadVector3' }],
    [{ id: 'data', label: '読み終えた TransformData', detail: 'position・rotation・scale を保持' }],
    [{ id: 'position', label: 'ApplyTo の最初', detail: 'target.localPosition = position' }],
    [{ id: 'rotation', label: '次に向きを戻す', detail: 'target.localRotation = rotation' }],
    [{ id: 'scale', label: '最後に大きさを戻す', detail: 'target.localScale = scale' }],
    [{ id: 'done', label: '保存された置き方', detail: '読み取った三つの欄がそろう', tone: 'success' }],
  ],
  edges: [['read', 'data'], ['data', 'position'], ['position', 'rotation'], ['rotation', 'scale'], ['scale', 'done']],
} satisfies ConceptDiagram;
