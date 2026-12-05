import type { MeshDiagram } from './mesh-lesson-steps';

type Point = [number, number, number];
type Step = MeshDiagram['steps'][number];
type Vertex = Step['vertices'][number];
type Triangle = NonNullable<Step['triangles']>[number];

// Unity の X・Y・Z を、右上から見下ろした SVG の位置へ写します。
function project([x, y, z]: Point, caption?: string): Vertex {
  return [0.5 + 0.23 * (x + z), 0.49 - 0.26 * y + 0.09 * (x - z), caption];
}

function normalize(p: Point): Point {
  const length = Math.hypot(...p);
  return p.map((value) => value / length) as Point;
}

function cubeToSphere([x, y, z]: Point): Point {
  const xx = x * x, yy = y * y, zz = z * z;
  return [x * Math.sqrt(1 - (yy + zz) / 2 + yy * zz / 3),
    y * Math.sqrt(1 - (zz + xx) / 2 + zz * xx / 3),
    z * Math.sqrt(1 - (xx + yy) / 2 + xx * yy / 3)];
}

function grid(resolution: number, point: (u: number, v: number) => Point): Pick<Step, 'vertices' | 'triangles'> {
  const vertices: Vertex[] = [];
  const triangles: Triangle[] = [];
  for (let u = 0; u <= resolution; u++) {
    for (let v = 0; v <= resolution; v++) {
      vertices.push(project(point(u / resolution, v / resolution)));
      if (u === 0 || v === resolution) continue;
      const current = u * (resolution + 1) + v;
      const previous = current - resolution - 1;
      triangles.push([current, previous, previous + 1], [current, previous + 1, current + 1]);
    }
  }
  return { vertices, triangles };
}

function cubeFront(convert: (p: Point) => Point): Pick<Step, 'vertices' | 'triangles'> {
  return grid(4, (u, v) => convert([2 * u - 1, 2 * v - 1, -1]));
}

const uvQuad: Vertex[] = [[0.20, 0.75, '(0, 0)', 0, 18], [0.80, 0.75, '(1, 0)', 0, 18],
  [0.20, 0.20, '(0, 1)'], [0.80, 0.20, '(1, 1)']];
const quadTriangles: Triangle[] = [[0, 2, 1], [1, 2, 3]];

function latitudeGrid(spherical: boolean): Pick<Step, 'vertices' | 'triangles'> {
  // 半周だけを切り出し、裏側の線が表側の線を隠さないようにします。
  return grid(4, (u, v) => {
    const angle = Math.PI * u;
    const radius = spherical ? Math.sin(Math.PI * v) : 1;
    return [Math.sin(angle) * radius, spherical ? -Math.cos(Math.PI * v) : 2 * v - 1,
      -Math.cos(angle) * radius];
  });
}

export const uvSphereSteps: MeshDiagram = {
  title: '画像の四角を巻き、上下を極へ集める',
  summary: 'UV の四角、円筒、球、極の三角形、継ぎ目の順に確かめます。空間の図は球の半周を切り出しています。',
  steps: [
    { note: '画像の右へ進む値が u、上へ進む値が v です。u の左右の端を同じ場所へ巻く準備をします。',
      vertices: uvQuad, triangles: quadTriangles, arrows: [[0.28, 0.49, 0.70, 0.49]],
      labels: [[0.50, 0.40, 'u → 一周']] },
    { note: 'u を角度へ変えると円筒になります。裏の線を省き、半周分だけを描いています。上下の輪の大きさは同じです。',
      ...latitudeGrid(false) },
    { note: 'v に応じて輪を縮め、高さも変えます。上下の輪が一点へ集まり、南極と北極になります。',
      ...latitudeGrid(true), labels: [[0.50, 0.12, '北極'], [0.50, 0.87, '南極']] },
    { note: '極に接する四角では二つの頂点が重なります。0 → 1 → 2 の三角形を残し、面積が 0 のもう一枚を省きます。番号はこの部分だけの番号です。',
      vertices: [[0.50, 0.77, '0（極）', 0, 20], [0.18, 0.25, '1'], [0.82, 0.25, '2']],
      triangles: [[0, 1, 2]], trace: 0 },
    { note: '極の u と接線は、左右の列の中間へずらします。図は一周を四分割した画像上の一区間です。u=0 と u=0.25 の間では、極を u=0.125 にします。',
      vertices: [[0.50, 0.77, '(0.125, 0)', 0, 20], [0.18, 0.25, '(0, v)'], [0.82, 0.25, '(0.25, v)']],
      triangles: [[0, 1, 2]], arrows: [[0.36, 0.81, 0.64, 0.81]] },
    { note: '巻き終わりは同じ位置でも u=0 と u=1 を別の頂点に持たせます。この二つを共用すると、画像の左右の端を同時に指定できません。',
      vertices: uvQuad, triangles: quadTriangles,
      labels: [[0.20, 0.92, 'u=0'], [0.80, 0.92, 'u=1']],
      arrows: [[0.26, 0.47, 0.41, 0.47], [0.74, 0.47, 0.59, 0.47]] },
  ],
};

