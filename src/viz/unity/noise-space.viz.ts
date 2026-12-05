import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Draw = ReturnType<typeof diagram>;

function diagram(stage: HTMLElement, width: number, summary: string) {
  const scale = Math.min(width / 300, 2.5);
  const svg = canvas(stage, width, 264 * scale, summary);
  const x = (u: number) => width / 2 + (u - 150) * scale;
  const y = (v: number) => v * scale;

  function path(points: Point[], tone: Tone, dashed = false, closed = false) {
    const element = document.createElementNS(svg.namespaceURI, 'path');
    const coordinates = points.map(([u, v]) => `${x(u)} ${y(v)}`).join(' L ');
    element.setAttribute('d', `M ${coordinates}${closed ? ' Z' : ''}`);
    element.setAttribute('fill', closed ? `color-mix(in srgb, ${palette[tone]} 14%, transparent)` : 'none');
    element.setAttribute('stroke', palette[tone]);
    element.setAttribute('stroke-width', '2');
    if (dashed) element.setAttribute('stroke-dasharray', '5 4');
    svg.append(element);
  }

  return {
    path,
    point([u, v]: Point, tone: Tone = 'neutral', radius = 4) {
      const circle = document.createElementNS(svg.namespaceURI, 'circle');
      circle.setAttribute('cx', String(x(u)));
      circle.setAttribute('cy', String(y(v)));
      circle.setAttribute('r', String(radius * scale));
      circle.setAttribute('fill', palette[tone]);
      svg.append(circle);
    },
    text([u, v]: Point, content: string, tone?: Tone) {
      label(svg, x(u), y(v), content, { size: Math.max(12, 15 * scale), align: 'middle', tone });
    },
    arrow([u, v]: Point, [p, q]: Point, tone: Tone) {
      arrow(svg, x(u), y(v), x(p), y(q), tone);
    },
  };
}

function grid(draw: Draw, step: number) {
  const size = 23;
  for (let i = 0; i < 64; i++) {
    const u = i % 8;
    const v = Math.floor(i / 8);
    const p: Point = [69 + size * u, 217 - size * v];
    const tone = i === 53 ? 'value' : step === 1 && v === 6 ? 'reference' : 'neutral';
    draw.point(p, tone, i === 53 ? 7 : 3);
  }
  draw.text([150, 22], step === 2 ? '中央を基準にすると (1, 2)' : '8 × 8 の箱に 0 から番号を付ける');
  draw.text([260, 79], '53', 'value');
  if (step === 1) {
    draw.arrow([57, 79], [180, 79], 'reference');
    draw.text([150, 246], '53 = 8 × 6 + 5');
  }
  if (step === 2) {
    draw.arrow([161, 125], [184, 125], 'reference');
    draw.arrow([184, 125], [184, 81], 'reference');
    draw.text([150, 246], '(5, 6) − (4, 4) = (1, 2)');
  }
}

function domain(draw: Draw, step: number) {
  const cell = step === 1 ? 38 : 76;
  const origin: Point = [146, 196];
  for (let i = -4; i <= 5; i++) {
    const p = origin[0] + cell * i;
    if (p > 25 && p < 278) draw.path([[p, 47], [p, 205]], 'neutral');
    const q = origin[1] - cell * i;
    if (q > 38 && q < 222) draw.path([[32, q], [272, q]], 'neutral');
  }
  const patch: Point[] = step === 2 ? [[105, 164], [185, 180], [218, 105], [138, 89]]
    : [[84, 164], [210, 164], [210, 84], [84, 84]];
  draw.path(patch, 'value', false, true);
  patch.forEach((p) => draw.point(p, 'value'));
  draw.text([150, 22], ['箱の位置と模様の格子', '格子だけを細かくする', '形だけを回す'][step]!);
  draw.text([150, 239], step === 1 ? '緑の四点は同じ場所にある' : '多角形は形、背景の線は模様の境目');
}

