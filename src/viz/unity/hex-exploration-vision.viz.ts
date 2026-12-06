import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import type { Tone } from '../_lib/palette';
import { dot, shape, type Point } from './hex-surface-shapes';

const examples = {
  memory: {
    title: '一度見たセルには記録が残る',
    notes: ['同じセルを時間順に見ます。最初は誰も見ておらず、まだ探索していません。', 'ユニットが来ると人数は1です。今見える印と、一度見た印を両方立てます。', '離れると人数は0です。一度見た印が残るので、地形を暗く表示できます。', '戻ると再び人数は1です。探索の記録を消さず、明るさだけを戻します。'],
  },
  channels: {
    title: 'セル13の二つの印を画像へ写す',
    notes: ['10列の盤のセル13は列3・行1です。画像も10列にし、一セルを一画素へ対応させます。', '読む位置は画素の中央です。U=(3+0.5)÷10=0.35、V=(1+0.5)÷10=0.15です。', '今見えるならR=255、一度見たならG=255です。地形の番号はAにあり、二つの印と分けます。', '視界を外れてもG=255が残ります。Rだけ0に変わり、未探索の画素R=0・G=0と区別できます。'],
  },
  route: {
    title: '知っているセルだけで道筋を作る',
    notes: ['上から見た盤です。AからBへ行くとき、中央の「？」は未探索です。', 'まっすぐ二歩の道は、未探索のセルを通ります。探索候補から外します。', '探索済みの上側を回る三歩の道なら通れます。今は暗いセルも、一度見ていれば候補です。', '行き先自身が未探索なら、移動先として選べません。先にユニットの視界を近づけます。'],
  },
  save: {
    title: '形式3で一セルを一バイト増やす',
    notes: ['ファイルの先頭に形式番号を書きます。形式3では探索の記録も持ち帰ります。', '一セルの地形・高さ・川・道は従来の11バイトです。最後に探索済みの真偽を1バイト足します。', '形式3のセル0は先頭12バイトの後です。セル1は12+12=24バイト目から始まります。', '形式0〜2には探索の一バイトがありません。読まずに未探索とし、その後でユニットの視界を戻します。'],
  },
  transition: {
    title: '判定はすぐ、画像の明るさは少しずつ',
    notes: ['視界へ入った瞬間にIsVisibleはtrueです。画像のRはまだ0で、これから255へ近づけます。', '一回の更新が0.25秒なら、増分は整数で63です。画像のRは0から63へ増えます。', '同じ間隔で四回更新するとR=252です。五回目は255で止め、値が一周するのを防ぎます。', '視界を外れるとRを同じ速さで減らします。一度見た記録のGは減らしません。'],
  },
  elevation: {
    title: '見渡す高さを断面で比べる',
    notes: ['横から見たセルです。視界範囲3に、出発セルの見渡す高さ2を足し、上限を5にします。', '三歩先の高さ2は、3+2=5です。上限5以内なので、そのセルは見えます。', '同じ三歩先でも高さ3なら、3+3=6です。上限5を超えるので、そのセルは見えません。', '水中では地面ではなく水面を使います。地面1・水位4なら、見渡す高さは4です。'],
  },
  shortest: {
    title: '山の後ろへ視界を回り込ませない',
    notes: ['立方体座標でA=(0,0,0)、B=(2,−2,0)です。距離は(2+2+0)÷2=2です。', 'Aから中央のセルを経由する最短の二歩を調べます。中央の高いセルで止まると先へ進めません。', '下を回る道は三歩です。Bまでの座標距離2より長いので、視界の探索では候補から外します。', '移動の道探しとは条件が違います。視界には、座標距離を超える回り道を許しません。'],
  },
  border: {
    title: '盤の外周一列を探索できなくする',
    notes: ['20列×15行で300セルです。図は同じ判定を小さい7列×5行へ当てはめて見せます。', '列0・列19、行0・行14が外周です。Explorableをfalseにし、常に隠します。', '探索できるのは内側の18列×13行、234セルです。外周は300−234=66セルです。', '外周に視界が届いても、見える印と探索済みの印はfalseです。盤の切れ目が背景へ溶けます。'],
  },
};
type Kind = keyof typeof examples;

