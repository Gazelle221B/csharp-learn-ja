import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = '水面のどこを変えるか';
const notes = [
  '板は平らなままです。板に描く格子を場所ごとに別の向きへ引くと、模様が曲がります。',
  '板は平らなままです。細長い模様を流れに合わせると、水が進む向きが一枚の絵からも読めます。',
  '板を横から見ます。板を組む点そのものが上下すると、水の輪郭に山と谷ができます。',
  '板を横から見ます。水面から底の物までが遠い場所ほど、物の色が水の色に近づきます。',
];
const summary = '模様の形、模様の向き、水面の高さ、底の見え方の四つを切り替えて比べます。';
const headings = ['01　模様の形', '02　模様の向き', '03　水面の高さ', '04　底の見え方'];

function line(svg: SVGSVGElement, d: string, stroke: string, fill = 'none') {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  path.setAttribute('stroke', stroke);
  path.setAttribute('stroke-width', '2');
  path.setAttribute('fill', fill);
  svg.append(path);
}

export default {
  title,
  summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary, steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 238, notes[step]!);
        const middle = width / 2;
        const span = Math.min(width - 44, 350);
        const left = middle - span / 2;
        const right = middle + span / 2;
        label(svg, middle, 19, headings[step]!, { align: 'middle', bold: true });

        if (step === 0 || step === 1) {
          box(svg, left, 45, span, 150, [], 'reference');
          if (step === 0) {
            for (let i = 1; i < 6; i++) {
              const x = left + span * i / 6;
              line(svg, `M ${x},45 C ${x + 21},92 ${x - 21},144 ${x},195`, palette.reference);
            }
            for (const y of [83, 120, 157]) {
              line(svg, `M ${left},${y} C ${middle - 24},${y - 25} ${middle + 24},${y + 25} ${right},${y}`, palette.reference);
            }
          } else {
            for (const y of [75, 119, 163]) {
              line(svg, `M ${left + 10},${y + 11} Q ${middle},${y - 20} ${right - 10},${y - 11}`, palette.reference);
              arrow(svg, middle - 20, y + 10, middle + 24, y + 3, 'accent');
            }
          }
          label(svg, middle, 217, '上から見る', { align: 'middle' });
          return;
        }

        if (step === 2) {
          line(svg, `M ${left},120 H ${right}`, palette.neutral);
          line(svg, `M ${left},120 C ${left + span * 0.12},69 ${left + span * 0.3},61 ${middle},120 S ${right - span * 0.12},171 ${right},120`, palette.reference);
          arrow(svg, left + span * 0.24, 117, left + span * 0.24, 85, 'accent');
          arrow(svg, left + span * 0.76, 123, left + span * 0.76, 156, 'accent');
        } else {
          line(svg, `M ${left},82 H ${right} V 184 H ${middle} V 137 H ${left} Z`, palette.reference,
            `color-mix(in srgb, ${palette.reference} 20%, transparent)`);
          arrow(svg, left + span * 0.25, 88, left + span * 0.25, 132, 'accent');
          arrow(svg, left + span * 0.75, 88, left + span * 0.75, 179, 'accent');
          label(svg, left + span * 0.25, 157, '浅い底', { align: 'middle' });
          label(svg, left + span * 0.75, 199, '深い底', { align: 'middle' });
        }
        label(svg, middle, 219, '横から見る', { align: 'middle' });
      },
    });
  },
} satisfies VizModule;
