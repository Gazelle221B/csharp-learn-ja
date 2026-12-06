import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const inner = 10 * 0.866025404;
const solid = 0.8;
const strength = 4;
const examples = {
  noise: {
    title: '位置から三つのずれを読む',
    notes: [
      '位置X=100、Z=50に0.003を掛けると、画像の横0.30、縦0.15を読みます。画像一枚は約333.333の長さを覆います。',
      '計算を確かめるため、読み取ったR=0.75、G=0.75、B=0.25を与えます。色の値を0〜1の数の入れ物として使う例です。',
      '横と奥行きは (値×2−1)×4 だけ動かします。R=0.75ならXへ+2、B=0.25ならZへ−2です。',
      '高さはセルの中心で一度決めます。番号1なら3に、Gのずれ0.75を足してY=3.75です。同じセルの中心部分はこの高さにそろいます。',
    ],
  },
  subdivision: {
    title: '一辺を三つに分けて曲げる',
    notes: [
      '第4回では一色の範囲を0.8倍にします。東の辺はX=6.928、Zは4から−4です。図は真上から見ています。',
      '辺の1/3と2/3に二点を足します。Zは4、1.333、−1.333、−4の順です。中心と結ぶと三角形が三枚になります。',
      '向こう岸にも同じ四点を置きます。対応する区間を結ぶと四角形三枚で橋を渡せます。踊り場の各区間も同じ分け方です。',
      '六つの辺すべてを三分割すると、一色の部分は6×3=18枚の三角形です。各点をその位置のノイズで動かすため、辺の途中も曲がります。',
    ],
  },
  junction: {
    title: '動かした崖の両端から境界点を決める',
    notes: [
      '数値例としてA=(0,0)、C=(6,6)を使います。番号の差は2なので、境界点は崖の半分です。奥行きZは0にそろえています。',
      'Xを動かす試験用の値をAで0.5、Cで0.75とします。Aは動かず、Cは右へ2進み、実際の崖はAとC′=(8,6)を結びます。',
      '先に半分の点(3,3)を作り、その点の試験値0.5で動かすと、Xは3のままです。実際の崖が通るX=4まで届かず、隙間ができます。',
      '完成版は動かしたAとC′の間を半分にし、D=(4,3)を求めます。このDを再び動かさず、段の三角形から共通して使います。',
    ],
  },
};

function polygon(svg: SVGSVGElement, points: number[][], tone: Tone, opacity = 0.18) {
  const node = document.createElementNS(svg.namespaceURI, 'polygon');
  node.setAttribute('points', points.map(point => point.join(',')).join(' '));
  node.setAttribute('fill', `color-mix(in srgb, ${palette[tone]} ${opacity * 100}%, var(--viz-surface))`);
  node.setAttribute('stroke', palette[tone]); node.setAttribute('stroke-width', '1.5');
  svg.append(node);
}

function dot(svg: SVGSVGElement, x: number, y: number, tone: Tone = 'value', radius = 4) {
  const node = document.createElementNS(svg.namespaceURI, 'circle');
  node.setAttribute('cx', String(x)); node.setAttribute('cy', String(y));
  node.setAttribute('r', String(radius)); node.setAttribute('fill', palette[tone]);
  svg.append(node);
}

