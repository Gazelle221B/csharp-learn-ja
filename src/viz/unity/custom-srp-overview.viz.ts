import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = '一枚の絵を作る三つの仕事';
const notes = [
  '第1回では、カメラに入る物を選び、不透明な物、空、半透明な物の順に描きます。右端の物はカメラの範囲から外れています。',
  '第2回では、同じ形を何個も描くときの命令を比べます。完成例と同じ4行4列の16個は、形と材料などの条件がそろえば一つの描画命令へまとめられます。',
  '第3回では、面が光をどれだけ正面から受けるかを調べます。光へ向く面は明るく、光に背を向ける面は暗くなります。',
];

export default {
  title,
  summary: 'カメラの範囲に入る三つの物、4行4列の16個の物、光を受ける一つの物を順に見て、描画を組み立てる仕事を比べます。',
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary: notes.join(' '), steps: () => notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 330, notes[step]!);
        const left = 16, span = width - 32, middle = width / 2;
        label(svg, middle, 22, ['01　何を、どの順で描く？', '02　命令をどうまとめる？', '03　どの面を明るくする？'][step]!, { align: 'middle', bold: true });
        box(svg, left, 52, span, 190, [], 'neutral');
        if (step === 0) {
          box(svg, left + 12, 72, span * 0.66, 125, [], 'reference');
          label(svg, left + 20, 88, 'カメラに入る範囲', { size: 12, tone: 'reference' });
          box(svg, left + span * 0.16, 124, 44, 48, ['A'], 'value');
          box(svg, left + span * 0.44, 143, 38, 39, ['B'], 'reference');
          box(svg, left + span * 0.78, 124, 32, 48, ['C'], 'warning');
          label(svg, left + span * 0.84, 218, '範囲外', { align: 'middle', size: 12, tone: 'warning' });
          label(svg, middle, 271, '不透明 → 空 → 半透明', { align: 'middle', bold: true });
          label(svg, middle, 304, 'カメラごとに一枚ずつ作る', { align: 'middle' });
        } else if (step === 1) {
          for (let i = 0; i < 16; i++) {
            box(svg, left + span * (i % 4) / 4 + 8, 70 + Math.floor(i / 4) * 30, span / 4 - 16, 25, [String(i + 1)], 'value');
          }
          label(svg, middle, 209, '位置だけを16個分渡す', { align: 'middle', bold: true });
          arrow(svg, middle, 246, middle, 269, 'accent');
          box(svg, left, 277, span, 40, ['16個を描く命令 × 1'], 'accent');
        } else {
          const cx = middle, cy = 157, size = Math.min(span * 0.21, 58);
          arrow(svg, cx + 65, 76, cx + 24, 117, 'heap');
          label(svg, cx + 54, 60, '光', { align: 'middle', tone: 'heap' });
          const path = document.createElementNS(svg.namespaceURI, 'path');
          path.setAttribute('d', `M ${cx} ${cy-size} L ${cx+size} ${cy-size/2} L ${cx+size} ${cy+size/2} L ${cx} ${cy+size} L ${cx-size} ${cy+size/2} L ${cx-size} ${cy-size/2} Z M ${cx-size} ${cy-size/2} L ${cx} ${cy} L ${cx+size} ${cy-size/2} M ${cx} ${cy} V ${cy+size}`);
          path.setAttribute('fill', `color-mix(in srgb, ${palette.value} 14%, var(--viz-surface))`);
          path.setAttribute('stroke', palette.value);
          path.setAttribute('stroke-width', '2');
          svg.append(path);
          label(svg, middle, 271, '面の向き × 光の向き', { align: 'middle', bold: true });
          label(svg, middle, 304, '正面ほど明るい', { align: 'middle' });
        }
      },
    });
  },
} satisfies VizModule;
