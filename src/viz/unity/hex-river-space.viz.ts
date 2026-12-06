import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const inner = 10 * 0.866025404;
const edgeX = inner * 0.8;
const bridge = inner * 2 * 0.2;
const examples = {
  edges: {
    title: '東の辺の五点を向こう岸へ渡す',
    notes: [
      '真上から東の辺を見ます。半径10、一色の範囲0.8なので、東の辺のXは6.928203、両端のZは4と−4です。ノイズを加える前の位置を示します。',
      '両端の間を四等分します。V1からV5のZは4、2、0、−2、−4です。中央V3を下げると川底を作れます。',
      '東のセルの中心はX=17.320508です。その西の辺はX=10.392305なので、間の長さは3.464102です。同じZの点を結びます。',
      '五点の間に四枚の四角形を作ります。中央二つの区間が川の通り道で、その両側が岸になります。高さも対応する点どうしで受け渡します。',
    ],
  },
  channel: {
    title: '地表、川底、水面を別の高さに置く',
    notes: [
      '高さの番号2のセルを横から見ます。高さ一段は3です。計算例のノイズGを0.5にすると高さのずれは0で、地表Yは2×3=6です。',
      '川底には番号から1.75を引いてから3を掛けます。(2−1.75)×3=0.75です。地表を曲げるノイズの高さとは分けて計算します。',
      '水面には番号から0.5を引いてから3を掛けます。(2−0.5)×3=4.5です。川底より3.75上、地表より1.5下に置けます。',
      '辺のV2とV4を岸の内側に使い、V3だけ川底へ下げます。水面は別のメッシュで上に置くため、川底と水面に別の三角形を作ります。',
    ],
  },
  uv: {
    title: '川を下る向きへUVの数字を進める',
    notes: [
      '真上から川の一本の帯を見ます。Uは川幅の方向で0から1、Vは川を進む方向です。中心、中間、辺、隣の辺の順に追います。',
      '流れが外へ向かうと、Vは0.4、0.6、0.8、1.0と増えます。中心から辺までの二枚と、セル間の一枚を同じ数字でつなぎます。',
      '同じ辺を隣のセルから見ると川が入ってきます。Uを1から0へ反転し、Vも逆へ進めて、模様の流れをつなぎます。',
      '逆向きの内部の帯は0.4、0.2、0と進みます。接続は引数V=0.8から0.8−V=0、0.6−V=−0.2を求めるので、同じ辺で0を共有できます。',
    ],
  },
};

function polygon(svg: SVGSVGElement, points: number[][], tone: Tone, opacity = 0.2) {
  const node = document.createElementNS(svg.namespaceURI, 'polygon');
  node.setAttribute('points', points.map(point => point.join(',')).join(' '));
  node.setAttribute('fill', `color-mix(in srgb, ${palette[tone]} ${opacity * 100}%, var(--viz-surface))`);
  node.setAttribute('stroke', palette[tone]);
  node.setAttribute('stroke-width', '1.5');
  svg.append(node);
}

function dot(svg: SVGSVGElement, x: number, y: number, tone: Tone) {
  const node = document.createElementNS(svg.namespaceURI, 'circle');
  node.setAttribute('cx', String(x)); node.setAttribute('cy', String(y));
  node.setAttribute('r', '4'); node.setAttribute('fill', palette[tone]);
  svg.append(node);
}

