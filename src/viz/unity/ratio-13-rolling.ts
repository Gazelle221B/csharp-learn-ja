import type { ConceptDiagram } from '../reference/concept-diagram';

export const rollingDiagrams = {
  adjustment: {
    summary: '入力を離した横3・前4の速度から差をまとめて作り、その長さだけを縮めることで、横と前の比を保って減速します。',
    rows: [
      [{ id: 'velocity', label: '床に対する現在の速度', detail: '横3・前4' }, { id: 'target', label: '入力を離す', detail: '目標は横0・前0' }],
      [{ id: 'difference', label: '目標 − 現在', detail: '横−3・前−4' }],
      [{ id: 'clamp', label: 'ClampMagnitude', detail: '向きを保って長さを制限' }],
      [{ id: 'apply', label: '制限した差を速度に足す', detail: '横と前が同じ割合で0へ', tone: 'success' }],
    ],
    edges: [['velocity', 'difference'], ['target', 'difference'], ['difference', 'clamp'], ['clamp', 'apply']],
  },
  hierarchy: {
    summary: '物理を扱う親の回転を固定したまま、位置が重なる子Ballの回転だけを変えることで、接触の基準と模様の回転を分けます。',
    rows: [
      [{ id: 'parent', label: '親 Player', detail: 'Rigidbody・Sphere Collider' }],
      [{ id: 'physics', label: '物理更新', detail: '親の位置と速度を変える' }, { id: 'child', label: '子 Ball', detail: 'Local Position (0, 0, 0)' }],
      [{ id: 'fixed', label: '親の回転', detail: '三方向とも固定' }, { id: 'render', label: 'Mesh Renderer・Mesh Filter', detail: '模様を表示する' }],
      [{ id: 'visual', label: 'Ball の Local Rotation', detail: '見た目だけを転がす', tone: 'success' }],
    ],
    edges: [['parent', 'physics'], ['parent', 'child'], ['physics', 'fixed'], ['child', 'render'], ['render', 'visual']],
  },
  circumference: {
    summary: '半径0.5の球では約3.14の移動が一周、約1.57の移動が半周に対応し、同じ距離でも半径を大きくすると回転角が小さくなります。',
    rows: [
      [{ id: 'radius', label: 'Ball Radius', detail: '0.5' }],
      [{ id: 'round', label: '一周の距離', detail: '2 × π × 0.5 ≒ 3.14' }],
      [{ id: 'whole', label: '約3.14進む', detail: '外周の1倍' }, { id: 'half', label: '約1.57進む', detail: '外周の半分' }],
      [{ id: 'fullAngle', label: '一回転', detail: '360度' }, { id: 'halfAngle', label: '半回転', detail: '180度' }],
    ],
    edges: [['radius', 'round'], ['round', 'whole'], ['round', 'half'], ['whole', 'fullAngle'], ['half', 'halfAngle']],
  },
  normal: {
    summary: '面の法線に沿う移動を除き、残った移動と法線から回転軸を作るので、面へ向かう動きだけでは球を転がしません。',
    rows: [
      [{ id: 'movement', label: '一回分の移動', detail: '床との速度の差 × 描画の時間' }],
      [{ id: 'remove', label: '法線に沿う分を引く', detail: '面に沿う移動だけ残す' }],
      [{ id: 'short', label: '距離 < 0.001', detail: '転がる回転を加えない' }, { id: 'direction', label: '距離 ≥ 0.001', detail: '移動 ÷ 距離' }],
      [{ id: 'axis', label: '面の法線 × 移動の向き', detail: '外積で回転軸を作る' }],
      [{ id: 'rotate', label: '軸と角度から回す', detail: '現在の回転へ積み重ねる' }],
    ],
    edges: [['movement', 'remove'], ['remove', 'short'], ['remove', 'direction'], ['direction', 'axis'], ['axis', 'rotate']],
  },
  alignment: {
    summary: 'Ball Align Speed 180で0.1進んだ回は最大18度だけ軸を近づけ、残り角度が大きければ途中の回転を使います。',
    rows: [
      [{ id: 'axis', label: '今の Ball の上向き', detail: 'ball.up', code: true }, { id: 'target', label: '進む面に合わせた軸', detail: 'rotationAxis', code: true }],
      [{ id: 'difference', label: '二つの軸の間の角度', detail: '内積 → Acos → 度' }],
      [{ id: 'limit', label: '一回に合わせられる角度', detail: '180 × 0.1 = 18度' }],
      [{ id: 'complete', label: '残りが18度以内', detail: '目標の軸まで合わせる' }, { id: 'partial', label: '残りが18度より大きい', detail: '18度ぶんだけ近づける' }],
    ],
    edges: [['axis', 'difference'], ['target', 'difference'], ['difference', 'limit'], ['limit', 'complete'], ['limit', 'partial']],
  },
  states: {
    summary: '登りを最初、水泳を次に調べ、それ以外で床にいないときだけ急な面と空中を調べるので、倍率が重なりません。',
    rows: [
      [{ id: 'climb', label: '登っている？', detail: 'はい → 登りの素材・倍率1' }],
      [{ id: 'swim', label: '登り以外で泳いでいる？', detail: 'はい → 水泳の素材・倍率2' }],
      [{ id: 'ground', label: '泳ぎ以外で床にいる？', detail: 'はい → 床の法線・倍率1' }],
      [{ id: 'steep', label: '床にいないが急な面あり', detail: '急な面の法線・倍率1' }, { id: 'air', label: '床も急な面もなし', detail: '空中の倍率0.5' }],
    ],
    edges: [['climb', 'swim'], ['swim', 'ground'], ['ground', 'steep'], ['ground', 'air']],
  },
  platform: {
    summary: '床と同じ速度で運ばれると歩いた距離は0になりますが、同じ床への接続が続くときの回転は距離の判定より先に見た目へ加えます。',
    rows: [
      [{ id: 'velocity', label: '球と床が同じ速度', detail: '球の速度 − 接続の速度 = 0' }],
      [{ id: 'distance', label: '床に対する移動距離', detail: '0' }, { id: 'rotation', label: '同じ床への接続が続く', detail: '床の角速度から回転を作る' }],
      [{ id: 'apply', label: '先に床の回転を加える', detail: '距離0でも適用' }],
      [{ id: 'save', label: '距離 < 0.001 なら保存して終了', detail: '歩かずに床と一緒に向きが変わる', tone: 'success' }],
    ],
    edges: [['velocity', 'distance'], ['distance', 'apply'], ['rotation', 'apply'], ['apply', 'save']],
  },
  updates: {
    summary: '物理更新の最後に法線と接続の値を退避してから接触記録を消すので、描画のUpdateでも直前の物理状態に合わせてBallを回せます。',
    rows: [
      [{ id: 'physics', label: 'FixedUpdate', detail: '親の速度・接触・接続を計算' }],
      [{ id: 'save', label: 'ClearState の前半', detail: '法線・接続の速度と相手を残す' }],
      [{ id: 'clear', label: 'base.ClearState()', detail: '今回の接触の記録を消す', code: true }],
      [{ id: 'frame', label: 'Update → UpdateBall', detail: '残した値と描画の時間を使う' }],
      [{ id: 'ball', label: '子 Ball の回転', detail: '物理と描画の間隔が違っても更新' }],
    ],
    edges: [['physics', 'save'], ['save', 'clear'], ['clear', 'frame'], ['frame', 'ball']],
  },
} satisfies Record<string, ConceptDiagram>;