function hex(svg: SVGSVGElement, x: number, y: number, r: number, tone: Tone, text: string) {
  const corners = Array.from({ length: 6 }, (_, i): Point => {
    const angle = i * Math.PI / 3 - Math.PI / 2;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  });
  shape(svg, corners, tone, tone === 'neutral' ? 8 : 25);
  label(svg, x, y, text, { align: 'middle', bold: true });
}

function memory(svg: SVGSVGElement, width: number, step: number) {
  const tone: Tone = step === 0 || step === 2 ? 'neutral' : 'reference';
  hex(svg, width / 2, 133, 66, tone, ['未探索', '今見える', '前に見た', '今見える'][step]!);
  label(svg, width / 2, 35, '同じセルを時間順に追う', { align: 'middle', bold: true });
  if (step === 1 || step === 3) {
    dot(svg, [width / 2, 104], 'heap');
    label(svg, width / 2, 219, 'ユニットの視界内', { align: 'middle', tone: 'reference' });
  } else label(svg, width / 2, 219, 'ユニットの視界外', { align: 'middle' });
  box(svg, 12, 260, width - 24, 110, [
    `人数 ${[0, 1, 0, 1][step]} ／ R=${[0, 255, 0, 255][step]}`,
    `探索済み ${step === 0 ? 'false' : 'true'} ／ G=${step === 0 ? 0 : 255}`,
    ['背景へ隠す', '地形を明るく描く', '地形を暗く残す', '明るさを戻す'][step]!,
  ], tone);
}

function channels(svg: SVGSVGElement, width: number, step: number) {
  const pitch = Math.min((width - 32) / 10, 32);
  const left = (width - pitch * 10) / 2;
  label(svg, width / 2, 30, '一セル ＝ 一画素', { align: 'middle', bold: true });
  for (let z = 0; z < 4; z++) for (let x = 0; x < 10; x++) {
    const x0 = left + x * pitch, y0 = 64 + (3 - z) * pitch;
    shape(svg, [[x0, y0], [x0 + pitch, y0], [x0 + pitch, y0 + pitch], [x0, y0 + pitch]], x === 3 && z === 1 ? 'reference' : 'neutral', x === 3 && z === 1 ? 35 : 8);
  }
  const center: Point = [left + 3.5 * pitch, 64 + 2.5 * pitch];
  dot(svg, center, 'heap');
  label(svg, width / 2, 64 + 4 * pitch + 24, '列3・行1 → 番号13', { align: 'middle' });
  box(svg, 12, 258, width - 24, 112, [
    ['13 = 1 × 10 + 3', 'UV = (0.35, 0.15)', 'R=255 ／ G=255', 'R=0 ／ G=255'][step]!,
    ['10×10画素のうち下の4行', '画素の端から半分内側へ', 'Aは地形の番号のまま', '一度見た印が残る'][step]!,
  ], 'reference');
}

