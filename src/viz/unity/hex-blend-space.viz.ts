import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const inner = 10 * 0.866025404;
const corners = [[0, 10], [inner, 5], [inner, -5], [0, -10], [-inner, -5], [-inner, 5]];
const directions = ['NE', 'E', 'SE', 'SW', 'W', 'NW'];
const examples = {
  overview: {
    title: '一色の中心と、色をつなぐ帯',
    notes: ['中心から角まで10のセルを隙間なく並べたのが第1回の盤です。境目で色が切り替わります。', '中心の一色の部分を0.75倍にします。半径は7.5で、周囲に色を混ぜる場所が空きます。', '二つのセルを四角形で結び、三つのセルが会う所を三角形で埋めます。元のセルの色を各頂点へ渡します。'],
  },
  neighbors: {
    title: '六つの隣を、反対向きにも結ぶ',
    notes: ['方向は右上から時計回りにNE、E、SE、SW、W、NWです。すべての隣までの距離は17.321です。', '中央のEを右のセルにすると、右のセルのWも中央へ戻します。方向番号を3つずらすと反対向きです。', 'NEとSW、SEとNWも同じ組です。盤の端で相手がいない方向には接続を作りません。', '幅3の盤です。奇数の行1では、列1の番号4から見てSWは番号1、SEは番号2です。', '偶数の行2では、列1の番号7から見てSWは番号3、SEは番号4です。同じ列でも行の偶奇で相手が変わります。'],
  },
  solid: {
    title: '0.75倍の中心を残す',
    notes: ['元の角は中心から10離れています。一色で残す範囲を元の六角形に重ねます。', '角の位置を0.75倍します。上の角はZ=7.5、右の辺はX=6.495です。', 'E方向の隣の中心はX=17.321です。両方の一色の範囲を縮めると、幅4.330の帯が空きます。'],
  },
  bridge: {
    title: '二色の間を一枚の帯でつなぐ',
    notes: ['左のセルを赤(1,0,0)、右を緑(0,1,0)にします。一色の部分の境目はX=6.495とX=10.825です。', 'E方向の橋は(角1+角2)×0.25。X方向へ4.330進めると、隣の一色の部分まで届きます。', '四つの頂点に赤、赤、緑、緑を渡します。帯の中央は赤0.5、緑0.5です。青は入りません。'],
  },
  corner: {
    title: '三セルの間は三色の三角形',
    notes: ['赤いセルのNE側に青、E側に緑を置きます。三つの一色の部分の間に三角形が残ります。', '三角形の頂点へ赤、青、緑を一色ずつ渡します。辺の中ほどでは、その辺の二色が半分ずつになります。', '三角形の重心では三つが1/3ずつです。RGB=(0.333,0.333,0.333)。完成版は頂点に平均色を保存せず、描くときに混ぜます。'],
  },
  ownership: {
    title: '同じ橋と角を一度だけ作る',
    notes: ['すべての方向へ橋を作ると、同じ場所に相手からの橋も重なります。EとWは同じ一つの橋です。', '橋を作るのはNE・E・SEだけにします。SW・W・NWは相手が作るので、全体では一度ずつになります。', '三セルの三角形はNE・Eでだけ作ります。今の隣と次の隣が存在するとき、一度だけ穴を埋められます。'],
  },
};

function shape(svg: SVGSVGElement, points: number[][], fill: string, stroke: string = palette.neutral) {
  const node = document.createElementNS(svg.namespaceURI, 'polygon');
  node.setAttribute('points', points.map(point => point.join(',')).join(' '));
  node.setAttribute('fill', fill);
  node.setAttribute('stroke', stroke);
  node.setAttribute('stroke-width', '1.3');
  svg.append(node);
}

function hexagon(svg: SVGSVGElement, x: number, y: number, scale: number, tone: Tone, factor = 1) {
  shape(svg, corners.map(([cx, cz]) => [x + cx! * scale * factor, y - cz! * scale * factor]),
    `color-mix(in srgb, ${palette[tone]} 13%, var(--viz-surface))`, palette[tone]);
}

function dot(svg: SVGSVGElement, x: number, y: number, fill: string) {
  const node = document.createElementNS(svg.namespaceURI, 'circle');
  node.setAttribute('cx', String(x)); node.setAttribute('cy', String(y));
  node.setAttribute('r', '4'); node.setAttribute('fill', fill);
  node.setAttribute('stroke', palette.text); svg.append(node);
}

