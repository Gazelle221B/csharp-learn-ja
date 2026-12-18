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

type Spot = [number, number];
type Segment = [number, number, number, number];

/** 真下を 0° として、右側へ角度を進めた円周上の点。負の角度では左側へ進みます。 */
function fromSouth(center: Spot, radius: number, degrees: number): Spot {
  const radians = degrees * Math.PI / 180;
  return [center[0] + radius * Math.sin(radians), center[1] + radius * Math.cos(radians)];
}

/** 円の弧を 5° 以下の短い線へ分けます。角度の基準は fromSouth と同じです。 */
function arc(center: Spot, radius: number, from: number, to: number): Segment[] {
  const count = Math.ceil(Math.abs(to - from) / 5);
  return Array.from({ length: count }, (_, i) => [
    ...fromSouth(center, radius, from + (to - from) * i / count),
    ...fromSouth(center, radius, from + (to - from) * (i + 1) / count),
  ] as Segment);
}

const follow = (spots: Spot[]): Segment[] => spots.slice(1).map((spot, i) => [...spots[i], ...spot]);
const spokes = (center: Spot, ends: Spot[]): Segment[] => ends.map((end) => [...center, ...end]);

// 第9回: 子午線の角度、高さ、画像の V、継ぎ目の列。
const poleCenter: Spot = [90, 150];
const equalAngles = Array.from({ length: 9 }, (_, v) => fromSouth(poleCenter, 110, 22.5 * v));
const equalHeights = Array.from({ length: 9 }, (_, v): Spot => {
  const height = v / 4 - 1;
  return [90 + 110 * Math.sqrt(1 - height * height), 150 - 110 * height];
});
const stepCenter: Spot = [50, 150];
const evenSteps = [0, 2, 4, 6, 8];
const stepSpots = evenSteps.map((v) => fromSouth(stepCenter, 100, 22.5 * v));
const imageSpots = evenSteps.map((v): Spot => [225, 250 - 25 * v]);
const seamCenter: Spot = [170, 150];
const seamSpots = Array.from({ length: 9 }, (_, v) => fromSouth(seamCenter, 110, -22.5 * v));

export const geodesicMeridianPlates: MeshPlate[] = [
  {
    title: 'r=4 なら半周を八歩で進む',
    note: '南極から北極までの 180° を八つに分けます。一歩は 22.5° で、四歩目に赤道へ着きます。球に沿った点の間隔はどこも同じです。',
    points: equalAngles,
    lines: [...arc(poleCenter, 110, 0, 180), ...spokes(poleCenter, equalAngles)],
    labels: [[90, 26, '北極'], [90, 284, '南極'], [226, 155, '赤道'], [226, 250, '一歩 22.5°']],
  },
  {
    title: '高さを八等分すると間隔がずれる',
    note: '横の線は高さを等しく分けています。球に沿って測ると、極の隣は約 41.4°、赤道の隣は約 14.5° と差が出ます。',
    points: equalHeights,
    lines: [...arc(poleCenter, 110, 0, 180), ...equalHeights.map(([x, y]): Segment => [90, y, x, y]), [90, 40, 90, 260]],
    labels: [[90, 26, '北極'], [90, 284, '南極'], [185, 265, '約 41.4°'], [240, 142, '約 14.5°']],
  },
  {
    title: '段の番号から画像の高さを決める',
    note: 'r=4 の段 0、2、4、6、8 を右の目盛りへ結びました。V は段の番号を 2r=8 で割った値なので、二段ごとに 0.25 ずつ増えます。',
    points: [...stepSpots, ...imageSpots],
    lines: [...arc(stepCenter, 100, 0, 180), [225, 250, 225, 50],
      ...stepSpots.map(([x, y], i): Segment => [x, y, ...imageSpots[i]])],
    labels: [[60, 26, '球の段'], [225, 26, '画像の V'],
      ...stepSpots.map(([x, y], i): [number, number, string] => [x - 25, y + 5, `段 ${evenSteps[i]}`]),
      ...imageSpots.map(([x, y], i): [number, number, string] => [x + 30, y + 5, String(evenSteps[i] / 8)])],
  },
  {
    title: '継ぎ目の列は Z が負の側を通る',
    note: '球を横から見た図です。角度へ PI を足すので、南極から左へ進みます。四段目は Y=0、Z=−1 の赤道で、八段目に北極へ着きます。',
    points: seamSpots,
    lines: [...arc(seamCenter, 110, 0, -180), [60, 150, 170, 150], [170, 150, 170, 260]],
    arrows: [[170, 150, 275, 150], [170, 150, 170, 14]],
    labels: [[280, 138, 'Z'], [186, 20, 'Y'], [112, 140, '赤道 Z=−1'], [200, 50, '北極'], [170, 284, '南極']],
  },
];