function route(svg: SVGSVGElement, width: number, step: number, shortest: boolean) {
  const r = Math.min((width - 36) / (3 * Math.sqrt(3)), 43);
  const pitch = r * Math.sqrt(3);
  const y = 147;
  const a: Point = [width / 2 - pitch, y], b: Point = [width / 2 + pitch, y];
  const upperLeft: Point = [width / 2 - pitch / 2, y - 1.5 * r];
  const upperRight: Point = [width / 2 + pitch / 2, y - 1.5 * r];
  const lowerLeft: Point = [width / 2 - pitch / 2, y + 1.5 * r];
  const lowerRight: Point = [width / 2 + pitch / 2, y + 1.5 * r];
  const middle: Point = [width / 2, y];
  [upperLeft, upperRight, lowerLeft, lowerRight].forEach(p => hex(svg, ...p, r, 'neutral', '既知'));
  hex(svg, ...a, r, 'reference', 'A');
  hex(svg, ...b, r, step === 3 && !shortest ? 'warning' : 'reference', step === 3 && !shortest ? '？' : 'B');
  hex(svg, ...middle, r, 'warning', shortest ? '山' : '？');
  const path = step < 2 ? [a, middle, b] : shortest ? [a, lowerLeft, lowerRight, b] : [a, upperLeft, upperRight, b];
  if (step > 0) path.slice(1).forEach((p, i) => arrow(svg, path[i]![0], path[i]![1], p[0], p[1], step === 2 && !shortest ? 'success' : 'warning'));
  label(svg, width / 2, 26, shortest ? '立方体座標のX・Z平面' : '上から見た盤', { align: 'middle', bold: true });
  box(svg, 12, 281, width - 24, 101, shortest ? [
    ['A (0, 0, 0)', 'B (2, −2, 0) ／ 距離2'],
    ['中央を通ると二歩', '高いセルで視界が止まる'],
    ['下を回ると三歩', '3 > 座標距離2 → 除外'],
    ['視界は最短の道だけ', '別の最短の道は候補に残る'],
  ][step]! : [
    ['AからBへ', '中央はまだ見ていない'],
    ['二歩の道は未探索を通る', '中央を候補から外す'],
    ['上側の三歩なら探索済み', '暗いセルも通れる'],
    ['未探索の行き先も不可', '先に視界を近づける'],
  ][step]!, 'reference');
}

function save(svg: SVGSVGElement, width: number, step: number) {
  const x = 22, total = width - 44;
  label(svg, width / 2, 30, '形式3のファイルを先頭から見る', { align: 'middle', bold: true });
  box(svg, x, 65, total, 55, ['形式番号・列数・行数 12バイト'], 'neutral');
  box(svg, x, 139, total * 11 / 12, 77, ['セル0の地形など', '11バイト'], 'reference');
  box(svg, x + total * 11 / 12, 139, total / 12, 77, [], step >= 1 ? 'heap' : 'neutral');
  label(svg, x + total * 23 / 24, 177, '1', { align: 'middle', bold: true });
  label(svg, width / 2, 239, '最後の1バイトが探索済みの印', { align: 'middle', size: 12 });
  box(svg, 12, 278, width - 24, 104, [
    ['先頭は12バイト', '形式番号3・列数・行数'],
    ['一セル 11 + 1 = 12バイト', 'boolはfalse=0、true=1'],
    ['セル0は12バイト目から', 'セル1は24バイト目から'],
    ['形式0〜2は追加分を読まない', '探索済みをfalseから始める'],
  ][step]!, 'reference');
}

function transition(svg: SVGSVGElement, width: number, step: number) {
  const left = 38, right = width - 24, top = 76, bottom = 232;
  arrow(svg, left, bottom, right, bottom, 'neutral');
  arrow(svg, left, bottom, left, top - 15, 'neutral');
  label(svg, 30, top - 25, 'R', { bold: true });
  label(svg, right, bottom + 28, '更新回数', { align: 'end', size: 12 });
  const values = [0, 63, 126, 189, 252, 255];
  values.forEach((value, i) => {
    const p: Point = [left + (right - left - 8) * i / 5, bottom - value / 255 * (bottom - top)];
    if (i > 0 && i <= [0, 1, 5, 5][step]!) {
      const previous = values[i - 1]!;
      shape(svg, [[left + (right - left - 8) * (i - 1) / 5, bottom - previous / 255 * (bottom - top)], p], 'reference', 0);
    }
    dot(svg, p, i <= [0, 1, 5, 5][step]! ? 'reference' : 'neutral');
    label(svg, p[0], p[1] - 15, String(value), { align: 'middle', size: 12 });
    label(svg, p[0], bottom + 12, String(i), { align: 'middle', size: 12 });
  });
  label(svg, width / 2, 29, '0.25秒ごとの更新を固定して追う', { align: 'middle', bold: true });
  box(svg, 12, 284, width - 24, 98, [
    ['IsVisible = true', 'Rは0から更新を始める'],
    ['増分はint(0.25 × 255) = 63', '一回後のR = 63'],
    ['四回後252、五回後255', '上限255で止める'],
    ['視界を外れるとRを減らす', 'Gは探索済みの255を保つ'],
  ][step]!, 'reference');
}

