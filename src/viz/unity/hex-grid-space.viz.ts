import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const radius = 10;
const inner = radius * 0.866025404;
const corners = [[0, 10], [inner, 5], [inner, -5], [0, -10], [-inner, -5], [-inner, 5]];
const examples = {
  overview: {
    title: '位置から六角形の盤へ',
    notes: ['中心から角まで10の六角形を使います。地面を上から見るので、図の上下はUnityのZです。', '横へ17.321、次の行へ15ずつ進みます。奇数の行だけ右へ8.660ずらします。', '各セルの中心と隣り合う二つの角を結びます。一つのセルが6枚の三角形になります。'],
  },
  radii: {
    title: '角まで10、辺まで8.660',
    notes: ['中心から真上の角0までは10です。図はXZ平面を上から見ています。Yはすべて0です。', '角1はX=8.660、Z=5です。横の長さは√(10²−5²)=8.660です。', '角2はX=8.660、Z=−5です。右の辺までは8.660なので、隣の中心まではその2倍です。', '角は上から時計回りです。最後の角5の次は、もう一度角0を使います。'],
  },
  offset: {
    title: '奇数の行を半分ずらす',
    notes: ['まず横へ2×8.660=17.321、行は15ずつ進めます。このままでは六角形がかみ合いません。', '行1だけ右へ8.660移します。行0と行2は動かしません。これで辺どうしがそろいます。', '列1・行2はX=17.321、Z=30。行番号を2で割った整数部分を引くので、ずれが積み重なりません。'],
  },
  cube: {
    title: '盤の住所を三つの整数で表す',
    notes: ['列と行は、配列へ入れるための住所です。列1・行2のセルに注目します。', '立方体座標ではX=列−行÷2。整数の割り算なので、1−2÷2=0です。Zは行と同じ2です。', '残るYは−X−Z=−2。三つを足すと0です。このYは地面からの高さではありません。'],
  },
  triangles: {
    title: '一つの六角形を6枚で埋める',
    notes: ['中心、角0、角1を順に並べて、最初の三角形を作ります。上から見て時計回りです。', '中心、角1、角2を足します。位置が同じ中心も、この完成版では三角形ごとに記録します。', '同じ手順を6回繰り返します。6枚×3頂点=18頂点、番号も18個です。', '6×6の盤なら36セル。頂点は648個、三角形は216枚になります。'],
  },
  picking: {
    title: '押した位置を盤の住所へ戻す',
    notes: ['地面を押した位置を、盤のローカル座標へ戻します。ここではX=9、Z=6です。', '小数の住所はおよそ(0.3196, −0.7196, 0.4000)。別々に丸めると(0, −1, 0)になり、合計が−1です。', '丸めた差が最大のZを直します。Z=−X−Y=1なので、正しい住所は(0, −1, 1)です。'],
  },
};

function polygon(svg: SVGSVGElement, points: number[][], tone: Tone, opacity = 0.13) {
  const node = document.createElementNS(svg.namespaceURI, 'polygon');
  node.setAttribute('points', points.map(point => point.join(',')).join(' '));
  node.setAttribute('fill', palette[tone]);
  node.setAttribute('fill-opacity', String(opacity));
  node.setAttribute('stroke', palette[tone]);
  node.setAttribute('stroke-width', '1.5');
  svg.append(node);
}

function hexagon(svg: SVGSVGElement, x: number, y: number, scale: number, tone: Tone) {
  polygon(svg, corners.map(([cx, cz]) => [x + cx! * scale, y - cz! * scale]), tone);
}

