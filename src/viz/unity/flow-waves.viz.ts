import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { canvas, label, arrow, box } from '../_lib/svg';
import { palette, type Tone } from '../_lib/palette';

const k = 2 * Math.PI / 10;
const speed = Math.sqrt(9.8 / k);
const amplitude = 0.5 / k;
const period = 10 / speed;

function polyline(svg: SVGSVGElement, points: number[][], tone: Tone) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  line.setAttribute('points', points.map(p => p.join(',')).join(' '));
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', palette[tone]);
  line.setAttribute('stroke-width', '2');
  svg.append(line);
}

function dot(svg: SVGSVGElement, x: number, y: number, tone: Tone) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  node.setAttribute('cx', String(x));
  node.setAttribute('cy', String(y));
  node.setAttribute('r', '5');
  node.setAttribute('fill', palette[tone]);
  svg.append(node);
}

export default {
  title: '波の点と傾きを数で追う',
  summary: '波長10、険しさ0.5の点の円運動、二方向への移動、三波の足し算、格子の粗さを比べます。',
  mount(el, ctx, props = {}) {
    const kind = String(props.kind ?? 'orbit');
    const notes = kind === 'resolution'
      ? ['幅10を2分割すると、山と谷を取り逃します。線で結んでも丸い波になりません。',
        '4分割では高さの違いを拾えますが、山が角張ります。',
        '8分割すると、山と谷の間にも点が増えます。',
        '20分割では、点を結んだ形が滑らかな波に近づきます。',
        '完成版は幅20を100分割します。間隔0.2に対して最短波長は10です。']
      : kind === 'sum'
        ? ['元の点は(0, 0, 0)、時刻は0秒です。三つの波を同じ元の点で計算します。',
          '波AはXへ0.796、波BはZへ0.796動かします。',
          '波Cの険しさは0.15です。斜めへ進む移動量をXとZへ0.169ずつ配ります。',
          '三つを足すと、XもZも0.965です。元の点へ一度だけ足します。',
          '険しさの合計は0.5 + 0.25 + 0.15 = 0.9。1未満なので、点の並びが折り返すのを避けられます。']
        : kind === 'direction'
          ? ['向き(1, 1)を、長さ1の(0.707, 0.707)へそろえます。',
            '波長10、険しさ0.5なら、円の半径は0.796です。',
            '時刻0秒の横の移動0.796へ、向きのX成分0.707を掛けます。',
            'Zにも0.707を掛けるので、XとZはそれぞれ0.563動きます。',
            'XとZの移動を合わせた長さは0.796。斜めにしたことで波が高くなりません。']
          : kind === 'slope'
            ? ['元のXが0なら、時刻0秒の位相は0。接線は(1, 0.5)です。',
              '元のXが1.25なら位相はπ/4。接線は(0.646, 0.354)です。',
              '元のXが2.5なら位相はπ/2。接線は(0.5, 0)で、山の頂上は水平です。',
              '元のXが3.75なら位相は3π/4。接線は(0.646, -0.354)です。',
              '元のXが5なら位相はπ。接線は(1, -0.5)です。面の上向きを接線と直角に取ります。']
            : [0, 1, 2, 3, 4].map(i => {
              const phase = -i * Math.PI / 2;
              return `${(period * i / 4).toFixed(3)}秒後。元の点から横へ${(amplitude * Math.cos(phase)).toFixed(3)}、上へ${(amplitude * Math.sin(phase)).toFixed(3)}動きます。山は右へ進み、同じ点は一周して戻ります。`;
            });
    return mountPlayer(el, ctx, {
      title: kind === 'sum' ? '三波の移動量を足す' : kind === 'direction' ? '斜めの移動を二方向へ配る'
        : kind === 'resolution' ? '同じ波を異なる点の数で結ぶ' : kind === 'slope' ? '傾きから面の上向きを決める' : '山の移動と点の円運動を分けて見る',
      summary: notes.join(' '),
      steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 430, notes[step]!);
        const left = 22, usable = width - 44;
        if (kind === 'sum' || kind === 'direction') {
          const center = width / 2, originY = 253, unit = Math.min(usable / 2.8, 145);
          arrow(svg, center - unit, originY, center + unit, originY, 'neutral');
          arrow(svg, center, originY + 30, center, originY - unit * 1.3, 'neutral');
          label(svg, center + unit - 10, originY + 22, 'X');
          label(svg, center + 14, originY - unit * 1.3, 'Z');
          dot(svg, center, originY, 'neutral');
          const value = kind === 'sum' ? step < 2 ? 0.7957747 : 0.964584 : 0.5626977;
          arrow(svg, center, originY, center + value * unit, originY - value * unit, 'accent');
          dot(svg, center + value * unit, originY - value * unit, 'accent');
          label(svg, center, 28, '上から見たX・Z平面', { align: 'middle', bold: true });
          box(svg, left, 325, usable, 77, kind === 'sum'
            ? ['A (0.796, 0) + B (0, 0.796)', 'C (0.169, 0.169)', '合計 (0.965, 0.965)']
            : ['横の移動量 0.796', '向き (0.707, 0.707)', 'X = Z = 0.563'], 'accent');
          return;
        }
        const count = kind === 'resolution' ? [2, 4, 8, 20, 50][step]! : 100;
        const time = kind === 'orbit' ? period * step / 4 : 0;
        const yScale = 60, baseline = 140;
        const points = Array.from({ length: count + 1 }, (_, i) => {
          const x = 10 * i / count;
          const f = k * (x - speed * time);
          return [left + (x + (kind === 'resolution' ? 0 : amplitude * Math.cos(f))) / 12 * usable,
            baseline - amplitude * Math.sin(f) * yScale];
        });
        polyline(svg, [[left, baseline], [width - left, baseline]], 'neutral');
        polyline(svg, points, 'accent');
        if (kind === 'resolution') {
          points.forEach(p => dot(svg, p[0]!, p[1]!, 'value'));
          label(svg, width / 2, 30, `${count}分割、点の間隔 ${(10 / count).toFixed(2)}`, { align: 'middle', bold: true });
          box(svg, left, 270, usable, 112, ['波長10の山と谷', '頂点の数を増やすと', '斜面の途中にも高さが付く'], 'value');
        } else if (kind === 'slope') {
          const f = step * Math.PI / 4, x = step * 1.25;
          const px = left + (x + amplitude * Math.cos(f)) / 12 * usable;
          const py = baseline - amplitude * Math.sin(f) * yScale;
          const tx = 1 - 0.5 * Math.sin(f), ty = 0.5 * Math.cos(f);
          arrow(svg, px, py, px + tx * 65, py - ty * 65, 'value');
          arrow(svg, px, py, px - ty * 65, py - tx * 65, 'reference');
          dot(svg, px, py, 'accent');
          label(svg, width / 2, 30, `元のX = ${x.toFixed(2)}`, { align: 'middle', bold: true });
          box(svg, left, 270, usable, 112,
            [`接線 (${tx.toFixed(3)}, ${ty.toFixed(3)})`, '上向きは接線と直角', '最後に長さを1へそろえる'], 'value');
        } else {
          label(svg, width / 2, 30, `時刻 ${time.toFixed(3)} 秒`, { align: 'middle', bold: true });
          const cx = width / 2, cy = 300, radius = 58;
          polyline(svg, Array.from({ length: 65 }, (_, i) => [cx + Math.cos(i * Math.PI / 32) * radius,
            cy - Math.sin(i * Math.PI / 32) * radius]), 'neutral');
          const phase = -step * Math.PI / 2;
          const px = cx + Math.cos(phase) * radius, py = cy - Math.sin(phase) * radius;
          arrow(svg, cx, cy, px, py, 'accent');
          dot(svg, px, py, 'accent');
          label(svg, cx, 215, '同じ一点の動き', { align: 'middle', bold: true });
          label(svg, cx, 398, `半径 ${amplitude.toFixed(3)}`, { align: 'middle' });
        }
      },
    });
  },
} satisfies VizModule;
