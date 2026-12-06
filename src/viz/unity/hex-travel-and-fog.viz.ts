import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { palette, type Tone } from '../_lib/palette';
import { dot, shape, type Point } from './hex-surface-shapes';

const examples = {
  reservation: ['AからBを経てCへ進むリストを、探索結果から写します。', '移動の命令を受けると、Aの占有を外してCを予約します。見た目の駒はまだAにいます。', '見た目がB付近を通ります。次の探索が変わっても、写したA・B・Cの順番は変わりません。', 'Cの中心へ着きました。道筋のリストを返し、見た目と占有するセルがそろいます。'],
  midpoint: ['ゆらぎを切った盤で、列0・行0、列1・行0、列1・行1を通ります。', '入口Aは最初の二つの中心の平均です。X=8.6603、Z=0になります。', '出口Cは次の二つの中心の平均です。X=21.6506、Z=7.5になります。', '曲がり方の目印Bには、中央のセルの中心X=17.3205、Z=0を使います。'],
  curve: ['入口A、目印B、出口Cの三点で、一つの曲線を作ります。tは0から1へ進む割合です。', 't=0.5でAとBの中間は(12.9904, 0)、BとCの中間は(19.4856, 3.75)です。', 'その二つの中間が曲線上の点です。X=16.2380、Z=1.875になります。', 't=0でA、t=1でCです。途中のBは曲がる方向を決める目印です。'],
  tangent: ['同じ曲線の上で、少し先へ進む向きを求めます。高さを除いたX・Zで考えます。', '入口t=0の向きは2(B−A)です。(17.3205, 0)なので右を向きます。', '途中t=0.5の向きはC−Aです。(12.9904, 7.5)で、右上へ曲がります。', '出口t=1の向きは2(C−B)です。(8.6603, 15)になります。次の曲線の入口もこの向きです。'],
  clock: ['進む割合tを0から始めます。ここでは一回の画面更新が0.1秒、進む速さが4です。', '一回で0.1×4=0.4を足します。二回後はt=0.8です。', '三回後のt=1.2は、一つの区間を通り越しています。次の区間へ0.2を持ち越します。', '余りを捨てずにt−1を使うので、区間のたびに一回ぶん待つことを防げます。'],
  overlap: ['同じセルを青と橙の二つのユニットが見ています。そのセルの人数は2です。', '青のユニットが離れると、人数は2−1=1です。まだ明るく見えます。', '橙のユニットも離れると、人数は1−1=0です。ここで暗くします。', '青のユニットが戻ると、人数は0+1=1です。ここで明るく戻します。'],
  radius: ['中心を距離0とし、隣のセルまで一歩として範囲を広げます。', '距離1には6セルあります。中心を含めて1+6=7セルが見えます。', '距離2には12セルあります。ここまで1+6+12=19セルです。', '距離3には18セルあります。盤の端から離れていれば、合計37セルが見えます。'],
  pixel: ['10列×10行の盤を、10×10画素の画像へ対応させます。番号13は列3・行1です。', '列3の画素の中心は(3+0.5)÷10=0.35です。端へ合わせると隣の値を拾う恐れがあります。', '行1の中心は(1+0.5)÷10=0.15です。読む位置はUV=(0.35, 0.15)になります。', '見えている砂地ならR=255、A=0です。Rは見える印、Aは地形番号として読みます。'],
  blend: ['三つのセルの配分が0.5、0.25、0.25の頂点を調べます。番号と配分を対にします。', '青のセルだけが見えるなら、視界の割合は0.5×1+0.25×0+0.25×0=0.5です。', '霧の係数は0.25+0.75×0.5=0.625です。境目を急に切らず、配分に沿って変えます。', '全部見えるなら1、全部見えなければ0.25です。暗くなっても地形の形を追えます。'],
  visionTravel: ['駒の見た目と視界の中心はAにあります。行き先Cの席は先に予約します。', 'Bへ向かう区間で視界の中心を進めます。Cの周囲へ一度に視界を飛ばしません。', '次にCへ向かう区間へ進みます。前の中心の人数を減らし、新しい中心の人数を増やします。', '到着すると視界の中心もCです。中断時にも古い中心の人数を片付けてから移します。'],
};
type Kind = keyof typeof examples;