// 第9回: 60° 離れた二点を結ぶ直線と、球に沿う道。角度は右の点から左の点へ測ります。
const shareCenter: Spot = [60, 230];
const shareSpot = (degrees: number) => fromSouth(shareCenter, 200, 90 + degrees);
const [shareRight, shareLeft] = [shareSpot(0), shareSpot(60)];
const chordSpots = [1 / 3, 2 / 3].map((t): Spot => [
  shareRight[0] + (shareLeft[0] - shareRight[0]) * t, shareRight[1] + (shareLeft[1] - shareRight[1]) * t,
]);
const pushedSpots = chordSpots.map(([x, y]): Spot => {
  const length = Math.hypot(x - 60, y - 230);
  return [60 + 200 * (x - 60) / length, 230 + 200 * (y - 230) / length];
});

export const geodesicSharePlates: MeshPlate[] = [
  {
    title: '直線の途中は球の内側に入る',
    note: '60° 離れた二点の直線を三等分しました。途中の点を球へ移すと、最初の点は右から約 19.1° になり、20° からずれます。',
    points: [shareCenter, shareRight, shareLeft, ...chordSpots, ...pushedSpots],
    lines: [...arc(shareCenter, 200, 90, 150), [...shareRight, ...shareLeft], ...spokes(shareCenter, [shareRight, shareLeft])],
    arrows: spokes(shareCenter, pushedSpots),
    labels: [[60, 253, '中心'], [266, 253, '右'], [160, 44, '左'], [150, 286, '直線上の点までは約 0.882']],
  },
  {
    title: '60° の道を三つに分けて進む',
    note: '矢印を右から左へ回します。割合 1/3 なら 20°、2/3 なら 40° です。長さは変わらないので、途中の点も球の上に残ります。',
    points: [shareCenter, ...[0, 20, 40, 60].map(shareSpot)],
    lines: [...arc(shareCenter, 200, 90, 150), ...spokes(shareCenter, [shareRight, shareLeft])],
    arrows: spokes(shareCenter, [20, 40].map(shareSpot)),
    labels: [[60, 253, '中心'], [266, 253, '右'], [160, 44, '左'], [274, 160, '20°'], [238, 94, '40°'],
      [150, 286, '割合 1/3 → 20°']],
  },
];

// 第9回: 軸の向き、内積と角度、半分の回転、赤道の一行。
const dotCenter: Spot = [150, 190];
const dotSpots = [0, 60, 90, 180].map((degrees) => fromSouth(dotCenter, 110, 90 + degrees));
const halfCenter: Spot = [70, 230];
const halfSpots = [0, 45, 90].map((degrees) => fromSouth(halfCenter, 170, 90 + degrees));
const equatorCenter: Spot = [65, 70];
const equatorSpots = [0, 22.5, 45, 67.5, 90].map((degrees) => fromSouth(equatorCenter, 170, 90 - degrees));

