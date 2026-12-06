import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import type { Tone } from '../_lib/palette';
import { shape, type Point } from './hex-surface-shapes';

const examples = {
  chunk: {
    title: '中心から近いセルを先に持ち上げる',
    notes: ['中心を立方体座標(0,0,0)とします。距離0の一セルが最初の候補です。', '距離1の六セルを候補へ入れます。各座標の三つの差を足して2で割ると1です。', '大きさ7、順番のゆらぎ0なら、中心1と隣6を持ち上げます。離れたセルを抽選する方式とは形が変わります。', '距離1へゆらぎ1を足すと優先度2です。距離2・ゆらぎ0の候補と同じ順番になり、輪郭が崩れます。'],
  },
  budget: {
    title: '水面をまたぐときだけ陸の数を変える',
    notes: ['水位3、元の標高1です。標高が水位より低いので、ここは水中です。', '標高を2上げると3です。1<3かつ3≥3なので陸が一セル増え、残りの陸の枠を1減らします。', '同じセルをさらに1上げて4にしても、陸のセル数は増えません。残りの枠はそのままです。', '標高3を1下げると2です。水面を下へまたぐので陸が一セル減り、残りの枠を1戻します。'],
  },
  seed: {
    title: '地図を作る間だけ乱数の状態を借りる',
    notes: ['生成前のRandom.stateを保存します。他の仕掛けが次に読む乱数の位置を覚えるためです。', 'シード12345でInitStateします。同じ大きさと設定で同じ順に抽選すれば、同じ地形へ戻れます。', '塊の大きさ、上げるか沈めるか、中心、高さの変化、隣を選ぶ順のゆらぎを抽選します。', '最後に保存したRandom.stateを戻します。地図を一枚作っても、外側で読む次の乱数は生成前の続きです。'],
  },
  border: {
    title: '外周の帯では中心を抽選しない',
    notes: ['40列×30行の盤です。列は0〜39、行は0〜29で、最大側の境界40と30は含みません。', '外周の幅を両方向5にすると、中心を選べる列は5〜34、行は5〜24です。', '抽選へ渡す範囲はXが[5,35)、Zが[5,25)です。30×20=600セルが中心の候補になります。', '制限するのは中心です。そこから隣へ広がる地形は帯へ入れるので、海岸を直線で切らずに済みます。'],
  },
  regions: {
    title: '40列×30行を四つの領域へ分ける',
    notes: ['外周の幅5と領域間の幅5を使います。縦の分割線は列20、横の分割線は行15です。', '左下はX=[5,15)、Z=[5,10)です。10列×5行=50セルから中心を選びます。', '右下、右上、左上も同じ50セルです。中央の中心禁止帯は列15〜24と行10〜19です。', '各領域で一回ずつ地形を上げるか下げます。陸の残り枠は全領域で共用し、領域数と島の数は別々に数えます。'],
  },
  erosion: {
    title: '高いセルから低い隣へ一段を運ぶ',
    notes: ['隣接した二セルの標高は4と1です。差3は2以上なので、高いセルを侵食の候補にできます。', '高い側を1下げて3へ、低い側を1上げて2へ変えます。標高の合計は4+1=3+2=5です。', '差は3から1へ縮みました。この二セルの間は崖から坂へ変わり、互いを侵食する候補から外れます。', '別の組で標高4と2を3と3へ変えると、合計6を保ちます。水位3なら陸は一セルから二セルへ増えます。'],
  },
};
type Kind = keyof typeof examples;

function hex(svg: SVGSVGElement, x: number, y: number, radius: number, tone: Tone, text: string) {
  const points = Array.from({ length: 6 }, (_, index): Point => {
    const angle = index * Math.PI / 3 - Math.PI / 2;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  });
  shape(svg, points, tone, 20);
  label(svg, x, y, text, { align: 'middle', size: 12, bold: true });
}

function chunks(svg: SVGSVGElement, width: number, step: number) {
  const radius = Math.min((width - 30) / (3 * Math.sqrt(3)), 39);
  const cx = width / 2, cy = 145, pitch = radius * Math.sqrt(3);
  label(svg, cx, 27, '上から見た六角形の盤', { align: 'middle', bold: true });
  const neighbors: [number, number, string][] = [
    [-0.5, -1.5, '0,1,−1'], [1, 0, '1,−1,0'],
    [0.5, 1.5, '0,−1,1'], [-0.5, 1.5, '−1,0,1'],
    [-1, 0, '−1,1,0'], [0.5, -1.5, '1,0,−1'],
  ];
  neighbors.forEach(([x, z, coordinates], index) => {
    hex(svg, cx + x * pitch, cy + z * radius, radius,
      step >= 2 ? 'reference' : 'neutral', step === 0 ? '距離1' : coordinates);
    if (step === 1 && index === 1) arrow(svg, cx + radius / 2, cy, cx + pitch - radius / 2, cy, 'reference');
  });
  hex(svg, cx, cy, radius, 'reference', '0,0,0');
  box(svg, 12, 291, width - 24, 103, [
    ['距離0の中心を一つ選ぶ', '中心はRandom.Rangeで抽選'],
    ['隣の距離 = (1 + 1 + 0) ÷ 2', '六方向とも距離1'],
    ['大きさ7 = 中心1 + 隣6', '同じ回で二度数えない'],
    ['優先度 = 距離 + ゆらぎ', '1 + 1 = 2 + 0'],
  ][step]!, 'reference');
}