function fold(draw: Draw, step: number) {
  const project = (xx: number, yy: number, zz: number): Point =>
    [150 + 148 * (xx - zz * 0.35), 125 - 148 * (yy + zz * 0.4)];
  const origin = project(0, 0, 0);
  const horizontal = [project(-0.5, 0, 0), project(0.5, 0, 0)];
  const vertical = [project(0, -0.5, 0), project(0, 0.5, 0)];
  const front = project(0, 0, 0.5);
  const back = project(0, 0, -0.5);
  draw.path([horizontal[0]!, vertical[0]!, horizontal[1]!, vertical[1]!], 'neutral', false, true);
  for (const tip of [...horizontal, ...vertical]) {
    draw.path([front, tip], 'reference');
    if (step >= 1) draw.path([back, tip], 'reference', true);
  }
  const p = project(-0.4375, -0.4375, -0.375);
  const folded = project(-0.0625, -0.0625, -0.375);
  const sphere = project(-0.08111, -0.08111, -0.48666);
  draw.text([150, 22], ['正方形の角を奥へ下げる', '外側を内へ折って閉じる', '中心から半径 0.5 に伸ばす'][step]!);
  if (step === 1) draw.arrow(p, folded, 'value');
  if (step === 2) {
    draw.path([origin, sphere], 'value', true);
    draw.arrow(folded, sphere, 'value');
  }
  draw.point([p, folded, sphere][step]!, 'value', 6);
  draw.text([150, 246], ['(−0.4375, −0.4375, −0.375)', '(−0.0625, −0.0625, −0.375)', '(−0.08111, −0.08111, −0.48666)'][step]!);
}

function cell(draw: Draw, step: number, gradient: boolean) {
  const corners: Point[] = [[63, 198], [63, 51], [237, 198], [237, 51]];
  const p: Point = [106.5, 124.5];
  draw.path([corners[0]!, corners[1]!, corners[3]!, corners[2]!], 'neutral', false, true);
  corners.forEach((corner, i) => {
    const [x, y] = corner;
    draw.point(corner, 'reference');
    draw.text([x, y + (i % 2 === 0 ? 20 : -19)], gradient
      ? ['(0, 0)', '(0, 1)', '(1, 0)', '(1, 1)'][i]!
      : ['121', '99', '22', '143'][i]!);
  });
  draw.path([[63, p[1]], [237, p[1]]], 'value', true);
  draw.path([[p[0], 198], p], 'value', true);
  if (gradient) {
    draw.arrow(corners[0]!, [54.1, 132], 'reference');
    if (step > 0) draw.arrow(corners[0]!, p, 'value');
    if (step === 2) draw.text([175, 153], '内積 ≈ 0.21176', 'reference');
  } else if (step > 0) {
    draw.text([37, p[1]], '110', 'reference');
    draw.text([267, p[1]], '82.5', 'reference');
  }
  draw.point(p, 'value', 6);
  draw.text([150, 248], gradient ? ['角の矢印 g', '角から点までの差 d', '点 (0.25, 0.50) での計算'][step]!
    : ['角に下 8 ビットの値を置く', '左右の辺で Z の値をつなぐ', '点 (0.25, 0.50) で読んだ値'][step]!);
}

function diamond(draw: Draw, step: number) {
  const map = (x: number, z: number): Point => [150 + 125 * x, 130 - 125 * z];
  const startX = 22 * 2 / 255 - 1;
  const z = 0.5 - Math.abs(startX);
  const foldedX = startX - Math.floor(startX + 0.5);
  const start = map(startX, z);
  const end = map(foldedX, z);
  draw.path([map(-1, 0), map(1, 0)], 'neutral');
  draw.path([map(0, -0.75), map(0, 0.75)], 'neutral');
  draw.path([map(-1, -0.5), map(0, 0.5), map(1, -0.5)], 'reference', step > 0);
  if (step > 0) {
    draw.path([map(-0.5, 0), map(0, 0.5), map(0.5, 0), map(0, -0.5)], 'value', false, true);
    draw.arrow(start, end, 'reference');
  }
  if (step === 2) draw.arrow(map(0, 0), end, 'value');
  draw.point(step === 0 ? start : end, 'value', 6);
  draw.text([150, 22], ['下 8 ビットは 22', '左端の一部を右へ移す', '中心から勾配の矢印を出す'][step]!);
  draw.text([150, 245], step === 0 ? '(−0.82745, −0.32745)' : '(+0.17255, −0.32745)');
}

function curve(draw: Draw, step: number) {
  const quintic = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const formulas = [(t: number) => t, (t: number) => t * t * (3 - 2 * t), quintic];
  const point = (t: number, v: number): Point => [44 + 216 * t, 206 - 152 * v];
  draw.path([[44, 50], [44, 206], [265, 206]], 'neutral');
  draw.text([152, 240], 'マスの中の距離 t');
  draw.text([150, 22], ['直線の重み', '三次式の重み', '五次式の重み'][step]!);
  draw.text([26, 54], '1');
  draw.text([26, 206], '0');
  draw.text([260, 220], '1');
  for (let i = 0; i <= step; i++) {
    const f = formulas[i]!;
    draw.path(Array.from({ length: 65 }, (_, j) => point(j / 64, f(j / 64))), i === step ? 'value' : 'neutral', i !== step);
  }
  const v = formulas[step]!(0.25);
  draw.path([point(0.25, 0), point(0.25, v)], 'reference', true);
  draw.point(point(0.25, v), 'value', 5);
  draw.text([100, 108], ['0.25', '0.15625', '0.103516'][step]!, 'value');
}