export const geodesicRotationPlates: MeshPlate[] = [
  {
    title: '外積の順番で軸の向きが決まる',
    note: '右を (1, 0, 0)、左を (0, 0, −1) とした例です。右 × 左 の軸は (0, 1, 0) で真上を向きます。順番を入れ替えると、軸は真下を向きます。',
    points: [[140, 150], [250, 150], [70, 212]],
    faces: [[0, 1, 2]],
    arrows: [[140, 150, 250, 150], [140, 150, 70, 212], [140, 150, 140, 40], [140, 150, 140, 260]],
    labels: [[266, 155, '右'], [54, 226, '左'], [182, 46, '右 × 左'], [182, 264, '左 × 右']],
  },
  {
    title: '内積を角度へ戻す',
    note: '右へ伸びる長さ 1 の矢印と、ほかの矢印を比べます。先端の横の位置が内積です。acos は、その値を角度へ戻します。',
    points: [dotCenter, ...dotSpots],
    lines: [...arc(dotCenter, 110, 90, 270), [dotSpots[1][0], dotSpots[1][1], dotSpots[1][0], 190]],
    arrows: spokes(dotCenter, dotSpots),
    labels: [[248, 216, '1 → 0°'], [246, 82, '0.5 → 60°'], [140, 64, '0 → 90°'], [58, 216, '−1 → 180°'],
      [150, 264, '内積 → 角度']],
  },
  {
    title: '半分だけ回した点で確かめる',
    note: '90° の道で割合を 1/2 にすると、右からも左からも 45° の点へ着きます。どちらとの内積も約 0.707 なら、真ん中です。',
    points: [halfCenter, ...halfSpots],
    lines: arc(halfCenter, 170, 90, 180),
    arrows: spokes(halfCenter, halfSpots),
    labels: [[70, 253, '中心'], [244, 253, '右'], [70, 46, '左'], [146, 208, '45°'], [98, 158, '45°'],
      [230, 100, '割合 1/2'], [150, 286, '内積はどちらも約 0.707']],
  },
  {
    title: '赤道の一行を真上から見る',
    note: 'r=4 の赤道では h=4 です。右から左までの 90° を四つに分けます。列 1 の段 3 は 3/4 進んだ 67.5° で、X は約 0.383、Z は約 −0.924 です。',
    points: [equatorCenter, ...equatorSpots],
    lines: [...arc(equatorCenter, 170, 90, 0), ...spokes(equatorCenter, equatorSpots)],
    focus: equatorSpots[3],
    labels: [[38, 62, '中心'], [235, 52, '右'], [65, 262, '左'], [256, 140, '列 3'], [214, 204, '列 2'],
      [164, 246, '列 1'], [160, 288, '90° × 3/4 = 67.5°']],
  },
];

// 第9回: 接線の向き。真上から見ると、右が X、上が Z です。
const tangentCenter: Spot = [150, 150];
const ringTangents = [0, 90, 180, 270].map((degrees) => {
  const [x, y] = fromSouth(tangentCenter, 85, degrees);
  const [dx, dy] = fromSouth([0, 0], 60, degrees + 90);
  return { spot: [x, y] as Spot, arrow: [x, y, x + dx, y + dy] as Segment };
});
const poleTangents = [45, 135, 225, 315].map((degrees) => {
  const [x, y] = fromSouth(tangentCenter, 62, degrees);
  const [dx, dy] = fromSouth([0, 0], 30, degrees + 90);
  return { spot: [x, y] as Spot, arrow: [x - dx, y - dy, x + dx, y + dy] as Segment };
});

export const geodesicTangentPlates: MeshPlate[] = [
  {
    title: '接線は U が増える向きへ伸びる',
    note: '同じ高さの輪を真上から見ました。下の継ぎ目には U=0 と U=1 の点が重なります。接線はどちらも、U が増える向きです。',
    points: ringTangents.map(({ spot }) => spot),
    lines: arc(tangentCenter, 85, 0, 360),
    arrows: ringTangents.map(({ arrow }) => arrow),
    labels: [[150, 264, 'U=0 と U=1'], [196, 155, 'U=0.25'], [150, 90, 'U=0.5'], [104, 155, 'U=0.75']],
  },
  {
    title: '極では四つの接線を使い分ける',
    note: '北極を真上から見ました。四つのひし形が別々の点を持ちます。本当はすべて中央に重なりますが、図では離して描きました。',
    points: [[150, 150], ...poleTangents.map(({ spot }) => spot)],
    lines: [...arc(tangentCenter, 110, 0, 360), [40, 150, 260, 150], [150, 40, 150, 260]],
    arrows: poleTangents.map(({ arrow }) => arrow),
    labels: [[258, 258, '0.125'], [258, 50, '0.375'], [42, 50, '0.625'], [42, 258, '0.875'], [150, 290, '数字は U']],
  },
];

