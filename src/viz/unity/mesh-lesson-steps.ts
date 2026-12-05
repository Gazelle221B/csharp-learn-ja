type Vertex = [x: number, y: number, label?: string, dx?: number, dy?: number];
type Triangle = [a: number, b: number, c: number];

export interface MeshDiagram {
  title: string;
  summary: string;
  steps: {
    note: string;
    vertices: Vertex[];
    triangles?: Triangle[];
    trace?: number;
    arrows?: [number, number, number, number][];
    labels?: [number, number, string][];
  }[];
}

const quad: Vertex[] = [[0.20, 0.77, '0', 0, 15], [0.80, 0.77, '1', 0, 15],
  [0.20, 0.18, '2'], [0.80, 0.18, '3']];
const first: Triangle = [0, 2, 1];
const second: Triangle = [1, 2, 3];
const quadFaces = [first, second];

export const meshWinding: MeshDiagram = {
  title: '番号を時計回りにつなぐ',
  summary: '四つの点を二枚の三角形にします。',
  steps: [
    { note: '点を置きます。数字は座標の一覧に並ぶ順番です。点だけでは面はできません。', vertices: quad },
    { note: '0 → 2 → 1 を時計回りにたどると、この側に一枚目の表ができます。', vertices: quad, triangles: [first], trace: 0 },
    { note: '0 → 1 → 2 にすると裏がこちらを向きます。色の面は、裏の位置を確認するための目印です。', vertices: quad, triangles: [[0, 1, 2]], trace: 0 },
    { note: '1 → 2 → 3 をつなぎます。二枚が 1 と 2 を共用して、すき間のない四角になります。', vertices: quad, triangles: quadFaces, trace: 1 },
  ],
};

export const meshCoordinates: MeshDiagram = {
  title: '面から出る矢印と画像の四隅',
  summary: '法線、接線、画像の座標を一つずつ重ねます。',
  steps: [
    { note: '正面のカメラへ法線が出ています。丸と点の印は、矢印の先端がこちらに向いていることを表します。',
      vertices: quad, triangles: quadFaces, labels: [[0.49, 0.45, '⊙ 法線（手前）']] },
    { note: '接線は画像の右へ向かいます。接線の最後の値で、画像の上をどちらに取るかも指定します。',
      vertices: quad, triangles: quadFaces, arrows: [[0.31, 0.62, 0.67, 0.62]], labels: [[0.49, 0.53, '接線（右）']] },
    { note: '画像の四隅に (u, v) を割り当てます。右へ行くと u、上へ行くと v が増えます。',
      vertices: [[0.20, 0.77, '(0, 0)', 0, 15], [0.80, 0.77, '(1, 0)', 0, 15],
        [0.20, 0.18, '(0, 1)'], [0.80, 0.18, '(1, 1)']], triangles: quadFaces },
  ],
};

const twoCells: Vertex[] = [[0.10, 0.71, '0'], [0.46, 0.71, '1', -10, 15],
  [0.10, 0.25, '2'], [0.46, 0.25, '3', -10, -14],
  [0.46, 0.71, '4', 10, 15], [0.90, 0.71, '5'], [0.46, 0.25, '6', 10, -14], [0.90, 0.25, '7']];
const rowFaces: Triangle[] = [first, second, [4, 6, 5], [5, 6, 7]];
const shared: Vertex[] = [[0.10, 0.71, '0'], [0.50, 0.71, '1'], [0.90, 0.71, '2'],
  [0.10, 0.25, '3'], [0.50, 0.25, '4'], [0.90, 0.25, '5']];
const sharedFaces: Triangle[] = [[0, 3, 1], [1, 3, 4], [1, 4, 2], [2, 4, 5]];

export const meshRow: MeshDiagram = {
  title: '四角ごとに書く場所を四つ進める',
  summary: '横に二つ連なる四角の頂点番号を追います。',
  steps: [
    { note: '最初の四角へ頂点 0〜3 を書きます。二枚の三角形はこの四つを参照します。',
      vertices: twoCells.slice(0, 4), triangles: quadFaces },
    { note: '次の四角へは頂点 4〜7 を書きます。1 と 4、3 と 6 は同じ位置に重なっています。',
      vertices: twoCells, triangles: rowFaces, trace: 2 },
    { note: '次の行を担当する仕事は頂点 8 から始めます。先に書く場所を分けておけば、同じ場所を取り合いません。',
      vertices: twoCells, triangles: rowFaces, labels: [[0.50, 0.92, '次の行 → 頂点 8 から']] },
  ],
};

