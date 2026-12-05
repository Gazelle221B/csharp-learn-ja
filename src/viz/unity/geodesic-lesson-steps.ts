import type { MeshDiagram } from './mesh-lesson-steps';

type Point = [number, number, number];
type Step = MeshDiagram['steps'][number];
type Vertex = Step['vertices'][number];
type Triangle = NonNullable<Step['triangles']>[number];

function normalize(p: Point): Point {
  const length = Math.hypot(...p);
  return p.map((value) => value / length) as Point;
}

function mix(a: Point, b: Point, t: number): Point {
  return a.map((value, i) => value * (1 - t) + b[i] * t) as Point;
}

function spherical(a: Point, b: Point, t: number): Point {
  const angle = Math.acos(Math.max(-1, Math.min(1, a.reduce((sum, value, i) => sum + value * b[i], 0))));
  if (angle < 0.00001) return a;
  return a.map((value, i) => (value * Math.sin((1 - t) * angle) + b[i] * Math.sin(t * angle)) / Math.sin(angle)) as Point;
}

function project([x, y, z]: Point, caption?: string): Vertex {
  return [0.50 + 0.26 * x + 0.15 * z, 0.49 - 0.31 * y + 0.07 * (x - z), caption];
}

function path(points: Vertex[]): NonNullable<Step['arrows']> {
  return points.slice(1).map((point, i) => [points[i][0], points[i][1], point[0], point[1]]);
}

function meridian(angular: boolean): Vertex[] {
  return Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const point: Point = angular ? [Math.sin(Math.PI * t), -Math.cos(Math.PI * t), 0]
      : normalize(t <= 0.5 ? [2 * t, -1 + 2 * t, 0] : [2 - 2 * t, 2 * t - 1, 0]);
    const [x, y] = project(point);
    return [x, y, i === 0 ? '南' : i === 8 ? '北' : undefined];
  });
}

export const geodesicMeridianSteps: MeshDiagram = {
  title: '子午線を角度で等分する',
  summary: '南極から赤道を通って北極へ進む点を、辺の等分と角度の等分で比べます。',
  steps: [
    { note: '八面体の辺を同じ長さで分け、各点を球へ移します。角に近い点どうしの間隔が狭くなっています。',
      vertices: meridian(false), arrows: path(meridian(false)) },
    { note: '南極から北極までの半周は π ラジアンです。八等分するなら、点を一つ進める角度は π/8 になります。',
      vertices: meridian(true), arrows: path(meridian(true)), labels: [[0.29, 0.49, 'π/8 ずつ']] },
    { note: 'sin は横への広がり、cos は高さを決めます。角度を同じだけ進めるので、球の表面に沿った点の間隔がそろいます。',
      vertices: meridian(true), arrows: [[0.50, 0.49, 0.76, 0.56]],
      labels: [[0.49, 0.91, '横 = sin θ　高さ = −cos θ']] },
    { note: '同じ計算を四方へ向けます。下半分だけでなく、上半分の子午線にも角度の等分を使います。図は一本を取り出しています。',
      vertices: meridian(true), arrows: path(meridian(true)) },
  ],
};

const right: Point = [Math.sqrt(0.5), -Math.sqrt(0.5), 0];
const left: Point = [0, -Math.sqrt(0.5), -Math.sqrt(0.5)];
function across(geodesic: boolean): Vertex[] {
  return Array.from({ length: 7 }, (_, i) => project(geodesic ? spherical(right, left, i / 6)
    : normalize(mix(right, left, i / 6)), i === 0 ? '右' : i === 6 ? '左' : undefined));
}

export const geodesicInterpolationSteps: MeshDiagram = {
  title: '両端の間も、球の表面に沿って進む',
  summary: '右と左の子午線上の点を決め、直線を球へ移す方法と、回転で弧を等分する方法を追います。',
  steps: [
    { note: 'ひし形の斜めの行では h=u+v が共通です。まず同じ h を使い、左右の子午線に行の両端を置きます。',
      vertices: [project(right, '右'), project(left, '左')],
      arrows: [[...project(right).slice(0, 2), ...project(left).slice(0, 2)] as [number, number, number, number]] },
    { note: '二点の間を直線で等分し、長さを 1 にそろえても、球の表面に沿った間隔はそろいません。図の七点で間隔を見ます。',
      vertices: across(false), arrows: path(across(false)) },
    { note: '球の中心と両端を通る平面を考えます。その平面を真横から見た図です。中心から右へ伸びる矢印を、左へ回します。',
      vertices: [[0.50, 0.76, '中心', 0, 20], [0.81, 0.58, '右'], [0.50, 0.14, '左']],
      triangles: [[0, 1, 2]], arrows: [[0.50, 0.76, 0.79, 0.59], [0.50, 0.76, 0.50, 0.16]],
      labels: [[0.30, 0.56, '⊙ 回転軸']] },
    { note: '全体の角度を六等分して回転します。右と左の外積から軸を、内積と acos から全体の角度を求めます。',
      vertices: across(true), arrows: path(across(true)), labels: [[0.50, 0.19, '角度も六等分']] },
    { note: '下半分の行では t=v/h、上半分では t=(r−u)/(2r−h) です。行の長さが変わっても、両端へ同じ割合で届きます。',
      vertices: across(true), arrows: path(across(true)), labels: [[0.50, 0.86, '右 t=0 → 左 t=1']] },
  ],
};

