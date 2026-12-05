import type { ConceptDiagram } from '../reference/concept-diagram';

export const reactiveDiagrams = {
  trigger: {
    summary: '加速領域へ入った物や滞在する物のColliderからRigidbodyを探し、見つかった物だけを押すので、子のColliderからも親の速度を変えられます。',
    rows: [
      [{ id: 'collider', label: '入った・中にいる Collider', detail: '子に付いていてもよい' }],
      [{ id: 'lookup', label: 'attachedRigidbody', detail: 'この物を動かす Rigidbody を探す', code: true }],
      [{ id: 'found', label: 'Rigidbody あり', detail: '親にあっても見つかる' }, { id: 'missing', label: 'Rigidbody なし', detail: '押す処理を呼ばない' }],
      [{ id: 'accelerate', label: 'Accelerate を呼ぶ', detail: '見つけた Rigidbody を渡す' }],
      [{ id: 'write', label: '相手の速度へ反映', detail: '領域自身の速度は変えない' }],
    ],
    edges: [['collider', 'lookup'], ['lookup', 'found'], ['lookup', 'missing'], ['found', 'accelerate'], ['accelerate', 'write']],
  },
  acceleration: {
    summary: '領域から見た上向きの速さが10未満の場合だけ、加速度0なら即座に10へ、10なら物理更新ごとに10へ近づけます。',
    rows: [
      [{ id: 'enter', label: '入域・滞在の通知', detail: '相手の Rigidbody' }],
      [{ id: 'check', label: '領域の上向きの速さ', detail: '10未満だけ変更' }, { id: 'keep', label: 'すでに10以上', detail: '変更せず終了' }],
      [{ id: 'instant', label: 'Acceleration = 0', detail: '上向きの速さ → 10' }, { id: 'gradual', label: 'Acceleration = 10', detail: '一回に最大 10 × 物理の時間' }],
      [{ id: 'output', label: '速度を Rigidbody へ戻す', detail: '横へ進む速さは保持', tone: 'success' }],
    ],
    edges: [['enter', 'check'], ['enter', 'keep'], ['check', 'instant'], ['check', 'gradual'], ['instant', 'output'], ['gradual', 'output']],
  },
  directions: {
    summary: '球の速度を領域の向きへ直し、Yだけを変えて元の向きへ戻すので、領域を傾けてもその上向きへ押せます。',
    rows: [
      [{ id: 'world', label: '球の速度', detail: 'シーン全体の向き' }],
      [{ id: 'local', label: 'InverseTransformDirection', detail: '領域から見た X・Y・Z', code: true }],
      [{ id: 'side', label: 'X・Z', detail: 'そのまま残す' }, { id: 'up', label: 'Y', detail: '領域の上向きへ加速' }],
      [{ id: 'back', label: 'TransformDirection', detail: '傾けた領域の上へ押す', code: true, tone: 'success' }],
    ],
    edges: [['world', 'local'], ['local', 'side'], ['local', 'up'], ['side', 'back'], ['up', 'back']],
  },
  snap: {
    summary: '加速後に接地補正の待機だけを始め、ジャンプの使用回数は変えないので、押し上げと空中ジャンプの回復を区別できます。',
    rows: [
      [{ id: 'accelerate', label: '上向きの速度を書き込む', detail: 'AccelerationZone' }],
      [{ id: 'sphere', label: 'ReactiveSphere がある', detail: 'PreventSnapToGround()', code: true }],
      [{ id: 'wait', label: 'stepsSinceLastJump', detail: '−1へ変更', code: true }, { id: 'phase', label: 'jumpPhase', detail: '使用回数を保持', code: true }],
      [{ id: 'launch', label: '接地補正を数回休む', detail: '台から離れる速度を保つ', tone: 'success' }, { id: 'remain', label: '空中ジャンプ', detail: '残り回数は増えない' }],
    ],
    edges: [['accelerate', 'sphere'], ['sphere', 'wait'], ['sphere', 'phase'], ['wait', 'launch'], ['phase', 'remain']],
  },
  occupancy: {
    summary: '球と箱の二つを入れてから順に出すと、最初の入域だけで緑になり、箱が残っている間は緑を保ち、最後の退域で赤へ戻ります。',
    rows: [
      [{ id: 'empty', label: '入る前', detail: '記録は空・赤' }],
      [{ id: 'sphere', label: '球が入る', detail: '空なので最初の通知 → 緑' }],
      [{ id: 'box', label: '箱も入る', detail: '記録に球と箱・通知なし' }],
      [{ id: 'one', label: '球だけ出る', detail: '箱が残る・緑のまま' }],
      [{ id: 'last', label: '箱も出る', detail: '記録が空 → 最後の通知 → 赤', tone: 'success' }],
    ],
    edges: [['empty', 'sphere'], ['sphere', 'box'], ['box', 'one'], ['one', 'last']],
  },
  material: {
    summary: '最初の入域の通知がSelectへ1を渡すと緑、最後の退域が0を渡すと赤を選び、素材自体を書き換えず表示を切り替えます。',
    rows: [
      [{ id: 'enter', label: 'On First Enter', detail: 'Select(1)' }, { id: 'exit', label: 'On Last Exit', detail: 'Select(0)' }],
      [{ id: 'one', label: '番号1の素材', detail: '緑' }, { id: 'zero', label: '番号0の素材', detail: '赤' }],
      [{ id: 'select', label: 'MaterialSelector', detail: '範囲内の番号だけ受け取る' }],
      [{ id: 'renderer', label: 'MeshRenderer.sharedMaterial', detail: '選んだ素材を割り当てる', code: true }],
      [{ id: 'view', label: 'Cube の表示が切り替わる', detail: '用意した素材そのものは保持' }],
    ],
    edges: [['enter', 'one'], ['exit', 'zero'], ['one', 'select'], ['zero', 'select'], ['select', 'renderer'], ['renderer', 'view']],
  },
  disappearance: {
    summary: '領域内の物が消えて退域の通知が来なくても、物理更新で記録から除き、最後の一つなら退域を知らせて確認を休みます。',
    rows: [
      [{ id: 'record', label: '記録された Collider', detail: 'FixedUpdate で確認' }],
      [{ id: 'alive', label: '存在し、有効', detail: '記録を残す' }, { id: 'gone', label: '消えた・非アクティブ', detail: '記録から取り除く' }],
      [{ id: 'remaining', label: 'まだ記録がある', detail: '次の物理更新も確認' }, { id: 'empty', label: '最後の一つがなくなる', detail: 'On Last Exit' }],
      [{ id: 'sleep', label: 'enabled = false', detail: '次の入域まで確認を休む', code: true }],
    ],
    edges: [['record', 'alive'], ['record', 'gone'], ['alive', 'remaining'], ['gone', 'remaining'], ['gone', 'empty'], ['empty', 'sleep']],
  },
  reverse: {
    summary: '往復を有効にした進み具合が1を0.02越えると、2から引いて0.98へ戻し、次の物理更新から減る向きへ折り返します。',
    rows: [
      [{ id: 'advance', label: '物理更新で進める', detail: 'value += 物理の時間 ÷ Duration' }],
      [{ id: 'beyond', label: '1を0.02越えた例', detail: 'value = 1.02' }],
      [{ id: 'reflect', label: 'Auto Reverse が有効', detail: '2 − 1.02 = 0.98' }, { id: 'stop', label: 'Auto Reverse が無効', detail: '1で停止' }],
      [{ id: 'back', label: 'Reversed = true', detail: '次から進み具合を減らす', code: true }, { id: 'disabled', label: 'enabled = false', detail: '端で更新を休む', code: true }],
    ],
    edges: [['advance', 'beyond'], ['beyond', 'reflect'], ['beyond', 'stop'], ['reflect', 'back'], ['stop', 'disabled']],
  },
  smoothing: {
    summary: '同じ進み具合をそのまま通知する場合とSmoothstepで変えて通知する場合は、内部の進み具合を共有し、出発と到着の値を保ちます。',
    rows: [
      [{ id: 'value', label: '内部の進み具合 value', detail: '0 → 0.5 → 1' }],
      [{ id: 'plain', label: 'Smoothstep 無効', detail: 'value をそのまま使う' }, { id: 'smooth', label: 'Smoothstep 有効', detail: '3v² − 2v³ を使う' }],
      [{ id: 'linear', label: '等しい時間に同じ量を進む', detail: '通知の値' }, { id: 'eased', label: '出発・到着をゆっくりにする', detail: '通知の値' }],
      [{ id: 'endpoints', label: '出発0・途中0.5・到着1は共通', detail: '途中の進み方だけが変わる' }],
      [{ id: 'event', label: 'On Value Changed', detail: '選ばれた値を通知する' }],
    ],
    edges: [['value', 'plain'], ['value', 'smooth'], ['plain', 'linear'], ['smooth', 'eased'], ['linear', 'endpoints'], ['eased', 'endpoints'], ['endpoints', 'event']],
  },
  position: {
    summary: 'Duration 3の進み具合を固定値にせず通知から位置補間へ渡すと、Fromの高さ0からToの高さ3まで床が移ります。',
    rows: [
      [{ id: 'time', label: 'AutomaticSlider', detail: 'Duration = 3' }],
      [{ id: 'event', label: 'On Value Changed', detail: 'Dynamic float で現在値を渡す' }],
      [{ id: 'from', label: '進み具合 0', detail: '(0, 0, 0)' }, { id: 'to', label: '進み具合 1', detail: '(0, 3, 0)' }],
      [{ id: 'interpolate', label: 'PositionInterpolator', detail: '両端の間の位置を求める' }],
      [{ id: 'move', label: 'Rigidbody.MovePosition', detail: '物理更新で床へ移動を伝える', code: true, tone: 'success' }],
    ],
    edges: [['time', 'event'], ['event', 'from'], ['event', 'to'], ['from', 'interpolate'], ['to', 'interpolate'], ['interpolate', 'move']],
  },
  door: {
    summary: '入域と退域の通知では先にReversedを決め、次にenabledを有効にするので、停止した床も正しい向きへ再開します。',
    rows: [
      [{ id: 'enter', label: 'On First Enter', detail: '最初に入る' }, { id: 'exit', label: 'On Last Exit', detail: '最後に出る' }],
      [{ id: 'forward', label: '先に向きを決める', detail: 'Reversed = false', code: true }, { id: 'reverse', label: '先に向きを決める', detail: 'Reversed = true', code: true }],
      [{ id: 'enableForward', label: '次に動き始める', detail: 'enabled = true', code: true }, { id: 'enableBack', label: '次に動き始める', detail: 'enabled = true', code: true }],
      [{ id: 'to', label: '現在位置 → To', detail: '進み具合を増やす' }, { id: 'from', label: '現在位置 → From', detail: '進み具合を減らす' }],
    ],
    edges: [['enter', 'forward'], ['exit', 'reverse'], ['forward', 'enableForward'], ['reverse', 'enableBack'], ['enableForward', 'to'], ['enableBack', 'from']],
  },
  relative: {
    summary: 'Relative ToがあるとFromとToの両方を親の位置・向き・大きさで変えてから補間し、空なら二点をそのまま使います。',
    rows: [
      [{ id: 'ends', label: 'From / To', detail: '(0, 0, 0) / (0, 3, 0)' }],
      [{ id: 'parent', label: 'Relative To あり', detail: '動かない親を基準にする' }, { id: 'world', label: 'Relative To なし', detail: 'シーン全体の位置' }],
      [{ id: 'convert', label: '両端を TransformPoint', detail: '親の位置・向き・大きさを反映' }, { id: 'keep', label: '両端をそのまま使う', detail: '基準を変えない' }],
      [{ id: 'lerp', label: 'LerpUnclamped', detail: '同じ進み具合で二点の間へ' }],
    ],
    edges: [['ends', 'parent'], ['ends', 'world'], ['parent', 'convert'], ['world', 'keep'], ['convert', 'lerp'], ['keep', 'lerp']],
  },
} satisfies Record<string, ConceptDiagram>;