function line(svg: SVGSVGElement, points: readonly Point[], tone: Tone) {
  const node = document.createElementNS(svg.namespaceURI, 'polyline');
  node.setAttribute('points', points.map(point => point.join(',')).join(' '));
  node.setAttribute('fill', 'none');
  node.setAttribute('stroke', palette[tone]);
  node.setAttribute('stroke-width', '2');
  svg.append(node);
}

function hex(svg: SVGSVGElement, x: number, y: number, r: number, tone: Tone, text = '') {
  const corners = Array.from({ length: 6 }, (_, i): Point => {
    const a = i * Math.PI / 3 - Math.PI / 2;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
  shape(svg, corners, tone, 22);
  if (text) label(svg, x, y, text, { align: 'middle', bold: true });
}

function drawPath(svg: SVGSVGElement, width: number, step: number, vision: boolean) {
  const pitch = Math.min((width - 40) / 3, 115);
  const xs = [width / 2 - pitch, width / 2, width / 2 + pitch];
  const at = (vision ? [0, 1, 2, 2] : [0, 0, 1, 2])[step]!;
  xs.forEach((x, i) => {
    hex(svg, x, 132, pitch / 1.9, i === at ? 'reference' : 'neutral', ['A', 'B', 'C'][i]);
    label(svg, x, 210, step > 0 && i === 2 ? step === 3 ? '占有' : '予約済み' : i === 0 && step === 0 ? '占有' : '空き', { align: 'middle', size: 12 });
  });
  if (step > 0) arrow(svg, xs[0]!, 65, xs[2]!, 65, 'reference');
  label(svg, width / 2, 35, vision ? `視界の中心 ${['A', 'B', 'C', 'C'][step]}` : `見た目の駒 ${['A', 'A', 'B', 'C'][step]}`, { align: 'middle', bold: true });
  box(svg, 12, 256, width - 24, 92, vision
    ? [['視界A／占有A', '命令を出す前'], ['視界B／予約C', '移動中のセルから見渡す'], ['視界C／予約C', '前の視界の人数も片付ける'], ['視界C／占有C', '見た目もCへ到着']][step]!
    : [['A → B → C', '出発地を含めて写す'], ['Aは空き／Cは予約', '駒はまだAの近く'], ['探索結果が変わっても', '移動用リストは同じ'], ['Cへ到着', '借りたリストを返す']][step]!, 'reference');
}

function drawCurve(svg: SVGSVGElement, width: number, step: number, kind: Kind) {
  const scale = Math.min((width - 64) / 29, 10);
  const left = (width - 29 * scale) / 2;
  const screen = (x: number, z: number): Point => [left + x * scale, 236 - z * scale];
  const a = screen(8.660254, 0), b = screen(17.320508, 0), c = screen(21.650635, 7.5);
  const p0 = screen(0, 0), p1 = b, p2 = screen(25.980762, 15);
  line(svg, [p0, p1, p2], 'neutral');
  [p0, p1, p2].forEach((p, i) => { dot(svg, p, 'neutral'); label(svg, p[0], p[1] + 23, `セル${i}`, { align: 'middle', size: 12 }); });
  const curve = Array.from({ length: 41 }, (_, i): Point => {
    const t = i / 40, r = 1 - t;
    return [r * r * a[0] + 2 * r * t * b[0] + t * t * c[0], r * r * a[1] + 2 * r * t * b[1] + t * t * c[1]];
  });
  line(svg, curve, 'reference');
  [a, b, c].forEach((p, i) => { dot(svg, p, 'reference'); label(svg, p[0], p[1] - 17, ['A', 'B', 'C'][i]!, { align: 'middle', tone: 'reference', bold: true }); });
  const t = (kind === 'tangent' ? [0, 0, 0.5, 1] : [0, 0.25, 0.5, 1])[step]!;
  const r = 1 - t;
  const p: Point = [r * r * a[0] + 2 * r * t * b[0] + t * t * c[0], r * r * a[1] + 2 * r * t * b[1] + t * t * c[1]];
  if (kind === 'curve' && step >= 1 && step <= 2) {
    const ab: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const bc: Point = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    shape(svg, [ab, bc], 'heap', 0);
    dot(svg, ab, 'heap'); dot(svg, bc, 'heap');
    if (step === 2) dot(svg, [(ab[0] + bc[0]) / 2, (ab[1] + bc[1]) / 2], 'heap');
  }
  if (kind === 'tangent') {
    const dx = 2 * r * (b[0] - a[0]) + 2 * t * (c[0] - b[0]);
    const dy = 2 * r * (b[1] - a[1]) + 2 * t * (c[1] - b[1]);
    const length = Math.hypot(dx, dy);
    arrow(svg, p[0], p[1], p[0] + dx / length * 42, p[1] + dy / length * 42, 'heap');
    dot(svg, p, 'heap');
  }
  label(svg, width / 2, 25, '上から見たX・Z ／ 高さは0', { align: 'middle', bold: true });
  const states = kind === 'midpoint'
    ? [['セル0 (0, 0)', 'セル1 (17.3205, 0)'], ['入口A (8.6603, 0)', '二つの中心の中間'], ['出口C (21.6506, 7.5)', '次の二つの中心の中間'], ['目印B (17.3205, 0)', 'セル1の中心']]
    : kind === 'tangent'
      ? [['向きも曲線から求める', 'XとZを使って駒を回す'], ['入口の向き (17.3205, 0)', 'AからBへ向かう'], ['途中の向き (12.9904, 7.5)', '曲がりながら向きも変える'], ['出口の向き (8.6603, 15)', '次の入口へつながる']]
      : [['AからCへ進む曲線', 'Bは曲がる方向の目印'], ['二組の中間を求める', '(12.9904, 0) ／ (19.4856, 3.75)'], ['さらにその中間を取る', 'P(0.5) = (16.2380, 1.875)'], ['端ではAとCに一致', 'Bを通る必要はない']];
  box(svg, 12, 286, width - 24, 88, states[step]!, 'reference');
}

function drawClock(svg: SVGSVGElement, width: number, step: number) {
  const values = ['0', '0.4', '0.8', '1.2'];
  const pitch = (width - 28) / 4;
  const shown = [0, 2, 3, 3][step]!;
  values.forEach((v, i) => {
    box(svg, 14 + i * pitch, 88, pitch - 5, 58, [v], i <= shown ? 'reference' : 'neutral');
    label(svg, 14 + (i + 0.5) * pitch, 164, `${i}回後`, { align: 'middle', size: 12 });
  });
  label(svg, width / 2, 31, 'tに0.4ずつ足す', { align: 'middle', bold: true });
  if (step >= 2) arrow(svg, width - 30, 192, width / 2, 238, 'heap');
  box(svg, 12, 256, width - 24, 92, [['区間の入口', 't = 0'], ['二回後', 't = 0.8'], ['三回後は区間を越える', '1.2 − 1 = 0.2'], ['次の区間のt = 0.2', '一回ぶんの時間を使い切る']][step]!, 'reference');
}

function drawOverlap(svg: SVGSVGElement, width: number, step: number) {
  const count = [2, 1, 0, 1][step]!;
  hex(svg, width / 2, 142, 63, count ? 'reference' : 'neutral', `人数 ${count}`);
  label(svg, 38, 54, '青', { tone: 'reference', bold: true });
  label(svg, width - 38, 54, '橙', { align: 'end', tone: 'heap', bold: true });
  if (step === 0 || step === 3) arrow(svg, 47, 72, width / 2 - 28, 99, 'reference');
  if (step <= 1) arrow(svg, width - 47, 72, width / 2 + 28, 99, 'heap');
  box(svg, 12, 256, width - 24, 92, [`人数 ${count} → ${count > 0 ? '見える' : '見えない'}`, `画像のR = ${count > 0 ? 255 : 0}`, `明るさの係数 ${count > 0 ? 1 : 0.25}`], count ? 'reference' : 'neutral');
}

function drawRadius(svg: SVGSVGElement, width: number, step: number) {
  const r = Math.min((width - 24) / (7 * Math.sqrt(3)), 23);
  for (let z = -3; z <= 3; z++) for (let x = -3; x <= 3; x++) {
    const distance = Math.max(Math.abs(x), Math.abs(z), Math.abs(x + z));
    if (distance > 3) continue;
    hex(svg, width / 2 + (x + z / 2) * r * Math.sqrt(3), 143 - z * r * 1.5, r,
      distance <= step ? 'reference' : 'neutral', String(distance));
  }
  label(svg, width / 2, 25, `距離${step}まで`, { align: 'middle', bold: true });
  box(svg, 12, 280, width - 24, 76, [`見えるセル ${[1, 7, 19, 37][step]}個`, '盤の端で範囲が欠けると減る'], 'reference');
}

function drawPixel(svg: SVGSVGElement, width: number, step: number) {
  const pitch = Math.min((width - 32) / 10, 29);
  const left = (width - pitch * 10) / 2;
  for (let z = 0; z < 4; z++) for (let x = 0; x < 10; x++) {
    const x0 = left + x * pitch, y0 = 75 + (3 - z) * pitch;
    shape(svg, [[x0, y0], [x0 + pitch, y0], [x0 + pitch, y0 + pitch], [x0, y0 + pitch]], x === 3 && z === 1 ? 'reference' : 'neutral', x === 3 && z === 1 ? 40 : 8);
  }
  const cx = left + 3.5 * pitch, cy = 75 + 2.5 * pitch;
  dot(svg, [cx, cy], 'heap');
  label(svg, width / 2, 29, '下から行0・1・2・3を表示', { align: 'middle', bold: true });
  label(svg, left + 3.5 * pitch, 75 + 4 * pitch + 19, '列3', { align: 'middle', size: 12 });
  box(svg, 12, 268, width - 24, 92, [['番号13 = 1×10+3', '10列の盤の列3・行1'], ['U = (3+0.5)÷10', 'U = 0.35'], ['V = (1+0.5)÷10', 'UV = (0.35, 0.15)'], ['一画素はR・G・B・A', 'R=255 ／ A=地形番号']][step]!, 'reference');
}

function drawBlend(svg: SVGSVGElement, width: number, step: number) {
  const points: Point[] = [[width / 2, 74], [width / 2 - 78, 209], [width / 2 + 78, 209]];
  shape(svg, points, 'neutral', 10);
  points.forEach((p, i) => {
    dot(svg, p, i === 0 ? 'reference' : 'neutral');
    label(svg, p[0], p[1] + (i === 0 ? -20 : 24), ['0.5 × 見える', '0.25 × 暗い', '0.25 × 暗い'][i]!, { align: 'middle', size: 12 });
  });
  dot(svg, [width / 2, 164], 'heap');
  box(svg, 12, 279, width - 24, 92, [['配分の合計は1', '0.5 + 0.25 + 0.25'], ['視界の配分は0.5', '0.5×1 + 0.25×0 + 0.25×0'], ['明るさの係数は0.625', '0.25 + 0.75×0.5'], ['全部見えると1', '全部暗いと0.25']][step]!, 'reference');
}

export default {
  title: '曲線の移動とセルの視界を追う',
  summary: '位置、時間、人数、画素の値を一段ずつ求めます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && props.kind in examples ? props.kind as Kind : 'curve';
    const notes = examples[kind];
    return mountPlayer(el, ctx, {
      title: { reservation: '見た目の位置と予約するセル', midpoint: 'セルの中心から辺の中点へ', curve: '二回の中間から曲線上の点へ', tangent: '曲線の進む方向へ駒を向ける', clock: '区間を越えた時間を持ち越す', overlap: '二人の視界を一人ずつ減らす', radius: '三歩先までの37セル', pixel: 'セル13を画像の中心へ写す', blend: '境目の配分で霧も混ぜる', visionTravel: '見た目の移動に視界を合わせる' }[kind],
      summary: notes.join(' '),
      steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 396, notes[step]!);
        if (kind === 'reservation' || kind === 'visionTravel') drawPath(svg, width, step, kind === 'visionTravel');
        else if (kind === 'clock') drawClock(svg, width, step);
        else if (kind === 'overlap') drawOverlap(svg, width, step);
        else if (kind === 'radius') drawRadius(svg, width, step);
        else if (kind === 'pixel') drawPixel(svg, width, step);
        else if (kind === 'blend') drawBlend(svg, width, step);
        else drawCurve(svg, width, step, kind);
      },
    });
  },
} satisfies VizModule;
