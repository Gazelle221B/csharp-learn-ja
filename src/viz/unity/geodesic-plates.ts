export interface MeshPlate {
  title: string;
  note: string;
  points: [number, number, string?][];
  faces?: [number, number, number][];
  lines?: [number, number, number, number][];
  arrows?: [number, number, number, number][];
  focus?: [number, number];
  labels?: [number, number, string][];
}

function circlePoints(angles: number[]): MeshPlate['points'] {
  return angles.map((angle) => {
    const radians = angle * Math.PI / 180;
    return [80 + 150 * Math.sin(radians), 230 - 150 * Math.cos(radians), `${angle}°`];
  });
}

export const geodesicComparisonPlates: MeshPlate[] = [
  {
    title: '辺を三等分してから長さをそろえる',
    note: '平らな辺の 1/3 と 2/3 は、球へ移すと約 26.6° と 63.4° になります。端の角度の間隔は約 26.6°、中央は約 36.9° です。',
    points: circlePoints([0, 26.565, 63.435, 90]).map(([x, y], i) => [x, y, ['0°', '26.6°', '63.4°', '90°'][i]]),
    lines: [[80, 230, 80, 80], [80, 230, 230, 230], [80, 80, 230, 230]],
    labels: [[150, 30, '点の角度に差が出る']],
  },
  {
    title: '同じ四点を角度で三等分する',
    note: '90° を三等分すると一歩は 30° です。同じ球の弧に、0°、30°、60°、90° の四点を置きます。',
    points: circlePoints([0, 30, 60, 90]),
    lines: [[80, 230, 80, 80], [80, 230, 230, 230], [80, 230, 155, 100.1], [80, 230, 209.9, 155]],
    labels: [[150, 30, '一歩ずつ 30°']],
  },
  {
    title: '中心を通る平面で弧を決める',
    note: '中心 O と両端 A・B が一枚の平面を決めます。この図はその平面を正面から見ています。外積 A×B が、紙から手前へ出る回転軸になります。',
    points: [[65, 235, 'O'], [245, 235, 'A'], [65, 55, 'B']],
    faces: [[0, 1, 2]], arrows: [[65, 235, 230, 235], [65, 235, 65, 70]],
    labels: [[173, 105, '⊙ A×B'], [170, 140, '回転軸は手前']],
  },
  {
    title: '球面の点をそのまま法線へ使う',
    note: '長さ 1 の位置 p は中心から外へ向きます。接線はその点を通る円に沿う向きです。図では両者の直角を四角で示しています。',
    points: [[70, 225, '中心'], [170, 125, 'p']],
    arrows: [[70, 225, 245, 50], [170, 125, 245, 200]],
    lines: [[180, 115, 190, 125], [190, 125, 180, 135]],
    labels: [[215, 32, '法線'], [235, 225, '接線'], [85, 272, '|p| = 1']],
  },
];

const quarterCircle = Array.from({ length: 18 }, (_, i) => {
  const [a, b] = circlePoints([i * 5, (i + 1) * 5]);
  return [a[0], a[1], b[0], b[1]] as [number, number, number, number];
});
geodesicComparisonPlates[0].lines!.push(...quarterCircle);
geodesicComparisonPlates[1].lines!.push(...quarterCircle);
geodesicComparisonPlates.push(
  {
    title: '45° の位置を二つの数で確かめる',
    note: '南極から 45° 進むと、横は約 0.707、高さは約 −0.707 です。二乗の和が 1 なので、中心からの長さも 1 です。',
    points: [[70, 80, '中心'], [197, 207, 'p']],
    lines: [[70, 80, 70, 207], [70, 207, 197, 207]], arrows: [[70, 80, 197, 207]],
    labels: [[135, 250, '横 0.707'], [150, 285, '0.707² + (−0.707)² ≈ 1']],
  },
  {
    title: '継ぎ目へ二種類の u を渡す',
    note: '画像を開くと左右の端が見えます。球へ巻くと二点が重なり、左端の u=0 と右端の u=1 を使い分けます。',
    points: [[45, 225, 'u=0'], [255, 225, 'u=1'], [45, 65], [255, 65]],
    faces: [[0, 2, 1], [1, 2, 3]], arrows: [[55, 145, 125, 145], [245, 145, 175, 145]],
    labels: [[150, 30, '画像の左右を同じ位置へ']],
  },
);

