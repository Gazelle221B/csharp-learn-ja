import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { dot, shape, type Point } from './hex-surface-shapes';

const inner = 10 * 0.866025404;
const nearX = inner * 0.8;
const farX = inner * 1.2;
const centerX = (nearX + farX) * 0.5;
const halfThickness = 0.75 * 0.5;
const examples = {
  'cross-section': {
    title: '壁の横位置・根元・厚みを別々に決める',
    notes: [
      '東の辺を横から見ます。手前の地面はY=0、向こうはY=3です。Xは6.928と10.392なので、壁の中心は平均の8.660です。',
      '根元の高さは低い側から高い側へ1/3進めます。Y=0+(3−0)÷3=1です。高さの平均1.5より低くして、段々の上で浮くのを防ぎます。',
      '壁の高さ3を足すと上端はY=4です。厚み0.75の半分0.375を両側へ広げるので、側面のXは約8.285と9.035になります。',
      '向かい合う二枚の側面に上面を足します。一組の壁は四角形三枚、頂点12個、三角形6枚です。厚みを作った後は、頂点を再びゆらしません。',
    ],
    captions: [
      ['横位置は二つの辺の中間', 'X ≈ (6.928+10.392)÷2'],
      ['根元は低い側から1/3', 'Y = 0+(3−0)÷3 = 1'],
      ['高さ3 / 厚み0.75', '上端Y=4 / 左右へ0.375'],
      ['側面二枚 + 上面一枚', '12頂点・6三角形'],
    ],
  },
  opening: {
    title: '辺の中央二区間を空けて道を通す',
    notes: [
      '東の辺を真上から見ます。辺の五点V1〜V5のZは4、2、0、−2、−4です。壁の中心のXは8.660です。',
      '隣り合う点ごとに一組ずつ作ると、四組の壁が辺を埋めます。各組は側面二枚と上面一枚です。',
      '道か川がこの辺を通るとき、V2〜V3とV3〜V4の中央二組を省きます。Z=2から−2まで、幅4の通り道ができます。',
      'V2とV4にそれぞれ四角形を一枚足し、壁の切り口を閉じます。残る二組の壁が12三角形、切り口二枚が4三角形で、合計16三角形です。',
    ],
    captions: [
      ['五点で辺を四区間に分ける', 'Z = 4, 2, 0, −2, −4'],
      ['四区間 × 6三角形', '通り道がなければ24三角形'],
      ['中央二区間を空ける', '開口の幅は 2−(−2) = 4'],
      ['壁二組 + 切り口二枚', '12+4 = 16三角形'],
    ],
  },
  corner: {
    title: '三セルの角で壁の曲がり先を決める',
    notes: [
      '三つのセルが集まる角です。Aだけに壁の印がある例を見ます。同じ印どうしのBとCの間には壁を作りません。',
      'A–BとA–Cの二本の壁をつなぎます。Aの角を両方の手前の点として使うと、いつもの壁一組で曲がる部分を埋められます。',
      'Cが高い崖の側なら、A–Cの辺には壁を作りません。低い側のA–Bの壁から、Cの角へ先の細い形を伸ばして崖との隙間を埋めます。',
      '先の細い形は側面二枚と上の三角形一枚です。頂点は4+4+3=11個、三角形は2+2+1=5枚です。止まる側が高くない場合は、伸ばす代わりに切り口を閉じます。',
    ],
    captions: [
      ['Aだけに壁の印', 'A–BとA–Cの間が境界'],
      ['Aの角を二回使う', '一組の壁で曲がり角を結ぶ'],
      ['高い崖へ先を細く伸ばす', '低い壁と崖の隙間を埋める'],
      ['四角形二枚 + 三角形一枚', '11頂点・5三角形'],
    ],
  },
};

function drawCrossSection(svg: SVGSVGElement, width: number, step: number) {
  const scaleX = (width - 70) / (farX - nearX);
  const at = (x: number, y: number): Point => [35 + (x - nearX) * scaleX, 281 - y * 43];
  const near = at(nearX, 0), far = at(farX, 3);
  shape(svg, [near, at(farX, 0), far], 'neutral', 8);
  shape(svg, [near, far], 'neutral');
  dot(svg, near, 'value');
  dot(svg, far, 'value');
  label(svg, 15, 307, '手前 Y=0', { size: 12 });
  label(svg, width - 15, 115, '向こう Y=3', { size: 12, align: 'end' });
  if (step === 0) {
    shape(svg, [at(centerX, 0), at(centerX, 4.2)], 'heap');
    label(svg, width / 2, 78, 'X≈8.660', { align: 'middle', size: 12 });
  }
  if (step >= 1) {
    dot(svg, at(centerX, 1), 'heap');
    label(svg, width / 2 - 10, 246, '根元 Y=1', { align: 'end', size: 12 });
  }
  if (step >= 2) {
    shape(svg, [at(centerX - halfThickness, 1), at(centerX + halfThickness, 1),
      at(centerX + halfThickness, 4), at(centerX - halfThickness, 4)], 'heap', 32);
    label(svg, width / 2, 89, '上端 Y=4', { align: 'middle', size: 12 });
    arrow(svg, ...at(centerX - halfThickness, 4.25), ...at(centerX + halfThickness, 4.25), 'heap');
    label(svg, width / 2, 323, step === 3 ? '側面 ← 0.75 → 側面' : 'X≈8.285 ～ X≈9.035', { align: 'middle', size: 12 });
  }
}