export default {
  title: '位置を少し動かして自然な輪郭へ',
  summary: '0.003倍の読み位置、強さ4の横ずれ、一辺の三分割、動かした崖の両端から作る境界点を追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'noise';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 440, example.notes[step]!);
        const middle = width / 2;
        if (kind === 'noise') {
          if (step === 0) {
            const side = Math.min(width - 80, 220), left = middle - side / 2, top = 72;
            for (let row = 0; row < 5; row++) {
              for (let column = 0; column < 5; column++) {
                const x = left + column * side / 5, y = top + row * side / 5;
                polygon(svg, [[x, y], [x + side / 5, y], [x + side / 5, y + side / 5], [x, y + side / 5]], 'neutral', 0.05);
              }
            }
            dot(svg, left + 0.3 * side, top + 0.15 * side, 'value', 6);
            label(svg, middle, 25, '(X,Z)=(100,50)', { align: 'middle', bold: true });
            label(svg, left, top - 15, '0', { size: 12 });
            label(svg, left + side, top - 15, '横1', { align: 'end', size: 12 });
            label(svg, left + side, top + side + 18, '縦1', { align: 'end', size: 12 });
            box(svg, 12, 345, width - 24, 76, ['100×0.003 = 0.30', '50×0.003 = 0.15'], 'value');
          } else if (step === 1) {
            for (const [index, channel, value, tone] of [[0, 'R → X', 0.75, 'value'], [1, 'G → 高さ', 0.75, 'heap'], [2, 'B → Z', 0.25, 'reference']] as const) {
              const top = 73 + index * 82;
              label(svg, 20, top, `${channel}　${value}`, { bold: true, size: 13 });
              const left = 20, right = width - 20;
              polygon(svg, [[left, top + 18], [right, top + 18], [right, top + 39], [left, top + 39]], 'neutral', 0.04);
              polygon(svg, [[left, top + 18], [left + (right - left) * value, top + 18], [left + (right - left) * value, top + 39], [left, top + 39]], tone, 0.45);
            }
            box(svg, 12, 345, width - 24, 76, ['計算用に決めた試験値', '画像の色を数として使う'], 'value');
          } else if (step === 2) {
            const scale = Math.min((width - 70) / 6, 42);
            const originX = middle - scale, originY = 140;
            arrow(svg, 22, 235, width - 18, 235);
            arrow(svg, middle, 289, middle, 55);
            label(svg, width - 20, 255, 'X', { align: 'end', bold: true });
            label(svg, middle + 12, 60, 'Z', { bold: true });
            dot(svg, originX, originY, 'neutral', 5);
            const dx = (0.75 * 2 - 1) * strength, dz = (0.25 * 2 - 1) * strength;
            const targetX = originX + dx * scale, targetY = originY - dz * scale;
            arrow(svg, originX, originY, targetX, originY, 'value');
            arrow(svg, targetX, originY, targetX, targetY, 'reference');
            dot(svg, targetX, targetY, 'value', 6);
            label(svg, originX, originY - 21, '(100,50)', { align: 'middle', size: 12 });
            label(svg, targetX, targetY + 22, '(102,48)', { align: 'middle', size: 12 });
            box(svg, 12, 345, width - 24, 76, ['Xへ (0.75×2−1)×4 = +2', 'Zへ (0.25×2−1)×4 = −2'], 'value');
          } else {
            const left = 25, right = width - 25, top = 155;
            polygon(svg, [[left, top], [middle, top - 38], [right, top], [middle, top + 38]], 'value', 0.3);
            arrow(svg, middle, 284, middle, 213, 'heap');
            label(svg, middle, 64, 'セルの中心部分は一つの高さ', { align: 'middle', size: 12, bold: true });
            label(svg, middle, top, 'Y = 3.75', { align: 'middle', bold: true });
            label(svg, middle, 309, '番号1 × 3 = 3', { align: 'middle', size: 13 });
            box(svg, 12, 345, width - 24, 76, ['(0.75×2−1)×1.5 = +0.75', '高さ 3 + 0.75 = 3.75'], 'heap');
          }
          return;
        }
        if (kind === 'subdivision') {
          const span = step === 2 ? inner * 2 : inner * solid * 2;
          const scale = Math.min((width - (step < 2 ? 76 : 48)) / span, 13.2);
          const cx = step === 3 ? middle : 22 + inner * solid * scale, cy = 175;
          const project = (x: number, z: number) => [cx + x * scale, cy - z * scale];
          const corners = [[0, 8], [inner * solid, 4], [inner * solid, -4], [0, -8], [-inner * solid, -4], [-inner * solid, 4]];
          polygon(svg, corners.map(([x, z]) => project(x!, z!)), 'neutral', 0.05);
          const positions = Array.from({ length: 4 }, (_, index) => [inner * solid, 4 - index * 8 / 3]);
          if (step > 0) {
            const directions = step === 3 ? 6 : 0;
            for (let direction = 0; direction < directions; direction++) {
              const a = corners[direction]!, b = corners[(direction + 1) % 6]!;
              for (let index = 0; index < 3; index++) {
                const start = [a[0]! + (b[0]! - a[0]!) * index / 3, a[1]! + (b[1]! - a[1]!) * index / 3];
                const end = [a[0]! + (b[0]! - a[0]!) * (index + 1) / 3, a[1]! + (b[1]! - a[1]!) * (index + 1) / 3];
                if (step === 3 || direction === 0) polygon(svg, [project(0, 0), project(...start as [number, number]), project(...end as [number, number])], 'value', 0.15 + index * 0.06);
              }
            }
            if (step < 3) {
              // 東の辺は角1から角2へ進む。
              for (let index = 0; index < 3; index++) polygon(svg, [project(0, 0), project(...positions[index] as [number, number]), project(...positions[index + 1] as [number, number])], 'value', 0.2);
            }
          }
          if (step === 2) {
            const bridge = inner * 2 * (1 - solid);
            for (let index = 0; index < 3; index++) {
              const a = positions[index]!, b = positions[index + 1]!;
              polygon(svg, [project(a[0]!, a[1]!), project(b[0]!, b[1]!), project(b[0]! + bridge, b[1]!), project(a[0]! + bridge, a[1]!)], 'reference', 0.25);
            }
          }
          dot(svg, cx, cy);
          positions.forEach(([x, z], index) => {
            if (step === 0 && index !== 0 && index !== 3) return;
            const [px, py] = project(x!, z!);
            dot(svg, px!, py!, 'reference');
            if (step < 2) label(svg, px! + 8, py!, z!.toFixed(3).replace('.000', ''), { size: 12 });
          });
          label(svg, middle, 25, 'XZ平面 / 東の辺を拡大', { align: 'middle', size: 13, bold: true });
          box(svg, 12, 345, width - 24, 76, [['X=8.660254×0.8 = 6.928203', '両端のZ = +4 と −4'], ['Z 4 / 1.333 / −1.333 / −4', '一辺の内側に三角形3枚'], ['四つの点を向こう岸と組にする', '橋は四角形3枚 / 三角形6枚'], ['中心部分は6辺×3枚 = 18枚', '辺の途中も別々にずれる']][step]!, 'value');
          return;
        }

        const left = 34, right = width - 30;
        const x = (value: number) => left + value / 8 * (right - left);
        const y = (value: number) => 285 - value * 32;
        arrow(svg, left - 10, 300, right + 8, 300);
        arrow(svg, left - 16, 292, left - 16, 58);
        label(svg, left - 16, 39, 'Y', { align: 'middle', bold: true });
        label(svg, right, 320, 'X', { align: 'end', bold: true });
        polygon(svg, [[x(0), y(0)], [x(6), y(6)], [x(6), y(0)]], 'neutral', 0.05);
        const endX = step === 0 ? 6 : 6 + (0.75 * 2 - 1) * strength;
        arrow(svg, x(0), y(0), x(endX), y(6), 'reference');
        dot(svg, x(0), y(0)); dot(svg, x(endX), y(6), 'reference');
        label(svg, x(0) + 5, y(0) - 17, 'A (0,0)', { size: 12 });
        label(svg, right, y(6) - 20, step === 0 ? 'C (6,6)' : 'C′ (8,6)', { align: 'end', size: 12, bold: true });
        if (step === 1) arrow(svg, x(6), y(6), x(8), y(6), 'value');
        if (step >= 2) {
          dot(svg, x(3), y(3), 'heap', 5);
          label(svg, x(3) - 7, y(3) - 23, '(3,3)', { align: 'end', tone: 'heap', size: 12 });
          if (step === 2) arrow(svg, x(3), y(3), x(4), y(3), 'heap');
        }
        if (step === 3) {
          dot(svg, x(4), y(3), 'value', 6);
          label(svg, x(4) + 8, y(3) + 21, 'D (4,3)', { size: 12, bold: true });
          polygon(svg, [[x(0), y(0)], [x(1), y(1)], [x(4), y(3)]], 'value', 0.3);
          polygon(svg, [[x(1), y(1)], [x(2), y(1)], [x(4), y(3)]], 'value', 0.2);
        }
        label(svg, middle, 20, '試験値で比べる / Z=0', { align: 'middle', size: 13, bold: true });
        box(svg, 12, 345, width - 24, 76, [['番号差2 → b=1/2', 'もとの崖の半分は (3,3)'], ['Aの試験値0.5 / Cの試験値0.75', 'Xのずれ 0 / +2'], ['(3,3)の試験値0.5 → ずれ0', '実際の崖との横の隙間は1'], ['D = (A+C′)×0.5 = (4,3)', 'Dはこの位置のまま面に渡す']][step]!, 'value');
      },
    });
  },
} satisfies VizModule;
