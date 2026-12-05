import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Draw = ReturnType<typeof figure>;

function figure(stage: HTMLElement, width: number, summary: string) {
  const scale = Math.min(width / 280, 2);
  const svg = canvas(stage, width, 248 * scale, summary);
  const x = (u: number) => width / 2 + (u - 140) * scale;
  const y = (v: number) => v * scale;
  return {
    line(points: Point[], tone: Tone, dashed = false) {
      const path = document.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('d', 'M ' + points.map(([u, v]) => `${x(u)} ${y(v)}`).join(' L '));
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', palette[tone]);
      path.setAttribute('stroke-width', '2');
      if (dashed) path.setAttribute('stroke-dasharray', '5 4');
      svg.append(path);
    },
    dot([u, v]: Point, tone: Tone) {
      const node = document.createElementNS(svg.namespaceURI, 'circle');
      node.setAttribute('cx', String(x(u)));
      node.setAttribute('cy', String(y(v)));
      node.setAttribute('r', String(4 * scale));
      node.setAttribute('fill', palette[tone]);
      svg.append(node);
    },
    text([u, v]: Point, message: string, tone?: Tone) {
      label(svg, x(u), y(v), message, { size: 13 * scale, align: 'middle', tone });
    },
    arrow([u, v]: Point, [p, q]: Point, tone: Tone) {
      arrow(svg, x(u), y(v), x(p), y(q), tone);
    },
  };
}

const displacement = 0.4;
const elevationSamples = [-0.322352824, 0, -0.208796716];
const valueAtOrigin = 2 * 131 / 255 - 1;
const valueAtOne = 2 * 240 / 255 - 1;
const simplexSlopes: Point = [0.05686833, 0.02709358];
const fade = (t: number) => t ** 3 * (t * (6 * t - 15) + 10);
const signed = (x: number, digits: number) => x.toFixed(digits).replace('-', '−');

function elevation(draw: Draw, step: number) {
  const position = (i: number, height: number): Point => [55 + 85 * i, 129 - 450 * height];
  const base = elevationSamples.map((_, i) => position(i, 0));
  const raised = elevationSamples.map((value, i) => position(i, displacement * value));
  draw.text([140, 25], ['Z = 0 の列を横から見る', '三つの場所でノイズを読む', 'ノイズに 0.4 を掛けて置く'][step]!);
  draw.line(base, 'neutral', step === 2);
  if (step === 2) draw.line(raised, 'value');
  base.forEach((point, i) => {
    draw.text([point[0], 103], `X = ${signed(i * 0.5 - 0.5, 1)}`);
    draw.dot(step === 2 ? raised[i]! : point, 'value');
    if (step === 2 && i !== 1) draw.arrow(point, raised[i]!, 'reference');
    if (step === 1) draw.text([point[0], 166], signed(elevationSamples[i]!, 5), 'reference');
    if (step === 2) draw.text([point[0], 209], signed(displacement * elevationSamples[i]!, 5), 'value');
  });
  draw.text([140, 232], ['すべての高さは 0', '種 0、周波数 1、二次元パーリン', '移動後の高さ Y'][step]!);
}

function project(x: number, y: number, z: number): Point {
  return [143 + 82 * x - 66 * z, 127 - 76 * y + 37 * z + 26 * x];
}

function recalculate(draw: Draw, step: number) {
  const dx = step === 0 ? 0 : displacement * elevationSamples[2]! * 2;
  const dz = step === 0 ? 0 : displacement * 0.161176412 * 2;
  const center = project(0, 0, 0);
  const x = project(1, dx, 0);
  const z = project(0, dz, 1);
  const baseX = project(1, 0, 0), baseZ = project(0, 0, 1);
  if (step > 0) draw.line([center, baseX, baseZ, center], 'neutral', true);
  draw.line([center, x, z, center], 'value');
  draw.dot(center, 'value');
  draw.dot(x, 'value');
  draw.dot(z, 'value');
  draw.text([140, 20], ['変位前の三角形', '頂点の高さだけを変えた後', '今の辺に直角な向き'][step]!);
  const length = Math.hypot(dx, 1, dz);
  draw.arrow(center, step < 2 ? project(0, 1, 0) : project(-dx / length, 1 / length, -dz / length), 'reference');
  draw.text([140, 223], ['法線は真上を向く', '古い法線は真上を向いたまま', '面に合わせて法線が傾く'][step]!);
  if (step > 0) {
    draw.text([236, 174], 'Y ≈ −0.08352');
    draw.text([57, 185], 'Y ≈ 0.06447');
  }
}