// 第10回: 上下の輪。真上から見ると、番号が一つ進むたびに 36° 回ります。
const ringCenter: Spot = [150, 135];
const ringSpots = Array.from({ length: 10 }, (_, id) => fromSouth(ringCenter, 95, 36 * id));
const ringEdge = Math.sqrt(2 - 2 / Math.sqrt(5));
const ringGap = 2 / Math.sqrt(5);
const stackedWidth = 170 * ringEdge;
const stackedTop = 222 - 170 * ringGap;
const leaningSide = 150 * ringEdge;
const leaningTop = 220 - leaningSide * Math.sqrt(3) / 2;

export const icosphereRingPlates: MeshPlate[] = [
  {
    title: '二つの輪を真上から見る',
    note: '偶数の角が下の輪、奇数の角が上の輪です。同じ輪の隣までは 72° です。上下の輪は、その半分の 36° ずれています。',
    points: ringSpots,
    lines: ringSpots.map(([x, y], id): Segment => [x, y, ...ringSpots[(id + 2) % 10]]),
    arrows: spokes(ringCenter, ringSpots.slice(0, 2)),
    labels: [[169, 198, '36°'],
      ...ringSpots.map((_, id): [number, number, string] => {
        const [x, y] = fromSouth(ringCenter, 114, 36 * id);
        return [x, y + 5, String(id)];
      }), [150, 288, '偶数は下の輪、奇数は上の輪']],
  },
  {
    title: '高さと横の半径を確かめる',
    note: '球を横から見た図です。輪の高さは約 ±0.447、横の半径は約 0.894 です。二乗の和は 1 なので、角は球の上に載ります。',
    points: [[110, 150], [110, 40], [110, 260], [110 + 110 * ringGap, 150 - 55 * ringGap],
      [110 + 110 * ringGap, 150 + 55 * ringGap], [110, 150 - 55 * ringGap]],
    faces: [[0, 5, 3]],
    lines: [...arc([110, 150], 110, 0, 180), [110, 40, 110, 260],
      [110, 150 + 55 * ringGap, 110 + 110 * ringGap, 150 + 55 * ringGap]],
    arrows: [[110, 150, 110 + 110 * ringGap, 150 - 55 * ringGap]],
    labels: [[110, 26, '北極'], [110, 284, '南極'], [156, 92, '0.894'], [80, 131, '0.447'], [170, 146, '1'],
      [250, 106, '上の輪'], [250, 205, '下の輪']],
  },
  {
    title: '真上に重ねると辺がそろわない',
    note: '上の輪をずらさない場合です。横は約 1.051、縦は約 0.894、斜めは約 1.380 なので、二枚は正三角形になりません。',
    points: [[60, 222], [60 + stackedWidth, 222], [60, stackedTop], [60 + stackedWidth, stackedTop]],
    faces: [[0, 2, 3], [0, 3, 1]],
    labels: [[150, 54, '上の輪'], [150, 246, '1.051'], [32, 152, '0.894'], [196, 178, '1.380'], [150, 274, '下の輪']],
  },
  {
    title: '36° ずらすと同じ長さになる',
    note: '上の輪を 36° ずらすと、その角は下の二つの角の真ん中へ来ます。どの辺も約 1.051 になり、向きの違う正三角形が交互に並びます。',
    points: [[35, 220], [35 + leaningSide, 220], [35 + leaningSide / 2, leaningTop], [35 + leaningSide * 1.5, leaningTop]],
    faces: [[0, 2, 1], [2, 3, 1]],
    labels: [[193, 46, '上の輪'], [193, 72, '1.051'], [46, 150, '1.051'], [114, 244, '1.051'], [114, 272, '下の輪']],
  },
];

// 第10回: 帯の角の番号。CreateStrip と同じ順に選びます。
function stripCornerPlate(id: number, note: string): MeshPlate {
  const [lowLeft, lowRight] = [2 * id, id === 4 ? 0 : 2 * id + 2];
  const [highLeft, highRight] = [id === 0 ? 9 : 2 * id - 1, 2 * id + 1];
  return {
    title: `帯 ${id} の角を選ぶ`, note,
    points: insetStrip.map(([x, y]) => [x, y]), faces: stripFaces,
    labels: [[50, 262, '南極'], [24, 162, `下 ${lowLeft}`], [168, 214, `下 ${lowRight}`],
      [136, 60, `上 ${highLeft}`], [258, 122, `上 ${highRight}`], [230, 20, '北極'], [170, 270, `帯 ${id}`]],
  };
}