function drawOpening(svg: SVGSVGElement, width: number, step: number) {
  const at = (x: number, z: number): Point => [width / 2 + (x - centerX) * 39, 182 - z * 26];
  const z = [4, 2, 0, -2, -4];
  shape(svg, [at(nearX, 4), at(nearX, -4)], 'neutral');
  shape(svg, [at(farX, 4), at(farX, -4)], 'neutral');
  z.forEach((value, i) => {
    dot(svg, at(centerX, value), 'heap');
    label(svg, width / 2 + 35, at(centerX, value)[1], `V${i + 1} Z=${value}`, { size: 12 });
  });
  if (step >= 1) {
    for (let i = 0; i < 4; i++) {
      if (step >= 2 && (i === 1 || i === 2)) continue;
      shape(svg, [at(centerX - halfThickness, z[i]!), at(centerX + halfThickness, z[i]!),
        at(centerX + halfThickness, z[i + 1]!), at(centerX - halfThickness, z[i + 1]!)], 'heap', 35);
    }
  }
  if (step >= 2) {
    shape(svg, [at(nearX, 1.65), at(farX, 1.65), at(farX, -1.65), at(nearX, -1.65)], 'reference', 18);
    arrow(svg, ...at(nearX + 0.15, 0), ...at(farX - 0.15, 0), 'reference');
    label(svg, 12, 316, '道・川は中央を通る', { size: 12 });
  }
  if (step === 3) {
    for (const value of [2, -2]) {
      shape(svg, [at(centerX - halfThickness, value), at(centerX + halfThickness, value)], 'reference');
    }
    label(svg, 14, 58, 'V2・V4の切り口を閉じる', { size: 12 });
  }
}

function drawCorner(svg: SVGSVGElement, width: number, step: number) {
  const a: Point = [width / 2, 91], b: Point = [45, 285], c: Point = [width - 45, 285];
  const ab: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ac: Point = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  shape(svg, [a, b, c], 'neutral', 9);
  for (const [name, point] of [['A', a], ['B', b], ['C', c]] as const) {
    dot(svg, point, name === 'A' ? 'heap' : 'value');
    label(svg, point[0], point[1] + (name === 'A' ? -21 : 22),
      name === 'A' ? 'A 壁あり' : `${name} 壁なし`, { size: 12, align: 'middle' });
  }
  shape(svg, [ab, [ab[0] - 25, ab[1] - 14]], 'heap');
  if (step <= 1) shape(svg, [ac, [ac[0] + 25, ac[1] - 14]], 'heap');
  if (step === 1) {
    shape(svg, [[ab[0], ab[1] - 7], [ac[0], ac[1] - 7], [ac[0], ac[1] + 7], [ab[0], ab[1] + 7]], 'heap', 35);
    label(svg, width / 2, 222, '角の壁一組', { size: 12, align: 'middle' });
  }
  if (step >= 2) {
    shape(svg, [[c[0] - 18, c[1] - 52], [c[0] + 16, c[1] - 52], [c[0] + 16, c[1] - 1], [c[0] - 18, c[1] - 1]], 'value', 25);
    shape(svg, [[ab[0], ab[1] - 7], [ab[0], ab[1] + 7], c], 'heap', 35);
    label(svg, width - 12, 221, 'Cの高い崖', { size: 12, align: 'end' });
    if (step === 3) label(svg, width / 2, 264, '先端の厚みは0', { size: 12, align: 'middle' });
  }
}

export default {
  title: 'セルの境界に厚みのある壁を作る',
  summary: '壁の高さと厚み、道のための幅4の開口、三つのセルの角と崖へ伸ばす形を段階ごとに追います。',
  mount(el, ctx, props = {}) {
    const kind = props.kind === 'opening' || props.kind === 'corner' ? props.kind : 'cross-section';
    const example = examples[kind];
    const draw = { 'cross-section': drawCrossSection, opening: drawOpening, corner: drawCorner }[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 420, example.notes[step]!);
        label(svg, width / 2, 27, kind === 'cross-section' ? '横から / ゆらぎを加える前' : '真上から / 形のつながり', { size: 12, align: 'middle' });
        draw(svg, width, step);
        box(svg, 12, 348, width - 24, 58, example.captions[step]!, 'heap');
      },
    });
  },
} satisfies VizModule;