function simplexValue(t: number) {
  return (1 - t * t) ** 3 * valueAtOrigin + (1 - (t - 1) ** 2) ** 3 * valueAtOne;
}

function derivative(draw: Draw, step: number) {
  const point = (t: number, v: number): Point => [40 + 200 * t, 211 - 175 * v];
  draw.line([point(0, 1), point(0, 0), point(1.06, 0)], 'neutral');
  draw.line(Array.from({ length: 81 }, (_, i) => point(i / 80, simplexValue(i / 80))), 'value');
  draw.text([37, 26], '高さ');
  draw.text([250, 217], 'X');
  const t = 0.5, v = simplexValue(t);
  const delta = 0.125;
  const slope = 6 * t * (1 - t * t) ** 2 * (valueAtOne - valueAtOrigin);
  draw.line([point(t, 0), point(t, v)], 'neutral', true);
  draw.dot(point(t, v), 'value');
  if (step === 1) {
    const left = point(t - delta, simplexValue(t - delta));
    const right = point(t + delta, simplexValue(t + delta));
    draw.line([left, [right[0], left[1]], right], 'reference', true);
    draw.line([left, right], 'reference');
    draw.dot(left, 'reference');
    draw.dot(right, 'reference');
  }
  if (step === 2) draw.line([point(t - 0.24, v - 0.24 * slope), point(t + 0.24, v + 0.24 * slope)], 'reference');
  const secant = (simplexValue(t + delta) - simplexValue(t - delta)) / (2 * delta);
  draw.text([140, 234], [
    `X = 0.5 で高さ ≈ ${v.toFixed(5)}`,
    `両側を結んだ傾き ≈ ${secant.toFixed(5)}`,
    `X = 0.5 での傾き ≈ ${slope.toFixed(5)}`,
  ][step]!);
}

function normal(draw: Draw, step: number) {
  const [dx, dz] = simplexSlopes;
  const origin = project(0, 0, 0);
  const tx = project(1, dx, 0), tz = project(0, dz, 1);
  const n = Math.hypot(dx, 1, dz);
  const left = project(-0.75, -0.75 * dx, 0);
  draw.line([left, tx, project(1, dx + dz, 1), tz, origin], 'neutral');
  draw.line([left, project(-0.75, -0.75 * dx + dz, 1), tz], 'neutral');
  draw.dot(origin, 'value');
  draw.arrow(origin, tx, 'value');
  draw.text([234, 163], '+X');
  if (step > 0) {
    draw.arrow(origin, tz, 'value');
    draw.text([67, 174], '+Z');
  }
  if (step === 2) {
    draw.arrow(origin, project(-dx / n, 1 / n, -dz / n), 'reference');
    draw.text([159, 42], '法線', 'reference');
  }
  draw.text([140, 211], ['X に一歩で高さが約 0.05687 増える', 'Z に一歩で高さが約 0.02709 増える', '長さ 1 にすると'][step]!);
  if (step === 2) draw.text([140, 235], '(−0.05676, 0.99802, −0.02704)', 'reference');
}