const netLow = Array.from({ length: 6 }, (_, i): Spot => [51 + 44 * i, 172]);
const netHigh = Array.from({ length: 6 }, (_, i): Spot => [29 + 44 * i, 117]);
const netSouth = Array.from({ length: 5 }, (_, i): Spot => [73 + 44 * i, 227]);
const netNorth = Array.from({ length: 5 }, (_, i): Spot => [51 + 44 * i, 62]);

export const icosphereCornerPlates: MeshPlate[] = [
  stripCornerPlate(0, '下の角は 0 と 2、上の角は 9 と 1 です。左上の角は一つ前の番号ですが、0 の前はないので、円周の最後の 9 を使います。'),
  stripCornerPlate(4, '下の角は 8 と 0、上の角は 7 と 9 です。右下の角は 8 の次の偶数ですが、輪を一周したので 0 へ戻ります。'),
  {
    title: '五本の帯で番号が一周する',
    note: '帯を左から順に開いた見取り図です。上の輪は 9 から 9 へ、下の輪は 0 から 0 へ戻ります。左右の端は、球では同じ辺です。',
    points: [...netLow, ...netHigh, ...netSouth, ...netNorth],
    faces: Array.from({ length: 5 }, (_, i) => [
      [i + 1, 12 + i, i], [i + 1, i, 7 + i], [7 + i, i, 6 + i], [7 + i, 6 + i, 17 + i],
    ] as [number, number, number][]).flat(),
    labels: [[150, 38, '北極'], [150, 254, '南極'], [150, 286, '左右の端は同じ辺'],
      ...netLow.map(([x, y], i): [number, number, string] => [x, y + 29, String(2 * (i % 5))]),
      ...netHigh.map(([x, y], i): [number, number, string] => [x, y - 17, String((2 * i + 9) % 10)])],
  },
  {
    title: '仕事の番号を列と帯へ分ける',
    note: 'r=2 では、十個の仕事があります。丸で囲んだ仕事 7 は、5 で割ると商が 1、余りが 2 です。帯 2 の列 1 だけを書き込みます。',
    points: [],
    lines: [...Array.from({ length: 6 }, (_, i): Segment => [55 + 45 * i, 110, 55 + 45 * i, 200]),
      ...Array.from({ length: 3 }, (_, i): Segment => [55, 110 + 45 * i, 280, 110 + 45 * i])],
    focus: [167.5, 177.5],
    labels: [[167, 62, '帯の番号 = 余り'], [28, 138, '列 0'], [28, 183, '列 1'], [167, 244, '7 ÷ 5 = 1 余り 2'],
      ...Array.from({ length: 5 }, (_, i): [number, number, string] => [77.5 + 45 * i, 98, String(i)]),
      ...Array.from({ length: 10 }, (_, i): [number, number, string] =>
        [77.5 + 45 * (i % 5), 138 + 45 * Math.floor(i / 5), String(i)])],
  },
];

/** 開いた帯の上で、列 u・段 v の点を置きます。Icosphere.cs と同じ四つの条件で辺と割合を選びます。 */
function stripSpot(r: number, u: number, v: number): Spot {
  const [south, lowLeft, lowRight, highLeft, highRight, north] = insetStrip.map(([x, y]): Spot => [x, y]);
  const lerp = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  if (v === 0) return lerp(south, lowRight, u / r);
  const h = u + v;
  if (v <= r - u) return lerp(lerp(south, lowRight, h / r), lerp(south, lowLeft, h / r), v / h);
  if (v < r) return lerp(lerp(lowRight, highRight, h / r - 1), lerp(lowLeft, highRight, h / r - 1), (r - u) / (2 * r - h));
  if (v <= 2 * r - u) return lerp(lerp(lowLeft, highRight, h / r - 1), lerp(lowLeft, highLeft, h / r - 1), (v - r) / (h - r));
  return lerp(lerp(highRight, north, h / r - 2), lerp(highLeft, north, h / r - 2), (r - u) / (3 * r - h));
}

const stripLines = stripEdges.map(([a, b]): Segment =>
  [insetStrip[a][0], insetStrip[a][1], insetStrip[b][0], insetStrip[b][1]]);