function folds(draw: Draw, step: number) {
  const p = (x: number, v: number): Point => [48 + 205 * x, 139 - 100 * v];
  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  // 種0、一次元の角1と2の下8ビットは240と16。
  const samples = Array.from({ length: 81 }, (_, j) => {
    const t = j / 80;
    const hashValue = 2 * (240 + (16 - 240) * ease(t)) / 255 - 1;
    return p(t, step === 0 ? hashValue : Math.abs(hashValue));
  });
  draw.path([[48, 49], [48, 221]], 'neutral');
  draw.path([p(0, 0), p(1, 0)], 'neutral');
  draw.path(samples, 'value');
  draw.text([150, 22], step === 0 ? '種0の一次元の値ノイズ' : '絶対値で折り返す');
  draw.text([150, 242], '周波数 1、区間 1〜2');
}

function neighbours(draw: Draw, step: number) {
  const p = (x: number, z: number): Point => [150 + 124 * x, 193 - 124 * z];
  const sample = p(0.05, 0.5);
  const points = [p(121 / 255, 181 / 255), p(226 / 255, 165 / 255),
    p(-1 + 239 / 255, 158 / 255)];
  draw.path([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], 'neutral', false, true);
  if (step > 0) draw.path([p(-1, 0), p(0, 0), p(0, 1), p(-1, 1)], 'reference', false, true);
  draw.text([150, 22], ['自分のマスの点を調べる', '左隣も探索する', '近い二点を選ぶ'][step]!);
  draw.text([150, 222], step < 2 ? '調べる点 (0.05, 0.5)' : '左の点 0.16437、右の点 0.47353');
  draw.text([150, 247], '種 0、周波数 1');
  points.slice(0, step === 0 ? 2 : 3).forEach((point, i) => {
    draw.point(point, i === 2 ? 'reference' : 'neutral');
    if (step < 2 || i !== 1) draw.path([sample, point], i === 2 ? 'reference' : 'neutral', true);
  });
  draw.point(sample, 'value', 5);
}

function triangle(draw: Draw, step: number) {
  const p = (x: number, z: number): Point => [88 + 150 * x, 198 - 150 * z];
  const unskew = (3 - Math.sqrt(3)) / 6;
  const corner = (x: number, z: number) => {
    const offset = step === 2 ? (x + z) * unskew : 0;
    return p(x - offset, z - offset);
  };
  const corners = [corner(0, 0), corner(0, 1), corner(1, 1), corner(1, 0)];
  draw.path(corners, 'neutral', false, true);
  if (step > 0) draw.path(corners.slice(0, 3), 'reference', false, true);
  corners.slice(0, step === 0 ? 4 : 3).forEach((v) => draw.point(v, 'reference'));
  const sample = step === 2 ? p(0.25 / Math.sqrt(3), 0.5 / Math.sqrt(3)) : p(0.302831, 0.447169);
  if (step === 2) corners.slice(0, 3).forEach((v) => draw.path([sample, v], 'reference', true));
  draw.point(sample, 'value', 6);
  draw.text([150, 22], ['斜めに移した座標で探す', 'Z が大きい側の三角形', '角を元の空間へ戻す'][step]!);
  draw.text([150, 229], step < 2 ? '点 ≈ (0.30283, 0.44717)' : '点 ≈ (0.14434, 0.28868)');
  draw.text([150, 252], step === 0 ? '点を含む四角は (0, 0)' : '三つの角は 00・01・11');
}

function kernel(draw: Draw, step: number) {
  const p = (x: number, y: number): Point => [46 + 209 * x, 205 - 146 * y];
  const weight = (d: number) => (1 - d * d) ** 3;
  draw.path([p(0, 1), p(0, 0), p(1, 0)], 'neutral');
  draw.path(Array.from({ length: 81 }, (_, i) => p(i / 80, weight(i / 80))), 'value');
  const distance = [0, 0.5, 1][step]!;
  draw.path([p(distance, 0), p(distance, weight(distance))], 'reference', true);
  draw.point(p(distance, weight(distance)), 'reference', 5);
  draw.text([150, 22], '距離で薄まる角の影響');
  draw.text([150, 239], ['距離 0、重み 1', '距離 0.5、重み 0.421875', '距離 1、重み 0'][step]!);
}

