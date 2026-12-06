import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { palette } from '../_lib/palette';
import { arrow, box, canvas, label } from '../_lib/svg';

const distances = [1, 2, 4];
const range = 4;
const attenuation = (d: number) => {
  const ratio = d ** 2 / range ** 2;
  return Math.max(0, 1 - ratio ** 2) ** 2 / Math.max(d ** 2, .00001);
};
const pointNotes = distances.map((d) =>
  `距離${d}では、範囲の端で消す分も掛けて光の強さは約${attenuation(d).toFixed(3)}です。矢印はこの点から見た光の向きです。`);

const inner = 20 * Math.PI / 180;
const outer = 40 * Math.PI / 180;
const middle = Math.acos((Math.cos(inner) + Math.cos(outer)) / 2);
const angles = [0, middle, outer];
const spotNotes = [
  '中央は内側の角度20度以内です。角度による係数は1です。',
  '内外二つの境目のコサインの中間で、端までの重みを0.5とします。二乗した係数は0.25です。',
  '中心から外側の端まで40度です。距離は他の地点と同じでも、角度による係数が0になります。',
];

function path(svg: SVGSVGElement, data: string, tone: 'neutral' | 'reference') {
  const line = document.createElementNS(svg.namespaceURI, 'path');
  line.setAttribute('d', data);
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', palette[tone]);
  line.setAttribute('stroke-width', '1.5');
  if (tone === 'neutral') line.setAttribute('stroke-dasharray', '5 4');
  svg.append(line);
}

export default {
  title: '電球と懐中電灯の光が届く範囲',
  summary: '点光源からの距離と、スポットライトの中心からの角度を別々に比べます。',
  mount(el, ctx, props = {}) {
    const spot = props.kind === 'spot';
    const notes = spot ? spotNotes : pointNotes;
    return mountPlayer(el, ctx, {
      title: spot ? '円すいの中心から外れる' : '点光源から離れる',
      summary: notes.join(' '),
      steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 310, notes[step]!);
        if (!spot) {
          const x = 28;
          const span = width - x - 23;
          const y = 141;
          box(svg, x - 18, y - 18, 36, 36, [], 'heap');
          label(svg, x, y, '光', { align: 'middle' });
          path(svg, `M ${x + 20} ${y} H ${x + span}`, 'neutral');
          const active = distances[step]!;
          for (const d of distances) {
            const at = x + span * d / range;
            box(svg, at - 9, y - 9, 18, 18, [], d === active ? 'accent' : 'neutral');
            label(svg, at, y + 29, String(d), { align: 'middle' });
          }
          const activeX = x + span * active / range;
          arrow(svg, activeX, y - 30, x + 18, y - 30, 'accent');
          label(svg, x + span / 2, y + 61, '光源からの距離', { align: 'middle' });
          box(svg, 10, 238, width - 20, 57, [`距離 ${active}、Range 4`,
            `光の強さ 約 ${attenuation(active).toFixed(3)}`], 'value');
          return;
        }

        const x = width / 2;
        const y = 48;
        const radius = Math.min(160, (width - 35) / (2 * Math.sin(outer)));
        const ray = (angle: number, length = radius): [number, number] => [
          x + Math.sin(angle) * length, y + Math.cos(angle) * length,
        ];
        for (const angle of [-outer, -inner, inner, outer]) {
          const [endX, endY] = ray(angle);
          path(svg, `M ${x} ${y} L ${endX} ${endY}`, Math.abs(angle) === outer ? 'reference' : 'neutral');
        }
        const [startX, startY] = ray(-outer);
        const [endX, endY] = ray(outer);
        path(svg, `M ${startX} ${startY} A ${radius} ${radius} 0 0 0 ${endX} ${endY}`, 'neutral');
        label(svg, x, y - 21, '光源', { align: 'middle' });
        label(svg, ...ray(-outer, radius * .83), '40°', { align: 'end', tone: 'reference' });
        label(svg, ...ray(-inner, radius * .46), '20°', { align: 'end' });
        const [activeX, activeY] = ray(angles[step]!);
        box(svg, activeX - 7, activeY - 7, 14, 14, [], 'accent');
        arrow(svg, x, y, activeX, activeY, 'accent');
        box(svg, 10, 238, width - 20, 57, [
          ['真ん中', '内側と外側の間', '外側の端'][step]!,
          `角度による係数 ${[1, .25, 0][step]}`,
        ], 'value');
      },
    });
  },
} satisfies VizModule;