const cubeCorners: Vertex[] = [project([-1, -1, -1], '0'), project([1, -1, -1], '1'),
  project([-1, 1, -1], '2'), project([1, 1, -1], '3'), project([1, -1, 1]),
  project([1, 1, 1]), project([-1, 1, 1])];
const visibleCube: Triangle[] = [[0, 2, 1], [1, 2, 3], [1, 3, 4], [4, 3, 5], [2, 6, 3], [3, 6, 5]];
const frontCenter = project([0, 0, -1]);
const frontNormal = project([0, 0, -1.65]);

export const cubeSphereSteps: MeshDiagram = {
  title: '立方体の面を分けて球へ寄せる',
  summary: '立方体の面、三角形の番号、球への二種類の移し方、法線と UV の対応を順に見ます。',
  steps: [
    { note: '立方体の六面に同じ格子を置きます。ここでは見えている三面を描き、一面の四隅へ部分的な番号 0〜3 を付けています。',
      vertices: cubeCorners, triangles: visibleCube },
    { note: '最初の面は 0 → 2 → 1、1 → 2 → 3 とつなぎます。外側から見た時計回りです。他の面も、面を向け直して同じ順で作ります。',
      vertices: cubeCorners.slice(0, 4), triangles: quadTriangles, trace: 0 },
    { note: '一面を 4×4 に分けました。まずは点が立方体の平らな面に並んでいます。以降も同じ面だけを追います。',
      ...cubeFront((p) => p) },
    { note: '中心から各点へ伸ばした矢印を、長さ 1 にそろえます。点が球へ移り、角の近くと面の中央で間隔に差ができます。',
      ...cubeFront(normalize) },
    { note: '各座標に別々の割合を掛ける式へ変えると、点の間隔の偏りが減ります。丸い面の一部として同じ格子を見比べます。',
      ...cubeFront(cubeToSphere),
      arrows: [[frontCenter[0], frontCenter[1], frontNormal[0], frontNormal[1]]],
      labels: [[0.22, 0.73, '外向き']] },
    { note: '各四角へ画像を一枚ずつ貼ります。同じ位置でも角を別々に持つので、四角ごとにこの四隅の UV と、辺に沿う接線を指定できます。',
      vertices: uvQuad, triangles: quadTriangles, arrows: [[0.28, 0.65, 0.68, 0.65]],
      labels: [[0.50, 0.55, '接線 →']] },
  ],
};

const boundarySeparate: Vertex[] = [[0.12, 0.76, '0'], [0.50, 0.76, '1', -12, 18],
  [0.12, 0.25, '2'], [0.50, 0.25, '3', -12, -14],
  [0.50, 0.76, '4', 12, 18], [0.88, 0.76, '5'], [0.50, 0.25, '6', 12, -14], [0.88, 0.25, '7']];
const boundaryShared: Vertex[] = [[0.12, 0.76, '0'], [0.50, 0.76, '1'], [0.88, 0.76, '2'],
  [0.12, 0.25, '3'], [0.50, 0.25, '4'], [0.88, 0.25, '5']];
const boundaryTriangles: Triangle[] = [[0, 3, 1], [1, 3, 4], [1, 4, 2], [2, 4, 5]];