const demos = {
  grid: { title: '番号から箱の住所を求める', notes: ['解像度 8 の箱を真上から見ます。', '53 は第 6 行の第 5 列です。行と列は 0 から数えます。', '行と列から 4 を引くと、ハッシュへ渡す (1, 2) になります。'], draw: grid },
  domain: { title: '形と模様の境目', notes: ['緑の領域は形です。背景の線は模様を決める格子です。', '模様を読む座標を 2 倍すると、同じ距離に境目が 2 倍入ります。', '形を回すと、同じ格子を別の場所で横切ります。'], draw: domain },
  fold: { title: '八面体から球の点へ', notes: ['解像度 8 の最初の点です。X と Y の絶対値から Z は −0.375 になります。', 'X と Y にそれぞれ 0.375 を足して内へ寄せ、裏側を閉じます。', '中心から点までの長さを半径 0.5 にそろえます。座標は小数第5位までです。'], draw: fold },
  cell: { title: '四隅から中の一点を読む', notes: ['種 0 で四隅を計算します。図の整数は下の 8 ビットです。', '点の Z は 0.5 です。左右の辺で上下の値を半分ずつ混ぜます。', '次に X の重み 0.103515625 を使います。255 で割り 2 倍して 1 を引くと約 −0.15958 です。'], draw: (d: Draw, i: number) => cell(d, i, false) },
  curve: { title: '同じ距離で重みを比べる', notes: ['直線では距離 0.25 がそのまま重み 0.25 です。', '三次式では距離 0.25 で重み 0.15625。両端で傾きが 0 になります。', '五次式では重みは約 0.103516。両端で傾きと傾きの変わり方が 0 になります。'], draw: curve },
  gradient: { title: '角の矢印と点までの差', notes: ['種 0 の左下の角から出る矢印は (−0.05098, 0.44902) です。', '同じ角から点までの差は (+0.25, +0.5) です。', '対応する成分を掛けて足すと約 0.21176。ここに 2 / 0.53528 を掛けます。'], draw: (d: Draw, i: number) => cell(d, i, true) },
  diamond: { title: '角のハッシュから矢印を作る', notes: ['種 0 の角 (1, 0) では下 8 ビットは 22 です。まず二本の斜めの辺の上に点を置きます。', 'X に 1 を足すと、ひし形の右下の辺に点が来ます。Z は変わりません。', '二つの座標を矢印の成分に使います。表示は小数第5位までです。'], draw: diamond },
  folds: { title: '谷を折り返す', notes: ['種 0 で角 1 と 2 の間を読みます。左端は約 0.88235、右端は約 −0.87451 です。', '絶対値を取ると右端も約 0.87451 になり、もとの高さが 0 の所が谷になります。'], draw: folds },
  neighbours: { title: '格子の境目を越えて点を探す', notes: ['この例では、二点を置いた自分のマスだけで暫定の一番と二番が決まります。', '八つの隣も調べます。図は、その中で一番近い点があった左隣を示します。', '近い順に並べ直すと、左の点が一番、元の一番が二番になります。'], draw: neighbours },
  triangle: { title: '点を囲む三つの角を選ぶ', notes: ['点 (0.25, 0.5) を拡大率 1/√3 で縮め、両軸に同じ数を足します。', '四角の中で Z の小数部分が大きいので、左上の角 (0, 1) を選びます。', '角を元の空間に戻し、調べる点との差を三つの角で求めます。'], draw: triangle },
  kernel: { title: '角から離れた所での重み', notes: ['角そのものでは重みが1なので、角の値がそのまま効きます。', '半マス離れると、1 から 0.5 の二乗を引いて三乗します。', '一マス離れると重みが0になります。これより遠くでは0のままです。'], draw: kernel },
};

export default {
  title: '模様ができる空間',
  summary: '箱の位置、格子、補間の重み、角から出る矢印を段階ごとに見ます。',
  mount(el, ctx, props = {}) {
    const kind = props.kind as keyof typeof demos | undefined;
    const demo = kind && Object.hasOwn(demos, kind) ? demos[kind] : demos.cell;
    return mountPlayer(el, ctx, {
      title: demo.title,
      summary: demo.notes.join(' '),
      steps: () => demo.notes,
      render(stage, index, width) {
        demo.draw(diagram(stage, width, demo.notes[index]!), index);
      },
    });
  },
} satisfies VizModule;
