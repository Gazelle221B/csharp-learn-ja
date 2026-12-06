import type { VizModule } from '../index';
import type { Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { shape, type Point } from './hex-surface-shapes';

const examples = {
  water: {
    title: '水面のセルから隣へ水が移る',
    notes: [
      '中心(2,2)の標高は2、水位は3です。水面の高さ3を使い、水分1から雲0.5を作ります。',
      '雲0.5の4分の1が降ります。地面に0.125が残り、雲は0.375になります。',
      '北西からの風の強さは4です。南東へ雲の4/9、ほかの五方向へ1/9ずつ送ります。',
      '東の低いセルへ水分0.046875、同じ高さの五セルへ0.0234375ずつ送ります。どちらも次の一巡まで取り出しません。',
    ],
  },
  shadow: {
    title: '高い所では雲の一部が雨になる',
    notes: [
      '上限は 1 − 見た目の高さ ÷ 9 です。見た目の高さ3なら、上限は約0.667です。',
      '高さ8では上限が約0.111です。水面のセルが雲を0.5作り、0.125が雨になった直後を比べます。',
      '高さ3なら雲0.375がすべて残ります。高さ8なら約0.264が追加の雨になり、雲は約0.111まで減ります。',
      '風下の南東へ送る雲は、低い所なら0.167、高い所なら0.049です。高い所を越えた先ほど雲が減ります。',
    ],
  },
  river: {
    title: '標高5から海まで川をつなぐ',
    notes: [
      '起点(2,2)は標高5です。隣のうち東(3,2)だけが低く、ほかは標高8です。',
      '東の標高4へ川をつなぎます。同じ方向の券が5枚あっても、選べる方角は東だけです。',
      '標高4のセルから東を見ると、標高2・水位3の水中セルがあります。東へもう一辺をつなぎます。',
      '水中へ着いたので止まります。辺は2本、川の長さとして数えるセルは起点を含む3個です。',
    ],
  },
  basin: {
    title: '出口のないくぼみを一セルの湖にする',
    notes: [
      '起点(2,2)の標高は5です。東(3,2)の標高4へ一辺をつなぎます。',
      '標高4へ着くと進める隣がありません。最も低い隣は、今通ってきた標高5のセルです。',
      '川が一辺以上進んだので、水位を標高4から見て最も低い隣の高さ5まで上げます。',
      '標高4、水位5のセルに湖面が出ます。川の長さとしては2セルを使います。',
    ],
  },
  temperature: {
    title: '行番号と高さから温度を求める',
    notes: [
      '全30行で両半球を使います。0行では0、15行では1、29行では約0.067になります。',
      '15行の標高3のセルでは水面と同じ高さなので、標高による倍率は1です。',
      '同じ15行の標高6のセルは海面から3段上です。倍率は 1 − 3 ÷ 6 = 0.5 です。',
      'ゆらぎを0にすると、同じ行の二セルの温度は1と0.5に分かれます。',
    ],
  },
};

type Kind = keyof typeof examples;

function hex(svg: SVGSVGElement, x: number, y: number, r: number, lines: string[], tone: Tone) {
  const points = Array.from({ length: 6 }, (_, index): Point => {
    const angle = index * Math.PI / 3 - Math.PI / 2;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  });
  shape(svg, points, tone, 24);
  lines.forEach((line, index) => label(svg, x, y + (index - (lines.length - 1) / 2) * 17,
    line, { size: 12, align: 'middle', bold: index === 0 }));
}

function water(svg: SVGSVGElement, width: number, step: number) {
  const radius = Math.min((width - 32) / (3 * Math.sqrt(3)), 51);
  const cx = width / 2, cy = 189, pitch = radius * Math.sqrt(3);
  const neighbors = [
    { x: .5, z: -1.5, coords: '(2,3)', direction: '北東' },
    { x: 1, z: 0, coords: '(3,2)', direction: '東' },
    { x: .5, z: 1.5, coords: '(2,1)', direction: '南東' },
    { x: -.5, z: 1.5, coords: '(1,1)', direction: '南西' },
    { x: -1, z: 0, coords: '(1,2)', direction: '西' },
    { x: -.5, z: -1.5, coords: '(1,3)', direction: '北西' },
  ];
  label(svg, cx, 29, '上から見た中心と六つの隣', { align: 'middle', bold: true });
  neighbors.forEach(({ x, z, coords, direction }, index) => {
    const text = step === 2 ? index === 2 ? '雲4/9' : '雲1/9'
      : step === 3 ? index === 1 ? '水0.0469' : '水0.0234' : index === 1 ? '高さ2' : '高さ3';
    hex(svg, cx + x * pitch, cy + z * radius, radius, [direction, coords, text],
      step === 2 && index === 2 ? 'reference' : step === 3 ? 'value' : 'neutral');
  });
  hex(svg, cx, cy, radius, ['中心 (2,2)', step === 0 ? '雲0.5' : step === 1 ? '雲0.375' : '水面3'], 'reference');
  box(svg, 12, 341, width - 24, 94, [
    ['水分1の水面 → 雲0.5', '標高2でも水面は高さ3'],
    ['雲0.5 → 雨0.125', '雲の残り 0.375'],
    ['南東へ雲の4/9', '残る五方向へ1/9ずつ'],
    ['低い東へ流れ、同じ高さへ染みる', '表示は小数第4位まで'],
  ][step]!, 'reference');
}

function river(svg: SVGSVGElement, width: number, step: number, basin: boolean) {
  const radius = Math.min((width - 32) / (3 * Math.sqrt(3)), 58);
  const mid = width / 2, y = 180, pitch = radius * Math.sqrt(3);
  const labels = basin ? [
    ['起点', '(2,2)', '標高5'], ['くぼみ', '(3,2)', step >= 2 ? '水位5' : '標高4'],
    ['東の隣', '(4,2)', '標高8'],
  ] : [
    ['起点', '(2,2)', '標高5'], ['途中', '(3,2)', '標高4'],
    ['海', '(4,2)', '標高2・水位3'],
  ];
  label(svg, mid, 32, basin ? '他の隣は標高8' : '進む先は東の二セル', { align: 'middle', bold: true });
  labels.forEach((lines, index) => hex(svg, mid + (index - 1) * pitch, y, radius, lines,
    (!basin && index === 2) || (basin && index === 1 && step >= 2) ? 'reference' : index <= step ? 'value' : 'neutral'));
  if (step >= 1) arrow(svg, mid - pitch * .7, y + radius + 24, mid - pitch * .3, y + radius + 24, 'reference');
  if (!basin && step >= 2) arrow(svg, mid + pitch * .3, y + radius + 24, mid + pitch * .7, y + radius + 24, 'reference');
  box(svg, 12, 310, width - 24, 119, basin ? [
    ['標高5 → 4', '川を一辺つなぐ'],
    ['出口なし', '来た方も含めて最低の隣は5'],
    ['水位3 → 5', '標高4の地面を水が覆う'],
    ['川の長さは2セル', '終点が一セルの湖になる'],
  ][step]! : [
    ['起点の標高5', 'ほかの隣は標高8'],
    ['東へ標高5 → 4', '低い方角の券は5枚'],
    ['東へ標高4 → 2', '一辺つないで水中へ入る'],
    ['川は2辺、長さは3セル', '着いた水中セルも数える'],
  ][step]!, 'reference');
}

function columns(svg: SVGSVGElement, width: number, step: number, temperature: boolean) {
  const cx = width / 2, ground = 268;
  const heights = temperature ? [3, 6] : [3, 8];
  const focus = temperature ? [
    ['0行 → 0 ／ 15行 → 1', '29行 → 約0.067'],
    ['標高3の倍率は1', '1 − (3 − 3) ÷ 6'],
    ['標高6の倍率は0.5', '1 − (6 − 3) ÷ 6'],
    ['15行の温度は1と0.5', 'ゆらぎ0の場合'],
  ] : [
    ['高さ3の雲上限', '1 − 3 ÷ 9 = 約0.667'],
    ['高さ8の雲上限', '1 − 8 ÷ 9 = 約0.111'],
    ['高い所で雲が雨へ', '0.375 − 約0.111 = 約0.264'],
    ['南東へ雲を4/9送る', '約0.167と約0.049'],
  ];
  label(svg, cx, 32, temperature ? '15行に並ぶ二つの高さ' : '二つの水面の高さを比較', { align: 'middle', bold: true });
  heights.forEach((height, index) => {
    const x = cx + (index === 0 ? -1 : 1) * width * .23;
    box(svg, x - 37, ground - 19 * height, 74, 19 * height, [String(height)],
      step === 0 && index === 1 ? 'neutral' : 'reference');
    label(svg, x, ground + 21, temperature ? '標高' : '水面の高さ', { align: 'middle' });
    if (step >= 2) label(svg, x, ground - 19 * height - 20,
      temperature ? (index === 0 ? '温度1' : '温度0.5')
        : step === 2 ? (index === 0 ? '雲0.375' : '雲0.111') : (index === 0 ? '雲0.167' : '雲0.049'),
      { align: 'middle', size: 12, bold: true, tone: 'reference' });
  });
  box(svg, 12, 317, width - 24, 108, focus[step]!, 'reference');
}

export default {
  title: '六角形の盤で雲・川・温度を追う',
  summary: '隣り合うセルの高さを比べながら、水の移り先と地形を決める値を一段ずつ確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as Kind : props.lesson === 26 ? 'river' : 'water';
    const { title, notes } = examples[kind];
    return mountPlayer(el, ctx, {
      title, summary: notes.join(' '), steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 450, notes[step]!);
        if (kind === 'water') water(svg, width, step);
        else if (kind === 'river' || kind === 'basin') river(svg, width, step, kind === 'basin');
        else columns(svg, width, step, kind === 'temperature');
      },
    });
  },
} satisfies VizModule;
