import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { dot, shape, type Point } from './hex-surface-shapes';

const inner = 10 * 0.866025404 * 0.8;
const thresholds = [[0, 0, 0.4], [0, 0.4, 0.6], [0.4, 0.6, 0.8]];
const examples = {
  placement: {
    title: '三角形の中央に飾りの候補を置く',
    notes: [
      '真上から見た一色の六角形です。東の辺の両端は(6.928, 4)と(6.928, −4)です。中心は(0, 0)です。数はXとZの順です。',
      '中心と辺の両端を足して3で割ります。東の三角形ではX=(0+6.928+6.928)÷3≈4.619、Z=(0+4−4)÷3=0です。',
      '同じ計算を六方向で行うと六つの候補になります。川も道もない乾いたセルでは、中心を加えた七つの位置を調べます。',
      '東へ道を通した場合、その方向の候補とセルの中心を外します。残った五つは置ける候補です。密度の判定で、さらに置くかどうかを決めます。',
    ],
    captions: [
      ['角までの距離は 10×0.8 = 8', '東の辺 X≈6.928'],
      ['三点の平均が三角形の中央', '候補 (X, Z) ≈ (4.619, 0)'],
      ['六方向に一つずつ + 中心一つ', '最大七つの候補を調べる'],
      ['道のある方向と中心を外す', '候補を外して通路を空ける'],
    ],
  },
  hash: {
    title: '同じ位置から同じ乱数の組を読む',
    notes: [
      '例として位置X=−4、Z=8を使います。位置を0.25倍するとX=−1、Z=2です。整数への変換は、小数部分を取り去ります。',
      '256で割った余りはX=−1、Z=2です。負のXへ256を足すと255になり、配列に使える0〜255の範囲に戻ります。',
      '一行に256個あるので、読む番号は255+2×256=767です。この番号に保存した五つの値を取り出します。',
      '地形を作り直しても、同じ種と同じ位置からは番号767の同じ組を読みます。位置を決めた後に値を読むため、編集の順番にも左右されません。',
    ],
    captions: [
      ['(−4, 8) × 0.25 → (−1, 2)', '整数にして表の場所を決める'],
      ['Xの余り −1 + 256 = 255', 'Zの余りは 2'],
      ['配列番号 255 + 2×256 = 767', '一つの場所に五つの値'],
      ['同じ種・同じ位置 → 同じ組', '作り直しても向きが跳ねない'],
    ],
  },
  thresholds: {
    title: '同じ判定値で密度の三段階を比べる',
    notes: [
      '建物の候補を大・中・小の順に調べます。判定値0.52を使います。密度1の区切りは0、0、0.4で、0.52より大きい値がないため何も置きません。',
      '密度2の区切りは0、0.4、0.6です。0.52は0.6より小さいため、三番目の小さい建物を選びます。',
      '密度3の区切りは0.4、0.6、0.8です。同じ0.52は二番目の0.6で止まり、中くらいの建物へ変わります。',
      '比較は「より小さい」です。値が区切りと同じなら次を調べます。例えば0.6は密度3で小、密度2では空き地になります。',
    ],
    captions: [
      ['判定値 0.52 / 密度1 → 空き地', '0.52 < 0.4 は false'],
      ['判定値 0.52 / 密度2 → 小', '0.52 < 0.6 で止まる'],
      ['判定値 0.52 / 密度3 → 中', '同じ値でも建物が育つ'],
      ['判定値 0.60 / 密度3 → 小', '境目は次の範囲に入る'],
    ],
  },
};

function drawPlacement(svg: SVGSVGElement, width: number, step: number) {
  const scale = Math.min(13, (width - 42) / (inner * 2));
  const at = (x: number, z: number): Point => [width / 2 + x * scale, 180 - z * scale];
  const corners: Point[] = [[0, 8], [inner, 4], [inner, -4], [0, -8], [-inner, -4], [-inner, 4]];
  shape(svg, corners.map(([x, z]) => at(x, z)), 'value', 13);
  for (let i = 0; i < 6; i++) {
    const a = corners[i]!, b = corners[(i + 1) % 6]!;
    shape(svg, [at(0, 0), at(...a), at(...b)], i === 1 ? 'heap' : 'neutral', i === 1 ? 25 : 0);
    if (step >= 2 && (step < 3 || i !== 1)) dot(svg, at((a[0] + b[0]) / 3, (a[1] + b[1]) / 3), 'heap');
  }
  if (step < 3) dot(svg, at(0, 0), 'value');
  if (step === 1) {
    const point = at(inner * 2 / 3, 0);
    dot(svg, point, 'heap');
    label(svg, point[0], point[1] + 22, '(4.619, 0)', { size: 12, align: 'middle' });
  }
  if (step === 0) {
    label(svg, width - 12, at(inner, 4)[1] - 14, '(6.928, 4)', { size: 12, align: 'end' });
    label(svg, width - 12, at(inner, -4)[1] + 14, '(6.928, −4)', { size: 12, align: 'end' });
    label(svg, width / 2 - 8, 181, '(0, 0)', { size: 12, align: 'end' });
  }
  if (step === 3) {
    shape(svg, [at(0, 1), at(inner, 1), at(inner, -1), at(0, -1)], 'reference', 40);
    arrow(svg, ...at(0.5, 0), ...at(inner - 0.5, 0), 'reference');
    label(svg, width / 2, 305, '東へ進む道', { size: 12, align: 'middle' });
  }
}