export default {
  title: '六角形の位置と三角形',
  summary: '半径10の六角形で、角の座標、行のずれ、立方体座標、三角形の数、押した位置の丸め方を追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'overview';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 390, example.notes[step]!);
        const middle = width / 2;
        if (kind === 'offset' || kind === 'cube' || kind === 'overview' && step === 1) {
          const scale = Math.min((width - 24) / (inner * 7), 3.7);
          const start = (width - inner * 5 * scale) / 2;
          label(svg, middle, 21, '上が +Z　右が +X', { align: 'middle', size: 12 });
          for (let z = 0; z < 3; z++) {
            for (let x = 0; x < 3; x++) {
              const shifted = kind !== 'offset' || step > 0;
              const px = start + (x * 2 + (shifted ? z % 2 : 0)) * inner * scale;
              const py = 279 - z * 15 * scale;
              const active = x === 1 && z === 2;
              hexagon(svg, px, py, scale, active ? 'value' : 'neutral');
              const address = kind === 'cube' && step > 0 ? `${x - Math.floor(z / 2)},${z}` : `${x},${z}`;
              if (kind === 'cube' && step === 2 && active) {
                ['X=0', 'Y=−2', 'Z=2'].forEach((value, line) => {
                  label(svg, px, py + (line - 1) * 13, value, { align: 'middle', size: 12, bold: true });
                });
              } else label(svg, px, py, address, { align: 'middle', size: 12, bold: active });
            }
          }
          const lines = kind === 'cube'
            ? [['列1・行2', '配列の番号は 2×幅+1'], ['X = 1−1 = 0', 'Z = 2'], ['(X,Y,Z) = (0,−2,2)', '0 + (−2) + 2 = 0']][step]!
            : kind === 'offset' ? [['横 17.321　縦 15', 'まだ行をずらしていない'], ['行1だけ X +8.660', '行0と行2は元のまま'], ['列1・行2', '(X,Z) = (17.321,30)']][step]!
              : ['横 17.321　縦 15', '奇数の行は X +8.660'];
          box(svg, 12, 323, width - 24, 54, lines, 'value');
          return;
        }

        if (kind === 'picking') {
          const scale = Math.min((width - 24) / 37, 6);
          const x = middle - inner * scale / 2;
          const y = 242;
          hexagon(svg, x, y, scale, step === 2 ? 'neutral' : 'value');
          hexagon(svg, x + inner * scale, y - 15 * scale, scale, step === 2 ? 'value' : 'neutral');
          label(svg, x, y + 8, '(0,0,0)', { align: 'middle', size: 12 });
          label(svg, x + inner * scale, y - 15 * scale - 8, '(0,−1,1)', { align: 'middle', size: 12 });
          const px = x + 9 * scale, py = y - 6 * scale;
          const dot = document.createElementNS(svg.namespaceURI, 'circle');
          dot.setAttribute('cx', String(px)); dot.setAttribute('cy', String(py));
          dot.setAttribute('r', '5'); dot.setAttribute('fill', palette.warning); svg.append(dot);
          label(svg, middle, 26, '押した点 (9, 6)', { align: 'middle', bold: true });
          arrow(svg, middle, 53, px, py - 9, 'warning');
          box(svg, 12, 316, width - 24, 62, [
            ['小数へ戻す', '(0.3196,−0.7196,0.4000)'],
            ['丸めた合計が −1', '(0,−1,0)'],
            ['Zを直して合計0', '(0,−1,1)'],
          ][step]!, 'value');
          return;
        }

        const scale = Math.min((width - 70) / (inner * 2), 10);
        const cy = 164;
        const points = corners.map(([x, z]) => [middle + x! * scale, cy - z! * scale]);
        const triangulating = kind === 'triangles' || kind === 'overview' && step === 2;
        const visible = kind === 'triangles' ? [1, 2, 6, 6][step]! : 6;
        hexagon(svg, middle, cy, scale, 'neutral');
        if (triangulating) {
          for (let i = 0; i < visible; i++) {
            polygon(svg, [[middle, cy], points[i]!, points[(i + 1) % 6]!], i === visible - 1 ? 'value' : 'reference', 0.22);
            const first = points[i]!, second = points[(i + 1) % 6]!;
            label(svg, (middle + first[0]! + second[0]!) / 3, (cy + first[1]! + second[1]!) / 3,
              String(i + 1), { align: 'middle', bold: true });
          }
        }
        points.forEach(([x, y], index) => {
          label(svg, middle + (x! - middle) * 1.15, cy + (y! - cy) * 1.15, String(index), { align: 'middle', size: 13, bold: true });
        });
        if (triangulating) {
          label(svg, middle, 22, '中心 → 角i → 角i+1', { align: 'middle', bold: true });
          box(svg, 12, 317, width - 24, 60, kind === 'triangles'
            ? [['番号 0,1,2', '1枚 × 3頂点 = 3'], ['番号 3,4,5 を追加', '2枚 × 3頂点 = 6'], ['6枚 × 3頂点 = 18', '角5の次は角0'], ['36セル × 18 = 648頂点', '36セル × 6 = 216枚']][step]!
            : ['1セル = 6枚', '36セル = 216枚'], 'reference');
        } else {
          const corner = kind === 'radii' ? [0, 1, 2, 5][step]! : 0;
          const point = points[corner]!;
          arrow(svg, middle, cy, point[0]!, point[1]!, 'value');
          if (step > 0 && kind === 'radii') {
            arrow(svg, middle, cy + 26, middle + inner * scale, cy + 26, 'reference');
            label(svg, middle, cy + 51, '辺まで 8.660', { align: 'middle', size: 12, tone: 'reference' });
          }
          label(svg, middle, 22, '中心から角まで 10', { align: 'middle', bold: true });
          const coordinates = corners[corner]!;
          box(svg, 12, 317, width - 24, 60, [`角${corner} の (X,Z)`, `(${coordinates[0]!.toFixed(3)}, ${coordinates[1]!.toFixed(0)})`], 'value');
        }
      },
    });
  },
} satisfies VizModule;