export const geodesicBasisSteps: MeshDiagram = {
  title: '位置を変えても UV と向きをつなぐ',
  summary: '時計回りの接続、球の法線、接線、継ぎ目の異なる UV を順に確認します。番号は説明用の部分番号です。',
  steps: [
    { note: '点の置き方を変えても、三角形は同じ番号でつなぎます。こちら側を外側として、0 → 2 → 1 を時計回りにたどります。',
      vertices: [[0.20, 0.77, '0'], [0.80, 0.77, '1'], [0.20, 0.18, '2'], [0.80, 0.18, '3']],
      triangles: [[0, 2, 1], [1, 2, 3]], trace: 0 },
    { note: '球の法線は中心から外へ向かいます。中心から頂点までの長さが 1 なら、位置をそのまま法線へ入れられます。',
      vertices: [project([0, 0, 0], '中心'), project(right, '頂点')],
      arrows: path([project([0, 0, 0]), project(right), project(right.map((n) => n * 1.35) as Point)]),
      labels: [[0.29, 0.75, '法線 →']] },
    { note: '接線は緯度の輪に沿って、画像の右へ向きます。法線とは直角です。極の接線には各ひし形の中央の向きを使います。',
      vertices: [[0.50, 0.50, '頂点', 0, 22]], arrows: [[0.50, 0.50, 0.50, 0.18], [0.50, 0.50, 0.84, 0.50]],
      labels: [[0.38, 0.23, '法線'], [0.74, 0.64, '接線']] },
    { note: '画像の巻き始めと巻き終わりは同じ場所です。u=0 と u=1 を別の番号に持たせ、画像の左端と右端を選び分けます。',
      vertices: [[0.19, 0.72, '(0, v)'], [0.81, 0.72, '(1, v)']],
      arrows: [[0.26, 0.47, 0.42, 0.47], [0.74, 0.47, 0.58, 0.47]], labels: [[0.50, 0.28, '同じ位置へ重なる']] },
  ],
};

// 一つの帯を平面へ開いた配置。四つの面を交互の向きで並べます。
const stripVertices: Vertex[] = [[0.18, 0.84, '南', -12, 16], [0.18, 0.49, 'L0', -18, 0],
  [0.49, 0.66, 'L1', 18, 8], [0.49, 0.15, 'H0'], [0.80, 0.32, 'H1', 18, 0], [0.80, -0.02, '北', 0, 15]];
// 表示枠の上下に余裕を残します。
const strip = stripVertices.map(([x, y, name, dx, dy]) => [x, 0.11 + y * 0.83, name, dx, dy] as Vertex);
const stripFaces: Triangle[] = [[2, 0, 1], [2, 1, 4], [4, 1, 3], [4, 3, 5]];

export const icosahedronStripSteps: MeshDiagram = {
  title: '四面の帯を五本つないで二十面体へ',
  summary: '南北の極、上下の五角形、四つの三角形の帯、境界の番号共有を順に示します。図は一本の帯を平面へ開いたものです。',
  steps: [
    { note: '南極と下の輪の二点で、最初の三角形を作ります。図は一本の帯を平面へ開いたもので、L0 と L1 は下の輪の隣り合う点です。',
      vertices: strip.slice(0, 3), triangles: [stripFaces[0]], trace: 0 },
    { note: '下の輪より 36 度ずれた上の輪を加えます。H1 と下の二点で二枚目を、H0 と H1 と L0 で三枚目を作ります。',
      vertices: strip.slice(0, 5), triangles: stripFaces.slice(0, 3), trace: 2 },
    { note: '上の輪の二点を北極へつなぐと、四面の帯ができます。五本を一周させるので、面は 4×5=20 枚です。',
      vertices: strip, triangles: stripFaces, trace: 3 },
    { note: '帯の右端は次の帯の左端と同じ頂点を使います。五本目からは一本目へ戻ります。両極にもそれぞれ一つの番号だけを置きます。',
      vertices: strip, triangles: stripFaces, arrows: [[0.88, 0.63, 0.97, 0.63], [0.03, 0.53, 0.11, 0.53]],
      labels: [[0.50, 0.93, '右隣へ →　一周して戻る']] },
  ],
};