export const seamlessSphereSteps: MeshDiagram = {
  title: '面の境目でも同じ番号を使う',
  summary: '二枚の面の境界を開いて示し、重なった頂点を共有し、位置だけの球へ進めます。図の番号は境界部分だけの番号です。',
  steps: [
    { note: '面の境目を平らに開いて見ています。1 と 4、3 と 6 は同じ位置です。別々の面が同じ場所へ二つずつ頂点を置いています。',
      vertices: boundarySeparate, triangles: [[0, 2, 1], [1, 2, 3], [4, 6, 5], [5, 6, 7]] },
    { note: '境目の頂点を一つずつにします。左右の三角形が、境目の番号 1 と 4 を共用します。面は四枚のまま、頂点が八つから六つへ減ります。',
      vertices: boundaryShared, triangles: boundaryTriangles, trace: 2 },
    { note: '右の面の最初の三角形は 1 → 4 → 2 です。自分の面に書いた点だけでなく、隣の面が書いた番号も使って閉じます。',
      vertices: boundaryShared, triangles: boundaryTriangles, trace: 2,
      arrows: [[0.68, 0.14, 0.50, 0.22]] },
    { note: '全六面で共有すると、解像度 r の頂点数は 6r²+2 です。面の内側、辺、角を一回ずつ数えるので、r=1 では立方体の八隅だけになります。',
      vertices: cubeCorners, triangles: visibleCube, labels: [[0.50, 0.93, 'r=1 → 8 頂点']] },
    { note: '球へ寄せても、境目で使う番号は共通です。頂点には位置だけを持たせ、画像は中心から外へ向かう方向で選びます。矢印はその方向です。',
      ...cubeFront(cubeToSphere),
      arrows: [[0.50, 0.49, frontNormal[0], frontNormal[1]]],
      labels: [[0.50, 0.93, '位置 → 色を選ぶ方向']] },
  ],
};

function rhombus(u: number, v: number, folded: boolean): Point {
  if (!folded || u + v <= 1) return [u, -1 + u + v, -v];
  return [1 - v, u + v - 1, u - 1];
}

const octahedronPoints: Point[] = [[0, -1, 0], [0, 1, 0], [0, 0, -1],
  [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
const octahedronFaces: Triangle[] = [[3, 0, 2], [3, 2, 1], [4, 0, 3], [4, 3, 1],
  [5, 0, 4], [5, 4, 1], [2, 0, 5], [2, 5, 1]];

export const octasphereSteps: MeshDiagram = {
  title: 'ひし形を折って八面体から球へ',
  summary: '南北の極を結ぶ四つのひし形、その格子、折る境界、球への移動と極の UV を追います。',
  steps: [
    { note: '南極 0、北極 1 と、赤道の四点 2〜5 で八面体を作ります。隣り合う赤道の二点と南北の極を、一つのひし形として扱います。',
      vertices: octahedronPoints.map((p, index) => project(p, String(index))), triangles: octahedronFaces },
    { note: 'まず一つのひし形を平らに置き、4×4 の格子で分けます。この段階では上の端が北極の位置へ届いていません。',
      ...grid(4, (u, v) => rhombus(u, v, false)) },
    { note: 'u+v=1 を境に、上半分を北極へ向けて折ります。下の点は南極から、上の点は北極から位置を計算すると、ひし形が閉じます。',
      ...grid(4, (u, v) => rhombus(u, v, true)),
      labels: [[0.50, 0.10, '北極'], [0.50, 0.88, '南極']] },
    { note: '格子の三角形をつないだあと、中心から点までの長さを 1 にそろえます。点が球の表面へ移り、八面体の平らな面が丸くなります。',
      ...grid(4, (u, v) => normalize(rhombus(u, v, true))) },
    { note: 'ひし形を一周分並べます。左右の端には u=0 と u=1 を別々に持たせ、南極と北極にもひし形ごとに異なる u を持たせます。図は画像上へ開いた姿です。',
      vertices: [[0.14, 0.73, '0.125', 0, 20], [0.38, 0.73, '0.375', 0, 20],
        [0.62, 0.73, '0.625', 0, 20], [0.86, 0.73, '0.875', 0, 20],
        [0.02, 0.30], [0.26, 0.30], [0.50, 0.30], [0.74, 0.30], [0.98, 0.30]],
      triangles: [[0, 4, 5], [1, 5, 6], [2, 6, 7], [3, 7, 8]],
      labels: [[0.50, 0.12, '極の u は各区間の中間']] },
  ],
};

export const sphereOverviewSteps: MeshDiagram = {
  title: '球の作り方と境目を見渡す',
  summary: '第5〜8回で学ぶ、円筒、立方体、共有する面、ひし形の違いを順番に見ます。',
  steps: [
    { ...uvSphereSteps.steps[2], note: '第5回は円筒の上下を縮めて球にします。画像を一周させるため、巻き終わりの頂点を分けます。' },
    { ...cubeSphereSteps.steps[4], note: '第6回は立方体の点を球へ寄せます。四角ごとに画像を貼れるよう、角を別々に持ちます。' },
    { ...seamlessSphereSteps.steps[1], note: '第7回は面の境目でも番号を共用します。図は境目を開いた姿で、左右が同じ二つの番号を使います。' },
    { ...octasphereSteps.steps[3], note: '第8回は八面体を四つのひし形として分け、球へ移します。南北の極に合わせて画像を一周させます。' },
  ],
};