export const meshShared: MeshDiagram = {
  title: '同じ角を二人で使う',
  summary: '左右の四角で角を共用すると、画像の貼り方も変わります。',
  steps: [
    { note: '角を別々に持つと、境目に番号が二つあります。左の四角の u=1 と右の u=0 を同じ位置に置けます。',
      vertices: twoCells, triangles: rowFaces, labels: [[0.46, 0.90, 'u=1｜u=0']] },
    { note: '境目の角を共用します。左と右の三角形が同じ 1 と 4 を使うため、番号は六つで足ります。',
      vertices: shared, triangles: sharedFaces, trace: 2 },
    { note: '共用する角には u を一つだけ置きます。左端を 0、境目を 0.5、右端を 1 にすると画像が一度だけ広がります。',
      vertices: shared, triangles: sharedFaces, labels: [[0.10, 0.89, 'u=0'], [0.50, 0.89, 'u=0.5'], [0.90, 0.89, 'u=1']] },
  ],
};

const rowStep = 0.32 * Math.sqrt(3) / 2;
const staggered: Vertex[] = [[0.10, 0.80, '0'], [0.42, 0.80, '1'], [0.74, 0.80, '2'],
  [0.26, 0.80 - rowStep, '3'], [0.58, 0.80 - rowStep, '4'], [0.90, 0.80 - rowStep, '5']];
const thirdRow: Vertex[] = [[0.10, 0.80 - 2 * rowStep, '6'], [0.42, 0.80 - 2 * rowStep, '7'],
  [0.74, 0.80 - 2 * rowStep, '8']];
const hex: Vertex[] = [[0.50, 0.48, '0', 13, -5], [0.50, 0.84, '1', 0, 14],
  [0.188, 0.66, '2', -13, 2], [0.188, 0.30, '3', -13, -2], [0.50, 0.12, '4'],
  [0.812, 0.30, '5', 13, -2], [0.812, 0.66, '6', 13, 2]];
const fan: Triangle[] = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 6], [0, 6, 1]];

export const meshTriangles: MeshDiagram = {
  title: '半マスずらした列と六角形',
  summary: '斜めの辺を選び直し、中心から六枚をつなぎます。',
  steps: [
    { note: '四角の格子は、同じ向きの斜めの辺を持ちます。上の行も下の行も x がそろっています。',
      vertices: shared, triangles: sharedFaces },
    { note: '上の行を右へ半マスずらします。斜めの辺を 0 と 4 ではなく、短い方の 1 と 3 に取ります。',
      vertices: staggered, triangles: sharedFaces, trace: 0 },
    { note: 'もう一行上では左に半マス戻します。今度は 3 と 7 の方が近いため、内側の辺を逆向きにします。',
      vertices: [...staggered, ...thirdRow],
      triangles: [...sharedFaces, [3, 6, 7], [3, 7, 4], [4, 7, 8], [4, 8, 5]], trace: 4 },
    { note: '中心 0 と外周の 1〜6 で六角形を作ります。最後の 0 → 6 → 1 で一周が閉じます。',
      vertices: hex, triangles: fan, trace: 5 },
  ],
};

export const meshOverview: MeshDiagram = {
  title: '一枚の面から、面の並びへ',
  summary: '四つの回で、つなぐ点がどう変わるかを見渡します。',
  steps: [
    { note: '第1回は四つの頂点から二枚の三角形を作ります。斜めの辺をはさんで一枚の四角ができます。',
      vertices: quad, triangles: quadFaces, trace: 0 },
    { note: '第2回は四角を横へ並べます。境目の二組の点は同じ位置にあっても、番号が別です。',
      vertices: twoCells, triangles: rowFaces },
    { note: '第3回は境目の点を共用します。面の数が同じでも、書き込む点を減らせます。',
      vertices: shared, triangles: sharedFaces },
    { note: '第4回は行の位置をずらし、三角形が並ぶ向きを変えます。六角形も三角形をつないで作れます。',
      vertices: staggered, triangles: sharedFaces },
  ],
};