function colorTriangle(svg: SVGSVGElement, points: number[][]) {
  const subdivisions = 18;
  const point = (a: number, b: number) => [
    points[0]![0]! * (1 - a - b) + points[1]![0]! * a + points[2]![0]! * b,
    points[0]![1]! * (1 - a - b) + points[1]![1]! * a + points[2]![1]! * b,
  ];
  const tile = (coordinates: number[][]) => {
    const a = coordinates.reduce((sum, coordinate) => sum + coordinate[0]!, 0) / 3;
    const b = coordinates.reduce((sum, coordinate) => sum + coordinate[1]!, 0) / 3;
    const fill = `rgb(${255 * (1 - a - b)},${255 * b},${255 * a})`;
    shape(svg, coordinates.map(([u, v]) => point(u!, v!)), fill, fill);
  };
  for (let i = 0; i < subdivisions; i++) {
    for (let j = 0; j < subdivisions - i; j++) {
      const a = i / subdivisions, b = j / subdivisions, unit = 1 / subdivisions;
      tile([[a, b], [a + unit, b], [a, b + unit]]);
      if (i + j < subdivisions - 1) tile([[a + unit, b], [a + unit, b + unit], [a, b + unit]]);
    }
  }
  shape(svg, points, 'none');
}

export default {
  title: '六角形の隣と色のつながり',
  summary: '半径10、中心の倍率0.75、帯の倍率0.25を使い、六方向の接続、二色の橋、三色の角を具体的な数で追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'overview';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 410, example.notes[step]!);
        const middle = width / 2;
        if (kind === 'neighbors' && step >= 3) {
          const scale = Math.min((width - 24) / (inner * 7), 3.8);
          const start = (width - inner * 5 * scale) / 2;
          const source = step === 3 ? 4 : 7;
          const targets = step === 3 ? [1, 2] : [3, 4];
          const positions = Array.from({ length: 9 }, (_, index) => {
            const z = Math.floor(index / 3), x = index % 3;
            return [start + (x * 2 + z % 2) * inner * scale, 273 - z * 15 * scale];
          });
          positions.forEach(([x, y], index) => {
            hexagon(svg, x!, y!, scale, index === source ? 'value' : targets.includes(index) ? 'reference' : 'neutral');
            label(svg, x!, y!, String(index), { align: 'middle', size: 13, bold: index === source });
          });
          targets.forEach((target, index) => {
            const from = positions[source]!, to = positions[target]!;
            const dx = to[0]! - from[0]!, dy = to[1]! - from[1]!;
            arrow(svg, from[0]! + dx * 0.3, from[1]! + dy * 0.3, from[0]! + dx * 0.75, from[1]! + dy * 0.75, 'reference');
            label(svg, from[0]! + dx * 0.57 + (index === 0 ? -13 : 13), from[1]! + dy * 0.57, index === 0 ? 'SW' : 'SE', { align: 'middle', size: 12 });
          });
          label(svg, middle, 24, '配列の番号 = 行×3+列', { align: 'middle', size: 13, bold: true });
          box(svg, 12, 333, width - 24, 62, step === 3
            ? ['奇数の行1　列1 → 番号4', 'SW = 1　SE = 2']
            : ['偶数の行2　列1 → 番号7', 'SW = 3　SE = 4'], 'value');
          return;
        }
        if (kind === 'overview' && step === 2) {
          const scale = Math.min((width - 32) / (inner * 4), 5.8);
          const left = middle - inner * scale, cy = 230;
          const point = (x: number, z: number) => [left + x * scale, cy - z * scale];
          hexagon(svg, left, cy, scale, 'value', 0.75);
          hexagon(svg, left + inner * 2 * scale, cy, scale, 'reference', 0.75);
          hexagon(svg, left + inner * scale, cy - 15 * scale, scale, 'heap', 0.75);
          const fill = `color-mix(in srgb, ${palette.neutral} 17%, var(--viz-surface))`;
          shape(svg, [[0, 7.5], [inner * 0.75, 3.75], [inner, 7.5], [inner * 0.25, 11.25]].map(([x, z]) => point(x!, z!)), fill);
          shape(svg, [[inner * 0.75, 3.75], [inner * 0.75, -3.75], [inner * 1.25, -3.75], [inner * 1.25, 3.75]].map(([x, z]) => point(x!, z!)), fill);
          shape(svg, [[inner, 7.5], [inner * 1.75, 11.25], [inner * 2, 7.5], [inner * 1.25, 3.75]].map(([x, z]) => point(x!, z!)), fill);
          shape(svg, [[inner * 0.75, 3.75], [inner, 7.5], [inner * 1.25, 3.75]].map(([x, z]) => point(x!, z!)), palette.heap, palette.heap);
          label(svg, left, cy, 'A', { align: 'middle', bold: true });
          label(svg, left + inner * 2 * scale, cy, 'B', { align: 'middle', bold: true });
          label(svg, middle, cy - 15 * scale, 'C', { align: 'middle', bold: true });
          label(svg, middle, 24, '一色の中心と二色の帯', { align: 'middle', size: 12, bold: true });
          label(svg, middle, 44, '三セルの間は三色の角', { align: 'middle', size: 12, bold: true });
          box(svg, 12, 333, width - 24, 62, ['中央の小さな三角形', 'A・B・Cの色をつなぐ'], 'heap');
          return;
        }
        if (kind === 'neighbors' || kind === 'ownership') {
          const scale = Math.min((width - 30) / (inner * 6), 5);
          const cy = 166;
          hexagon(svg, middle, cy, scale, 'value', kind === 'ownership' ? 0.75 : 1);
          label(svg, middle, cy, '自分', { align: 'middle', size: 12, bold: true });
          for (let i = 0; i < 6; i++) {
            const first = corners[i]!, second = corners[(i + 1) % 6]!;
            const dx = (first[0]! + second[0]!) * scale;
            const dy = -(first[1]! + second[1]!) * scale;
            const selected = kind === 'ownership' ? step === 0 || i <= (step === 1 ? 2 : 1) : step !== 1 || i === 1;
            hexagon(svg, middle + dx, cy + dy, scale, selected ? 'reference' : 'neutral', kind === 'ownership' ? 0.75 : 1);
            label(svg, middle + dx, cy + dy, directions[i]!, { align: 'middle', size: 12, bold: selected });
            if (selected && step > 0) {
              const offset = kind === 'neighbors' && step === 1 ? -5 : 0;
              arrow(svg, middle + dx * 0.37, cy + dy * 0.37 + offset, middle + dx * 0.67, cy + dy * 0.67 + offset, 'reference');
              if (kind === 'neighbors' && step === 1) arrow(svg, middle + dx * 0.67, cy + 5, middle + dx * 0.37, cy + 5, 'value');
            }
          }
          if (kind === 'ownership' && step === 2) {
            for (const sign of [-1, 1]) shape(svg, [
              [middle + inner * 0.75 * scale, cy + sign * 3.75 * scale],
              [middle + inner * scale, cy + sign * 7.5 * scale],
              [middle + inner * 1.25 * scale, cy + sign * 3.75 * scale],
            ], `color-mix(in srgb, ${palette.heap} 35%, var(--viz-surface))`, palette.heap);
          }
          label(svg, middle, 20, kind === 'neighbors' ? 'NE=0　E=1　SE=2' : '作る向きに矢印を付ける', { align: 'middle', size: 12 });
          box(svg, 12, 333, width - 24, 62, kind === 'neighbors'
            ? [['SW=3　W=4　NW=5', '中心間の距離 17.321'], ['E(1) ↔ W(4)', '1+3=4　4−3=1'], ['NE ↔ SW　SE ↔ NW', '相手がいなければ作らない']][step]!
            : [['一つの橋を両側から作る', '同じ面が2枚重なる'], ['橋は NE・E・SE', '四角形1枚 = 三角形2枚'], ['角は NE・E', '三セルの三角形を1枚']][step]!, 'reference');
          return;
        }

        if (kind === 'bridge') {
          const left = 20, right = width - 20, top = 92, bottom = 244;
          const center = (left + right) / 2;
          const bridgeWidth = (right - left) * 0.25;
          const a = center - bridgeWidth / 2, b = center + bridgeWidth / 2;
          shape(svg, [[left, top], [a, top], [a, bottom], [left, bottom]], '#ff0000');
          shape(svg, [[b, top], [right, top], [right, bottom], [b, bottom]], '#00ff00');
          const defs = document.createElementNS(svg.namespaceURI, 'defs');
          const gradient = document.createElementNS(svg.namespaceURI, 'linearGradient');
          const id = `hex-bridge-${crypto.randomUUID()}`;
          gradient.id = id;
          for (const [offset, color] of [['0%', '#ff0000'], ['100%', '#00ff00']]) {
            const stop = document.createElementNS(svg.namespaceURI, 'stop');
            stop.setAttribute('offset', offset!); stop.setAttribute('stop-color', color!); gradient.append(stop);
          }
          defs.append(gradient); svg.append(defs);
          shape(svg, [[a, top], [a, bottom], [b, bottom], [b, top]], step === 2 ? `url(#${id})` : `color-mix(in srgb, ${palette.reference} 15%, var(--viz-surface))`);
          if (step > 0) arrow(svg, a, 64, b, 64, 'reference');
          if (step === 2) {
            shape(svg, [[a, top], [a, bottom], [b, top]], 'none');
            dot(svg, a, top, '#ff0000'); dot(svg, a, bottom, '#ff0000');
            dot(svg, b, top, '#00ff00'); dot(svg, b, bottom, '#00ff00');
          }
          label(svg, (left + a) / 2, 168, '赤', { align: 'middle', bold: true }).setAttribute('fill', '#000');
          label(svg, (b + right) / 2, 168, '緑', { align: 'middle', bold: true }).setAttribute('fill', '#000');
          label(svg, a, 274, '6.495', { align: 'end', size: 12 });
          label(svg, b, 274, '10.825', { align: 'start', size: 12 });
          label(svg, middle, 301, 'E方向の橋を上から拡大', { align: 'middle', size: 12 });
          box(svg, 12, 333, width - 24, 62, [['中心は 0 と 17.321', '角のZは ±3.75'], ['(8.660+8.660)×0.25', '橋の長さ = 4.330'], ['帯の中央のRGB', '(0.5,0.5,0)']][step]!, 'value');
          return;
        }

        if (kind === 'corner') {
          const span = Math.min(width - 48, 280);
          const top = 66, bottom = top + span * 0.866025404;
          const points = [[middle - span / 2, bottom], [middle, top], [middle + span / 2, bottom]];
          if (step > 0) colorTriangle(svg, points);
          else shape(svg, points, `color-mix(in srgb, ${palette.reference} 12%, var(--viz-surface))`);
          points.forEach(([x, y], index) => dot(svg, x!, y!, ['#ff0000', '#0000ff', '#00ff00'][index]!));
          label(svg, middle, top - 25, '青 (0,0,1)', { align: 'middle', size: 12, bold: true });
          label(svg, middle - span / 2, bottom + 24, '赤', { align: 'middle', bold: true });
          label(svg, middle + span / 2, bottom + 24, '緑', { align: 'middle', bold: true });
          if (step === 2) {
            const centerY = (top + bottom * 2) / 3;
            dot(svg, middle, centerY, '#555555');
            arrow(svg, middle, bottom + 51, middle, centerY + 10, 'neutral');
          }
          box(svg, 12, 333, width - 24, 62, [['三つの角で囲む穴', '図はこの三角形を拡大'], ['頂点のRGBをそのまま渡す', '各辺は二つの色を混ぜる'], ['重心は各色が 1/3', 'RGB=(0.333,0.333,0.333)']][step]!, 'value');
          return;
        }

        const scale = Math.min((width - 32) / (inner * 4), 6.6);
        const centerX = middle - inner * scale;
        const cy = 181;
        const factor = step === 0 && kind === 'overview' ? 1 : 0.75;
        hexagon(svg, centerX, cy, scale, 'neutral');
        hexagon(svg, centerX + inner * 2 * scale, cy, scale, 'neutral');
        hexagon(svg, centerX, cy, scale, 'value', factor);
        hexagon(svg, centerX + inner * 2 * scale, cy, scale, 'reference', factor);
        if (step === 2) {
          const a = centerX + inner * 0.75 * scale;
          const b = centerX + inner * 1.25 * scale;
          const height = 3.75 * scale;
          shape(svg, [[a, cy - height], [b, cy - height], [b, cy + height], [a, cy + height]],
            `color-mix(in srgb, ${palette.heap} 25%, var(--viz-surface))`, palette.heap);
          arrow(svg, a, cy + height + 21, b, cy + height + 21, 'heap');
        }
        label(svg, middle, 29, step === 0 ? '元の半径 10' : '一色の半径 10×0.75=7.5', { align: 'middle', size: 13, bold: true });
        label(svg, centerX, cy, 'A', { align: 'middle', bold: true });
        label(svg, centerX + inner * 2 * scale, cy, 'B', { align: 'middle', bold: true });
        box(svg, 12, 333, width - 24, 62, kind === 'solid'
          ? [['外側は元のセル', '内側が一色の範囲'], ['右辺のX = 8.660×0.75', '= 6.495'], ['17.321−6.495×2', '空いた幅 = 4.330']][step]!
          : [['第1回　境目で色が切り替わる', '各セルに6枚の三角形'], ['第2回　一色の中心を残す', '周囲の0.25を空ける'], ['二色の帯を作る', '三セルの角も三角形で埋める']][step]!, 'value');
      },
    });
  },
} satisfies VizModule;
