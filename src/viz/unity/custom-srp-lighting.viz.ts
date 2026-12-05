import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const angles = [0, 60, 90, 120];
const diffuseNotes = angles.map(angle => {
  const dot = Math.cos(angle * Math.PI / 180);
  return `法線と光の向きが${angle}度離れています。内積は${Math.abs(dot) < 0.001 ? '0' : dot.toFixed(1)}。0より小さい値を0に直すと、明るさの割合は${Math.max(0, dot).toFixed(1)}です。`;
});
const examples = {
  diffuse: { title: '光と面の向きを数で比べる', notes: diffuseNotes },
  normal: {
    title: '同じ光を受ける二つの面',
    notes: [
      '横から見た二つの面です。各面から垂直に出る矢印が法線です。光へ向かう矢印は上向きで、両方の面に共通です。',
      '水平な面の法線は上向きです。光へ向かう向きと一致するので、内積は1です。',
      '60度傾いた面では、法線も60度傾きます。光へ向かう向きとの内積は0.5です。',
      'メッシュを拡大・回転した後の面に合うように法線も変換し、長さを1にそろえてから比べます。',
    ],
  },
  multiple: {
    title: '光ごとの明るさを足す',
    notes: [
      '白い面へ二つの平行光源を当てる例です。赤い光と緑の光は強さ1で、どちらも面の正面から当たります。',
      '赤い光だけを計算します。赤の色(1,0,0)に内積1を掛けると、届く光は(1,0,0)です。',
      '緑の光も計算します。緑の色(0,1,0)に内積1を掛けると、届く光は(0,1,0)です。',
      '二つを成分ごとに足します。届く光は(1,1,0)。白い非金属、滑らかさ0で反射まで計算すると、正面の画素は約(0.966667,0.966667,0)になります。',
    ],
  },
};

function line(svg: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, color: string, thickness = 3) {
  const node = document.createElementNS(svg.namespaceURI, 'line');
  for (const [name, value] of Object.entries({ x1, y1, x2, y2 })) node.setAttribute(name, String(value));
  node.setAttribute('stroke', color);
  node.setAttribute('stroke-width', String(thickness));
  svg.append(node);
}

export default {
  title: '面に届く平行光の明るさ',
  summary: '面の法線と光へ向かう矢印を並べ、内積による明るさと複数の光の和を確認します。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'diffuse';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 430, example.notes[step]!);
        const middle = width / 2, left = 18, span = width - 36;
        if (kind === 'diffuse') {
          const angle = angles[step]!, radians = angle * Math.PI / 180;
          const dot = Math.cos(radians), amount = Math.max(0, dot);
          const centerY = 214, length = Math.min(114, span * 0.46);
          label(svg, middle, 22, `法線との角度 ${angle}°`, { align: 'middle', bold: true });
          line(svg, left, centerY, width - left, centerY, palette.value, 6);
          arrow(svg, middle, centerY - 5, middle, centerY - length, 'value');
          label(svg, middle - 9, centerY - length - 22, '法線 N', { align: 'end', tone: 'value' });
          arrow(svg, middle, centerY - 5, middle + Math.sin(radians) * length, centerY - Math.cos(radians) * length, 'heap');
          label(svg, middle, 53, '橙の矢印は光へ向かう L', { align: 'middle', size: 12, tone: 'heap' });
          if (angle !== 0) {
            const radius = 34;
            const arc = document.createElementNS(svg.namespaceURI, 'path');
            arc.setAttribute('d', `M ${middle} ${centerY-radius} A ${radius} ${radius} 0 0 1 ${middle+Math.sin(radians)*radius} ${centerY-Math.cos(radians)*radius}`);
            arc.setAttribute('fill', 'none');
            arc.setAttribute('stroke', palette.neutral);
            svg.append(arc);
          }
          label(svg, middle, 264, `N・L = ${Math.abs(dot) < 0.001 ? '0' : dot.toFixed(1)}`, { align: 'middle', bold: true });
          box(svg, left, 293, span, 55, [`明るさの割合 ${amount.toFixed(1)}`], 'accent');
          const bar = document.createElementNS(svg.namespaceURI, 'rect');
          bar.setAttribute('x', String(left));
          bar.setAttribute('y', '366');
          bar.setAttribute('width', String(span * amount));
          bar.setAttribute('height', '24');
          bar.setAttribute('fill', palette.heap);
          svg.append(bar);
          line(svg, left, 391, width - left, 391, palette.neutral, 1);
          label(svg, left, 411, '0', { size: 12 });
          label(svg, width - left, 411, '1', { size: 12, align: 'end' });
          return;
        }
        if (kind === 'normal') {
          label(svg, middle, 22, '上から届く同じ光', { align: 'middle', bold: true });
          const centers = [left + span * 0.25, left + span * 0.75];
          for (let i = 0; i < 2; i++) {
            const x = centers[i]!, y = 205, angle = i * Math.PI / 3;
            const half = Math.min(span * 0.2, 64);
            line(svg, x - Math.cos(angle) * half, y - Math.sin(angle) * half, x + Math.cos(angle) * half, y + Math.sin(angle) * half, palette.value, 5);
            arrow(svg, x, y, x + Math.sin(angle) * 72, y - Math.cos(angle) * 72, 'value');
            arrow(svg, x - 14, 77, x - 14, 119, 'heap');
            label(svg, x, 258, i === 0 ? '水平な面' : '60°傾く面', { align: 'middle', size: 12 });
            label(svg, x, 293, i === 0 ? 'N・L = 1' : 'N・L = 0.5', { align: 'middle', bold: step === i + 1 });
          }
          box(svg, left, 340, span, 61, step === 3 ? ['変換後の法線も', '長さを1にそろえる'] : ['緑の矢印が面の法線', '面が傾くと法線も傾く'], 'value');
          return;
        }
        label(svg, middle, 22, '横から見た一つの面', { align: 'middle', bold: true });
        const y = 177;
        line(svg, left + 15, y, width - left - 15, y, palette.value, 6);
        arrow(svg, middle, y, middle, 79, 'value');
        arrow(svg, middle - span * 0.3, 103, middle - span * 0.3, y - 8, 'warning');
        arrow(svg, middle + span * 0.3, 103, middle + span * 0.3, y - 8, 'value');
        label(svg, left + span * 0.13, 76, '赤い光', { align: 'middle', size: 12 });
        label(svg, left + span * 0.87, 76, '緑の光', { align: 'middle', size: 12 });
        box(svg, left, 221, span, 53, [step >= 1 ? '赤 (1, 0, 0)' : '赤 (1, 0, 0) × 内積1'], step >= 1 ? 'warning' : 'neutral');
        box(svg, left, 288, span, 53, [step >= 2 ? '緑 (0, 1, 0)' : '緑 (0, 1, 0) × 内積1'], step >= 2 ? 'value' : 'neutral');
        label(svg, middle, 384, step === 3 ? '合計 (1, 1, 0)' : '各光の寄与を一つずつ求める', { align: 'middle', bold: true });
        label(svg, middle, 413, '材料の反射を掛ける前の値', { align: 'middle', size: 12 });
      },
    });
  },
} satisfies VizModule;
