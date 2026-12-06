import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { dot, shape, type Point } from './hex-surface-shapes';

const edge = 10 * 0.866025404 * 0.8;
const join = 10 * 0.866025404 * 2 * 0.2;
const strip = {
  title: '道の中心と端をセルの向こうまでつなぐ',
  steps: [
    '真上から見た東側です。X=6.928の辺に並ぶ五点から、中央のV2・V3・V4を選びます。Zは2、0、−2です。',
    '中間の点は中心から辺の両端へ半分進めます。X=3.464の中間も幅4です。中央で二つに分け、左右の帯を辺までつなぎます。',
    '隣の西の辺はX=10.392です。両辺の間にも四角形を二枚足すと、同じ幅で道が続きます。斜面ではここを五段階でつなぎます。',
    '帯の両端で模様を読む横の値Uは0、中央は1です。この値で端だけを薄くし、中央は地面の上に残します。',
  ],
};
const river = {
  title: 'まっすぐな川の北側に道の中心を置く',
  steps: [
    '西から東へ流れる川がセルの中央を通ります。道を元の中心へ寄せると、川底に重なる場所ができます。',
    '北東の辺から見ると次の辺（東）に川があります。北へまっすぐ伸びる最初の角は、一色の部分のZ=8です。',
    '道の中心はその角へ半分進め、Z=4に置きます。川側の埋め合わせに使う中心は四分の一進めてZ=2です。',
    'この側では北東か北西に道があるときだけ描きます。反対側は別の中心を使うため、川をまたぐ交差点になりません。',
  ],
};

function drawStrip(svg: SVGSVGElement, width: number, step: number) {
  const x = (value: number) => 38 + value / (edge + join) * (width - 76);
  const edgePoint = (distance: number, z: number): Point => [x(distance), 180 - z * 25];
  const end = (distance: number, z: number) => edgePoint(distance, z);
  const mid = edge * 0.5;
  shape(svg, [end(edge, 4), end(edge, -4)], 'neutral');
  for (const z of [4, 2, 0, -2, -4]) {
    dot(svg, end(edge, z), Math.abs(z) === 4 ? 'neutral' : 'heap');
    label(svg, x(edge) + 9, end(edge, z)[1] - (Math.abs(z) === 4 ? 0 : 13),
      `V${3 - z / 2}`, { size: 12 });
  }
  if (step >= 1) {
    shape(svg, [end(0, 0), end(mid, 2), end(mid, 0)], 'heap');
    shape(svg, [end(0, 0), end(mid, 0), end(mid, -2)], 'heap');
    for (const [top, bottom] of [[2, 0], [0, -2]] as const) {
      shape(svg, [end(mid, top), end(edge, top), end(edge, bottom), end(mid, bottom)], 'heap');
    }
  }
  const far = edge + join;
  if (step >= 2) {
    for (const [top, bottom] of [[2, 0], [0, -2]] as const) {
      shape(svg, [end(edge, top), end(far, top), end(far, bottom), end(edge, bottom)], 'heap', 28);
    }
    label(svg, x(far), 300, '隣の辺', { size: 12, align: 'middle' });
    label(svg, x(far), 321, 'X≈10.392', { size: 12, align: 'middle' });
  }
  if (step === 3) {
    label(svg, 18, 112, '端 U=0', { size: 12 });
    label(svg, 18, 180, 'U=1', { size: 12, bold: true });
    label(svg, 18, 247, '端 U=0', { size: 12 });
  }
  label(svg, x(edge), 300, '東の辺', { size: 12, align: 'middle' });
  label(svg, x(edge), 321, 'X≈6.928', { size: 12, align: 'middle' });
  if (step > 0) {
    label(svg, x(mid) - 3, 300, '中間', { size: 12, align: 'middle' });
    label(svg, x(mid) - 3, 321, 'X≈3.464', { size: 12, align: 'middle' });
  }
}

function drawRiver(svg: SVGSVGElement, width: number, step: number) {
  const scale = Math.min(14, (width - 40) / (edge * 2));
  const at = (x: number, z: number): Point => [width / 2 + x * scale, 188 - z * scale];
  shape(svg, [at(0, 8), at(edge, 4), at(edge, -4), at(0, -8), at(-edge, -4), at(-edge, 4)], 'value', 10);
  shape(svg, [at(-edge, 2), at(edge, 2), at(edge, -2), at(-edge, -2)], 'reference', 22);
  if (step === 3) {
    for (const side of [-1, 1]) {
      const onSide = (r: number, z: number) => at(side * r * edge, z);
      const center = at(0, 4), middle1 = at(0, 6), middle2 = onSide(0.25, 5), middle3 = onSide(0.5, 4);
      const rim1 = onSide(0.25, 7), rim2 = onSide(0.5, 6), rim3 = onSide(0.75, 5);
      shape(svg, [center, middle1, middle2], 'heap');
      shape(svg, [center, middle2, middle3], 'heap');
      shape(svg, [middle1, rim1, rim2, middle2], 'heap');
      shape(svg, [middle2, rim2, rim3, middle3], 'heap');
      shape(svg, [center, middle3, at(0, 2)], 'heap');
    }
  }
  arrow(svg, ...at(-5, 0), ...at(5, 0), 'reference');
  label(svg, width / 2, at(0, -3.6)[1], '西 → 東へ流れる川', { size: 12, align: 'middle' });
  if (step >= 1) {
    dot(svg, at(0, 8), 'heap');
    label(svg, width / 2, at(0, 8)[1] - 13, '北の角 Z=8', { align: 'middle', size: 12 });
  }
  if (step >= 2) {
    arrow(svg, ...at(0, 0), ...at(0, 4), 'heap');
    dot(svg, at(0, 4), 'heap');
    label(svg, width / 2 + 8, at(0, 4)[1] - 10, '道 Z=4', { size: 12 });
    dot(svg, at(0, 2), 'value');
  }
}

export default {
  title: '地形の上に道を続ける',
  summary: `${strip.title}。${river.title}。`,
  mount(el, ctx, props = {}) {
    const isRiver = props.kind === 'river';
    const example = isRiver ? river : strip;
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.steps.join(' '), steps: () => example.steps,
      render(stage, step, width) {
        const svg = canvas(stage, width, 420, example.steps[step]!);
        label(svg, width / 2, 27, '真上から / ノイズを加える前', { align: 'middle', size: 12 });
        if (isRiver) drawRiver(svg, width, step);
        else drawStrip(svg, width, step);
        const captions = isRiver ? [
          ['川はセルを二つに分ける', 'セルの中心は川の中'],
          ['北東の辺の最初の角を使う', '北の角は Z=8'],
          ['道の中心は 8×0.5 = 4', '岸側の点は 8×0.25 = 2'],
          ['北の二辺に道があれば描く', '南側の道とは分かれる'],
        ] : [
          ['東の辺 X≈6.928', '道幅は Z=2 から Z=−2'],
          ['中間の点は X≈3.464', '四角形二枚で辺へ届く'],
          ['セル間の幅は約3.464', '隣の辺まで四角形二枚'],
          ['道の端 0 → 中央 1 → 端 0', '端で地面の色が透ける'],
        ];
        box(svg, 12, 342, width - 24, 62, captions[step]!, 'heap');
      },
    });
  },
} satisfies VizModule;