function rowPlate(u: number, v: number): MeshPlate {
  const r = 4;
  const h = u + v;
  const points: MeshPlate['points'] = [];
  const lines: NonNullable<MeshPlate['lines']> = [];
  for (let i = 0; i <= r; i++) {
    lines.push([50 + 45 * i, 55, 50 + 45 * i, 235], [50, 55 + 45 * i, 230, 55 + 45 * i]);
  }
  for (let x = 0; x <= r; x++) for (let y = 0; y <= r; y++) {
    if (x + y === h) points.push([50 + 45 * x, 235 - 45 * y, `(${x},${y})`]);
  }
  return {
    title: `r=4、u=${u}、v=${v} の行`,
    note: h <= r
      ? `下半分では h=${h} です。右端から v=${v} 歩進むので、回転の割合は v/h=${v}/${h} です。図の点は同じ行にある格子点です。`
      : `上半分では h=${h} です。右端からの進みは r−u=${r - u}、行の歩数は 2r−h=${2 * r - h} なので、割合は ${r - u}/${2 * r - h} です。`,
    points, lines, focus: [50 + 45 * u, 235 - 45 * v],
    arrows: [[points.at(-1)![0], points.at(-1)![1], points[0][0], points[0][1]],
      [50, 250, 235, 250], [35, 235, 35, 50]],
    labels: [[150, 25, `h=u+v=${h}`], [250, 260, 'u'], [25, 35, 'v']],
  };
}

export const geodesicRowPlates = [rowPlate(1, 2), rowPlate(2, 2), rowPlate(3, 2), rowPlate(4, 2)];

const stripPoints: MeshPlate['points'] = [[50, 255, 'S'], [50, 155, 'L0'], [140, 205, 'L1'],
  [140, 55, 'H0'], [230, 105, 'H1'], [230, 5, 'N']];
const stripFaces: NonNullable<MeshPlate['faces']> = [[2, 0, 1], [2, 1, 4], [4, 1, 3], [4, 3, 5]];
// 枠内に文字の余白を取り、番号を付ける位置を共有します。
const insetStrip = stripPoints.map(([x, y, text]) => [x, y * 0.82 + 30, text] as MeshPlate['points'][number]);
const branchLabels = ['v ≤ r−u', 'r−u < v < r', 'r ≤ v ≤ 2r−u', '2r−u < v'];
const faceNotes = [
  '南極 S と下の輪 L0・L1 で作る面です。S から L1 へ u だけ進めた列を、左の辺へ向けて延ばします。',
  '下の輪 L0・L1 と上の輪 H1 をつなぐ面です。帯の最初の折り目を越え、H1 へ向く三角形へ切り替えます。',
  '下の輪 L0 と上の輪 H0・H1 をつなぐ面です。v=r から、この三角形を使います。',
  '上の輪 H0・H1 を北極 N へつなぐ面です。一本の帯を四面で閉じます。同じ帯を五本並べると二十面です。',
];
const stripEdges = [[0, 1], [0, 2], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [3, 5], [4, 5]];

export const icosphereFacePlates: MeshPlate[] = stripFaces.map((face, i) => ({
  title: `帯の第${i + 1}面を選ぶ`, note: faceNotes[i], points: insetStrip,
  faces: [face],
  lines: stripEdges.map(([a, b]) => [insetStrip[a][0], insetStrip[a][1], insetStrip[b][0], insetStrip[b][1]]),
  labels: [[85, 280, branchLabels[i]]],
}));