function interpolation(draw: Draw, step: number) {
  const leftSlope = -(1 + 131 / 255), rightSlope = -(1 + 240 / 255);
  const left = (x: number) => leftSlope * x;
  const right = (x: number) => rightSlope * (x - 1);
  const blended = (x: number) => left(x) + (right(x) - left(x)) * fade(x);
  const point = (x: number, v: number): Point => [40 + x * 200, 120 - 42 * v];
  draw.line([point(0, 2), point(0, -2)], 'neutral');
  draw.line([point(0, 0), point(1.06, 0)], 'neutral', true);
  draw.text([255, 120], 'X');
  draw.line([point(0, left(0)), point(1, left(1))], 'reference');
  draw.line([point(0, right(0)), point(1, right(1))], 'neutral');
  draw.text([78, 142], '左の角');
  draw.text([61, 26], '右の角');
  const t = 0.25;
  if (step > 0) {
    draw.line(Array.from({ length: 81 }, (_, i) => point(i / 80, blended(i / 80))), 'value');
    draw.line([point(t, left(t)), point(t, right(t))], 'reference', true);
    draw.dot(point(t, blended(t)), 'value');
  }
  if (step === 2) {
    const v = blended(t), slope = 0.3766544, span = 0.14;
    draw.line([point(t - span, v - span * slope), point(t + span, v + span * slope)], 'reference');
  }
  draw.text([140, 228], ['角からの差に応じて二つの値が変わる', 'X = 0.25 で高さ ≈ −0.18855', 'X = 0.25 で傾き ≈ +0.37665'][step]!);
}

function distance(draw: Draw, step: number) {
  const point = (x: number, z: number): Point => [57 + 283 * x, 190 - 283 * z];
  const feature = point(0, 0);
  const query = point(0.3, 0.4);
  draw.line([feature, point(0.58, 0)], 'neutral');
  draw.line([feature, point(0, 0.51)], 'neutral');
  draw.line([feature, point(0.3, 0), query], 'neutral', true);
  draw.dot(feature, 'reference');
  draw.dot(query, 'value');
  draw.text([58, 207], '置いた点');
  draw.text([179, 57], '調べる点 (0.3, 0.4)');
  draw.text([99, 202], '0.3');
  draw.text([164, 134], '0.4');
  if (step === 1) draw.arrow(feature, query, 'reference');
  if (step === 2) draw.arrow(point(0.3, 0), query, 'reference');
  draw.text([140, 231], ['X の差は 0.3、Z の差は 0.4', '直線距離 0.5、傾き (0.6, 0.8)', 'チェビシェフ距離 0.4、傾き (0, 1)'][step]!);
}

const featurePositions = [-1 + 135 / 255, 131 / 255, 1 + 240 / 255];
const featureBoundary = (featurePositions[0]! + featurePositions[1]!) / 2;

function smoothMinimum(draw: Draw, step: number) {
  const point = (x: number, v: number): Point => [43 + x * 2400, 208 - (v - 0.34) * 791];
  const smoothstep = (v: number) => {
    const t = Math.max(0, Math.min(1, v));
    return t * t * (3 - 2 * t);
  };
  const samples = Array.from({ length: 81 }, (_, i) => {
    const x = i * 0.001;
    const distances = featurePositions.map((p) => Math.abs(p - x));
    const logSum = -Math.log(distances.reduce((sum, d) => sum + Math.exp(-10 * d), 0)) / 10;
    const polynomial = distances.reduce((a, b) =>
      Math.min(a, b) - 0.0625 * Math.max(1 - Math.abs(a - b) / 0.25, 0) ** 2, 2);
    return { x, hard: Math.min(...distances), lse: smoothstep(logSum), poly: smoothstep(polynomial) };
  });
  draw.line([point(0, 0.55), point(0, 0.34), point(0.083, 0.34)], 'neutral');
  draw.text([27, 80], '0.5');
  draw.text([249, 206], 'X');
  draw.line(samples.map(({ x, hard }) => point(x, hard)), 'value', step > 0);
  draw.line([point(featureBoundary, 0.34), point(featureBoundary, 0.49215686)], 'neutral', true);
  if (step > 0) {
    draw.line(samples.map(({ x, lse }) => point(x, lse)), 'reference', step === 2);
    draw.dot(point(featureBoundary, 0.49215686), 'value');
    draw.dot(point(featureBoundary, 0.38518186), 'reference');
  }
  if (step === 2) {
    draw.line(samples.map(({ x, poly }) => point(x, poly)), 'heap');
    draw.dot(point(featureBoundary, 0.39518143), 'heap');
  }
  draw.text([140, 232], ['最短距離 ≈ 0.49216 で折れる', '指数と対数で丸めると約 0.38518', '二つずつ混ぜると約 0.39518'][step]!);
}