function elevation(svg: SVGSVGElement, width: number, step: number) {
  const left = width * 0.19, right = width * 0.79, ground = 226;
  const targetHeight = step === 2 ? 3 : step === 3 ? 4 : 2;
  label(svg, width / 2, 29, 'セルを横から見た高さ番号', { align: 'middle', bold: true });
  shape(svg, [[15, ground], [width - 15, ground]], 'neutral', 0);
  box(svg, left - 25, ground - 2 * 37, 50, 2 * 37, ['2'], 'reference');
  box(svg, right - 25, ground - targetHeight * 37, 50, targetHeight * 37, [String(targetHeight)], step === 2 ? 'warning' : 'heap');
  dot(svg, [left, ground - 2 * 37 - 9], 'reference');
  arrow(svg, left, 256, right, 256, 'neutral');
  label(svg, width / 2, 277, '三歩先', { align: 'middle', size: 12 });
  label(svg, left, 244, '出発', { align: 'middle', size: 12 });
  label(svg, right, 244, step === 3 ? '水面' : '標的', { align: 'middle', size: 12 });
  box(svg, 12, 306, width - 24, 94, [
    ['上限 = 視界3 + 高さ2 = 5', '距離 + 標的の高さ ≤ 上限'],
    ['距離3 + 高さ2 = 5', '5 ≤ 5 → 見える'],
    ['距離3 + 高さ3 = 6', '6 > 5 → 見えない'],
    ['見渡す高さ = max(地面, 水位)', 'max(1, 4) = 4'],
  ][step]!, step === 2 ? 'warning' : 'reference');
}

function border(svg: SVGSVGElement, width: number, step: number) {
  const r = Math.min((width - 30) / (7.5 * Math.sqrt(3)), 23);
  const pitch = r * Math.sqrt(3), left = (width - 6.5 * pitch) / 2;
  label(svg, width / 2, 27, '7列×5行へ縮めた例', { align: 'middle', bold: true });
  for (let z = 0; z < 5; z++) for (let x = 0; x < 7; x++) {
    const edge = x === 0 || x === 6 || z === 0 || z === 4;
    const hidden = edge && step > 0;
    hex(svg, left + (x + (z % 2) / 2) * pitch, 80 + z * r * 1.5, r, hidden ? 'neutral' : 'reference', hidden ? '×' : '○');
  }
  box(svg, 12, 280, width - 24, 110, [
    ['完成版の盤 20 × 15 = 300', '○は探索できる候補'],
    ['外周はExplorable = false', '列0・19 ／ 行0・14'],
    ['内側 18 × 13 = 234セル', '外周 300 − 234 = 66セル'],
    ['外周へ届いても常に隠す', 'IsVisibleもIsExploredもfalse'],
  ][step]!, 'reference');
}

export default {
  title: '探索の記録と高低差のある視界',
  summary: 'セルの記録、画像の二つの印、探索できる道、高さと最短距離の条件を具体的な数で追います。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && props.kind in examples ? props.kind as Kind : 'memory';
    const { title, notes } = examples[kind];
    return mountPlayer(el, ctx, {
      title,
      summary: notes.join(' '),
      steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 420, notes[step]!);
        if (kind === 'memory') memory(svg, width, step);
        else if (kind === 'channels') channels(svg, width, step);
        else if (kind === 'route') route(svg, width, step, false);
        else if (kind === 'save') save(svg, width, step);
        else if (kind === 'transition') transition(svg, width, step);
        else if (kind === 'elevation') elevation(svg, width, step);
        else if (kind === 'shortest') route(svg, width, step, true);
        else border(svg, width, step);
      },
    });
  },
} satisfies VizModule;