function drawHash(svg: SVGSVGElement, width: number, step: number) {
  const cellWidth = (width - 40) / 4;
  const columns = [254, 255, 0, 1];
  label(svg, width / 2, 72, step === 0 ? '0.25倍した位置 (−1, 2)' : '表の列255・行2', { align: 'middle' });
  columns.forEach((column, i) => {
    label(svg, 20 + (i + 0.5) * cellWidth, 118, `X=${column}`, { align: 'middle', size: 12 });
    shape(svg, [[20 + i * cellWidth, 140], [20 + (i + 1) * cellWidth, 140],
      [20 + (i + 1) * cellWidth, 198], [20 + i * cellWidth, 198]], i === 1 && step >= 1 ? 'heap' : 'neutral', 18);
  });
  label(svg, width / 2, 218, '行 Z=2 の一部 / 表の端は繰り返す', { size: 12, align: 'middle' });
  if (step >= 1) label(svg, 20 + cellWidth * 1.5, 170, step >= 2 ? '767' : '選択', { align: 'middle', tone: 'heap', bold: true });
  if (step >= 2) {
    arrow(svg, 20 + cellWidth * 1.5, 202, width / 2, 254, 'heap');
    box(svg, 20, 263, width - 40, 55, ['a・b・c・d・e', step === 3 ? '同じ場所から同じ五つの値' : '保存した五つの値を読む'], 'heap');
  }
}

function drawThresholds(svg: SVGSVGElement, width: number, step: number) {
  const start = 46, span = width - 62;
  const value = step === 3 ? 0.6 : 0.52;
  for (let level = 0; level < 3; level++) {
    const y = 89 + level * 70;
    label(svg, 8, y + 20, `密度${level + 1}`, { size: 12 });
    const ends = [...thresholds[level]!, 1];
    const names = ['大', '中', '小', '空'];
    let previous = 0;
    ends.forEach((end, i) => {
      if (end > previous) {
        shape(svg, [[start + previous * span, y], [start + end * span, y],
          [start + end * span, y + 40], [start + previous * span, y + 40]], i === 3 ? 'neutral' : 'heap', i === 3 ? 4 : 25 - i * 6);
        label(svg, start + (previous + end) * span / 2, y + 20, names[i]!, { size: 12, align: 'middle' });
      }
      previous = end;
    });
    if (level <= step || step === 3) {
      const x = start + value * span;
      shape(svg, [[x, y - 7], [x, y + 47]], 'reference');
      dot(svg, [x, y + 20], 'reference');
    }
  }
  label(svg, start, 317, '0', { size: 12 });
  label(svg, start + span, 317, '1', { size: 12, align: 'end' });
  label(svg, start + value * span, 317, `判定値 ${value.toFixed(2)}`, { size: 12, align: 'middle', tone: 'reference' });
}

export default {
  title: '位置と密度から地形の飾りを決める',
  summary: '三角形の中央、256×256の表の番号、密度の区切りを具体的な数で追います。',
  mount(el, ctx, props = {}) {
    const kind = props.kind === 'hash' || props.kind === 'thresholds' ? props.kind : 'placement';
    const example = examples[kind];
    const draw = { placement: drawPlacement, hash: drawHash, thresholds: drawThresholds }[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 420, example.notes[step]!);
        label(svg, width / 2, 27, kind === 'placement' ? '真上から / ゆらぎを加える前' : '完成版と同じ計算を数で追う', { size: 12, align: 'middle' });
        draw(svg, width, step);
        box(svg, 12, 348, width - 24, 58, example.captions[step]!, 'heap');
      },
    });
  },
} satisfies VizModule;
