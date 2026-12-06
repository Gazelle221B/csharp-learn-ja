import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { dot, shape, type Point } from './hex-surface-shapes';

const examples = {
  palette: {
    title: '地形の番号を残し、見た目を作り直す',
    notes: [
      'セルは地形番号2を記録します。色の赤・緑・青の値は、共通の色の配列の2番から読みます。',
      '保存するのは番号2です。地形の頂点、三角形、材質の値を一緒に書く必要はありません。',
      '読み込んだ番号2を同じセルへ戻します。標高なども戻してから、区画の地形や飾りを作り直します。',
      '共通の色の配列を変えれば、保存した番号は同じでも地図の色合いを変えられます。番号の意味と並びを保つことが必要です。',
    ],
    captions: [['セルの地形番号は2', '色は共通の配列から読む'], ['ファイルへ番号2を書く', '見た目は必要な値から作れる'], ['番号2から地形を作り直す', '高さと隣の値も戻した後で'], ['番号の意味を保つ', '色合いの変更を保存値から分ける']],
  },
  layout: {
    title: '4バイトの先頭と、一セル11バイトの並び',
    notes: [
      '保存形式の番号0をInt32で書きます。先頭の4バイトです。その後に配列番号0のセルから順に並べます。',
      '一セルは11バイトです。地形、標高、水位、建物、畑、植物、特別番号、壁、川の入口、川の出口、道の順です。',
      '標準の盤は20列×15行=300セルです。列6・行7のセルは6+7×20=146番で、先頭は0から数えて4+146×11=1610バイト目からです。',
      '300セルを書き終えると4+300×11=3304バイトになります。読み込みでも同じ順と長さを確かめてからセルへ戻します。',
    ],
    captions: [['先頭4バイト → 形式番号0', 'セルの値より先に読む'], ['一セル11バイト', '書く順と読む順をそろえる'], ['列6・行7 → 配列番号146', '開始位置4+146×11=1610'], ['20×15セル → 3304バイト', '4+300×11']],
  },
  rivers: {
    title: '川の有無と方向を一つの数へまとめる',
    notes: [
      '方向はNE・E・SE・SW・W・NWの順に0〜5です。方向だけでは、川なしとNEの0を区別できません。',
      '川があるときは方向へ128を足します。NWなら128+5=133です。川なしには0を書きます。',
      '読む値が128以上なら川ありです。133から128を引くと5になり、NWへ戻せます。入口と出口で一つずつ書きます。',
      '道路は六つの欄を1・2・4・8・16・32へ割り当てます。EとWなら2+16=18です。18と2、18と16のANDはどちらも0以外になります。',
    ],
    captions: [['方向NWは5', '川なしと方向0を区別したい'], ['川あり128 + 方向5 = 133', '二進数では10000101'], ['133 − 128 = 5 → NW', '川なし0は方向として使わない'], ['EとW → 2+16=18', '道路六方向を一バイトへ']],
  },
  restore: {
    title: '全セルを読んでから地図へ適用する',
    notes: [
      '保存ファイルを開き、先頭の形式番号とデータの長さを確かめます。途中で切れたファイルは、この段階で止めます。',
      '全セルの値を一時的な配列へ読みます。0〜3の密度や0〜5の川の向きなど、各欄の範囲を確かめます。',
      'Aの東へ道があれば、東隣Bの西にも道があることを確かめます。川の出口と隣の入口も対で調べます。',
      'すべて通ったらセルへまとめて戻します。標高から位置を作り直し、区画のメッシュと飾りを更新します。読めない場合は編集中の地図を保ちます。',
    ],
    captions: [['形式番号と長さを確認', 'まだ編集中の地図へ書かない'], ['全セルを一時配列へ読む', '欄ごとの範囲を確認'], ['Aの東 ↔ Bの西', '道と川を隣どうしで確認'], ['全件確認後に適用', '高さ・メッシュ・飾りを更新']],
  },
};