const south: Point = [0, -1, 0];
const north: Point = [0, 1, 0];
function corner(id: number, sign: number): Point {
  return [0.4 * Math.sqrt(5) * Math.sin(0.2 * Math.PI * id), sign * 0.2 * Math.sqrt(5),
    -0.4 * Math.sqrt(5) * Math.cos(0.2 * Math.PI * id)];
}

// 帯 0 を構成する七本の辺。中央の二面は midCenter を共有します。
const lowLeft = corner(0, -1), lowRight = corner(2, -1);
const highLeft = corner(9, 1), highRight = corner(1, 1);
type Edge = [Point, Point];
const bottomLeft: Edge = [south, lowLeft], bottomRight: Edge = [south, lowRight];
const midLeft: Edge = [lowLeft, highLeft], midCenter: Edge = [lowLeft, highRight];
const midRight: Edge = [lowRight, highRight];
const topLeft: Edge = [highLeft, north], topRight: Edge = [highRight, north];

function stripPoint(r: number, u: number, v: number, interpolate: typeof mix): Point {
  if (v === 0) return interpolate(...bottomRight, u / r);
  // 図では隣の帯と共有する境界も描くため、長さが 0 になる行の角を補います。
  if (u === 0 && v === r) return lowLeft;
  if (u === r && v === 2 * r) return north;

  const h = u + v;
  const acrossFace = (left: Edge, right: Edge, edgeScale: number, faceScale: number) =>
    interpolate(interpolate(...right, edgeScale), interpolate(...left, edgeScale), faceScale);
  if (v <= r - u) return acrossFace(bottomLeft, bottomRight, h / r, v / h);
  if (v < r) return acrossFace(midCenter, midRight, h / r - 1, (r - u) / (2 * r - h));
  if (v <= 2 * r - u) return acrossFace(midLeft, midCenter, h / r - 1, (v - r) / (h - r));
  return acrossFace(topLeft, topRight, h / r - 2, (r - u) / (3 * r - h));
}

function projectStrip([x, y, z]: Point): Vertex {
  // 帯の中央を正面にして、四面を同じ向きから正射影します。
  const angle = 2 * Math.PI / 5;
  return [0.50 + 0.50 * (Math.sin(angle) * x + Math.cos(angle) * z), 0.55 - 0.33 * y];
}

function stripGrid(r: number, placement: 'flat' | 'normalized' | 'geodesic'): Pick<Step, 'vertices' | 'triangles'> {
  const vertices: Vertex[] = [];
  const triangles: Triangle[] = [];
  const stride = 2 * r + 1;
  for (let u = 0; u <= r; u++) {
    for (let v = 0; v < stride; v++) {
      const point = stripPoint(r, u, v, placement === 'geodesic' ? spherical : mix);
      vertices.push(projectStrip(placement === 'normalized' ? normalize(point) : point));
      if (u === 0 || v === 2 * r) continue;
      const current = u * stride + v;
      const previous = current - stride;
      triangles.push([current, previous, previous + 1], [current, previous + 1, current + 1]);
    }
  }
  return { vertices, triangles };
}

const originalFace = [south, lowLeft, lowRight].map(projectStrip);
const subdivisionResolution = 4;
const normalizedGrid = stripGrid(subdivisionResolution, 'normalized');
const geodesicGrid = stripGrid(subdivisionResolution, 'geodesic');
const geodesicEdges = geodesicGrid.vertices.filter((_, i) => {
  const r = subdivisionResolution;
  const stride = 2 * r + 1;
  const u = Math.floor(i / stride), v = i % stride;
  return u === 0 || u === r || v === 0 || v === r || v === 2 * r;
});

// シリーズ概要では、従来どおり南極の一面を拡大して表示します。
function overviewFace(): Pick<Step, 'vertices' | 'triangles'> {
  const resolution = 6;
  const a = south, b = corner(2, -1), c = corner(0, -1);
  const vertices: Vertex[] = [];
  const triangles: Triangle[] = [];
  const offsets: number[] = [];
  for (let row = 0; row <= resolution; row++) {
    offsets.push(vertices.length);
    for (let column = 0; column <= row; column++) {
      const t = row / resolution;
      const point = spherical(spherical(a, b, t), spherical(a, c, t), row === 0 ? 0 : column / row);
      // 南極の一面を正面から大きく見て、点の間隔を比較します。
      vertices.push([0.50 + 0.50 * point[0] + 0.35 * point[2],
        0.40 - 0.45 * point[1] + 0.25 * point[2]]);
      if (row === 0 || column === row) continue;
      const current = offsets[row] + column;
      const previous = offsets[row - 1] + column;
      triangles.push([current, previous, current + 1]);
      if (column < row - 1) triangles.push([current + 1, previous, previous + 1]);
    }
  }
  return { vertices, triangles };
}

