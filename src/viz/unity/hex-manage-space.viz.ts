import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { dot, shape, type Point } from './hex-surface-shapes';

const examples = {
  sizes: {
    title: '列と行を倍にするとセルは四倍になる',
    notes: [
      '小さい地図は20列×15行です。一つの区画が5列×5行なので、横4区画・縦3区画、全部で12区画になります。',
      '中くらいの地図は40列×30行です。横8区画・縦6区画となり、セルは1200個、区画は48個です。',
      '大きい地図は80列×60行です。横16区画・縦12区画となり、セルは4800個、区画は192個です。三枚の枠は同じ縮尺で描いています。',
      '列と行をどちらも二倍にすると、面積は四倍です。小から大では横も縦も四倍なので、セル数は300×16=4800個になります。',
    ],
    captions: [['20×15 → 300セル', '4×3 → 12区画'], ['40×30 → 1200セル', '8×6 → 48区画'], ['80×60 → 4800セル', '16×12 → 192区画'], ['横4倍 × 縦4倍 = 16倍', '300セル → 4800セル']],
  },
  chunks: {
    title: '区画に収まる大きさを先に確かめる',
    notes: [
      '20列×15行を、5列×5行の区画で敷き詰めます。太い境目で分けた12区画に、余りなく収まります。',
      '列数を22にすると、22÷5の余りは2です。四つの区画を並べても、右側に二列が残ります。',
      'CreateMapは正の値で、列数と行数がともに5で割り切れるか確かめます。22×15は条件を満たさず、編集中の20×15を保ちます。',
      '40×30は両方とも5で割り切れます。確認が済んだら古い区画を片付け、新しい区画とセルを作ります。',
    ],
    captions: [['20÷5=4 / 15÷5=3', '25セルずつの区画が12個'], ['22÷5 → 商4、余り2', '右の二列が区画に収まらない'], ['大きさの確認を先に行う', '不正な指定で元の地図を消さない'], ['40÷5=8 / 30÷5=6', '新しい48区画へ置き換える']],
  },
  camera: {
    title: '小さくした地図へカメラの根元を戻す',
    notes: [
      'カメラの根元が動ける範囲を真上から見ます。20列×15行ならXの上限は(20−0.5)×17.320508≈337.750、Zの上限は(15−1)×15=210です。',
      '40列×30行ならXの上限は約684.160、Zの上限は435です。根元が(600,400)にあっても、この地図の範囲に収まります。',
      'ここで20列×15行へ作り直すと、根元(600,400)は右上の外になります。新しい列数と行数を使って上限を計算し直します。',
      'Xを約337.750、Zを210まで戻します。メニューを閉じた後も、カメラの根元が新しい地図の範囲内にあります。',
    ],
    captions: [['小の上限 ≈ (337.750,210)', '根元の移動範囲を真上から見る'], ['中の上限 ≈ (684.160,435)', '根元(600,400)は範囲内'], ['中から小へ作り直す', '根元(600,400)が範囲外になる'], ['根元を各軸の上限へ戻す', '(600,400) → (337.750,210)']],
  },
  header: {
    title: '先頭に列数と行数を加えて読む',
    notes: [
      '前回の形式0では、先頭4バイトが形式番号、その後に一セル11バイトの記録が続きます。地図の大きさは20×15として読みます。',
      '形式1では、形式番号の後に列数と行数をInt32で書きます。先頭は4+4+4=12バイトになり、セルの記録は12バイト目から始まります。',
      '20×15の地図で列6・行7は6+7×20=146番です。このセルの開始位置は12+146×11=1618バイト目です。',
      '形式1の小さい地図は12+300×11=3312バイトです。先頭で大きさを読み、全セルを確認してから地図を作り直します。',
    ],
    captions: [['形式0 → 先頭4バイト', '大きさは既定の20×15'], ['形式1 → 先頭12バイト', '形式番号 / 列数 / 行数'], ['列6・行7 → セル146', '12+146×11=1618バイト目'], ['20×15 → 3312バイト', '12+300×11']],
  },
};

function drawSizes(svg: SVGSVGElement, width: number, step: number) {
  const unit = Math.min((width - 44) / 16, 18);
  const left = (width - unit * 16) / 2;
  const bottom = 310;
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 16; col++) {
      const insideSmall = col < 4 && row < 3;
      const insideMedium = col < 8 && row < 6;
      const active = step === 0 ? insideSmall : step === 1 ? insideMedium : true;
      const tone = insideSmall ? 'heap' : insideMedium ? 'reference' : 'neutral';
      shape(svg, [[left + col * unit, bottom - row * unit], [left + (col + 1) * unit, bottom - row * unit],
        [left + (col + 1) * unit, bottom - (row + 1) * unit], [left + col * unit, bottom - (row + 1) * unit]], tone, active ? 34 : 4);
    }
  }
  label(svg, width / 2, 45, '一つの四角は5×5セルの区画', { size: 12, align: 'middle' });
  label(svg, left + 4 * unit, bottom - 3 * unit - 12, '小 4×3', { size: 12, align: 'end' });
  label(svg, left + 8 * unit, bottom - 6 * unit - 12, '中 8×6', { size: 12, align: 'end' });
  label(svg, width / 2, 330, '大 16×12区画', { size: 12, align: 'middle' });
}