function drawPalette(svg: SVGSVGElement, width: number, step: number) {
  const middle = width / 2;
  shape(svg, [[middle, 67], [middle + 64, 104], [middle + 64, 178], [middle, 215], [middle - 64, 178], [middle - 64, 104]], 'value', 22);
  label(svg, middle, 140, '地形番号2', { size: 13, align: 'middle' });
  const cells = ['0', '1', '2', '3', '4'];
  cells.forEach((value, i) => box(svg, 13 + i * (width - 26) / 5, 254, (width - 26) / 5 - 3, 48,
    [value], i === 2 ? 'heap' : 'neutral'));
  arrow(svg, middle, 217, middle, 247, 'heap');
  label(svg, middle, 326, step === 1 ? '書く値は2の一バイト' : step >= 2 ? '共通の色の配列[2]を読む' : '全セルが共通の色の配列を使う', { size: 12, align: 'middle' });
}

function drawLayout(svg: SVGSVGElement, width: number, step: number) {
  box(svg, 15, 45, width - 30, 48, ['先頭 4バイト', 'Int32 形式番号0'], 'reference');
  const names = ['地形', '標高', '水位', '建物', '畑', '植物', '特別', '壁', '入口', '出口', '道'];
  const x = (i: number) => 17 + i % 4 * (width - 34) / 4;
  const y = (i: number) => 117 + Math.floor(i / 4) * 50;
  names.forEach((name, i) => box(svg, x(i), y(i), (width - 34) / 4 - 4, 42,
    [name, `${i}`], step >= 1 ? 'heap' : 'neutral'));
  label(svg, width / 2, 293, step < 2 ? 'セル0 → セル1 → セル2 → …' : 'セル146の先頭は0から数えて1610バイト目', { size: 12, align: 'middle' });
  if (step >= 3) label(svg, width / 2, 326, '20列 × 15行 × 11 + 4 = 3304', { size: 12, align: 'middle' });
}

function drawRivers(svg: SVGSVGElement, width: number, step: number) {
  const middle = width / 2;
  const directions = ['NE', 'E', 'SE', 'SW', 'W', 'NW'];
  const center: Point = [middle, 174];
  const radius = Math.min(122, (width - 70) / 2);
  const positions: Point[] = [[middle + radius / 2, 68], [middle + radius, 174], [middle + radius / 2, 280], [middle - radius / 2, 280], [middle - radius, 174], [middle - radius / 2, 68]];
  positions.forEach((point, i) => {
    shape(svg, [center, point], 'neutral');
    dot(svg, point, i === 5 ? 'heap' : 'value');
    label(svg, point[0], point[1] + 24, `${directions[i]}=${step === 3 ? 1 << i : i}`, { size: 12, align: 'middle' });
  });
  dot(svg, center, 'heap');
  if (step >= 1 && step < 3) {
    arrow(svg, ...center, ...positions[5]!, 'heap');
    label(svg, middle + 24, 136, step === 1 ? '128+5' : '133−128', { size: 12 });
    label(svg, middle, 327, step === 1 ? 'NWの川 → 133を書く' : '133を読む → NWの川', { size: 12, align: 'middle' });
  }
  if (step === 3) {
    shape(svg, [positions[4]!, positions[1]!], 'heap');
    label(svg, middle, 327, 'E=2 と W=16 → 道の値18', { size: 12, align: 'middle' });
  }
}

function drawRestore(svg: SVGSVGElement, width: number, step: number) {
  const mid = width / 2;
  box(svg, 20, 49, width - 40, 53, ['保存ファイル', '形式0 / 3304バイト'], 'reference');
  arrow(svg, mid, 106, mid, 135, 'neutral');
  box(svg, 20, 144, width - 40, 53, ['一時配列の300セル', step >= 1 ? '範囲を確認' : 'まだ地図へ戻さない'], step >= 1 ? 'heap' : 'neutral');
  arrow(svg, mid, 201, mid, 232, 'neutral');
  box(svg, 20, 242, width - 40, 62, ['編集中の地図', step >= 3 ? '全件確認済み → 適用' : step === 2 ? '隣り合う記録を先に確認' : '元の状態を保つ'], step >= 3 ? 'success' : 'neutral');
}

export default {
  title: '地形の番号と11バイトの保存形式',
  summary: '色の番号、セルの並び、川と道の数、読み込みを適用する順を追います。',
  mount(el, ctx, props = {}) {
    const kind = props.kind === 'layout' || props.kind === 'rivers' || props.kind === 'restore' ? props.kind : 'palette';
    const example = examples[kind];
    const draw = { palette: drawPalette, layout: drawLayout, rivers: drawRivers, restore: drawRestore }[kind];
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
