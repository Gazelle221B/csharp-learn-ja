import type { ConceptDiagram } from '../reference/concept-diagram';

export const climbingDiagrams = {
  updates: {
    summary: 'Updateでは登りたい入力を残し、物理更新で実際の接触を調べてから登る速さと加速度を選ぶので、入力を読んだ時点の状態に固定されません。',
    rows: [
      [{ id: 'input', label: 'Update', detail: 'IsPressed() で押し続ける操作を読む' }],
      [{ id: 'desire', label: 'desiresClimbing', detail: '登りたいかを残す', code: true }],
      [{ id: 'contact', label: '接触の知らせ', detail: '角度・レイヤーと入力を確認' }],
      [{ id: 'state', label: '物理更新で状態を決める', detail: 'CheckClimbing を先に調べる' }],
      [{ id: 'speed', label: 'その状態から速度を調整', detail: '登るときは速さ2・加速度20' }],
    ],
    edges: [['input', 'desire'], ['desire', 'contact'], ['contact', 'state'], ['state', 'speed']],
  },
  contacts: {
    summary: '接触をまず床として調べ、床以外では急な面と登れる面を別々に記録するので、一枚の壁が両方の候補に入れます。',
    rows: [
      [{ id: 'normal', label: '接触の法線と上向き', detail: '内積で面の傾きを調べる' }],
      [{ id: 'floor', label: '床の条件を満たす', detail: '床の数と法線へ加える' }, { id: 'other', label: '床の条件を満たさない', detail: '壁などの接触' }],
      [{ id: 'steep', label: '急な面の条件', detail: '急な面へ記録' }, { id: 'climb', label: '登る入力・角度・レイヤー', detail: '登れる面へ記録' }],
      [{ id: 'separate', label: '壁の二つの記録', detail: '急な面と登れる面は両立する' }],
    ],
    edges: [['normal', 'floor'], ['normal', 'other'], ['other', 'steep'], ['other', 'climb'], ['steep', 'separate'], ['climb', 'separate']],
  },
  permission: {
    summary: '同じ角度の二枚の壁でも、Unclimbableを除いたClimb Maskでは片方だけ登れる接触として記録されます。',
    rows: [
      [{ id: 'input', label: '登るボタンを押して接触', detail: '角度の上限140度以内' }],
      [{ id: 'blue', label: '登れるレイヤー', detail: '青い壁' }, { id: 'orange', label: 'Unclimbable', detail: 'オレンジ色の壁' }],
      [{ id: 'included', label: 'Climb Mask に含む', detail: '登れる接触へ加える' }, { id: 'excluded', label: 'Climb Mask から除外', detail: '登れる接触へ加えない' }],
      [{ id: 'climb', label: '登る接触がある', detail: '壁をつかめる' }, { id: 'fall', label: '登る接触を失う', detail: '通常の動きへ戻る' }],
    ],
    edges: [['input', 'blue'], ['input', 'orange'], ['blue', 'included'], ['orange', 'excluded'], ['included', 'climb'], ['excluded', 'fall']],
  },
  order: {
    summary: '状態の判定で登る接触を先に使うため、床と壁へ同時に触れた球も壁の法線に沿って登れます。',
    rows: [
      [{ id: 'both', label: '床と壁へ同時に接触', detail: '登れる接触があり、待機も終了' }],
      [{ id: 'first', label: '最初に CheckClimbing', detail: '登れる → 壁の法線を採用' }],
      [{ id: 'stop', label: '登れる場合', detail: 'ここで状態を決める' }, { id: 'next', label: '登れない場合だけ', detail: '床 → 接地補正 → 急な面' }],
      [{ id: 'wall', label: '壁を基準に操作', detail: '床の接触があっても登る' }],
    ],
    edges: [['both', 'first'], ['first', 'stop'], ['first', 'next'], ['stop', 'wall']],
  },
  axes: {
    summary: '壁の法線と上向きから横を作り、上向きを前への入力に使い、両方を壁へ沿わせてから速度へ反映します。',
    rows: [
      [{ id: 'normal', label: '壁の法線', detail: 'contactNormal', code: true }, { id: 'up', label: '重力と反対の上', detail: 'upAxis', code: true }],
      [{ id: 'x', label: '横の入力', detail: '法線と上向きの外積' }, { id: 'z', label: '前への入力', detail: '上向きを使う' }],
      [{ id: 'projectX', label: '横を壁へ沿わせる', detail: '長さを1へ' }, { id: 'projectZ', label: '上を壁へ沿わせる', detail: '張り出しでも面に沿う' }],
      [{ id: 'move', label: '登る速度を調整', detail: '最高速2・加速度20' }],
    ],
    edges: [['normal', 'x'], ['up', 'x'], ['up', 'z'], ['x', 'projectX'], ['z', 'projectZ'], ['projectX', 'move'], ['projectZ', 'move']],
  },
  jump: {
    summary: 'ジャンプ直後はstepsSinceLastJumpが2以下なので登る判定を休み、3以上になって登れる接触が残っていれば再び壁へ吸い付きます。',
    rows: [
      [{ id: 'jump', label: '壁からジャンプ', detail: '壁から離れる速度を作る' }],
      [{ id: 'wait', label: 'stepsSinceLastJump ≤ 2', detail: '登る判定を休む' }],
      [{ id: 'away', label: '壁へ戻す加速を休む', detail: '離れる速度を保つ' }],
      [{ id: 'ready', label: 'stepsSinceLastJump > 2', detail: '登れる接触があれば再開' }],
      [{ id: 'adhesion', label: '壁へ向かう加速', detail: '20 × 0.9 × 物理の時間' }],
    ],
    edges: [['jump', 'wait'], ['wait', 'away'], ['away', 'ready'], ['ready', 'adhesion']],
  },
  gravity: {
    summary: '加速は登り、接地してほぼ停止、登る準備をした接地、通常の順に選ぶため、坂で止まる処理が準備中の吸い付きより先に使われます。',
    rows: [
      [{ id: 'climb', label: '登っている', detail: '壁へ向かう加速' }],
      [{ id: 'stopped', label: 'それ以外で接地・速度の二乗 < 0.01', detail: '重力のうち面へ向かう分だけ' }],
      [{ id: 'ready', label: 'それ以外で接地・登るボタンを押す', detail: '重力と床への吸い付きを加える' }],
      [{ id: 'normal', label: 'どれにも当てはまらない', detail: '通常の重力を加える' }],
    ],
    edges: [['climb', 'stopped'], ['stopped', 'ready'], ['ready', 'normal']],
  },
  groove: {
    summary: '複数の登れる面の法線を足した向きが床扱いになるときは、最後の一枚の法線に戻すことで溝から登る向きを作れます。',
    rows: [
      [{ id: 'walls', label: '二枚の登れる壁', detail: '接触ごとに法線を記録' }],
      [{ id: 'sum', label: '法線の合計', detail: '上向きになることがある' }, { id: 'last', label: '最後の一枚の法線', detail: 'lastClimbNormal', code: true }],
      [{ id: 'check', label: '合計が床扱いになる', detail: '最後の法線に置き換える' }],
      [{ id: 'one', label: '片方の壁を基準にする', detail: '壁の上と横を作れる', tone: 'success' }],
    ],
    edges: [['walls', 'sum'], ['walls', 'last'], ['sum', 'check'], ['last', 'check'], ['check', 'one']],
  },
} satisfies Record<string, ConceptDiagram>;