export default {
  title: '川が通る辺と水面を組み立てる',
  summary: '東の辺の五点、標高2の川底0.75と水面4.5、中心から隣の辺まで進むUVを具体的な座標で追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'edges';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 440, example.notes[step]!);
        const middle = width / 2;
        if (kind === 'edges') {
          const scale = Math.min((width - 105) / bridge, 28);
          const left = middle - bridge * scale / 2, right = middle + bridge * scale / 2;
          const y = (z: number) => 184 - z * 25;
          label(svg, middle, 24, 'XZ平面 / ノイズを加える前', { align: 'middle', size: 12, bold: true });
          for (let index = 0; index < 5; index++) {
            if (step === 0 && index !== 0 && index !== 4) continue;
            const z = 4 - index * 2;
            dot(svg, left, y(z), index === 2 ? 'heap' : 'value');
            label(svg, left - 9, y(z), `V${index + 1}`, { align: 'end', size: 12 });
            label(svg, 14, y(z) - 16, `Z=${z}`, { size: 12 });
            if (step >= 2) {
              dot(svg, right, y(z), index === 2 ? 'heap' : 'reference');
              arrow(svg, left + 7, y(z), right - 7, y(z), index === 2 ? 'heap' : 'reference');
            }
          }
          if (step === 3) {
            for (let index = 0; index < 4; index++) {
              const top = y(4 - index * 2), bottom = y(2 - index * 2);
              polygon(svg, [[left, top], [right, top], [right, bottom], [left, bottom]], index === 1 || index === 2 ? 'reference' : 'value', 0.23);
            }
          }
          label(svg, left, 311, 'X=6.928', { align: 'middle', size: 12 });
          if (step >= 2) label(svg, right, 329, 'X=10.392', { align: 'middle', size: 12 });
          box(svg, 12, 345, width - 24, 76, [
            ['東の辺 X=8.660254×0.8', 'Zの両端 +4 と −4'],
            ['四等分 → 五つの点', 'Z 4 / 2 / 0 / −2 / −4'],
            ['セル間の長さ 3.464102', '同じZの点どうしを結ぶ'],
            ['四角形4枚 = 三角形8枚', 'V3は川底を通る共通の点'],
          ][step]!, 'value');
          return;
        }
        if (kind === 'channel') {
          const left = 30, right = width - 30;
          const x = (z: number) => left + (4 - z) / 8 * (right - left);
          const y = (height: number) => 296 - height * 31;
          const heights = step === 0 ? [6, 6, 6, 6, 6] : [6, 6, 0.75, 6, 6];
          polygon(svg, [[x(4), y(0)], ...heights.map((height, index) => [x(4 - index * 2), y(height)]), [x(-4), y(0)]], 'value', 0.16);
          for (let index = 0; index < heights.length; index++) {
            dot(svg, x(4 - index * 2), y(heights[index]!), index === 2 && step > 0 ? 'heap' : 'value');
            label(svg, x(4 - index * 2), 315, `V${index + 1}`, { align: 'middle', size: 12 });
          }
          if (step >= 2) {
            polygon(svg, [[x(2), y(4.5)], [x(-2), y(4.5)]], 'reference');
            label(svg, middle, y(4.5) - 18, '水面 Y=4.5', { align: 'middle', size: 12, bold: true });
          }
          label(svg, middle, 24, '横から / 標高2 / ノイズG=0.5', { align: 'middle', size: 12, bold: true });
          label(svg, left, y(6) - 19, '地表 Y=6', { size: 12 });
          if (step > 0) label(svg, middle, y(0.75) + 20, '川底 Y=0.75', { align: 'middle', size: 12, tone: 'heap' });
          box(svg, 12, 345, width - 24, 76, [
            ['地表 2×3 = 6', '(0.5×2−1)×1.5 = 0'],
            ['川底 (2−1.75)×3 = 0.75', '中央V3の高さを下げる'],
            ['水面 (2−0.5)×3 = 4.5', '川底からの深さ 3.75'],
            ['地形と水面を別々に作る', '両岸のV2とV4の間を水で覆う'],
          ][step]!, 'value');
          return;
        }
        const left = 24, right = width - 24;
        const x = (value: number) => left + value / (edgeX + bridge) * (right - left);
        const points = [0, edgeX * 0.5, edgeX, edgeX + bridge];
        const reverse = step >= 2;
        const uv = reverse ? [0.4, 0.2, 0, -0.2] : [0.4, 0.6, 0.8, 1];
        for (let index = 0; index < 3; index++) {
          polygon(svg, [[x(points[index]!), 142], [x(points[index + 1]!), 142], [x(points[index + 1]!), 246], [x(points[index]!), 246]], index === 2 ? 'reference' : 'value', 0.2);
          arrow(svg, reverse ? x(points[index + 1]!) - 6 : x(points[index]!) + 6, 194,
            reverse ? x(points[index]!) + 6 : x(points[index + 1]!) - 6, 194, 'reference');
        }
        const names = ['中心', '中間', '辺', '隣の辺'];
        points.forEach((point, index) => {
          label(svg, x(point), 112, names[index]!, { align: 'middle', size: 12 });
          label(svg, x(point), index % 2 === 0 ? 278 : 301, `V=${uv[index]}`, { align: 'middle', size: 12, bold: true });
        });
        label(svg, left, 155, reverse ? 'U=1' : 'U=0', { size: 12 });
        label(svg, left, 233, reverse ? 'U=0' : 'U=1', { size: 12 });
        label(svg, middle, 24, reverse ? '入ってくる川 / 流れは左へ' : '出ていく川 / 流れは右へ', { align: 'middle', size: 12, bold: true });
        box(svg, 12, 345, width - 24, 76, [
          ['Uは川幅 / Vは流れる方向', '同じ点に同じUVを渡す'],
          ['外向き 0.4 → 0.6 → 0.8 → 1', '辺のV=0.8を共有する'],
          ['入る川はUを反転する', '内部のV = 0.8 − 元のV'],
          ['接続 0.8−0.8 → 0.6−0.8', '辺0 → 隣の辺−0.2'],
        ][step]!, 'reference');
      },
    });
  },
} satisfies VizModule;
