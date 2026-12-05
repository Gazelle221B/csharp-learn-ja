import type { ConceptDiagram } from '../reference/concept-diagram';

export const surfaceDiagrams = {
  waveCall: {
    summary: 'Wave を別クラスに移すと、Graph が渡した座標と時間から高さを求め、その値だけが Graph の Y に戻ります。',
    rows: [
      [{ id: 'x', label: 'Graph が持つ点の X', detail: 'position.x', code: true }, { id: 'time', label: '同じフレームの時刻', detail: 'time', code: true }],
      [{ id: 'call', label: '位置と時刻を渡す', detail: 'FunctionLibrary.Wave', code: true }],
      [{ id: 'wave', label: 'Wave で高さを求める', detail: 'Sin(π × (x + t))' }],
      [{ id: 'return', label: '高さ 1 つが戻る', detail: 'float', code: true }],
      [{ id: 'assign', label: 'Graph が点の Y に入れる', detail: 'position.y', code: true, tone: 'success' }],
    ],
    edges: [['x', 'call'], ['time', 'call'], ['call', 'wave'], ['wave', 'return'], ['return', 'assign']],
  },
  multiWave: {
    summary: '細かい波の高さは半分にしてから元の波に足し、最後に合計全体を 2/3 倍します。',
    rows: [
      [{ id: 'inputs', label: '2 つの波に同じ x と t を渡す' }],
      [{ id: 'main', label: '元の波', detail: 'Sin(π × (x + 0.5t))' }, { id: 'fine', label: '山の間隔が半分の波', detail: 'Sin(2π × (x + t))' }],
      [{ id: 'mainBound', label: 'そのまま使う', detail: '-1〜1' }, { id: 'fineBound', label: '高さを半分にする', detail: '-0.5〜0.5' }],
      [{ id: 'sum', label: 'y に細かい波を足す', detail: '合計の範囲は -1.5〜1.5' }],
      [{ id: 'scale', label: '足した後で全体を縮める', detail: 'y × (2 / 3)' }],
      [{ id: 'return', label: '返す高さの範囲', detail: '-1〜1', tone: 'success' }],
    ],
    edges: [['inputs', 'main'], ['inputs', 'fine'], ['main', 'mainBound'], ['fine', 'fineBound'], ['mainBound', 'sum'], ['fineBound', 'sum'], ['sum', 'scale'], ['scale', 'return']],
  },
  ripple: {
    summary: '左右の ±0.5 は同じ距離 0.5 になるので、同じ時刻には同じ波を求め、どちらも 6 で割ります。',
    rows: [
      [{ id: 'left', label: '原点より左の点', detail: 'x = -0.5' }, { id: 'right', label: '原点より右の点', detail: 'x = 0.5' }],
      [{ id: 'distance', label: '符号を取り除いた距離', detail: 'Abs(x) = 0.5' }],
      [{ id: 'wave', label: '距離と時刻から波を求める', detail: 'Sin(π × (2 - t))' }],
      [{ id: 'divisor', label: '距離で高さを抑える', detail: '1 + 10 × 0.5 = 6' }],
      [{ id: 'leftY', label: '左の高さ', detail: '波の値 ÷ 6' }, { id: 'rightY', label: '右も同じ高さ', detail: '波の値 ÷ 6', tone: 'success' }],
    ],
    edges: [['left', 'distance'], ['right', 'distance'], ['distance', 'wave'], ['wave', 'divisor'], ['divisor', 'leftY'], ['divisor', 'rightY']],
  },
  selection: {
    summary: 'Inspector の Wave は番号 0 になり、Update が functions[0] から取り出した関数をそのフレームの各点に使います。',
    rows: [
      [{ id: 'inspector', label: 'Inspector の Function', detail: 'Wave', code: true }],
      [{ id: 'name', label: '列挙型の最初の名前', detail: '(int)name = 0', code: true }],
      [{ id: 'index', label: '同じ番号の配列の中身', detail: 'functions[0] → Wave' }],
      [{ id: 'f', label: 'ループの前に関数を受け取る', detail: 'f', code: true }],
      [{ id: 'first', label: '最初の点', detail: 'f(x, t) で高さを求める' }, { id: 'next', label: '次の点', detail: '別の x を同じ f に渡す', tone: 'success' }],
    ],
    edges: [['inspector', 'name'], ['name', 'index'], ['index', 'f'], ['f', 'first'], ['f', 'next']],
  },
  row: {
    summary: '解像度 10 では点 9 の次の点 10 で x を 0 に戻し、z を 1 に進めて v を求め直します。',
    rows: [
      [{ id: 'setup', label: '解像度 10 の格子', detail: '10 × 10 点、step = 0.2' }],
      [{ id: 'first', label: '1 行目の最後の点', detail: 'i = 9, x = 9, z = 0' }],
      [{ id: 'uv9', label: '点 9 に渡す座標', detail: 'u ≈ 0.9, v ≈ -0.9' }],
      [{ id: 'next', label: '次のループで x が解像度に届く', detail: 'i = 10, x = 10' }],
      [{ id: 'newRow', label: '次の行の先頭へ', detail: 'x = 0, z = 1' }],
      [{ id: 'uv10', label: '点 10 に渡す座標', detail: 'u ≈ -0.9, v ≈ -0.7', tone: 'success' }],
    ],
    edges: [['setup', 'first'], ['first', 'uv9'], ['uv9', 'next'], ['next', 'newRow'], ['newRow', 'uv10']],
  },
  coordinates: {
    summary: 'Wave が返す 3 成分のうち X と Z は格子の座標を保ち、Y だけが時刻で変わります。',
    rows: [
      [{ id: 'input', label: '点 0 の格子座標と同じフレームの時刻', detail: 'u ≈ -0.9, v ≈ -0.9, t' }],
      [{ id: 'call', label: 'Wave に 3 つの値を渡す', detail: 'f(u, v, time)', code: true }],
      [{ id: 'x', label: 'p.x', detail: 'u ≈ -0.9' }, { id: 'y', label: 'p.y', detail: 'Sin(π ×\n(u + v + t))' }, { id: 'z', label: 'p.z', detail: 'v ≈ -0.9' }],
      [{ id: 'return', label: '3 成分を位置 1 つにまとめる', detail: 'Vector3', code: true }],
      [{ id: 'assign', label: '点 0 のローカル位置を更新', detail: 'points[0].localPosition', code: true, tone: 'success' }],
    ],
    edges: [['input', 'call'], ['call', 'x'], ['call', 'y'], ['call', 'z'], ['x', 'return'], ['y', 'return'], ['z', 'return'], ['return', 'assign']],
  },
  sphere: {
    summary: '球では同じ r から横の円の半径と高さを求め、赤道では半径が r、極では半径がほぼ 0 になります。',
    rows: [
      [{ id: 'r', label: 'その点の球の中心からの距離', detail: 'r は 0.9 を中心に ±0.1' }],
      [{ id: 'equator', label: '赤道の角度', detail: 'v = 0 → 0°' }, { id: 'pole', label: '極の角度', detail: 'v = ±1 → ±90°' }],
      [{ id: 'wide', label: '赤道の横の半径', detail: 's = r × cos(0°) = r' }, { id: 'narrow', label: '極の横の半径', detail: 'r × cos(±90°)\n≈ 0' }],
      [{ id: 'round', label: 'u で円周上の場所を選ぶ', detail: 'Y = 0' }, { id: 'point', label: 'X・Z はほぼ 0 に集まる', detail: 'Y = ±r' }],
      [{ id: 'position', label: '3 成分を点の位置として返す', detail: 'Vector3', code: true, tone: 'success' }],
    ],
    edges: [['r', 'equator'], ['r', 'pole'], ['equator', 'wide'], ['pole', 'narrow'], ['wide', 'round'], ['narrow', 'point'], ['round', 'position'], ['point', 'position']],
  },
  torus: {
    summary: 'トーラスでは小さな円の内側も外側も大きな円の半径 r1 から測るので、内側も中心の軸には届きません。',
    rows: [
      [{ id: 'big', label: '大きな円の半径', detail: 'r1 は 0.7 を中心に ±0.1' }, { id: 'small', label: '小さな円の半径', detail: 'r2 は 0.15 を中心に ±0.05' }],
      [{ id: 'outer', label: '小さな円の外側', detail: 'v = 0 → cos(0°) = 1' }, { id: 'inner', label: '小さな円の内側', detail: 'v = ±1 → cos(±180°) = -1' }],
      [{ id: 'add', label: '軸からの距離', detail: 's = r1 + r2' }, { id: 'subtract', label: '軸からの距離', detail: 's = r1 - r2' }],
      [{ id: 'outerCircle', label: '外側も u で 1 周' }, { id: 'innerCircle', label: '内側も軸と離れたまま 1 周' }],
      [{ id: 'hole', label: '輪の内側に穴が残る', tone: 'success' }],
    ],
    edges: [['big', 'outer'], ['big', 'inner'], ['small', 'outer'], ['small', 'inner'], ['outer', 'add'], ['inner', 'subtract'], ['add', 'outerCircle'], ['subtract', 'innerCircle'], ['outerCircle', 'hole'], ['innerCircle', 'hole']],
  },
} satisfies Record<string, ConceptDiagram>;