function heights(svg: SVGSVGElement, width: number, step: number, erosion: boolean) {
  const values = erosion ? (step === 0 ? [4, 1] : step === 3 ? [3, 3] : [3, 2]) : [[1, 1], [1, 3], [3, 4], [3, 2]][step]!;
  const ground = 247, unit = 37, center = width / 2;
  label(svg, center, 27, erosion ? '隣り合う二セルの断面' : '同じセルの変更前と変更後', { align: 'middle', bold: true });
  shape(svg, [[18, ground - 3 * unit], [width - 18, ground - 3 * unit]], 'heap', 0);
  label(svg, width - 20, ground - 3 * unit - 16, '水位3', { align: 'end', tone: 'heap' });
  values.forEach((value, index) => {
    const x = center + (index === 0 ? -1 : 1) * width * 0.23;
    box(svg, x - 29, ground - value * unit, 58, value * unit, [String(value)], value >= 3 ? 'reference' : 'heap');
    label(svg, x, ground + 22, erosion ? (index === 0 ? '高い側' : '低い側') : (index === 0 ? '前' : '後'), { align: 'middle' });
  });
  if (erosion && step > 0) arrow(svg, center - 20, 70, center + 20, 70, 'reference');
  box(svg, 12, 303, width - 24, 97, erosion ? [
    ['標高差 4 − 1 = 3', '2以上低い隣がある'],
    ['4 → 3 ／ 1 → 2', '合計 5 → 5'],
    ['新しい標高差 3 − 2 = 1', 'この辺は坂になる'],
    ['別の組 4と2 → 3と3', '水位3なら陸が1 → 2セル'],
  ][step]! : [
    ['標高1 < 水位3', '変更前は水中'],
    ['1 → 3で水面を上へまたぐ', '陸 +1 ／ 残り枠 −1'],
    ['3 → 4は陸のまま', '陸 +0 ／ 残り枠 +0'],
    ['3 → 2で水面を下へまたぐ', '陸 −1 ／ 残り枠 +1'],
  ][step]!, 'reference');
}

function regions(svg: SVGSVGElement, width: number, step: number, split: boolean) {
  const scale = Math.min((width - 62) / 40, 6.5);
  const left = (width - 40 * scale) / 2, top = 65;
  const height = 30 * scale;
  const point = (x: number, z: number): Point => [left + x * scale, top + (30 - z) * scale];
  const area = (x0: number, x1: number, z0: number, z1: number, tone: Tone) =>
    shape(svg, [point(x0, z0), point(x1, z0), point(x1, z1), point(x0, z1)], tone, 23);
  label(svg, width / 2, 28, '上から見た列と行の範囲', { align: 'middle', bold: true });
  area(0, 40, 0, 30, 'neutral');
  if (split) {
    const limits = [[5, 15, 5, 10], [25, 35, 5, 10], [25, 35, 20, 25], [5, 15, 20, 25]];
    if (step === 0) area(5, 35, 5, 25, 'reference');
    else limits.forEach(([x0, x1, z0, z1], i) => {
      area(x0!, x1!, z0!, z1!, step === 1 && i > 0 ? 'neutral' : 'reference');
      const p = point((x0! + x1!) / 2, (z0! + z1!) / 2);
      label(svg, ...p, String(i + 1), { align: 'middle', bold: true });
    });
  } else if (step > 0) area(5, 35, 5, 25, 'reference');
  [0, 5, 15, 20, 25, 35, 40].forEach(x => label(svg, point(x, 0)[0], top + height + 17, String(x), { align: 'middle', size: 12 }));
  [0, 5, 10, 15, 20, 25, 30].forEach(z => label(svg, left - 7, point(0, z)[1], String(z), { align: 'end', size: 12 }));
  box(svg, 12, Math.max(310, top + height + 48), width - 24, 93, split ? [
    ['中央の線は列20・行15', '外周と領域間の幅は5'],
    ['左下 X=[5,15) Z=[5,10)', '10 × 5 = 50セル'],
    ['四領域の中心候補は200セル', '地形の広がりは帯へ入れる'],
    ['領域ごとに一回ずつ生成', '残りの陸の枠を共用する'],
  ][step]! : [
    ['全体 X=[0,40) Z=[0,30)', '40 × 30 = 1200セル'],
    ['外周の幅を5へ', '四辺から中心を遠ざける'],
    ['中心 X=[5,35) Z=[5,25)', '30 × 20 = 600セル'],
    ['中心だけを内側へ絞る', '端へ伸びることはある'],
  ][step]!, 'reference');
}

function seed(svg: SVGSVGElement, width: number, step: number) {
  const texts = [
    ['生成前の状態を保存', '次の乱数の位置を覚える'],
    ['InitState(12345)', '生成用の列の先頭へ移る'],
    ['大きさ → 上げるか沈めるか', '中心 → 高さ → 順番のゆらぎ'],
    ['生成前の状態を復元', '外側では元の続きへ戻る'],
  ];
  texts.forEach((lines, index) => {
    box(svg, 17, 32 + index * 91, width - 34, 69, lines, index === step ? 'reference' : 'neutral');
    if (index < 3) arrow(svg, width / 2, 103 + index * 91, width / 2, 120 + index * 91, 'neutral');
  });
}

export default {
  title: '陸の生成、領域、侵食を数で追う',
  summary: '水面をまたぐ陸の数、中心の抽選範囲、崖から運ぶ高さを段階ごとに確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && props.kind in examples ? props.kind as Kind : 'chunk';
    const { title, notes } = examples[kind];
    return mountPlayer(el, ctx, {
      title, summary: notes.join(' '), steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 450, notes[step]!);
        if (kind === 'chunk') chunks(svg, width, step);
        else if (kind === 'budget') heights(svg, width, step, false);
        else if (kind === 'erosion') heights(svg, width, step, true);
        else if (kind === 'seed') seed(svg, width, step);
        else regions(svg, width, step, kind === 'regions');
      },
    });
  },
} satisfies VizModule;
