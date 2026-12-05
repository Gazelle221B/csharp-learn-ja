import type { ConceptDiagram } from '../reference/concept-diagram';

export const factoriesDiagrams = {
  parts: {
    summary: "親の Shape が登録した MeshRenderer だけへ色を渡すので、配列から外した子の見た目は固定のままです。",
    rows: [
      [{ id: "r0n0", label: "親の Shape", detail: "meshRenderers の配列" }],
      [{ id: "r1n0", label: "配列に入れた立方体" }, { id: "r1n1", label: "配列から外した球" }],
      [{ id: "r2n0", label: "SetColor が届く" }, { id: "r2n1", label: "SetColor は届かない" }],
      [{ id: "r3n0", label: "選んだ色へ変わる" }, { id: "r3n1", label: "球の固定の材質を保つ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n1"],
    ],
  },
  colorRead: {
    summary: "保存された色を最後まで読んでから速度へ進むため、部品数が増減しても次の記録を読み違えません。",
    rows: [
      [{ id: "r0n0", label: "色の個数を読む", detail: "count" }],
      [{ id: "r1n0", label: "保存色が部品より多い" }, { id: "r1n1", label: "保存色が部品より少ない" }],
      [{ id: "r2n0", label: "使う色を部品へ設定" }, { id: "r2n1", label: "ある色を部品へ設定" }],
      [{ id: "r3n0", label: "余分な色も読む" }, { id: "r3n1", label: "足りない部品は白" }],
      [{ id: "r4n0", label: "次の読み取り位置", detail: "回転速度 → 移動速度" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n0"],
    ],
  },
  origin: {
    summary: "生成時に覚えた作り元へ Recycle が戻すので、単純な形と複合シェイプのプールが混ざりません。",
    rows: [
      [{ id: "r0n0", label: "Simple Shape Factory" }, { id: "r0n1", label: "Composite Shape Factory" }],
      [{ id: "r1n0", label: "単純な形", detail: "OriginFactory を覚える" }, { id: "r1n1", label: "複合シェイプ", detail: "OriginFactory を覚える" }],
      [{ id: "r2n0", label: "その形の Recycle" }, { id: "r2n1", label: "その形の Recycle" }],
      [{ id: "r3n0", label: "Simple の Reclaim" }, { id: "r3n1", label: "Composite の Reclaim" }],
      [{ id: "r4n0", label: "Simple のプール" }, { id: "r4n1", label: "Composite のプール" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n1", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"],
    ],
  },
  factoryLoad: {
    summary: "工場番号の有無を版で分けてから形を借りるため、4版以前も先頭の工場から復元できます。",
    rows: [
      [{ id: "r0n0", label: "保存の版を確認" }],
      [{ id: "r1n0", label: "5版", detail: "工場番号を読む" }, { id: "r1n1", label: "4版以前", detail: "工場番号は0" }],
      [{ id: "r2n0", label: "保存された工場" }, { id: "r2n1", label: "先頭の Simple 工場" }],
      [{ id: "r3n0", label: "形番号・材質番号で借りる" }],
      [{ id: "r4n0", label: "形の位置・色・速度を戻す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  paint: {
    summary: "SetColor の部品番号は colors と meshRenderers の同じ位置を結び、描く色と保存する色をそろえます。",
    rows: [
      [{ id: "r0n0", label: "SetColor(value, index)", detail: "同じ index を使う" }],
      [{ id: "r1n0", label: "colors[index]" }, { id: "r1n1", label: "meshRenderers[index]" }],
      [{ id: "r2n0", label: "色の記録を更新" }, { id: "r2n1", label: "使っている材質を確認" }],
      [{ id: "r3n0", label: "Save で書く色" }, { id: "r3n1", label: "色の名前を選ぶ", detail: "_ShapeColor / _BaseColor" }],
      [{ id: "r4n0", label: "保存ファイルへ" }, { id: "r4n1", label: "SetPropertyBlock", detail: "その部品へ色を渡す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"],
    ],
  },
  take: {
    summary: "工場はプールから借りた形も新しい形も初期化してからゾーンへ渡します。",
    rows: [
      [{ id: "r0n0", label: "Get(shapeId, materialId)" }],
      [{ id: "r1n0", label: "プールに形がある" }, { id: "r1n1", label: "プールに形がない" }],
      [{ id: "r2n0", label: "末尾から取り出す" }, { id: "r2n1", label: "Prefab から作る", detail: "作り元と形番号を記録" }],
      [{ id: "r3n0", label: "材質・白色を設定", detail: "回転速度と移動速度は0" }],
      [{ id: "r4n0", label: "形を有効にする", detail: "ゾーンへ返す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  spawn: {
    summary: "SpawnShape は工場から借りた形に位置・色・速度を付け、呼び出した側へ返します。",
    rows: [
      [{ id: "r0n0", label: "Factories から一つ選ぶ" }],
      [{ id: "r1n0", label: "選んだ工場の GetRandom" }],
      [{ id: "r2n0", label: "位置・回転・大きさを設定" }, { id: "r2n1", label: "Uniform Color を確認" }],
      [{ id: "r3n0", label: "生成位置とランダムな姿勢" }, { id: "r3n1", label: "単色または部品ごとの色" }],
      [{ id: "r4n0", label: "回転速度・移動速度を設定" }],
      [{ id: "r5n0", label: "設定した形を返す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r2n0", "r3n0"],
      ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n0"], ["r4n0", "r5n0"],
    ],
  },
  spherePoint: {
    summary: "球の生成位置は単位球の表面か内側から選んだ点を、ゾーンの位置と大きさに合わせて変換します。",
    rows: [
      [{ id: "r0n0", label: "SphereSpawnZone の SpawnPoint" }],
      [{ id: "r1n0", label: "表面だけ", detail: "onUnitSphere" }, { id: "r1n1", label: "内側も含む", detail: "insideUnitSphere" }],
      [{ id: "r2n0", label: "選んだ点はゾーン内の座標" }],
      [{ id: "r3n0", label: "TransformPoint", detail: "ゾーンの位置・回転・大きさを適用" }],
      [{ id: "r4n0", label: "形の生成位置へ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n0"],
      ["r2n0", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  cubePoint: {
    summary: "箱の生成位置は三方向から選んだ点を元にし、ゾーンの Transform で実際の位置へ移します。",
    rows: [
      [{ id: "r0n0", label: "CubeSpawnZone の SpawnPoint" }],
      [{ id: "r1n0", label: "x の位置を選ぶ" }, { id: "r1n1", label: "y の位置を選ぶ" }, { id: "r1n2", label: "z の位置を選ぶ" }],
      [{ id: "r2n0", label: "箱の内側の一点" }],
      [{ id: "r3n0", label: "TransformPoint", detail: "ゾーンの位置・回転・大きさを適用" }],
      [{ id: "r4n0", label: "SpawnShape が形を置く" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r0n0", "r1n2"], ["r1n0", "r2n0"],
      ["r1n1", "r2n0"], ["r1n2", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  composite: {
    summary: "Override Config の有無で、複合ゾーン自身の設定を使うか選ばれた子ゾーンの設定を使うかが変わります。",
    rows: [
      [{ id: "r0n0", label: "CompositeSpawnZone.SpawnShape" }],
      [{ id: "r1n0", label: "Override Config オン" }, { id: "r1n1", label: "Override Config オフ" }],
      [{ id: "r2n0", label: "親の SpawnShape" }, { id: "r2n1", label: "子の SpawnShape" }],
      [{ id: "r3n0", label: "子から位置だけを選ぶ" }, { id: "r3n1", label: "子が位置・工場・色を選ぶ" }],
      [{ id: "r4n0", label: "作った形を呼び出し元へ返す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n0"],
    ],
  },
  levelSave: {
    summary: "GameLevel は保存時と同じ一覧順で各部品へ読み込みを任せます。",
    rows: [
      [{ id: "r0n0", label: "persistentObjects の一覧" }],
      [{ id: "r1n0", label: "Save", detail: "項目数を先に書く" }],
      [{ id: "r2n0", label: "先頭から各部品の Save" }],
      [{ id: "r3n0", label: "Load", detail: "項目数が一覧内か確認" }],
      [{ id: "r4n0", label: "同じ順で各部品の Load" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  gameRestore: {
    summary: "Game はレベルの読み込みを待ったあとに工場番号を使って形を復元します。",
    rows: [
      [{ id: "r0n0", label: "保存ファイルを開く" }],
      [{ id: "r1n0", label: "保存されたレベルを読み込む" }],
      [{ id: "r2n0", label: "レベルの部品を読み戻す" }],
      [{ id: "r3n0", label: "各形の工場・形・材質番号を読む" }],
      [{ id: "r4n0", label: "指定された工場から借りる" }],
      [{ id: "r5n0", label: "形の Load", detail: "位置・色・速度を戻す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  material: {
    summary: "共通材質を各部品へ設定してから部品別の色を渡すので、材質の複製を作らずに多色へ変えられます。",
    rows: [
      [{ id: "r0n0", label: "SetMaterial(material, materialIndex)" }],
      [{ id: "r1n0", label: "EnsureColors", detail: "部品と色の配列をそろえる" }],
      [{ id: "r2n0", label: "先頭の MeshRenderer", detail: "sharedMaterial を設定" }],
      [{ id: "r3n0", label: "次の MeshRenderer", detail: "同じ材質を設定" }],
      [{ id: "r4n0", label: "配列の末尾まで繰り返す" }],
      [{ id: "r5n0", label: "materialId を記録", detail: "保存する材質番号になる" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  colorChoice: {
    summary: "Uniform Colorをオンにすると一度選んだ色を全登録部品へ渡し、オフでは部品ごとに選び直します。",
    rows: [
      [{ id: "r0n0", label: "形を借りた直後", detail: "全登録部品は白" }],
      [{ id: "r1n0", label: "Uniform Color を調べる" }],
      [{ id: "r2n0", label: "オン", detail: "色を一度選ぶ" }, { id: "r2n1", label: "オフ", detail: "部品の数だけ繰り返す" }],
      [{ id: "r3n0", label: "SetColor(value)" }, { id: "r3n1", label: "SetColor(value, index)" }],
      [{ id: "r4n0", label: "全登録部品へ同じ色" }, { id: "r4n1", label: "各部品へ選んだ色" }],
      [{ id: "r5n0", label: "colors に描画した色を記録" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r2n0", "r3n0"],
      ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"], ["r4n0", "r5n0"],
      ["r4n1", "r5n0"],
    ],
  },
  reclaimGuard: {
    summary: "作り元と有効状態を確認してからプールへ移すので、別の工場の形や返却済みの形を重ねて登録しません。",
    rows: [
      [{ id: "r0n0", label: "ShapeFactory.Reclaim(形)" }],
      [{ id: "r1n0", label: "作り元が違う", detail: "エラーで戻る" }, { id: "r1n1", label: "作り元が同じ" }],
      [{ id: "r2n0", label: "形が無効", detail: "返却済みなので戻る" }, { id: "r2n1", label: "形が有効" }],
      [{ id: "r3n0", label: "recycle の設定を確認" }],
      [{ id: "r4n0", label: "使い回すか破棄するか選ぶ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n1", "r2n0"], ["r1n1", "r2n1"],
      ["r2n1", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  reclaimScene: {
    summary: "使い回す形は工場専用シーンの形番号別プールへ入れ、無効にして次の貸し出しを待ちます。",
    rows: [
      [{ id: "r0n0", label: "作り元と有効状態を確認済み" }],
      [{ id: "r1n0", label: "recycle オフ" }, { id: "r1n1", label: "recycle オン" }],
      [{ id: "r2n0", label: "Destroy", detail: "形を破棄して終了" }, { id: "r2n1", label: "PreparePools", detail: "形番号別の一覧を用意" }],
      [{ id: "r3n0", label: "recycle オンの経路", detail: "専用シーンを用意" }],
      [{ id: "r4n0", label: "そのシーンへ形を移す" }],
      [{ id: "r5n0", label: "pools[ShapeId] に追加" }],
      [{ id: "r6n0", label: "SetActive(false)", detail: "次の貸し出し待ち" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n1", "r3n0"], ["r3n0", "r4n0"], ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  preparePools: {
    summary: "工場のプールを作り直すときは専用シーンに残った返却済みの形だけを一覧へ戻します。",
    rows: [
      [{ id: "r0n0", label: "PreparePools", detail: "まだ配列がなければ作る" }],
      [{ id: "r1n0", label: "Prefab 数だけプールを用意" }],
      [{ id: "r2n0", label: "工場専用の PoolScene を探す" }],
      [{ id: "r3n0", label: "シーン内の根元の物を順に調べる" }],
      [{ id: "r4n0", label: "無効・Shapeあり・作り元一致", detail: "三つの条件を確認" }],
      [{ id: "r5n0", label: "条件を満たす形だけ", detail: "ShapeId のプールへ追加" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  sameFactory: {
    summary: "Factoriesの三つの欄のうち二つを複合工場にすると、複合工場につながる選択肢が二つになります。",
    rows: [
      [{ id: "r0n0", label: "ゾーンの Factories" }],
      [{ id: "r1n0", label: "Composite 工場", detail: "一つ目の欄" }, { id: "r1n1", label: "Composite 工場", detail: "二つ目の欄" }, { id: "r1n2", label: "Simple 工場", detail: "三つ目の欄" }],
      [{ id: "r2n0", label: "複合シェイプを生成" }, { id: "r2n1", label: "複合シェイプを生成" }, { id: "r2n2", label: "単純な形を生成" }],
      [{ id: "r3n0", label: "三つの欄から同じ確率で選ぶ" }],
      [{ id: "r4n0", label: "複合工場へ届く選択肢", detail: "3個のうち2個" }],
      [{ id: "r5n0", label: "複合シェイプの割合", detail: "2/3" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r0n0", "r1n2"], ["r1n0", "r2n0"],
      ["r1n1", "r2n1"], ["r1n2", "r2n2"], ["r2n0", "r3n0"], ["r2n1", "r3n0"],
      ["r2n2", "r3n0"], ["r3n0", "r4n0"], ["r4n0", "r5n0"],
    ],
  },
  boxSurface: {
    summary: "箱の表面だけを選ぶときは、三方向のうち一つを選び、その座標だけを面の位置へ寄せます。",
    rows: [
      [{ id: "r0n0", label: "箱の内側で点 p を選ぶ", detail: "各方向 −0.5〜0.5" }],
      [{ id: "r1n0", label: "surfaceOnly を確認" }],
      [{ id: "r2n0", label: "オフ", detail: "p のまま使う" }, { id: "r2n1", label: "オン", detail: "軸を一つ選ぶ" }],
      [{ id: "r3n0", label: "内側にも点が残る" }, { id: "r3n1", label: "選んだ座標の符号を見る" }],
      [{ id: "r4n0", label: "TransformPoint へ" }, { id: "r4n1", label: "負なら−0.5・他は0.5" }],
      [{ id: "r5n0", label: "箱の内側または表面", detail: "変換した位置へ生成" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r2n0", "r3n0"],
      ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"], ["r4n0", "r5n0"],
      ["r4n1", "r5n0"],
    ],
  },
  sequential: {
    summary: "順番を使う複合ゾーンは次の添字を一つ進め、末尾を過ぎると0へ戻します。",
    rows: [
      [{ id: "r0n0", label: "NextIndex", detail: "Sequential オン" }],
      [{ id: "r1n0", label: "現在の nextSequentialIndex を保管" }],
      [{ id: "r2n0", label: "nextSequentialIndex を一つ進める" }],
      [{ id: "r3n0", label: "子ゾーン数に届いたか" }],
      [{ id: "r4n0", label: "まだ届かない", detail: "そのまま" }, { id: "r4n1", label: "届いた", detail: "次回は0に戻す" }],
      [{ id: "r5n0", label: "保管した今回の添字を返す" }],
      [{ id: "r6n0", label: "その子の位置または設定を使う" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r3n0", "r4n1"], ["r4n0", "r5n0"], ["r4n1", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  oldColor: {
    summary: "5版以前の色は一色として全登録部品へ渡し、色の記録がない0版では白にします。",
    rows: [
      [{ id: "r0n0", label: "Shape.Load", detail: "まず位置・回転・大きさ" }],
      [{ id: "r1n0", label: "保存の版で色の読み方を選ぶ" }],
      [{ id: "r2n0", label: "5版", detail: "個数と各色を読む" }, { id: "r2n1", label: "1〜4版", detail: "一色を読む" }, { id: "r2n2", label: "0版", detail: "白を使う" }],
      [{ id: "r3n0", label: "部品番号ごとの色" }, { id: "r3n1", label: "全登録部品へ同じ色" }, { id: "r3n2", label: "全登録部品を白にする" }],
      [{ id: "r4n0", label: "4版以降", detail: "回転速度と移動速度を読む" }],
      [{ id: "r5n0", label: "3版以前", detail: "二つの速度は0" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r1n0", "r2n2"],
      ["r2n0", "r3n0"], ["r2n1", "r3n1"], ["r2n2", "r3n2"], ["r3n0", "r4n0"],
      ["r3n1", "r4n0"], ["r3n2", "r4n0"], ["r4n0", "r5n0"],
    ],
  },
  step: {
    summary: "形の回転と移動を済ませてから生成と回収を行うので、新しく作った形は次回から一覧の更新へ入ります。",
    rows: [
      [{ id: "r0n0", label: "FixedUpdate", detail: "レベル読み込み中は待つ" }],
      [{ id: "r1n0", label: "Step", detail: "全形を先頭から更新" }],
      [{ id: "r2n0", label: "各形", detail: "回転 → 位置を進める" }],
      [{ id: "r3n0", label: "生成の進み具合を足す" }],
      [{ id: "r4n0", label: "1回分ごとに CreateShape" }],
      [{ id: "r5n0", label: "回収の進み具合を足す" }],
      [{ id: "r6n0", label: "1回分ごとに DestroyShape" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  createCall: {
    summary: "生成の呼び出しはGameからレベル、ゾーン、工場へ下り、設定済みの形が逆向きに戻ります。",
    rows: [
      [{ id: "r0n0", label: "Game.CreateShape", detail: "使用中のシーンを指定" }],
      [{ id: "r1n0", label: "GameLevel.SpawnShape" }],
      [{ id: "r2n0", label: "SpawnZone.SpawnShape" }],
      [{ id: "r3n0", label: "ShapeFactory.GetRandom" }],
      [{ id: "r4n0", label: "ゾーン", detail: "位置・色・速度を設定" }],
      [{ id: "r5n0", label: "Game へ設定済みの形が戻る" }],
      [{ id: "r6n0", label: "shapes.Add", detail: "一覧の末尾へ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  versionSave: {
    summary: "工場番号と形・材質の番号をGameが先に書き、その形自身が位置以降の記録を続けます。",
    rows: [
      [{ id: "r0n0", label: "Game.SaveGame", detail: "5版で保存" }],
      [{ id: "r1n0", label: "形ごとの記録を開始" }],
      [{ id: "r2n0", label: "Game が担当", detail: "工場 → 形 → 材質の番号" }, { id: "r2n1", label: "Shape が担当", detail: "位置 → 回転 → 大きさ" }],
      [{ id: "r3n0", label: "Shape", detail: "色の個数と各色" }],
      [{ id: "r4n0", label: "Shape", detail: "回転速度 → 移動速度" }],
      [{ id: "r5n0", label: "次の形の工場番号へ進む" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r2n0", "r3n0"],
      ["r2n1", "r3n0"], ["r3n0", "r4n0"], ["r4n0", "r5n0"],
    ],
  },
  factoryIds: {
    summary: "Gameの配列の添字を工場へ一度だけ渡すことで、保存番号と配列位置を一致させます。",
    rows: [
      [{ id: "r0n0", label: "Game.OnEnable" }],
      [{ id: "r1n0", label: "RegisterFactories", detail: "工場の配列を確認" }],
      [{ id: "r2n0", label: "Element 0", detail: "Simple Shape Factory" }, { id: "r2n1", label: "Element 1", detail: "Composite Shape Factory" }],
      [{ id: "r3n0", label: "FactoryId = 0" }, { id: "r3n1", label: "FactoryId = 1" }],
      [{ id: "r4n0", label: "形の保存", detail: "OriginFactory.FactoryId を書く" }],
      [{ id: "r5n0", label: "形の復元", detail: "同じ番号の工場を選ぶ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r2n0", "r3n0"],
      ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n0"], ["r4n0", "r5n0"],
    ],
  },
} satisfies Record<string, ConceptDiagram>;

export const behaviorDiagrams = {
  choose: {
    summary: "速さが0の振る舞いを省き、必要な回転と移動だけを形の一覧へ付けます。",
    rows: [
      [{ id: "r0n0", label: "ゾーンで速さを選ぶ" }],
      [{ id: "r1n0", label: "Speed = 0" }, { id: "r1n1", label: "Angular Speed = 90" }],
      [{ id: "r2n0", label: "移動は足さない" }, { id: "r2n1", label: "回転を足す" }],
      [{ id: "r3n0", label: "形の振る舞い一覧", detail: "回転だけ" }],
      [{ id: "r4n0", label: "Speed = 2 に変える", detail: "移動も一覧に加わる" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  return: {
    summary: "形を返すときに振る舞いも種類ごとへ返し一覧を空にするので、借り直しても前の移動が残りません。",
    rows: [
      [{ id: "r0n0", label: "Shape.Recycle" }],
      [{ id: "r1n0", label: "Age を0へ戻す" }],
      [{ id: "r2n0", label: "一覧の各振る舞いを Recycle" }],
      [{ id: "r3n0", label: "移動用の山" }, { id: "r3n1", label: "回転用の山" }, { id: "r3n2", label: "往復用の山" }],
      [{ id: "r4n0", label: "形の一覧を空にする" }],
      [{ id: "r5n0", label: "形を作り元の工場へ返す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r2n0", "r3n1"],
      ["r2n0", "r3n2"], ["r3n0", "r4n0"], ["r3n1", "r4n0"], ["r3n2", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  delta: {
    summary: "前回のずれ1を引いて今回のずれ0.5を足すと、すでに位置にある揺れを重ねずに済みます。",
    rows: [
      [{ id: "r0n0", label: "位置に入っているずれ", detail: "右へ1" }],
      [{ id: "r1n0", label: "今回ほしいずれ", detail: "右へ0.5" }, { id: "r1n1", label: "記録している前回", detail: "右へ1" }],
      [{ id: "r2n0", label: "今回 − 前回", detail: "0.5 − 1 = −0.5" }],
      [{ id: "r3n0", label: "位置へ差だけ足す", detail: "左へ0.5戻る" }],
      [{ id: "r4n0", label: "今回のずれを記録", detail: "previousOscillation = 0.5" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n0"],
      ["r2n0", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  wave: {
    summary: "振幅1・周波数1では、年齢が進むにつれて片側の端から中心を通って反対側へ戻ります。",
    rows: [
      [{ id: "r0n0", label: "振幅1・周波数1", detail: "作りたて Age = 0" }],
      [{ id: "r1n0", label: "Age = 0.25 秒", detail: "上へ1" }],
      [{ id: "r2n0", label: "Age = 0.5 秒", detail: "中心へ戻る" }],
      [{ id: "r3n0", label: "Age = 0.75 秒", detail: "下へ1" }],
      [{ id: "r4n0", label: "Age = 1 秒", detail: "中心へ戻る" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  restore: {
    summary: "保存した種類番号で振る舞いを借りてからその中身を読ませると、保存時と同じ動きを戻せます。",
    rows: [
      [{ id: "r0n0", label: "6版の形を読む" }],
      [{ id: "r1n0", label: "年齢 → 振る舞いの件数" }],
      [{ id: "r2n0", label: "振る舞いの種類番号を読む" }],
      [{ id: "r3n0", label: "移動 0", detail: "移動用の山から借りる" }, { id: "r3n1", label: "回転 1", detail: "回転用の山から借りる" }, { id: "r3n2", label: "往復 2", detail: "往復用の山から借りる" }],
      [{ id: "r4n0", label: "その種類の Load", detail: "固有の値を読む" }],
      [{ id: "r5n0", label: "形の一覧へ登録" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r2n0", "r3n1"],
      ["r2n0", "r3n2"], ["r3n0", "r4n0"], ["r3n1", "r4n0"], ["r3n2", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  inputs: {
    summary: "キーが押されたフレームだけ操作を取り込むので、押し続けた入力と一回の操作を区別できます。",
    rows: [
      [{ id: "r0n0", label: "Update で入力を調べる" }],
      [{ id: "r1n0", label: "キーボード" }, { id: "r1n1", label: "ゲームパッド" }],
      [{ id: "r2n0", label: "wasPressedThisFrame", detail: "このフレームで押したか" }],
      [{ id: "r3n0", label: "押した", detail: "対応する操作へ" }, { id: "r3n1", label: "押していない", detail: "今回は操作しない" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n0"],
      ["r2n0", "r3n0"], ["r2n0", "r3n1"],
    ],
  },
  entry: {
    summary: "形は振る舞いの共通の入り口を呼び、中身の違いは各クラスへ任せます。",
    rows: [
      [{ id: "r0n0", label: "Shape が持つ振る舞い" }],
      [{ id: "r1n0", label: "GameUpdate" }, { id: "r1n1", label: "Save" }, { id: "r1n2", label: "Load" }],
      [{ id: "r2n0", label: "渡された形を動かす" }, { id: "r2n1", label: "その動きの値を書く" }, { id: "r2n2", label: "その動きの値を読む" }],
      [{ id: "r3n0", label: "移動・回転・往復" }, { id: "r3n1", label: "各クラスが中身を担当" }, { id: "r3n2", label: "各クラスが中身を担当" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r0n0", "r1n2"], ["r1n0", "r2n0"],
      ["r1n1", "r2n1"], ["r1n2", "r2n2"], ["r2n0", "r3n0"], ["r2n1", "r3n1"],
      ["r2n2", "r3n2"],
    ],
  },
  pool: {
    summary: "種類別の山は最後に戻した振る舞いから貸し、空のときだけ新しく作ります。",
    rows: [
      [{ id: "r0n0", label: "ShapeBehaviorPool<T>.Get" }],
      [{ id: "r1n0", label: "山に残っている" }, { id: "r1n1", label: "山が空" }],
      [{ id: "r2n0", label: "Pop", detail: "一つ取り出す" }, { id: "r2n1", label: "新しい T を作る" }],
      [{ id: "r3n0", label: "AddBehavior", detail: "形の一覧へ足す" }],
      [{ id: "r4n0", label: "使い終わったら Reclaim", detail: "同じ種類の山へ Push" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  movement: {
    summary: "移動は保存した速度に今回の秒数を掛け、現在位置へその分だけ足します。",
    rows: [
      [{ id: "r0n0", label: "移動の Velocity を保持" }],
      [{ id: "r1n0", label: "GameUpdate", detail: "形と今回の秒数を受け取る" }],
      [{ id: "r2n0", label: "Velocity × deltaTime", detail: "今回進む距離" }],
      [{ id: "r3n0", label: "localPosition に足す" }],
      [{ id: "r4n0", label: "次の更新は新しい位置から" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  rotation: {
    summary: "回転は角速度に今回の秒数を掛け、形をその角度だけ回します。",
    rows: [
      [{ id: "r0n0", label: "回転の AngularVelocity を保持" }],
      [{ id: "r1n0", label: "GameUpdate", detail: "形と今回の秒数を受け取る" }],
      [{ id: "r2n0", label: "AngularVelocity × deltaTime", detail: "今回回す角度" }],
      [{ id: "r3n0", label: "形の Transform.Rotate" }],
      [{ id: "r4n0", label: "次の更新は回転後の姿勢から" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  oscillation: {
    summary: "往復は形の年齢で新しい波を求め、前回との差を位置へ反映してから記録を更新します。",
    rows: [
      [{ id: "r0n0", label: "形の Age と Frequency" }],
      [{ id: "r1n0", label: "Sin で今回の波を求める" }],
      [{ id: "r2n0", label: "今回の波 − previousOscillation" }],
      [{ id: "r3n0", label: "差 × Offset", detail: "位置へ足す" }],
      [{ id: "r4n0", label: "previousOscillation を更新" }],
      [{ id: "r5n0", label: "Save", detail: "Offset・Frequency・前回の波" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  shapeUpdate: {
    summary: "Shape は年齢を進めてから一覧順に動きを呼ぶので、各動きが同じ今回の年齢を使えます。",
    rows: [
      [{ id: "r0n0", label: "Shape.GameUpdate(deltaTime)" }],
      [{ id: "r1n0", label: "Age に deltaTime を足す" }],
      [{ id: "r2n0", label: "一覧の先頭の GameUpdate" }],
      [{ id: "r3n0", label: "次の振る舞いの GameUpdate" }],
      [{ id: "r4n0", label: "一覧の末尾まで進める" }],
      [{ id: "r5n0", label: "次の固定刻みへ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  spawnConditions: {
    summary: "往復は振幅と周波数の両方が0以外のときだけ付きます。",
    rows: [
      [{ id: "r0n0", label: "SetupOscillation" }],
      [{ id: "r1n0", label: "振幅を選ぶ" }, { id: "r1n1", label: "周波数を選ぶ" }],
      [{ id: "r2n0", label: "どちらかが0か" }],
      [{ id: "r3n0", label: "0がある", detail: "何も足さず戻る" }, { id: "r3n1", label: "両方0以外", detail: "往復を借りる" }],
      [{ id: "r4n0", label: "移動・回転はそのまま" }, { id: "r4n1", label: "Offset と Frequency を設定" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n0"],
      ["r2n0", "r3n0"], ["r2n0", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"],
    ],
  },
  fixed: {
    summary: "Game は固定刻みで全形を動かしてから生成と回収を進めます。",
    rows: [
      [{ id: "r0n0", label: "FixedUpdate", detail: "読み込み中は待つ" }],
      [{ id: "r1n0", label: "Step(deltaTime)" }],
      [{ id: "r2n0", label: "今いる形を先頭から更新" }],
      [{ id: "r3n0", label: "生成の進み具合", detail: "1回分ごとに作る" }],
      [{ id: "r4n0", label: "回収の進み具合", detail: "1回分ごとに返す" }],
      [{ id: "r5n0", label: "次の固定刻みへ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  editorReturn: {
    summary: "コード読み直し後も返却済みの印がある振る舞いだけをOnEnableで山へ戻します。",
    rows: [
      [{ id: "r0n0", label: "エディターで振る舞いを返す" }],
      [{ id: "r1n0", label: "IsReclaimed = true" }],
      [{ id: "r2n0", label: "同じ種類の山へ Push" }],
      [{ id: "r3n0", label: "スクリプトを読み直す" }],
      [{ id: "r4n0", label: "ShapeBehavior.OnEnable" }],
      [{ id: "r5n0", label: "印あり", detail: "Recycle で山へ戻す" }, { id: "r5n1", label: "印なし", detail: "使用中の形とのつながりを保つ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r4n0", "r5n1"],
    ],
  },
  poolBorrow: {
    summary: "山から借りた振る舞いでは返却済みの印を消してから形へ渡すため、使用中として扱えます。",
    rows: [
      [{ id: "r0n0", label: "Get", detail: "同じ種類の山を確認" }],
      [{ id: "r1n0", label: "pool.Count > 0" }],
      [{ id: "r2n0", label: "Pop", detail: "上の振る舞いを取り出す" }],
      [{ id: "r3n0", label: "エディター", detail: "IsReclaimed = false" }],
      [{ id: "r4n0", label: "形の behaviorList に追加" }],
      [{ id: "r5n0", label: "ゾーンが今回の設定を書き込む" }],
      [{ id: "r6n0", label: "次の固定刻みで形を更新" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  enum: {
    summary: "保存された0・1・2は型の選択に使い、そのあと同じ種類のLoadへ記録を渡します。",
    rows: [
      [{ id: "r0n0", label: "ShapeBehaviorType の番号" }],
      [{ id: "r1n0", label: "0", detail: "Movement" }, { id: "r1n1", label: "1", detail: "Rotation" }, { id: "r1n2", label: "2", detail: "Oscillation" }],
      [{ id: "r2n0", label: "移動の山" }, { id: "r2n1", label: "回転の山" }, { id: "r2n2", label: "往復の山" }],
      [{ id: "r3n0", label: "Velocity を読む" }, { id: "r3n1", label: "AngularVelocity を読む" }, { id: "r3n2", label: "Offset・Frequency・前回の波を読む" }],
      [{ id: "r4n0", label: "形に選んだ振る舞いがそろう" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r0n0", "r1n2"], ["r1n0", "r2n0"],
      ["r1n1", "r2n1"], ["r1n2", "r2n2"], ["r2n0", "r3n0"], ["r2n1", "r3n1"],
      ["r2n2", "r3n2"], ["r3n0", "r4n0"], ["r3n1", "r4n0"], ["r3n2", "r4n0"],
    ],
  },
  legacy: {
    summary: "4・5版の二つの速度は、保存された順に回転と移動の振る舞いへ渡します。",
    rows: [
      [{ id: "r0n0", label: "4版または5版を読む" }],
      [{ id: "r1n0", label: "位置・回転・大きさと色を戻す" }],
      [{ id: "r2n0", label: "Age = 0" }],
      [{ id: "r3n0", label: "先に ReadVector3", detail: "Rotation の AngularVelocity" }],
      [{ id: "r4n0", label: "次に ReadVector3", detail: "Movement の Velocity" }],
      [{ id: "r5n0", label: "読み終えた形を一覧へ" }],
      [{ id: "r6n0", label: "次の更新", detail: "この二つの動きを呼ぶ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  movementSave: {
    summary: "移動の保存と読み込みは同じVelocityを受け渡し、形の位置の保存とは別に続きを支えます。",
    rows: [
      [{ id: "r0n0", label: "動いている形" }],
      [{ id: "r1n0", label: "Shape", detail: "今の位置を保存" }, { id: "r1n1", label: "Movement", detail: "Velocity を保存" }],
      [{ id: "r2n0", label: "読み込み" }],
      [{ id: "r3n0", label: "Shape", detail: "保存した位置へ" }, { id: "r3n1", label: "Movement", detail: "保存した速度へ" }],
      [{ id: "r4n0", label: "次の更新", detail: "復元位置に Velocity × 秒数を足す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n0"],
      ["r2n0", "r3n0"], ["r2n0", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n0"],
    ],
  },
  rotationSave: {
    summary: "形の姿勢と回転速度をそれぞれ戻すことで、保存した角度から同じ速さで回り続けます。",
    rows: [
      [{ id: "r0n0", label: "回転している形" }],
      [{ id: "r1n0", label: "Shape", detail: "今の姿勢を保存" }, { id: "r1n1", label: "Rotation", detail: "AngularVelocity を保存" }],
      [{ id: "r2n0", label: "読み込み" }],
      [{ id: "r3n0", label: "Shape", detail: "保存した姿勢へ" }, { id: "r3n1", label: "Rotation", detail: "保存した角速度へ" }],
      [{ id: "r4n0", label: "次の更新", detail: "角速度 × 秒数だけ回す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n0"],
      ["r2n0", "r3n0"], ["r2n0", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n0"],
    ],
  },
  phaseSave: {
    summary: "保存した位置には前回の揺れが入っているため、前回の波も保存して復元後の二重加算を防ぎます。",
    rows: [
      [{ id: "r0n0", label: "揺れている形を保存" }],
      [{ id: "r1n0", label: "Shape", detail: "ずれを含む現在位置" }, { id: "r1n1", label: "Oscillation", detail: "previousOscillation" }],
      [{ id: "r2n0", label: "保存した二つを読み戻す" }],
      [{ id: "r3n0", label: "Age から今回の波を求める" }],
      [{ id: "r4n0", label: "今回 − 保存した前回", detail: "増減した分だけを使う" }],
      [{ id: "r5n0", label: "復元した位置へ差を足す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n0"],
      ["r2n0", "r3n0"], ["r3n0", "r4n0"], ["r4n0", "r5n0"],
    ],
  },
  reusedPhase: {
    summary: "往復を返すとpreviousOscillationが0へ戻り、次に借りた形の最初の揺れを前の形と混ぜません。",
    rows: [
      [{ id: "r0n0", label: "形が工場へ返される" }],
      [{ id: "r1n0", label: "Oscillation.Recycle" }],
      [{ id: "r2n0", label: "previousOscillation = 0" }],
      [{ id: "r3n0", label: "往復用の山へ返す" }],
      [{ id: "r4n0", label: "次の形が同じ振る舞いを借りる" }],
      [{ id: "r5n0", label: "Offset と Frequency を今回の値へ" }],
      [{ id: "r6n0", label: "最初の更新", detail: "今回の波 − 0" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  directions: {
    summary: "移動の方向を選ぶ分岐は速さと分けて決め、最後に方向へ速さを掛けます。",
    rows: [
      [{ id: "r0n0", label: "GetDirectionVector", detail: "方向の選択" }],
      [{ id: "r1n0", label: "Upward", detail: "ゾーンの上" }, { id: "r1n1", label: "Outward", detail: "生成点 − ゾーン中心" }],
      [{ id: "r2n0", label: "transform.up" }, { id: "r2n1", label: "差を長さ1へ" }],
      [{ id: "r3n0", label: "Forward・Random も方向を返す" }],
      [{ id: "r4n0", label: "選んだ方向 × Speed" }],
      [{ id: "r5n0", label: "Movement.Velocity へ設定" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n0"], ["r3n0", "r4n0"], ["r4n0", "r5n0"],
    ],
  },
  generationStages: {
    summary: "ゾーンは姿勢と色を付けたあと回転・移動・往復を条件ごとに追加します。",
    rows: [
      [{ id: "r0n0", label: "工場から形を借りる" }],
      [{ id: "r1n0", label: "生成点・姿勢・大きさを設定" }],
      [{ id: "r2n0", label: "単色または部品別の色を設定" }],
      [{ id: "r3n0", label: "Angular Speed が0以外", detail: "回転を追加" }],
      [{ id: "r4n0", label: "Speed が0以外", detail: "移動を追加" }],
      [{ id: "r5n0", label: "振幅と周波数が0以外", detail: "往復を追加" }],
      [{ id: "r6n0", label: "設定した形を返す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  saveShape: {
    summary: "各振る舞いの記録の前に種類番号を置くので、異なる記録の長さでも次の動きを読めます。",
    rows: [
      [{ id: "r0n0", label: "Shape.Save", detail: "位置・姿勢・大きさ" }],
      [{ id: "r1n0", label: "色の個数 → 各部品の色" }],
      [{ id: "r2n0", label: "Age → 振る舞いの件数" }],
      [{ id: "r3n0", label: "一覧の先頭", detail: "種類番号を書く" }],
      [{ id: "r4n0", label: "同じ振る舞いの Save", detail: "その中身を書く" }],
      [{ id: "r5n0", label: "次の種類番号へ進む" }],
      [{ id: "r6n0", label: "件数分を繰り返す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  newGame: {
    summary: "新しいゲームでは形を返して一覧を空にし、生成と回収の速さや端数も0から始めます。",
    rows: [
      [{ id: "r0n0", label: "BeginNewGame", detail: "乱数の種を決める" }],
      [{ id: "r1n0", label: "生成の速さ・回収の速さを0へ" }],
      [{ id: "r2n0", label: "生成の端数・回収の端数を0へ" }],
      [{ id: "r3n0", label: "スライダーの表示をそろえる" }],
      [{ id: "r4n0", label: "一覧の各形を Recycle" }],
      [{ id: "r5n0", label: "各形の振る舞いも山へ返る" }],
      [{ id: "r6n0", label: "shapes.Clear", detail: "一覧を空にする" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  loadWait: {
    summary: "形を戻す処理はレベルの読み込みを待ち、全値を読んでから通常の更新へ戻ります。",
    rows: [
      [{ id: "r0n0", label: "LoadGame", detail: "ファイルを開く" }],
      [{ id: "r1n0", label: "生成・回収と乱数の状態を読む" }],
      [{ id: "r2n0", label: "BeginNewGame", detail: "現在の形を返す" }],
      [{ id: "r3n0", label: "LoadGameState", detail: "IsLoading をオン" }],
      [{ id: "r4n0", label: "LoadSceneAsync の完了を待つ" }],
      [{ id: "r5n0", label: "レベル → 各形の記録を読む" }],
      [{ id: "r6n0", label: "ファイルを閉じる", detail: "IsLoading をオフ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
} satisfies Record<string, ConceptDiagram>;

export const satellitesDiagrams = {
  registration: {
    summary: "工場から借りるたびに親も衛星も登録するので、一回の生成が複数個でも一覧へ一度ずつ入ります。",
    rows: [
      [{ id: "r0n0", label: "SpawnShapes" }],
      [{ id: "r1n0", label: "親を工場から借りる", detail: "Game へ登録" }],
      [{ id: "r2n0", label: "親の姿勢・色・動きを設定" }],
      [{ id: "r3n0", label: "Amount の数だけ繰り返す" }],
      [{ id: "r4n0", label: "衛星を工場から借りる", detail: "Game へ登録" }],
      [{ id: "r5n0", label: "衛星を親へ結び付ける" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  orbit: {
    summary: "親の現在位置へ二本の矢印で作る円のずれを足すため、親が移動しても同じ半径で回れます。",
    rows: [
      [{ id: "r0n0", label: "年齢 × 周波数", detail: "円の角度を求める" }],
      [{ id: "r1n0", label: "cosOffset × Cos" }, { id: "r1n1", label: "sinOffset × Sin" }],
      [{ id: "r2n0", label: "二つのずれを足す" }],
      [{ id: "r3n0", label: "親の現在位置へ足す" }],
      [{ id: "r4n0", label: "衛星の今回の位置" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n0"],
      ["r2n0", "r3n0"], ["r3n0", "r4n0"],
    ],
  },
  generation: {
    summary: "形と貸出番号の両方を確かめることで、同じ形を借り直した新しい親へ衛星が飛び移るのを防ぎます。",
    rows: [
      [{ id: "r0n0", label: "衛星が覚える組", detail: "親の形 + 貸出番号" }],
      [{ id: "r1n0", label: "親を工場へ返す", detail: "InstanceId が進む" }],
      [{ id: "r2n0", label: "同じ形を再び借りる", detail: "形そのものは同じ" }],
      [{ id: "r3n0", label: "IsValid", detail: "覚えた番号と今の番号が違う" }],
      [{ id: "r4n0", label: "衛星は公転をやめる" }],
      [{ id: "r5n0", label: "直前の移動速度で離れる" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  resolve: {
    summary: "衛星1番から親4番への参照は、4番まで読み終えたあとで番号を実際の形へ結び直します。",
    rows: [
      [{ id: "r0n0", label: "保存を先頭から読む" }],
      [{ id: "r1n0", label: "1番の衛星", detail: "親の番号4だけ覚える" }],
      [{ id: "r2n0", label: "4番の親", detail: "一覧へ登録" }],
      [{ id: "r3n0", label: "全員を読み終える" }],
      [{ id: "r4n0", label: "ResolveShapeInstances", detail: "一覧の4番を探す" }],
      [{ id: "r5n0", label: "親の形 + 今の貸出番号", detail: "衛星1番へ結び直す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  population: {
    summary: "親と衛星3個を三組出すと12個になり、上限8へ戻るまで回収を繰り返します。",
    rows: [
      [{ id: "r0n0", label: "一組", detail: "親1個 + 衛星3個" }],
      [{ id: "r1n0", label: "三組を生成", detail: "4 × 3 = 12個" }],
      [{ id: "r2n0", label: "Population Limit = 8" }],
      [{ id: "r3n0", label: "12個 > 8個", detail: "一つ選んで回収" }],
      [{ id: "r4n0", label: "まだ8個より多い", detail: "回収を繰り返す" }],
      [{ id: "r5n0", label: "8個で止まる", detail: "親を失った衛星は離れる" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  intRange: {
    summary: "整数のRandom.Rangeは上限を含まないため、Amountの最大3も選ぶには4を渡します。",
    rows: [
      [{ id: "r0n0", label: "Amount の範囲", detail: "0〜3" }],
      [{ id: "r1n0", label: "整数の Random.Range", detail: "右端は含まない" }],
      [{ id: "r2n0", label: "渡す範囲", detail: "0 以上 4 未満" }],
      [{ id: "r3n0", label: "0個・1個" }, { id: "r3n1", label: "2個・3個" }],
      [{ id: "r4n0", label: "選んだ数だけ衛星を作る" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r2n0", "r3n1"],
      ["r3n0", "r4n0"], ["r3n1", "r4n0"],
    ],
  },
  savedReference: {
    summary: "親の保存番号は読み込んだ時点では保留し、全員がそろったあと実際の親と貸出番号へ変わります。",
    rows: [
      [{ id: "r0n0", label: "ファイルに書かれた親番号" }],
      [{ id: "r1n0", label: "−1", detail: "親がいない" }, { id: "r1n1", label: "一覧内の番号", detail: "まだ形は覚えない" }],
      [{ id: "r2n0", label: "結び直しは不要" }, { id: "r2n1", label: "全員を戻して Resolve" }],
      [{ id: "r3n0", label: "親なしのまま" }, { id: "r3n1", label: "一覧から親を取得" }],
      [{ id: "r4n0", label: "公転の接続なし" }, { id: "r4n1", label: "今の InstanceId を記録" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"],
    ],
  },
  departure: {
    summary: "親を失った更新では、衛星に直前の位置差から求めた移動を付けて公転の振る舞いを外します。",
    rows: [
      [{ id: "r0n0", label: "Satellite.GameUpdate" }],
      [{ id: "r1n0", label: "親の貸出番号が有効" }, { id: "r1n1", label: "親の貸出番号が無効" }],
      [{ id: "r2n0", label: "親を中心に位置を更新" }, { id: "r2n1", label: "今回位置 − 前回位置" }],
      [{ id: "r3n0", label: "true を返す" }, { id: "r3n1", label: "deltaTime で割り移動へ渡す" }],
      [{ id: "r4n0", label: "公転を続ける" }, { id: "r4n1", label: "false を返し公転を外す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r0n0", "r1n1"], ["r1n0", "r2n0"], ["r1n1", "r2n1"],
      ["r2n0", "r3n0"], ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"],
    ],
  },
  removeBehavior: {
    summary: "falseを返した振る舞いを外した位置へ次の振る舞いが詰まるため、添字を戻して更新を続けます。",
    rows: [
      [{ id: "r0n0", label: "Shape が振る舞いを更新" }],
      [{ id: "r1n0", label: "GameUpdate の戻り値を確認" }],
      [{ id: "r2n0", label: "true", detail: "次の添字へ" }, { id: "r2n1", label: "false", detail: "その振る舞いを回収" }],
      [{ id: "r3n0", label: "次の動きを更新" }, { id: "r3n1", label: "RemoveAt で一覧を詰める" }],
      [{ id: "r4n0", label: "末尾まで続ける" }, { id: "r4n1", label: "i を戻し同じ位置を次に更新" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r2n0", "r3n0"],
      ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"],
    ],
  },
  factoryRegister: {
    summary: "ShapeFactoryは借りた形を有効にしてGameへ登録してから返すので、生成と読み込みの登録口がそろいます。",
    rows: [
      [{ id: "r0n0", label: "ShapeFactory.Get" }],
      [{ id: "r1n0", label: "プールか Prefab から形を取る" }],
      [{ id: "r2n0", label: "材質・色を初期化" }],
      [{ id: "r3n0", label: "形を有効にする" }],
      [{ id: "r4n0", label: "Game.Instance.AddShape", detail: "SaveIndex を割り当てる" }],
      [{ id: "r5n0", label: "借りた形を呼び出し元へ返す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  satelliteSetup: {
    summary: "親の大きさに倍率を掛けてから公転を初期化し、衛星の初期位置も円上へそろえます。",
    rows: [
      [{ id: "r0n0", label: "CreateSatelliteFor(親)" }],
      [{ id: "r1n0", label: "衛星を工場から借りる" }],
      [{ id: "r2n0", label: "衛星の大きさ", detail: "親の大きさ × Relative Scale" }],
      [{ id: "r3n0", label: "衛星の色を設定" }],
      [{ id: "r4n0", label: "Satellite.Initialize", detail: "親・半径・周波数を渡す" }],
      [{ id: "r5n0", label: "年齢0で位置を求める", detail: "前回位置も同じにする" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  levelLimit: {
    summary: "GameLevelの上限をGameが固定刻みで読み、0以下なら個数の制限を行いません。",
    rows: [
      [{ id: "r0n0", label: "GameLevel の PopulationLimit" }],
      [{ id: "r1n0", label: "Game.Step で上限を読む" }],
      [{ id: "r2n0", label: "上限が正" }, { id: "r2n1", label: "上限が0以下" }],
      [{ id: "r3n0", label: "全体数と比べる" }, { id: "r3n1", label: "制限による回収なし" }],
      [{ id: "r4n0", label: "超えた分を回収する" }, { id: "r4n1", label: "通常の更新を続ける" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r2n0", "r3n0"],
      ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"],
    ],
  },
  saveIndices: {
    summary: "回収で末尾の形を穴へ移すとき、その形のSaveIndexも穴の番号へ直します。",
    rows: [
      [{ id: "r0n0", label: "回収する形の添字を選ぶ" }],
      [{ id: "r1n0", label: "その形を Recycle" }],
      [{ id: "r2n0", label: "末尾の形を選ぶ" }],
      [{ id: "r3n0", label: "末尾の SaveIndex を穴の添字へ" }],
      [{ id: "r4n0", label: "末尾の形を穴へ移す" }],
      [{ id: "r5n0", label: "一覧の末尾を削除" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  orbitPlane: {
    summary: "ほぼ平行な矢印で外積が短くなった場合は選び直し、使える円の二方向を作ります。",
    rows: [
      [{ id: "r0n0", label: "ランダムな回転軸を選ぶ" }],
      [{ id: "r1n0", label: "軸と別の矢印で Cross" }],
      [{ id: "r2n0", label: "結果を長さ1へ" }],
      [{ id: "r3n0", label: "長さの二乗 < 0.1 か" }],
      [{ id: "r4n0", label: "短い", detail: "別の矢印でやり直す" }, { id: "r4n1", label: "十分", detail: "cosOffset として使う" }],
      [{ id: "r5n0", label: "cosOffset と軸で Cross", detail: "sinOffset を作る" }],
      [{ id: "r6n0", label: "両方へ同じ半径を掛ける" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r3n0", "r4n1"], ["r4n1", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  tidal: {
    summary: "衛星の自転へ公転と逆向きの角速度を付け、親へ向ける面をそろえます。",
    rows: [
      [{ id: "r0n0", label: "公転の回転軸と frequency" }],
      [{ id: "r1n0", label: "InverseTransformDirection", detail: "衛星から見た軸へ" }],
      [{ id: "r2n0", label: "−360 × frequency", detail: "一周あたりの角速度" }],
      [{ id: "r3n0", label: "RotationShapeBehavior を追加" }],
      [{ id: "r4n0", label: "AngularVelocity に設定" }],
      [{ id: "r5n0", label: "公転が位置を更新" }],
      [{ id: "r6n0", label: "回転が姿勢を更新" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  initialPosition: {
    summary: "初期化で年齢0の公転位置を先に求め、その位置をpreviousPositionにも入れて最初の速度の飛びを防ぎます。",
    rows: [
      [{ id: "r0n0", label: "Satellite.Initialize" }],
      [{ id: "r1n0", label: "親の形と貸出番号を覚える" }],
      [{ id: "r2n0", label: "半径と周波数で円の矢印を作る" }],
      [{ id: "r3n0", label: "GameUpdate(shape, 0)", detail: "初期位置を円上へ" }],
      [{ id: "r4n0", label: "previousPosition", detail: "初期位置と同じ値へ" }],
      [{ id: "r5n0", label: "直後に親が消えた場合" }],
      [{ id: "r6n0", label: "位置差は0", detail: "急な飛び出しを防ぐ" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  orbitSave: {
    summary: "公転の保存では親番号だけでなく円の矢印と前回位置も戻し、同じ軌道と離れる速さを保ちます。",
    rows: [
      [{ id: "r0n0", label: "Satellite.Save" }],
      [{ id: "r1n0", label: "親の SaveIndex を書く" }],
      [{ id: "r2n0", label: "frequency を書く" }],
      [{ id: "r3n0", label: "cosOffset → sinOffset" }],
      [{ id: "r4n0", label: "previousPosition を書く" }],
      [{ id: "r5n0", label: "Load", detail: "同じ順で読む" }],
      [{ id: "r6n0", label: "全員がそろったら親を結び直す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  invalidParent: {
    summary: "親番号を調べて範囲外や自分自身への参照を断ることで、誤った形へ公転をつなぎません。",
    rows: [
      [{ id: "r0n0", label: "保存した親番号を受け取る" }],
      [{ id: "r1n0", label: "−1 より小さいか", detail: "小さければ保存のエラー" }],
      [{ id: "r2n0", label: "全員がそろって Resolve" }],
      [{ id: "r3n0", label: "一覧の外・形なし", detail: "保存のエラー" }],
      [{ id: "r4n0", label: "実在する親へ結び直す" }],
      [{ id: "r5n0", label: "Shape が自分自身か", detail: "同じなら保存のエラー" }],
      [{ id: "r6n0", label: "正しい別の形だけが親になる" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  returnInstance: {
    summary: "返却時に貸出番号を進めてから振る舞いを外すため、衛星が持つ古い組はすぐ無効になります。",
    rows: [
      [{ id: "r0n0", label: "親の Shape.Recycle" }],
      [{ id: "r1n0", label: "Age = 0" }],
      [{ id: "r2n0", label: "InstanceId を一つ進める" }],
      [{ id: "r3n0", label: "各振る舞いを山へ返す" }],
      [{ id: "r4n0", label: "振る舞いの一覧を空にする" }],
      [{ id: "r5n0", label: "OriginFactory.Reclaim" }],
      [{ id: "r6n0", label: "形を同じプールで再利用", detail: "古い貸出番号は一致しない" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  resolveEach: {
    summary: "Gameは全形を登録したあと各形へ結び直しを頼み、Shapeは自分の振る舞いすべてへ渡します。",
    rows: [
      [{ id: "r0n0", label: "Game", detail: "全形の Load を完了" }],
      [{ id: "r1n0", label: "一覧の先頭の Shape" }],
      [{ id: "r2n0", label: "Shape.ResolveShapeInstances" }],
      [{ id: "r3n0", label: "一覧の各振る舞いへ通知" }],
      [{ id: "r4n0", label: "衛星だけが親番号を解決" }],
      [{ id: "r5n0", label: "次の Shape へ進む" }],
      [{ id: "r6n0", label: "全員の親のつながりを戻す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  scale: {
    summary: "本文の親の大きさ2と倍率0.25では、衛星の大きさは0.5になります。",
    rows: [
      [{ id: "r0n0", label: "親の localScale", detail: "大きさ2" }],
      [{ id: "r1n0", label: "Relative Scale", detail: "0.25" }],
      [{ id: "r2n0", label: "衛星の大きさを計算", detail: "2 × 0.25" }],
      [{ id: "r3n0", label: "衛星の localScale", detail: "大きさ0.5" }],
      [{ id: "r4n0", label: "親とは別の形", detail: "位置は公転で決まる" }],
      [{ id: "r5n0", label: "親が移動しても", detail: "大きさの倍率はそのまま" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"],
    ],
  },
  countLoop: {
    summary: "選んだ衛星の個数だけCreateSatelliteForを呼ぶので、0個なら親だけ、3個なら親と三つの衛星を作ります。",
    rows: [
      [{ id: "r0n0", label: "satellite.amount から個数を選ぶ" }],
      [{ id: "r1n0", label: "for", detail: "i = 0 から始める" }],
      [{ id: "r2n0", label: "i < satelliteCount か" }],
      [{ id: "r3n0", label: "いいえ", detail: "衛星を作らず終了" }, { id: "r3n1", label: "はい", detail: "CreateSatelliteFor(親)" }],
      [{ id: "r4n0", label: "親はそのまま残る" }, { id: "r4n1", label: "衛星を一つ登録し i を増やす", detail: "i を増やして条件へ戻る" }],
      [{ id: "r5n0", label: "指定した個数で繰り返し終了" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r2n0", "r3n1"],
      ["r3n0", "r4n0"], ["r3n1", "r4n1"], ["r4n0", "r5n0"], ["r4n1", "r5n0"],
    ],
  },
  compositeChoice: {
    summary: "複合ゾーンが子へ任せる場合は子の衛星設定を使い、上書きする場合は複合ゾーンの衛星設定を使います。",
    rows: [
      [{ id: "r0n0", label: "CompositeSpawnZone.SpawnShapes" }],
      [{ id: "r1n0", label: "overrideConfig を確認" }],
      [{ id: "r2n0", label: "オン", detail: "base.SpawnShapes" }, { id: "r2n1", label: "オフ", detail: "子の SpawnShapes" }],
      [{ id: "r3n0", label: "複合ゾーンの工場・色・衛星設定" }, { id: "r3n1", label: "選んだ子の工場・色・衛星設定" }],
      [{ id: "r4n0", label: "子から生成点を取る" }, { id: "r4n1", label: "子が生成点も選ぶ" }],
      [{ id: "r5n0", label: "工場が親と衛星を一度ずつ登録" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r1n0", "r2n1"], ["r2n0", "r3n0"],
      ["r2n1", "r3n1"], ["r3n0", "r4n0"], ["r3n1", "r4n1"], ["r4n0", "r5n0"],
      ["r4n1", "r5n0"],
    ],
  },
  nextZone: {
    summary: "順番を使う複合ゾーンは今回の子番号を返したあと次の番号を進め、保存では次回の番号を記録します。",
    rows: [
      [{ id: "r0n0", label: "NextIndex", detail: "nextSequentialIndex を保管" }],
      [{ id: "r1n0", label: "次回の番号を一つ増やす" }],
      [{ id: "r2n0", label: "末尾なら0へ戻す" }],
      [{ id: "r3n0", label: "保管した今回の子で生成" }],
      [{ id: "r4n0", label: "Save", detail: "次回の番号を書く" }],
      [{ id: "r5n0", label: "Load", detail: "子の数の範囲内か確認" }],
      [{ id: "r6n0", label: "次回の生成", detail: "保存した子から" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  poolOwnership: {
    summary: "工場が回収を受けたとき作り元を調べるので、衛星も自分を作った工場のプールへ戻ります。",
    rows: [
      [{ id: "r0n0", label: "親または衛星の Recycle" }],
      [{ id: "r1n0", label: "覚えている OriginFactory.Reclaim" }],
      [{ id: "r2n0", label: "作り元がこの工場か" }],
      [{ id: "r3n0", label: "違う", detail: "エラーで止める" }, { id: "r3n1", label: "同じ", detail: "返却を続ける" }],
      [{ id: "r4n0", label: "プールへ追加しない" }, { id: "r4n1", label: "専用の PoolScene へ移す" }],
      [{ id: "r5n0", label: "形番号別のプールで無効にする" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r2n0", "r3n1"],
      ["r3n0", "r4n0"], ["r3n1", "r4n1"], ["r4n1", "r5n0"],
    ],
  },
  rebuildPool: {
    summary: "工場の取り置き一覧を作り直すときは、専用シーン内の無効な形だけを形番号で振り分けます。",
    rows: [
      [{ id: "r0n0", label: "PreparePools", detail: "配列がなければ用意" }],
      [{ id: "r1n0", label: "工場の PoolScene を取得" }],
      [{ id: "r2n0", label: "シーン内の根元の物を調べる" }],
      [{ id: "r3n0", label: "無効な物だけを候補へ" }],
      [{ id: "r4n0", label: "Shape と OriginFactory を確認" }],
      [{ id: "r5n0", label: "その ShapeId の一覧へ追加" }],
      [{ id: "r6n0", label: "次の Get", detail: "同じ形番号から貸し出す" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  gameSave: {
    summary: "Gameは一覧順に番号と形の中身を保存し、衛星の親番号もその時点の一覧の添字を使います。",
    rows: [
      [{ id: "r0n0", label: "SaveGame", detail: "6版で保存" }],
      [{ id: "r1n0", label: "全体の件数とゲームの状態" }],
      [{ id: "r2n0", label: "レベルの保存対象を順に書く" }],
      [{ id: "r3n0", label: "先頭の形", detail: "工場・形・材質番号" }],
      [{ id: "r4n0", label: "その形の Save", detail: "年齢・各振る舞い" }],
      [{ id: "r5n0", label: "衛星", detail: "親の SaveIndex を記録" }],
      [{ id: "r6n0", label: "次の形へ進む" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"],
    ],
  },
  loadGame: {
    summary: "保存された親が後ろにいても、レベルと全形を戻してから結び直すので参照を復元できます。",
    rows: [
      [{ id: "r0n0", label: "LoadGame", detail: "保存した状態を読む" }],
      [{ id: "r1n0", label: "現在の形を返す" }],
      [{ id: "r2n0", label: "保存されたレベルの読み込みを待つ" }],
      [{ id: "r3n0", label: "レベルの保存対象を戻す" }],
      [{ id: "r4n0", label: "全形を保存順に借りる" }],
      [{ id: "r5n0", label: "各形の記録を読み戻す" }],
      [{ id: "r6n0", label: "全形の ResolveShapeInstances" }],
      [{ id: "r7n0", label: "通常の固定刻みへ戻る" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"], ["r6n0", "r7n0"],
    ],
  },
  capTiming: {
    summary: "個数制限は今いる形の更新と生成・回収のあとで調べるので、一回の生成で上限を超えても同じStepで収めます。",
    rows: [
      [{ id: "r0n0", label: "FixedUpdate", detail: "Step(deltaTime)" }],
      [{ id: "r1n0", label: "今いる全形を更新" }],
      [{ id: "r2n0", label: "生成の進み具合を足す" }],
      [{ id: "r3n0", label: "1回分ごとに親と衛星を生成" }],
      [{ id: "r4n0", label: "回収の進み具合を処理" }],
      [{ id: "r5n0", label: "正の PopulationLimit を読む" }],
      [{ id: "r6n0", label: "超えている間だけ回収を繰り返す" }],
      [{ id: "r7n0", label: "上限以内で今回の Step 終了" }],
    ],
    edges: [
      ["r0n0", "r1n0"], ["r1n0", "r2n0"], ["r2n0", "r3n0"], ["r3n0", "r4n0"],
      ["r4n0", "r5n0"], ["r5n0", "r6n0"], ["r6n0", "r7n0"],
    ],
  },
} satisfies Record<string, ConceptDiagram>;