export const icosphereSubdivisionSteps: MeshDiagram = {
  title: '四面の分割から、共有する球へ',
  summary: '帯の四面を細分化し、球の表面へ移す様子と、球全体の共有頂点数を確認します。',
  steps: [
    { note: 'まず南極に接する一面だけを取り出して見せています。解像度 1 では元の三角形一枚です。三つの角はすでに半径 1 の球に触れています。',
      vertices: originalFace, triangles: [[2, 0, 1]], labels: [[0.50, 0.11, 'r=1 → 一面一枚']] },
    { note: '帯の四面を表示します。各辺を四等分し、面ごとの範囲に合わせて内側の点を置きます。一面は 4²=16 枚になり、点はまだ平らな面の上です。',
      ...stripGrid(subdivisionResolution, 'flat'), labels: [[0.50, 0.11, 'r=4 → 一面16枚']] },
    { note: '中心から点へ伸びる矢印の長さを 1 にします。三角形をつなぐ番号を保ったまま、点が球の表面へ移ります。',
      ...normalizedGrid, labels: [[0.50, 0.11, '位置を normalize']] },
    { note: '図は五本のうち一本の帯です。二十面すべてを分け、帯の境目で番号を共有すると、球全体では三角形が 20r² 枚、頂点が 10r²+2 個になります。',
      ...normalizedGrid, labels: [[0.50, 0.11, '球全体 r=4 → 320 枚・162 頂点']] },
  ],
};

export const geodesicIcosphereSteps: MeshDiagram = {
  title: '帯の辺と面の内側を順に回す',
  summary: '正二十面体の帯に七つの辺の回転軸を用意し、辺に沿う回転と面を横切る回転を順に適用します。',
  steps: [
    { note: '一本の帯には、行の両端を置く辺が七本あります。中央の二面では一辺を共有します。矢印で七本をたどります。',
      vertices: strip, triangles: stripFaces,
      arrows: [[0.18, 0.79, 0.18, 0.56], [0.22, 0.79, 0.44, 0.68], [0.22, 0.52, 0.45, 0.28],
        [0.23, 0.52, 0.75, 0.40], [0.52, 0.62, 0.76, 0.41], [0.54, 0.23, 0.76, 0.12], [0.80, 0.34, 0.80, 0.14]] },
    { note: '両端への外積から回転軸を作り、共通の辺角度 acos(1/√5) を等分します。ここでは七本の辺上に置いた点を表示します。',
      vertices: geodesicEdges, labels: [[0.50, 0.11, '七本の辺を等角度で分ける']] },
    { note: '帯の何枚目にいるかで左右の辺と角度の割合を選びます。両端の間も回転で分け、四面の内側まで点を置きます。',
      ...geodesicGrid, labels: [[0.50, 0.11, '行の両端の間を回す']] },
    { note: '帯の四面を解像度 6 で等分し、正規化で球へ移した配置です。次の段階と、角や面の境目に近い点の間隔を比べます。',
      ...stripGrid(6, 'normalized'), labels: [[0.50, 0.11, '正規化による配置']] },
    { note: '辺と行を測地線に沿って分けた場合です。角の近くへの集まりが和らぎます。三角形の面積には差が残ります。',
      ...stripGrid(6, 'geodesic'), labels: [[0.50, 0.11, '測地線による配置']] },
  ],
};

export const geodesicOverviewSteps: MeshDiagram = {
  title: '球面の点の置き方を仕上げる',
  summary: '第9回の測地線と、第10回の二十面体の帯を順に見て、シリーズの到達点を確認します。',
  steps: [
    { ...geodesicMeridianSteps.steps[1], note: '第9回はまず子午線を角度で等分します。球の表面に沿った点の間隔をそろえます。' },
    { ...geodesicInterpolationSteps.steps[3], note: '子午線の間も、球の中心の周りを回転して分けます。八面体の角の近くへの集まりを和らげます。' },
    { ...icosahedronStripSteps.steps[2], note: '第10回は四つの三角形を一本の帯にします。五本を一周させ、二十面体を作ります。' },
    { ...overviewFace(), labels: [[0.50, 0.18, '測地線による配置']],
      note: '二十面体の辺と面の内側にも測地線を使います。位置だけを持ち、境目で頂点を共有する球でシリーズを終えます。' },
  ],
};
