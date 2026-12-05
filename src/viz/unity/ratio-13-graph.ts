import type { ConceptDiagram } from '../reference/concept-diagram';

export const graphDiagrams = {
  loop: {
    summary: 'ループは同じプレハブから毎回別の立方体を作り、番号 i を X だけに掛けて右へ並べます。',
    rows: [
      [{ id: 'prefab', label: '同じ Point プレハブを使う' }],
      [{ id: 'zero', label: '最初の繰り返し', detail: 'i = 0' }, { id: 'one', label: '次の繰り返し', detail: 'i = 1' }],
      [{ id: 'clone0', label: '立方体を複製', detail: 'Instantiate', code: true }, { id: 'clone1', label: '別の立方体を複製', detail: 'Instantiate', code: true }],
      [{ id: 'right0', label: '右向き × 番号', detail: '(1, 0, 0) × 0' }, { id: 'right1', label: '右向き × 番号', detail: '(1, 0, 0) × 1' }],
      [{ id: 'pos0', label: '最初の立方体の位置', detail: '(0, 0, 0)' }, { id: 'pos1', label: '次の立方体の位置', detail: '(1, 0, 0)', tone: 'success' }],
    ],
    edges: [['prefab', 'zero'], ['prefab', 'one'], ['zero', 'clone0'], ['one', 'clone1'], ['clone0', 'right0'], ['clone1', 'right1'], ['right0', 'pos0'], ['right1', 'pos1']],
  },
  bounds: {
    summary: '幅 0.2 の立方体を区間の中央に置くと、最初と最後の中心は ±0.9 でも外側の面は ±1 にそろいます。',
    rows: [
      [{ id: 'resolution', label: 'Inspector の Resolution', detail: '10' }],
      [{ id: 'width', label: '1 区間の幅と 1 辺', detail: 'step = 2 / 10 = 0.2' }],
      [{ id: 'first', label: '最初の区間の中央', detail: 'i = 0 → X = -0.9' }, { id: 'last', label: '最後の区間の中央', detail: 'i = 9 → X = 0.9' }],
      [{ id: 'left', label: '中心から半分左へ', detail: '-0.9 - 0.1' }, { id: 'right', label: '中心から半分右へ', detail: '0.9 + 0.1' }],
      [{ id: 'leftEdge', label: '左端の面', detail: 'X = -1', tone: 'success' }, { id: 'rightEdge', label: '右端の面', detail: 'X = 1', tone: 'success' }],
    ],
    edges: [['resolution', 'width'], ['width', 'first'], ['width', 'last'], ['first', 'left'], ['last', 'right'], ['left', 'leftEdge'], ['right', 'rightEdge']],
  },
  square: {
    summary: '二乗のコードでは同じ距離だけ左右に離れた点は同じ高さになり、親にまとめた後も求めたローカル位置が残ります。',
    rows: [
      [{ id: 'step', label: '幅 0.2 の区間の中央' }],
      [{ id: 'left', label: '最初の点の X', detail: '-0.9' }, { id: 'right', label: '最後の点の X', detail: '0.9' }],
      [{ id: 'sqL', label: 'position.y', detail: '(-0.9) × (-0.9) ≈ 0.81' }, { id: 'sqR', label: 'position.y', detail: '0.9 × 0.9 ≈ 0.81' }],
      [{ id: 'assign', label: '別々の立方体へ位置を代入', detail: 'point.localPosition', code: true }],
      [{ id: 'parent', label: 'Graph の子にする', detail: 'SetParent(transform, false)', code: true }],
      [{ id: 'keep', label: '左右の点は同じ高さ', detail: 'ローカル位置を保つ', tone: 'success' }],
    ],
    edges: [['step', 'left'], ['step', 'right'], ['left', 'sqL'], ['right', 'sqR'], ['sqL', 'assign'], ['sqR', 'assign'], ['assign', 'parent'], ['parent', 'keep']],
  },
  colors: {
    summary: 'ワールド座標の X と Y は別々に色の強さへ変わり、範囲外の値だけが saturate で端の値になります。',
    rows: [
      [{ id: 'world', label: '立方体の表面のワールド座標', detail: 'positionWS', code: true }],
      [{ id: 'x', label: 'X から赤へ' }, { id: 'y', label: 'Y から緑へ' }],
      [{ id: 'red', label: '赤の強さを求める', detail: 'x × 0.5 + 0.5' }, { id: 'green', label: '緑の強さを求める', detail: 'y × 0.5 + 0.5' }],
      [{ id: 'clamp', label: '0〜1 へ収める', detail: 'saturate', code: true }],
      [{ id: 'less', label: '本文の下限の例', detail: '-0.2 → 0' }, { id: 'more', label: '本文の上限の例', detail: '1.2 → 1' }],
      [{ id: 'out', label: '表面の基本の色', detail: '範囲内の R・G と B = 0', tone: 'success' }],
    ],
    edges: [['world', 'x'], ['world', 'y'], ['x', 'red'], ['y', 'green'], ['red', 'clamp'], ['green', 'clamp'], ['clamp', 'less'], ['clamp', 'more'], ['less', 'out'], ['more', 'out']],
  },
  shader: {
    summary: '同じ物の頂点でも、ForwardLit ではワールド座標を色と影に使い、DepthOnly ではカメラからの奥行きを記録します。',
    rows: [
      [{ id: 'vertex', label: '頂点の位置', detail: 'positionOS', code: true }],
      [{ id: 'light', label: '表面を描く処理', detail: 'ForwardLit', code: true }, { id: 'depth', label: '奥行きを記録する処理', detail: 'DepthOnly', code: true }],
      [{ id: 'worldConvert', label: '座標をまとめて求める', detail: 'GetVertexPositionInputs', code: true }, { id: 'clipConvert', label: '画面を描く位置へ変換', detail: 'TransformObjectToHClip', code: true }],
      [{ id: 'world', label: 'シーン全体での位置', detail: 'positionWS', code: true }, { id: 'clip', label: '画面を描く位置', detail: 'positionCS', code: true }],
      [{ id: 'appearance', label: '表面の色と受ける影' }, { id: 'order', label: 'カメラからの奥行き' }],
    ],
    edges: [['vertex', 'light'], ['vertex', 'depth'], ['light', 'worldConvert'], ['depth', 'clipConvert'], ['worldConvert', 'world'], ['clipConvert', 'clip'], ['world', 'appearance'], ['clip', 'order']],
  },
  references: {
    summary: 'Awake の各回で作った立方体への参照を残すので、Update は同じ配列から同じ立方体を取り出せます。',
    rows: [
      [{ id: 'awake', label: 'Awake で 1 回だけ作る入れ物', detail: 'points の長さ = 10' }],
      [{ id: 'create0', label: '最初に作った立方体' }, { id: 'create9', label: '最後に作った立方体' }],
      [{ id: 'save0', label: '参照を保存', detail: 'points[0]', code: true }, { id: 'save9', label: '参照を保存', detail: 'points[9]', code: true }],
      [{ id: 'update', label: 'Update のループ', detail: '同じ配列を毎フレーム使う' }],
      [{ id: 'read0', label: 'i = 0 のとき', detail: '最初の立方体を読む', tone: 'success' }, { id: 'read9', label: 'i = 9 のとき', detail: '最後の立方体を読む', tone: 'success' }],
    ],
    edges: [['awake', 'create0'], ['awake', 'create9'], ['create0', 'save0'], ['create9', 'save9'], ['save0', 'update'], ['save9', 'update'], ['update', 'read0'], ['update', 'read9']],
  },
  copy: {
    summary: '位置のコピーで高さを計算しても立方体は動かず、変更した位置を Transform に代入し直すと動きます。',
    rows: [
      [{ id: 'transform', label: '配列から同じ立方体を選ぶ', detail: 'points[i]', code: true }],
      [{ id: 'read', label: '位置を読み出す', detail: 'point.localPosition', code: true }],
      [{ id: 'copy', label: '手元の position', detail: 'X・Y・Z のコピー' }],
      [{ id: 'newY', label: 'コピーの Y だけ更新', detail: 'Sin(π × (x + t))' }],
      [{ id: 'stop', label: 'ここで止めた場合', detail: '立方体の高さは元のまま', tone: 'warning' }, { id: 'write', label: 'コピーを書き戻す', detail: 'point.localPosition', code: true }],
      [{ id: 'done', label: '立方体の高さが変わる', tone: 'success' }],
    ],
    edges: [['transform', 'read'], ['read', 'copy'], ['copy', 'newY'], ['newY', 'stop'], ['newY', 'write'], ['write', 'done']],
  },
} satisfies Record<string, ConceptDiagram>;