icosphereFacePlates.push(
  {
    title: '五本の帯を一周させる',
    note: '図は帯を開いて横に並べた見取り図です。一帯に四面ずつあり、全体は二十面です。左右の外端もつながります。',
    points: Array.from({ length: 18 }, (_, i) => [25 + (i % 6) * 50, 80 + Math.floor(i / 6) * 70]),
    faces: Array.from({ length: 5 }, (_, i) => [
      [i, i + 6, i + 1], [i + 1, i + 6, i + 7], [i + 6, i + 12, i + 7], [i + 7, i + 12, i + 13],
    ] as [number, number, number][]).flat(),
    labels: [[150, 40, '一本につき四面'], [150, 265, '5 × 4 = 20 面']],
    arrows: [[30, 245, 270, 245]],
  },
  {
    title: 'r=2 では一面を四枚へ分ける',
    note: '各辺を二等分すると、一面は四枚になります。二十面全体では 80 三角形、共有する頂点は 42 個です。',
    points: [[150, 50], [50, 230], [250, 230], [100, 140], [200, 140], [150, 230]],
    faces: [[0, 3, 4], [3, 1, 5], [4, 3, 5], [4, 5, 2]],
    labels: [[150, 280, '20 × 2² = 80 三角形']],
  },
);

const rotationEdges: [number, number][][] = [[[0, 1], [0, 2]], [[1, 4], [2, 4]], [[1, 3], [1, 4]], [[3, 5], [4, 5]]];
const rotationExamples = [
  ['u=1, v=1, h=2', '辺の割合 h/r = 1/2', '面の割合 v/h = 1/2'],
  ['u=2, v=3, h=5', '辺の割合 h/r−1 = 1/4', '面の割合 (r−u)/(2r−h) = 2/3'],
  ['u=1, v=4, h=5', '辺の割合 h/r−1 = 1/4', '面の割合 (v−r)/(h−r) = 0'],
  ['u=3, v=6, h=9', '辺の割合 h/r−2 = 1/4', '面の割合 (r−u)/(3r−h) = 1/3'],
];
const edgeNames = ['bottomLeft / Right', 'midCenter / Right', 'midLeft / Center', 'topLeft / Right'];
export const icosphereRotationPlates: MeshPlate[] = rotationEdges.map((edges, i) => ({
  title: `第${i + 1}面の二段階の回転`,
  note: `r=4、${rotationExamples[i][0]} の例です。${rotationExamples[i][1]}。両端を求めたあと、${rotationExamples[i][2]} を使って右から左へ回します。`,
  points: insetStrip, faces: [stripFaces[i]],
  arrows: edges.map(([a, b]) => [insetStrip[a][0], insetStrip[a][1], insetStrip[b][0], insetStrip[b][1]]),
  labels: [[150, 265, edgeNames[i]], [150, 289, '辺の軸 → 行の軸']],
}));

icosphereRotationPlates.push(
  {
    title: '四面が共有する七本の軸',
    note: '中央の L0→H1 は二面で共有します。南側二本、中央三本、北側二本を合わせ、回転軸を七本用意します。',
    points: insetStrip, faces: stripFaces,
    arrows: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [3, 5], [4, 5]]
      .map(([a, b]) => [insetStrip[a][0], insetStrip[a][1], insetStrip[b][0], insetStrip[b][1]]),
    labels: [[150, 280, '2 + 3 + 2 = 7 軸']],
  },
  {
    title: '位置から表示の向きを取り出す',
    note: '中心から頂点へ向かう方向でキューブマップの色を選びます。球の法線も同じ方向から求めます。頂点は位置だけを持ちます。',
    points: [[70, 235, '中心'], [175, 130, '位置 p'], [245, 60]],
    arrows: [[70, 235, 240, 65]],
    lines: [[200, 40, 270, 40], [270, 40, 270, 110], [270, 110, 200, 110], [200, 110, 200, 40]],
    labels: [[150, 280, '方向 p → 画像の色']],
  },
);