const stripColumn = (r: number, u: number) => Array.from({ length: 2 * r }, (_, v) => stripSpot(r, u, v));
const ownColumns = [stripColumn(2, 1), stripColumn(2, 2)];
const walkColumn = stripColumn(3, 2);
const faceNumber = (r: number, u: number, v: number) => v <= r - u ? 1 : v < r ? 2 : v <= 2 * r - u ? 3 : 4;

export const icosphereColumnPlates: MeshPlate[] = [
  {
    title: '一本の帯に八つの点を置く',
    note: 'r=2 の帯 0 が持つ点は、2r²=8 個です。左の辺の点は隣の帯が持ちます。五本で 40 個、南極 0 と北極 1 を足すと 42 個になります。',
    points: [...ownColumns.flat(), ...[insetStrip[0], insetStrip[5]].map(([x, y]): Spot => [x, y])],
    lines: stripLines,
    labels: [...ownColumns.flatMap((column, u) => column.map(([x, y], v): [number, number, string] =>
      u === 0 && v > 0 ? [x + 13, y - 9, String(v + 2)] : [x + 14, y + 18, String(4 * u + v + 2)])),
      [50, 262, '南極 0'], [230, 20, '北極 1'], [170, 276, '2〜9 が帯 0 の点']],
  },
  {
    title: '一つの仕事が一列だけを書く',
    note: '同じ帯を列に分けます。仕事 0 は 2〜5、仕事 5 は 6〜9 を書きます。番号が重ならないので、同時に進められます。',
    points: ownColumns.flat(),
    lines: stripLines,
    arrows: ownColumns.flatMap((column) => follow(column)),
    labels: [[122, 240, '仕事 0'], [194, 208, '仕事 5'], [170, 276, '番号は重ならない']],
  },
];

export const icosphereWalkPlates: MeshPlate[] = [
  {
    title: '列ごとに面の境目が変わる',
    note: 'r=3 の各点が使う面の式を 1〜4 で示しました。列 1 は第1面から第3面へ進みます。列 3 は第2面から始まります。',
    points: [],
    lines: [...Array.from({ length: 4 }, (_, i): Segment => [90 + 55 * i, 50, 90 + 55 * i, 225]),
      ...Array.from({ length: 6 }, (_, i): Segment => [90, 50 + 35 * i, 255, 50 + 35 * i])],
    labels: [...[1, 2, 3, 4, 5].map((v): [number, number, string] => [58, 248 - 35 * v, `v=${v}`]),
      ...[1, 2, 3].map((u): [number, number, string] => [62.5 + 55 * u, 247, `u=${u}`]),
      ...[1, 2, 3].flatMap((u) => [1, 2, 3, 4, 5].map((v): [number, number, string] =>
        [62.5 + 55 * u, 248 - 35 * v, String(faceNumber(3, u, v))])),
      [172, 34, '使う面の番号'], [172, 280, '境目は r−u、r、2r−u']],
  },
  {
    title: '一列の点が四つの面を通る',
    note: 'r=3 の列 2 を、開いた帯の上でたどりました。v=1 は第1面、2 は第2面、3 と 4 は第3面、5 は第4面の式で置きます。',
    points: walkColumn,
    lines: stripLines,
    arrows: follow(walkColumn),
    labels: [[50, 262, '南極'], [230, 20, '北極'], [170, 276, 'r=3、u=2'],
      [124, 228, '0'], [94, 204, '1'], [153, 173, '2'], [184, 147, '3'], [188, 92, '4'], [214, 80, '5']],
  },
];

// 第10回: r=2 の一列を、左に借りる点と自分の点の間で縫い合わせます。
function columnPlate(title: string, note: string, name: string, left: number[], right: number[], steps: string[]): MeshPlate {
  const y = (i: number) => 248 - 48 * i;
  return {
    title, note,
    points: [...left.map((_, i): Spot => [105, y(i)]), ...right.map((_, i): Spot => [205, y(i)])],
    faces: steps.flatMap((_, i) => [[5 + i, i, i + 1], [5 + i, i + 1, 6 + i]] as [number, number, number][]),
    arrows: steps.map((_, i): Segment => [105, y(i), 105, y(i + 1)]),
    labels: [[105, 30, '左の点'], [205, 30, '自分の列'], [155, 284, name],
      ...left.map((id, i): [number, number, string] => [84, y(i) + 5, String(id)]),
      ...right.map((id, i): [number, number, string] => [228, y(i) + 5, String(id)]),
      ...steps.map((step, i): [number, number, string] => [38, y(i) - 19, step])],
  };
}

