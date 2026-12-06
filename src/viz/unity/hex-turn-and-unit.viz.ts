import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import type { Tone } from '../_lib/palette';
import { shape, type Point } from './hex-surface-shapes';

const turnNotes = [
  '列2・行4を出発します。道のない平地は一歩5、最初のターンの枠は24です。',
  '列6まで四歩進むと5×4=20。ターン0の残りは24−20=4です。',
  '列7へ入るには5必要です。残り4は使わず、ターン1の枠を開けて5を使います。',
  '到着の記録は24+5=29です。使った25に加えて、使えなかった4も経路の比較に入ります。',
];

const unitNotes = [
  '列3・行4に出発する駒がいます。列5・行4まで、間が空いていれば平地を二歩で費用10です。',
  '列4・行4に別の駒を置きました。このセルへ入る辺を探索の候補から外します。',
  '一行上の列3と列4を経由すれば、列5・行4まで三歩です。平地三歩の費用は15で、ターン0に入ります。',
  '移動を決めると、列3・行4が空き、列5・行4に青い駒の記録が移ります。中央の駒は同じセルにいます。',
];

const boundaryNotes = [
  '費用1の道と移動枠3で確かめます。最初の二歩は、ここまでの費用1と2です。',
  '三歩目は費用3です。(3−1)÷3の整数部分は0なので、最初のターンで到着できます。',
  '四歩目は費用4です。(4−1)÷3の整数部分は1です。次のターンの一歩目に当たります。',
];

function cell(svg: SVGSVGElement, x: number, y: number, r: number, tone: Tone, text: string) {
  const corners = Array.from({ length: 6 }, (_, i): Point => {
    const angle = i * Math.PI / 3 - Math.PI / 2;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  });
  shape(svg, corners, tone, 22);
  label(svg, x, y, text, { align: 'middle', tone, bold: true });
}

function drawTurns(svg: SVGSVGElement, width: number, step: number, boundary: boolean) {
  const distances = boundary ? [0, 1, 2, 3, 4] : [0, 5, 10, 15, 20, 29];
  const budget = boundary ? 3 : 24;
  const shown = boundary ? [3, 4, 5][step]! : [1, 5, 5, 6][step]!;
  const r = Math.min((width - 18) / distances.length / Math.sqrt(3), 56);
  const pitch = Math.sqrt(3) * r;
  label(svg, width / 2, 31, `1ターンの移動枠 ${budget}`, { align: 'middle', bold: true });
  for (const [index, distance] of distances.entries()) {
    const x = width / 2 + (index - (distances.length - 1) / 2) * pitch;
    const tone = index >= shown ? 'neutral' : distance > budget ? 'heap' : 'reference';
    cell(svg, x, 110, r, tone, index < shown ? String(distance) : '・');
    label(svg, x, 110 + r + 18, String(index + 2), { align: 'middle', size: 12 });
  }
  label(svg, width / 2, 202, '行4 ／ 下段は列番号', { align: 'middle', size: 12 });
  const states = boundary
    ? [['費用1、2', 'どちらもターン0'], ['費用3ちょうど', 'ターン0の最後'], ['費用4', 'ターン1の最初']]
    : [['費用の記録は0', '残り24から出発'], ['20まで進む', '残り4'], ['次の一歩は5', '残り4を使わず次へ'], ['24 + 5 = 29', '到着はターン1']];
  box(svg, 16, 244, width - 32, 90, states[step]!, step === states.length - 1 ? 'heap' : 'reference');
}

function drawUnits(svg: SVGSVGElement, width: number, step: number) {
  const r = Math.min((width - 30) / (3 * Math.sqrt(3)), 52);
  const pitch = Math.sqrt(3) * r;
  const x = width / 2;
  const y = 191;
  const upper = y - 1.5 * r;
  const occupied = step >= 1;
  label(svg, x, 31, '青い駒の行き先を調べる', { align: 'middle', bold: true });
  cell(svg, x - pitch / 2, upper, r, step === 2 ? 'reference' : 'neutral', '3,5');
  cell(svg, x + pitch / 2, upper, r, step === 2 ? 'reference' : 'neutral', '4,5');
  cell(svg, x - pitch, y, r, step === 3 ? 'neutral' : 'reference', step === 3 ? '3,4' : '駒');
  cell(svg, x, y, r, occupied ? 'heap' : 'neutral', occupied ? '別の駒' : '4,4');
  cell(svg, x + pitch, y, r, step === 3 ? 'reference' : 'neutral', step === 3 ? '駒' : '5,4');
  if (step === 2) {
    arrow(svg, x - pitch * 0.83, y - r * 0.47, x - pitch * 0.64, upper + r * 0.39, 'reference');
    arrow(svg, x - pitch * 0.2, upper, x + pitch * 0.2, upper, 'reference');
    arrow(svg, x + pitch * 0.64, upper + r * 0.39, x + pitch * 0.83, y - r * 0.47, 'reference');
  }
  label(svg, x - pitch, y + r + 17, '3,4', { align: 'middle', size: 12 });
  label(svg, x + pitch, y + r + 17, '5,4', { align: 'middle', size: 12 });
  const states = [['中央は空き', '2歩で費用10'], ['中央は占有', '隣を調べるときに飛ばす'],
    ['上の2セルを通る', '3歩で費用15'], ['目的地を占有', '出発地を空きに戻す']];
  box(svg, 16, 288, width - 32, 85, states[step]!, occupied && step === 1 ? 'heap' : 'reference');
}

const examples = {
  turns: { title: '五歩目に四つの枠を残す', notes: turnNotes },
  boundary: { title: '枠をちょうど使い切る一歩', notes: boundaryNotes },
  units: { title: '別の駒が立つセルを回る', notes: unitNotes },
};

export default {
  title: '移動枠と駒の位置を追う',
  summary: '具体的な座標と費用から、到着ターンと占有による回り道を確かめます。',
  mount(el, ctx, props = {}) {
    const kind = props.kind === 'units' || props.kind === 'boundary' ? props.kind : 'turns';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title,
      summary: example.notes.join(' '),
      steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, kind === 'units' ? 394 : 356, example.notes[step]!);
        if (kind === 'units') drawUnits(svg, width, step);
        else drawTurns(svg, width, step, kind === 'boundary');
      },
    });
  },
} satisfies VizModule;