function drawChunks(svg: SVGSVGElement, width: number, step: number) {
  const columns = step === 1 ? 22 : step === 3 ? 40 : 20;
  const rows = step === 3 ? 30 : 15;
  const unit = Math.min((width - 40) / columns, 190 / rows);
  const left = (width - columns * unit) / 2;
  const top = 78;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const x = left + col * unit;
      const y = top + (rows - 1 - row) * unit;
      shape(svg, [[x, y], [x + unit, y], [x + unit, y + unit], [x, y + unit]],
        col >= 20 && step === 1 ? 'reference' : 'heap', 14);
    }
  }
  for (let col = 0; col <= columns; col += 5) {
    shape(svg, [[left + col * unit, top], [left + col * unit, top + rows * unit]], 'value');
  }
  for (let row = 0; row <= rows; row += 5) {
    shape(svg, [[left, top + row * unit], [left + columns * unit, top + row * unit]], 'value');
  }
  label(svg, width / 2, 49, `${columns}列 × ${rows}行`, { size: 14, align: 'middle' });
  label(svg, width / 2, 299, step === 1 ? '右端の二列が余る' : step === 2 ? '条件を満たさない指定はここで止める' : '太い境目は5セルごと', { size: 12, align: 'middle' });
}

function drawCamera(svg: SVGSVGElement, width: number, step: number) {
  const left = 33;
  const bottom = 304;
  const scale = Math.min((width - 67) / 700, 220 / 435);
  const point = (x: number, z: number): Point => [left + x * scale, bottom - z * scale];
  const rectangle = (x: number, z: number, tone: 'heap' | 'reference', fill: number) =>
    shape(svg, [point(0, 0), point(x, 0), point(x, z), point(0, z)], tone, fill);
  if (step >= 1) rectangle(684.160, 435, 'reference', 9);
  rectangle(337.750, 210, 'heap', 24);
  arrow(svg, left, bottom, width - 14, bottom, 'neutral');
  arrow(svg, left, bottom, left, 56, 'neutral');
  label(svg, width - 15, bottom + 18, 'X', { size: 12, align: 'end' });
  label(svg, left - 9, 56, 'Z', { size: 12, align: 'end' });
  label(svg, left - 5, bottom + 18, '0', { size: 12, align: 'end' });
  if (step >= 1) {
    const old = point(600, 400);
    dot(svg, old, 'reference');
    label(svg, old[0] - 4, old[1] - 18, '(600,400)', { size: 12, align: 'end' });
    if (step >= 3) {
      const next = point(337.750, 210);
      arrow(svg, ...old, ...next, 'heap');
      dot(svg, next, 'heap');
    }
  }
  label(svg, width / 2, 330, step >= 3 ? '戻した根元 ≈ (337.750,210)' : '小の右上 ≈ (337.750,210)', { size: 12, align: 'middle' });
}

function drawHeader(svg: SVGSVGElement, width: number, step: number) {
  const gap = 8;
  const itemWidth = (width - 40 - gap * 2) / 3;
  ['形式番号', '列数', '行数'].forEach((name, index) => {
    box(svg, 20 + index * (itemWidth + gap), 66, itemWidth, 62,
      [name, `${step === 0 && index > 0 ? 'なし' : [step === 0 ? 0 : 1, 20, 15][index]}`], index === 0 ? 'reference' : step === 0 ? 'neutral' : 'heap');
    label(svg, 20 + index * (itemWidth + gap) + itemWidth / 2, 149,
      step === 0 && index > 0 ? '記録しない' : `${index * 4}〜${index * 4 + 3}`, { size: 12, align: 'middle' });
  });
  label(svg, width / 2, 43, '先頭からのバイト位置は0から数える', { size: 12, align: 'middle' });
  const start = step === 0 ? 4 : 12;
  box(svg, 20, 185, width - 40, 60, ['セル0 → セル1 → … → セル299', `各11バイト / 開始位置${start}`], 'heap');
  if (step >= 2) {
    arrow(svg, width / 2, 251, width / 2, 274, 'heap');
    box(svg, 20, 282, width - 40, 48, [step === 2 ? 'セル146 → 1618バイト目' : '全体の長さ → 3312バイト'], 'reference');
  }
}

export default {
  title: '地図の大きさ、カメラと保存の先頭',
  summary: '三種類の地図の区画数、余りが出る指定、作り直した後の移動範囲、列数と行数を持つ保存形式を追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'sizes';
    const example = examples[kind];
    const draw = { sizes: drawSizes, chunks: drawChunks, camera: drawCamera, header: drawHeader }[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 420, example.notes[step]!);
        draw(svg, width, step);
        box(svg, 12, 348, width - 24, 58, example.captions[step]!, 'heap');
      },
    });
  },
} satisfies VizModule;