export const icosphereBoundaryPlates: MeshPlate[] = [
  columnPlate('最初の列は隣の帯を横切る',
    'r=2 の帯 1、列 0 です。左の点は 0、2 と進み、次に一列分の 4 を足して 6 へ移ります。その後は 7、8 と一つずつ増えます。',
    'r=2、帯 1 の列 0', [0, 2, 6, 7, 8], [10, 11, 12, 13, 9], ['南極から', '+4', '+1', '+1']),
  columnPlate('内側の列は一つ左をたどる',
    '同じ帯の列 1 です。左の点は 10〜13 と一つずつ増え、最後は上側の辺の 9 を使います。自分の列は北極 1 で閉じます。',
    'r=2、帯 1 の列 1', [10, 11, 12, 13, 9], [14, 15, 16, 17, 1], ['+1', '+1', '+1', '上の辺へ']),
];

// 第10回: 辺の角度と、面へ入ってからの割合。
const edgeDegrees = Math.acos(1 / Math.sqrt(5)) * 180 / Math.PI;
const edgeTop: Spot = [90, 200];
const edgeCorner = fromSouth(edgeTop, 150, 180 - edgeDegrees);
const edgeLow: Spot = [90, 90];
const edgeQuarters = [0, 1, 2, 3, 4].map((i) => fromSouth(edgeLow, 150, edgeDegrees * i / 4));
const edgeRoute: Spot[] = [[60, 250], [150, 200], [150, 110], [240, 60]];
const faceRow = (k: number, share: number): Spot => [150 + 25 * k - 50 * k * share, 250 - 45 * k];

export const icosphereEdgePlates: MeshPlate[] = [
  {
    title: '隣の角までの角度を一度だけ求める',
    note: '中心から北極と上の輪の角へ矢印を伸ばします。長さは 1 なので、内積は角の高さと同じ約 0.447 です。acos で角度に戻します。',
    points: [edgeTop, [90, 50], edgeCorner],
    lines: arc(edgeTop, 150, 180, 180 - edgeDegrees),
    arrows: spokes(edgeTop, [[90, 50], edgeCorner]),
    labels: [[90, 36, '北極'], [90, 224, '中心'], [236, 166, '上の輪の角'], [140, 150, '約 63.4°'],
      [150, 268, '内積 1/√5 ≈ 0.447']],
  },
  {
    title: '一本の辺を同じ角度で分ける',
    note: 'r=4 で、南極から下の輪の角まで進む辺です。約 63.4° を四つに分けるので、一歩は約 15.9° です。ほかの辺でも、同じ一歩を使えます。',
    points: [edgeLow, ...edgeQuarters],
    lines: [...arc(edgeLow, 150, 0, edgeDegrees), ...spokes(edgeLow, edgeQuarters)],
    labels: [[62, 85, '中心'], [90, 262, '南極'], [150, 290, '一歩は約 15.9°'],
      ...['1/4', '2/4', '3/4', '1'].map((text, i): [number, number, string] => {
        const [x, y] = fromSouth(edgeLow, 173, edgeDegrees * (i + 1) / 4);
        return [x, y + 5, text];
      })],
  },
  {
    title: '辺が変わるたびに割合を 0 へ戻す',
    note: 'r=4 で、右側の辺を南極から北極へたどります。h が 4 と 8 で次の辺へ移るので、1 または 2 を引き、割合を 0 から始めます。',
    points: edgeRoute.slice(1).flatMap((end, part) => [0, 1, 2, 3].map((i): Spot => [
      edgeRoute[part][0] + (end[0] - edgeRoute[part][0]) * i / 4,
      edgeRoute[part][1] + (end[1] - edgeRoute[part][1]) * i / 4,
    ])).concat([edgeRoute[3]]),
    arrows: edgeRoute.slice(1).map((end, i): Segment => [...edgeRoute[i], ...end]),
    labels: [[60, 276, 'h=0'], [180, 215, 'h=4'], [122, 106, 'h=8'], [240, 44, 'h=12'],
      [86, 210, 'h/r'], [190, 160, 'h/r − 1'], [226, 112, 'h/r − 2']],
  },
  {
    title: '第3面の行を右から左へ進む',
    note: 'r=4、列 1 の点です。h=5 では割合 0 で、丸で囲んだ右の辺の上です。h=7、段 6 の割合は (6−4)/(7−4)=2/3 です。',
    points: [faceRow(0, 0), faceRow(4, 1), faceRow(4, 0), faceRow(1, 0), faceRow(1, 1),
      ...[0, 1 / 3, 2 / 3, 1].map((share) => faceRow(3, share))],
    faces: [[0, 1, 2]],
    lines: [[...faceRow(2, 0), ...faceRow(2, 1)]],
    arrows: [1, 3].map((k): Segment => [...faceRow(k, 0), ...faceRow(k, 1)]),
    focus: faceRow(1, 0),
    labels: [[150, 276, 'L0'], [50, 54, 'H0'], [250, 54, 'H1'], [220, 211, '割合 0'], [96, 211, 'h=5'],
      [44, 121, 'h=7'], [125, 104, '2/3']],
  },
];