const demos = {
  elevation: {
    title: '頂点を上下に動かす',
    notes: ['中央を通る列の三点は、最初は高さ 0 に並びます。', '各点を通る座標からノイズを一回ずつ読みます。X が変わると出る値も変わります。', 'ノイズに変位の 0.4 を掛けます。負の値が出た二点では、Y だけが下がります。'],
    draw: elevation,
  },
  recalculate: {
    title: '頂点を動かした三角形の法線',
    notes: ['格子の中央を角とする三角形を取り出します。変位がないときの法線は真上を向きます。', '二次元パーリンノイズを読み、変位 0.4 を掛けると、X 側の点は下がり、Z 側の点は上がります。', '新しい三角形の二辺に直角な向きを求めます。頂点を共用する所では、Unity が隣の三角形の向きも使います。'],
    draw: recalculate,
  },
  derivative: {
    title: '同じ点で高さと傾きを読む',
    notes: ['一次元のシンプレックス値ノイズです。印の高さは約 0.38382 です。', '少し離れた左右の点を直線で結び、高さの差を横の差で割ります。', '一点での傾きは、そこで曲線に接する線の傾きです。高さの値と一緒に計算できます。'],
    draw: derivative,
  },
  normal: {
    title: '二方向の傾きから法線を作る',
    notes: ['二次元のシンプレックス値ノイズを点 (0.25, 0.5) で読み、変位 0.4 を適用します。X に沿う線の傾きは約 0.05687 です。', '同じ点で、Z に沿う線の傾きは約 0.02709 です。', '二本と直角の矢印は、X と Z の傾きに負号を付け、Y を 1 にして作ります。最後に長さを 1 にそろえます。'],
    draw: normal,
  },
  interpolation: {
    title: '角の値と混ぜる割合が同時に動く',
    notes: ['一次元パーリンノイズで、左の角と右の角がそれぞれ寄せる値を直線で描きます。', '二本の直線の高さを、X = 0.25 では約 0.10352 の割合で混ぜます。', '角の値の変化と、混ぜる割合の変化を足すと、ここでの曲線の傾きは約 0.37665 です。'],
    draw: interpolation,
  },
  distance: {
    title: '同じ二点で距離の傾きを比べる',
    notes: ['図の左下に点を置き、X が 0.3、Z が 0.4 の場所で距離を調べます。', '直線の長さは 0.5 です。各軸の差を 0.5 で割ると、各方向に一歩進むときの距離の傾きが出ます。', '大きい方の差を選ぶ距離では、この場所では Z だけが距離を変えます。'],
    draw: distance,
  },
  'smooth-min': {
    title: 'いちばん近い点が替わる所を丸める',
    notes: ['種 0、周波数 1、一次元です。最短距離を選ぶと、左側と右側の点が交代する場所で折れます。', '三つの候補を指数と対数で混ぜ、三次式に通すと、切り替わる場所の傾きが少しずつ変わります。', '候補を順に二つずつ混ぜる多項式にも同じ三次式を使います。二通りの方法は、折れ目のあった所を違う高さで通ります。'],
    draw: smoothMinimum,
  },
};

export default {
  title: 'ノイズで面を動かす計算',
  summary: '高さ、傾き、法線、距離を座標と結び付けて確かめます。',
  mount(el, ctx, props = {}) {
    const kind = props.kind as keyof typeof demos | undefined;
    const demo = kind && Object.hasOwn(demos, kind) ? demos[kind] : demos.elevation;
    return mountPlayer(el, ctx, {
      title: demo.title,
      summary: demo.notes.join(' '),
      steps: () => demo.notes,
      render(stage, step, width) {
        demo.draw(figure(stage, width, demo.notes[step]!), step);
      },
    });
  },
} satisfies VizModule;
