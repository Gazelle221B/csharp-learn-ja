import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { palette, type Tone } from '../_lib/palette';

const gravity = 9.81;
const height = 1;
const range = 3.5 + 0.25001;
const distance = 3;
const speedSquared = gravity * (Math.hypot(range, height) - height);
const discriminant = speedSquared ** 2 - gravity * (gravity * distance ** 2 - 2 * height * speedSquared);
const launchAngle = Math.atan((speedSquared + Math.sqrt(discriminant)) / (gravity * distance));
const horizontalSpeed = Math.sqrt(speedSquared) * Math.cos(launchAngle);
const verticalSpeed = Math.sqrt(speedSquared) * Math.sin(launchAngle);
const duration = distance / horizontalSpeed;
const times = [0, 0.25, 0.5, 0.75, 1, duration];
const altitude = (time: number) => Math.max(0, height + verticalSpeed * time - gravity * time ** 2 / 2);
const angleInDegrees = (launchAngle * 180 / Math.PI).toFixed(2);
const flightNotes = times.map((time, step) => step === 0
  ? `砲口の高さは1。射程3.5で決めた速さは毎秒${Math.sqrt(speedSquared).toFixed(2)}。距離3なら、山なりに飛ぶ角度は${angleInDegrees}度です。`
  : step === times.length - 1
    ? `${duration.toFixed(3)}秒で狙った床へ着きます。横に3、高さ0で爆発が発生します。`
    : `${time}秒後、横に${(horizontalSpeed * time).toFixed(3)}進み、高さは${altitude(time).toFixed(3)}です。`);

function path(svg: SVGSVGElement, points: number[][], tone: Tone, dashed = false) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  line.setAttribute('points', points.map(([x, y]) => `${x},${y}`).join(' '));
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', palette[tone]);
  line.setAttribute('stroke-width', '2');
  if (dashed) line.setAttribute('stroke-dasharray', '5 5');
  svg.append(line);
}

function circle(svg: SVGSVGElement, x: number, y: number, r: number, tone: Tone, filled = false) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  for (const [key, value] of Object.entries({
    cx: x, cy: y, r, stroke: palette[tone], 'stroke-width': 2, fill: filled ? palette[tone] : 'none',
  })) node.setAttribute(key, String(value));
  svg.append(node);
}

function renderFlight(stage: HTMLElement, step: number, width: number) {
  const unit = Math.min((width - 72) / distance, 120);
  const floor = 54 + 2.2 * unit;
  const start = (width - distance * unit) / 2;
  const svg = canvas(stage, width, floor + 114, flightNotes[step]!);
  const point = (time: number) => [start + horizontalSpeed * time * unit, floor - altitude(time) * unit];
  const time = times[step]!;
  path(svg, [[start - 12, floor], [start + distance * unit + 12, floor]], 'neutral');
  path(svg, [[start, floor], [start, floor - unit]], 'neutral', true);
  path(svg, Array.from({ length: 41 }, (_, i) => point(duration * i / 40)), 'reference', true);
  path(svg, Array.from({ length: 41 }, (_, i) => point(time * i / 40)), 'accent');
  const [x, y] = point(time) as [number, number];
  path(svg, [[x, y], [x, floor]], 'accent', true);
  circle(svg, start + distance * unit, floor, 5, 'reference');
  circle(svg, x, y, 7, 'accent', true);
  label(svg, start, floor + 19, '砲の下', { align: 'middle' });
  label(svg, start + distance * unit, floor + 19, '狙った床', { align: 'middle' });
  label(svg, width / 2, 23, `角度 ${angleInDegrees}°`, { align: 'middle', bold: true });
  label(svg, width / 2, floor + 48, `発射から ${time.toFixed(3)} 秒`, { align: 'middle', bold: true });
  label(svg, width / 2, floor + 81,
    `横 ${(time * horizontalSpeed).toFixed(3)} ／ 高さ ${altitude(time).toFixed(3)}`, { align: 'middle' });
}

const blastNotes = [
  '上から見た爆発の円です。中心から1.5離れた所に境界があります。二体の敵はどちらも半径0.125です。',
  '敵Aの中心は1.60。体の手前は1.475なので、爆発に触れます。体力は100から85へ減ります。',
  '敵Bの中心は1.65。手前も1.525なので、爆発に届きません。体力は100のままです。',
  '表示の球が残っている間は、敵Aが同じ所にいても体力をもう一度引きません。',
];

function renderBlast(stage: HTMLElement, step: number, width: number) {
  const radius = Math.min((width - 30) / 2.35, 190);
  const x = width / 2;
  const y = radius + 66;
  const unit = radius / 1.5;
  const enemyRadius = unit * 0.125;
  const svg = canvas(stage, width, y + radius + 93, blastNotes[step]!);
  circle(svg, x, y, radius, 'accent');
  const ax = x - unit * 1.60;
  const bx = x + unit * 1.65;
  arrow(svg, x, y, x + radius, y, 'accent');
  circle(svg, ax, y, enemyRadius, 'value', step === 1);
  circle(svg, bx, y, enemyRadius, 'warning', step === 2);
  label(svg, ax + 8, y - 29, '敵A', { align: 'middle', bold: true });
  label(svg, bx - 8, y - 29, '敵B', { align: 'middle', bold: true });
  circle(svg, x, y, 4, 'accent', true);
  label(svg, x + radius / 2, y + 24, '半径 1.5', { align: 'middle' });
  label(svg, x, 23, '床を上から見る', { align: 'middle', bold: true });
  const boxWidth = (width - 30) / 2;
  box(svg, 10, y + radius + 17, boxWidth, 57, ['A 中心 1.60', `体力 ${step === 0 ? 100 : 85}`], 'value');
  box(svg, 20 + boxWidth, y + radius + 17, boxWidth, 57, ['B 中心 1.65', '体力 100'], 'warning');
}

export default {
  title: '砲弾の飛び方と爆発の境目',
  summary: '発射角から砲弾の位置を求め、着いた場所の近くにいる敵への当たりを調べます。',
  mount(el, ctx, props = {}) {
    const blast = props.kind === 'blast';
    const notes = blast ? blastNotes : flightNotes;
    return mountPlayer(el, ctx, {
      title: blast ? '爆発に触れる敵を調べる' : '時刻ごとに砲弾の位置を追う',
      summary: notes.join(' '),
      steps: () => notes,
      render: blast ? renderBlast : renderFlight,
    });
  },
} satisfies VizModule;