// シリーズ概要: 第2〜4回で作る格子。
const ripple = (count: number, y: number): Spot[] => Array.from({ length: count + 1 }, (_, i) =>
  [30 + 240 * i / count, y - 35 * Math.sin(2 * Math.PI * i / count)]);
const [coarseRipple, fineRipple] = [ripple(4, 95), ripple(16, 205)];
const hexCenter: Spot = [150, 145];
const hexSpots = Array.from({ length: 6 }, (_, i) => fromSouth(hexCenter, 95, -60 * i));

export const meshGridPlates: MeshPlate[] = [
  {
    title: '四角ごとに点を持つ',
    note: '第2回の置き方です。四角一枚に四つの点を使うので、二枚で八つになります。隣り合う 1 と 4 は、本当は同じ位置です。図では離して描きました。',
    points: [[35, 205], [135, 205], [35, 105], [135, 105], [165, 205], [265, 205], [165, 105], [265, 105]],
    faces: [[0, 2, 1], [1, 2, 3], [4, 6, 5], [5, 6, 7]],
    labels: [[35, 228, '0'], [135, 228, '1'], [35, 92, '2'], [135, 92, '3'], [165, 228, '4'], [265, 228, '5'],
      [165, 92, '6'], [265, 92, '7'], [150, 48, '点 8 個'], [150, 272, '三角形 4 枚']],
  },
  {
    title: '境目の点を二枚で使う',
    note: '第3回の置き方です。真ん中の 1 と 4 を左右の四角から使うので、点は六つで足ります。できる三角形は、同じ四枚です。',
    points: [[40, 205], [150, 205], [260, 205], [40, 105], [150, 105], [260, 105]],
    faces: [[0, 3, 1], [1, 3, 4], [1, 4, 2], [2, 4, 5]],
    labels: [[40, 228, '0'], [150, 228, '1'], [260, 228, '2'], [40, 92, '3'], [150, 92, '4'], [260, 92, '5'],
      [150, 48, '点 6 個'], [150, 272, '三角形 4 枚']],
  },
  {
    title: '点を増やすと波がなめらかになる',
    note: '第3回では格子を波の形に動かします。上は横を四つ、下は十六に分けて、同じ波を横から見た図です。点と点の間はまっすぐなので、細かく分けるほど曲線に近づきます。',
    points: [...coarseRipple, ...fineRipple],
    lines: [[30, 95, 270, 95], [30, 205, 270, 205]],
    labels: [[150, 38, '四つに分けた波'], [150, 272, '十六に分けた波']],
  },
  {
    title: '三角形六枚で六角形を作る',
    note: '第4回では正三角形を並べます。六枚を一つの点の周りに集めると、六角形になります。真ん中の 0 を六枚すべてで使うので、点は七つです。',
    points: [hexCenter, ...hexSpots],
    faces: [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 6], [0, 6, 1]],
    labels: [[173, 151, '0'], ...hexSpots.map((_, i): [number, number, string] => {
      const [x, y] = fromSouth(hexCenter, 113, -60 * i);
      return [x, y + 5, String(i + 1)];
    }), [150, 290, '点 7 個・三角形 6 枚']],
  },
];
meshGridPlates[2].lines!.push(...follow(coarseRipple), ...follow(fineRipple));
