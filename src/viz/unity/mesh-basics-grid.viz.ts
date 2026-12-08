import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Position = [number, number, number];
const examples = {
  overview: {
    title: '配列から形と当たり判定へ',
    notes: ['第1回はXY平面に頂点を並べます。横4・縦3の格子は20頂点、12マス、24枚の三角形です。', '第2回は外殻の頂点を共有します。サイズ(6,4,5)では輪が22頂点、5層で110頂点、上下の蓋の内部が40頂点です。', '丸めた立方体に3組の面の材質と複合コライダーを付けます。第3〜4回では立方体の外殻を球へ写し、実行時に押した頂点をバネと減衰で元へ戻します。'],
  },
  vertices: {
    title: '行ごとに頂点の番号を増やす',
    notes: ['xSize=4、ySize=3なら、各行に5頂点、全部で4行あります。頂点番号iはy×5+xです。', '(x,y)=(2,1)はi=1×5+2=7。行が変わると番号が5増えます。', '右上は(4,3)、i=19です。マスは12枚でも、端の頂点を含めるので頂点数は20です。'],
  },
  'quad-winding': {
    title: '四角を二つの三角形で埋める',
    notes: ['XY平面の最初の四角を取り出します。下段の番号は0と1、上段は5と6です。', '最初の三角形は0→5→1です。−Z側から見て時計回りになり、法線は−Zを向きます。', '次は1→5→6です。6個のインデックスで四角1枚を作り、隣の四角と頂点を共有します。'],
  },
  'uv-tangent': {
    title: '模様の座標と表面の基準',
    notes: ['UV=(x/4,y/3)なので、左下が(0,0)、右上が(1,1)です。位置(2,1)のUVは(0.5,0.333)です。', '接線はUが増える+Xへ、法線は−Zへ向けます。接線のXYZは(1,0,0)です。', 'tangent.w=−1を掛けると、従法線はcross(−Z,+X)×(−1)=+Yです。Vが増える向きとそろいます。'],
  },
  'cube-ring': {
    title: '輪を積み、上下の蓋を閉じる',
    notes: ['サイズ(6,4,5)の輪は2×(6+5)=22頂点です。前辺の0〜6、右辺の7〜11、後辺の12〜17、左辺の18〜21と進みます。', 'y=0〜4へ同じ輪を5層並べます。頂点数は22×5=110。最後の番号の次は同じ層の最初へ戻ります。', '上下の蓋の周囲は輪と共有するため、それぞれの内側にある20頂点ずつだけを足します。外殻の合計は150頂点です。'],
  },
  'inner-box-rounding': {
    title: '内側の箱から法線を求める',
    notes: ['roundness=1なら内側の箱はX=1〜5、Y=1〜3、Z=1〜4です。図はy=2のXZ断面です。', '元の角(0,2,0)を箱へクランプするとinner=(1,2,1)。差を正規化した法線は約(−0.707,0,−0.707)です。', 'inner+normal×1で約(0.293,2,0.293)へ丸めます。三軸が端の角(0,0,0)は約(0.423,0.423,0.423)になります。'],
  },
  submeshes: {
    title: '面ごとの番号と模様の座標',
    notes: ['頂点色に整数座標をColor32(x,y,z,0)で保存します。シェーダーは正規化された色に255を掛けて元の座標を読みます。', 'Z面はxy、X面はyz、Y面はxzを使います。同じ頂点配列を三つのサブメッシュが参照します。', 'サイズ(6,4,5)ではZ面288個、X面240個、Y面360個のインデックスです。合計888個で296枚の三角形です。'],
  },
  colliders: {
    title: '箱3個とカプセル12本を重ねる',
    notes: ['全BoxColliderの中心は(3,2,2.5)です。頂点が0〜sizeにあるため、size/2へ中心を合わせます。', '半径1のカプセルをX・Y・Zの辺に4本ずつ配置します。各長軸の中心はsize/2、他の二軸は1またはsize−1です。', '3個の箱が面を、12本のカプセルが辺と角を覆います。全体の範囲はX=0〜6、Y=0〜4、Z=0〜5です。'],
  },
};

function shape(svg: SVGSVGElement, name: 'path' | 'polygon' | 'circle', attributes: Record<string, string | number>, tone: Tone) {
  const node = document.createElementNS(svg.namespaceURI, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  node.setAttribute('stroke', palette[tone]);
  node.setAttribute('stroke-width', '2');
  node.setAttribute('fill', name === 'path' ? 'none' : palette[tone]);
  if (name === 'polygon') node.setAttribute('fill-opacity', '0.14');
  svg.append(node);
  return node;
}

function line(svg: SVGSVGElement, a: Point, b: Point, tone: Tone = 'neutral') {
  return shape(svg, 'path', { d: `M${a.join(',')} L${b.join(',')}` }, tone);
}

function dot(svg: SVGSVGElement, p: Point, tone: Tone = 'value', radius = 4) {
  shape(svg, 'circle', { cx: p[0], cy: p[1], r: radius }, tone);
}

function face(svg: SVGSVGElement, points: Point[], tone: Tone) {
  shape(svg, 'polygon', { points: points.map(p => p.join(',')).join(' ') }, tone);
}

function cube(svg: SVGSVGElement, project: (p: Position) => Point, min: Position, max: Position, tone: Tone) {
  for (let axis = 0; axis < 3; axis++) {
    const others = [0, 1, 2].filter(value => value !== axis);
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      const start = [...min] as Position;
      start[others[0]!] = a ? max[others[0]!]! : min[others[0]!]!;
      start[others[1]!] = b ? max[others[1]!]! : min[others[1]!]!;
      const end = [...start] as Position;
      end[axis] = max[axis]!;
      line(svg, project(start), project(end), tone);
    }
  }
}

function capsule(svg: SVGSVGElement, project: (p: Position) => Point, start: Position, end: Position, axis: number, tone: Tone) {
  const other = [0, 1, 2].filter(value => value !== axis);
  function offset(center: Position, axial: number, angle: number, radial: number) {
    const p = [...center] as Position;
    p[axis] = p[axis]! + axial;
    p[other[0]!] = p[other[0]!]! + Math.cos(angle) * radial;
    p[other[1]!] = p[other[1]!]! + Math.sin(angle) * radial;
    return project(p);
  }
  function curve(points: Point[]) {
    const path = shape(svg, 'path', { d: points.map((p, i) => `${i ? 'L' : 'M'}${p.join(',')}`).join(' ') }, tone);
    path.setAttribute('stroke-width', '1.4');
    path.setAttribute('stroke-opacity', '0.55');
  }
  for (let direction = 0; direction < 4; direction++) {
    const angle = direction * Math.PI / 2;
    const points: Point[] = [];
    for (let i = 0; i <= 6; i++) {
      const theta = i * Math.PI / 12;
      points.push(offset(start, -Math.cos(theta), angle, Math.sin(theta)));
    }
    for (let i = 0; i <= 6; i++) {
      const theta = i * Math.PI / 12;
      points.push(offset(end, Math.sin(theta), angle, Math.cos(theta)));
    }
    curve(points);
  }
  for (const center of [start, end]) {
    curve(Array.from({ length: 25 }, (_, i) => offset(center, 0, i * Math.PI / 12, 1)));
  }
}

export default {
  title: 'Meshの配列で格子と丸い立方体を作る',
  summary: '頂点番号、時計回りの三角形、UVと接線、外殻の輪、丸め、三つのサブメッシュ、複合コライダーを段階ごとに追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'overview';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title, summary: example.notes.join(' '), steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 410, example.notes[step]!);
        const middle = width / 2;
        const current = kind === 'overview' ? ['vertices', 'cube-ring', 'colliders'][step]! : kind;
        if (current === 'vertices') {
          const gap = Math.min((width - 68) / 4, 65);
          const start = middle - gap * 2;
          label(svg, middle, 24, 'xSize=4　ySize=3', { align: 'middle', bold: true });
          for (let y = 0; y <= 3; y++) for (let x = 0; x <= 4; x++) {
            const p: Point = [start + x * gap, 265 - y * 64];
            if (x < 4) line(svg, p, [p[0] + gap, p[1]]);
            if (y < 3) line(svg, p, [p[0], p[1] - 64]);
            const active = step === 1 ? x === 2 && y === 1 : step === 2 ? x === 4 && y === 3 : y === 0;
            dot(svg, p, active ? 'value' : 'neutral');
            label(svg, p[0], p[1] - 14, String(y * 5 + x), { align: 'middle', bold: active });
          }
          label(svg, start, 298, '(0,0)', { align: 'middle', size: 12 });
          label(svg, start + gap * 4, 46, '(4,3)', { align: 'middle', size: 12 });
          box(svg, 12, 332, width - 24, 60, [['i = y × 5 + x', '5頂点 × 4行 = 20頂点'], ['(2,1) → i=7', '次の行の同じ列は i=12'], ['最後の番号 i=19', '4×3×6 = 72インデックス']][step]!, 'value');
          return;
        }
        if (current === 'quad-winding') {
          const side = Math.min(width - 88, 205);
          const left = middle - side / 2;
          const p: Point[] = [[left, 280], [left + side, 280], [left, 280 - side], [left + side, 280 - side]];
          face(svg, [p[0]!, p[2]!, p[1]!], step > 0 ? 'value' : 'neutral');
          if (step === 2) face(svg, [p[1]!, p[2]!, p[3]!], 'reference');
          else line(svg, p[2]!, p[3]!);
          line(svg, p[3]!, p[1]!);
          const route = step === 2 ? [1, 2, 3, 1] : [0, 2, 1, 0];
          if (step > 0) for (let i = 0; i < 3; i++) {
            const a = p[route[i]!]!, b = p[route[i + 1]!]!;
            arrow(svg, a[0] * 0.8 + b[0] * 0.2, a[1] * 0.8 + b[1] * 0.2,
              a[0] * 0.2 + b[0] * 0.8, a[1] * 0.2 + b[1] * 0.8, step === 2 ? 'reference' : 'value');
          }
          p.forEach((point, i) => { dot(svg, point); label(svg, point[0], point[1] + (i < 2 ? 19 : -19), ['0', '1', '5', '6'][i]!, { align: 'middle', bold: true }); });
          label(svg, middle, 24, 'XY平面を −Z 側から見る', { align: 'middle', size: 12 });
          box(svg, 12, 332, width - 24, 60, [['最初の四角の4頂点', '上の行は番号 +5'], ['0 → 5 → 1', '法線 (0,0,−1)'], ['1 → 5 → 6', '配列 [0,5,1,1,5,6]']][step]!, 'value');
          return;
        }
        if (current === 'uv-tangent') {
          const side = Math.min(width - 90, 220), left = middle - side / 2, bottom = 277;
          face(svg, [[left, bottom], [left + side, bottom], [left + side, bottom - side], [left, bottom - side]], 'reference');
          for (let i = 1; i < 4; i++) line(svg, [left + side * i / 4, bottom], [left + side * i / 4, bottom - side]);
          for (let i = 1; i < 3; i++) line(svg, [left, bottom - side * i / 3], [left + side, bottom - side * i / 3]);
          label(svg, left, bottom + 19, '(0,0)', { align: 'middle', size: 12 });
          label(svg, left + side, bottom - side - 20, '(1,1)', { align: 'middle', size: 12 });
          const p: Point = [middle, bottom - side / 3];
          dot(svg, p, 'value', 6);
          if (step > 0) { arrow(svg, p[0], p[1], left + side + 18, p[1], 'value'); label(svg, left + side, p[1] + 20, '+U / +X', { align: 'end', size: 12, tone: 'value' }); }
          if (step === 2) { arrow(svg, p[0], p[1], p[0], bottom - side - 6, 'reference'); label(svg, p[0] + 8, bottom - side + 24, '+V / +Y', { size: 12, tone: 'reference' }); }
          box(svg, 12, 332, width - 24, 60, [['UV = (x/4,y/3)', '(2,1) → (0.5,0.333)'], ['normal = (0,0,−1)', 'tangent = (1,0,0,−1)'], ['cross(N,T) × tangent.w', '(0,−1,0) × (−1) = +Y']][step]!, 'value');
          return;
        }
        if (current === 'inner-box-rounding') {
          const scale = Math.min((width - 64) / 6, 43);
          const start = middle - scale * 3, bottom = 286;
          const project = (x: number, z: number): Point => [start + x * scale, bottom - z * scale];
          face(svg, [project(0, 0), project(6, 0), project(6, 5), project(0, 5)], 'neutral');
          face(svg, [project(1, 1), project(5, 1), project(5, 4), project(1, 4)], 'reference');
          const original = project(0, 0), inner = project(1, 1);
          dot(svg, original, 'warning'); dot(svg, inner, 'reference');
          label(svg, inner[0] + 8, inner[1] - 18, 'inner', { tone: 'reference', size: 12 });
          if (step > 0) arrow(svg, inner[0], inner[1], original[0], original[1], 'warning');
          if (step === 2) { const rounded = project(1 - Math.SQRT1_2, 1 - Math.SQRT1_2); dot(svg, rounded, 'value', 6); arrow(svg, inner[0], inner[1], rounded[0], rounded[1], 'value'); }
          label(svg, middle, 24, 'XZ断面　y=2　roundness=1', { align: 'middle', size: 12 });
          label(svg, middle, 303, '内側の箱　X=1〜5 / Z=1〜4', { align: 'middle', size: 12 });
          box(svg, 12, 332, width - 24, 60, [['元の頂点 (0,2,0)', 'inner = (1,2,1)'], ['normal = normalize(v−inner)', '約 (−0.707,0,−0.707)'], ['v = inner + normal × 1', '約 (0.293,2,0.293)']][step]!, 'value');
          return;
        }

        const scale = Math.min((width - 48) / 11, 30);
        const project = ([x, y, z]: Position): Point => [middle + (x - z - 0.5) * scale, 235 - y * scale + (x + z - 5.5) * scale * 0.35];
        if (current === 'cube-ring') {
          cube(svg, project, [0, 0, 0], [6, 4, 5], 'neutral');
          const ring: Position[] = [];
          for (let x = 0; x <= 6; x++) ring.push([x, 0, 0]);
          for (let z = 1; z <= 5; z++) ring.push([6, 0, z]);
          for (let x = 5; x >= 0; x--) ring.push([x, 0, 5]);
          for (let z = 4; z > 0; z--) ring.push([0, 0, z]);
          const layers = step > 0 ? 5 : 1;
          for (let y = 0; y < layers; y++) ring.forEach((p, i) => {
            const point = project([p[0], y, p[2]]), next = ring[(i + 1) % ring.length]!;
            line(svg, point, project([next[0], y, next[2]]), y === 0 ? 'value' : 'reference');
            dot(svg, point, y === 0 ? 'value' : 'reference', 2.5);
            if (y === 0 && [0, 6, 11, 17, 21].includes(i)) label(svg, point[0], point[1] + 16, String(i), { align: 'middle', size: 12, bold: true });
          });
          if (step === 2) for (let z = 1; z < 5; z++) for (let x = 1; x < 6; x++) dot(svg, project([x, 4, z]), 'warning', 3);
          label(svg, middle, 25, 'サイズ (6,4,5)　外殻だけを共有', { align: 'middle', size: 12 });
          box(svg, 12, 332, width - 24, 60, [['1輪 = 2×(6+5) = 22頂点', '前 → 右 → 後ろ → 左'], ['輪22頂点 × 5層 = 110', 'y=0,1,2,3,4'], ['上下の蓋 = 20+20頂点', '110+40 = 150頂点']][step]!, 'value');
          return;
        }
        if (current === 'submeshes') {
          const zFace = [[0, 0, 0], [6, 0, 0], [6, 4, 0], [0, 4, 0]] as Position[];
          const xFace = [[6, 0, 0], [6, 0, 5], [6, 4, 5], [6, 4, 0]] as Position[];
          const yFace = [[0, 4, 0], [6, 4, 0], [6, 4, 5], [0, 4, 5]] as Position[];
          face(svg, zFace.map(project), 'value'); face(svg, xFace.map(project), 'reference'); face(svg, yFace.map(project), 'warning');
          const titles = [['Z面 / xy', [3, 1.8, 0], 'value'], ['X面 / yz', [6, 1.8, 2.5], 'reference'], ['Y面 / xz', [3, 4, 2.5], 'warning']] as const;
          titles.forEach(([text, p, tone]) => { const point = project([...p]); label(svg, point[0], point[1], text, { align: 'middle', size: 12, bold: true, tone }); });
          if (step > 0) {
            for (let x = 1; x < 6; x++) line(svg, project([x, 0, 0]), project([x, 4, 0]), 'value');
            for (let y = 1; y < 4; y++) line(svg, project([0, y, 0]), project([6, y, 0]), 'value');
          }
          label(svg, middle, 25, 'subMeshCount = 3', { align: 'middle', bold: true });
          box(svg, 12, 332, width - 24, 60, [['cubeUV = Color32(x,y,z,0)', 'シェーダーで color × 255'], ['Z → xy　X → yz　Y → xz', '面ごとのキーワードで選ぶ'], ['Z 288 / X 240 / Y 360', '888インデックス = 296三角形']][step]!, 'value');
          return;
        }
        cube(svg, project, [0, 0, 0], [6, 4, 5], 'neutral');
        const boxes: [Position, Position, Tone][] = [ [[0, 1, 1], [6, 3, 4], 'value'], [[1, 0, 1], [5, 4, 4], 'reference'], [[1, 1, 0], [5, 3, 5], 'warning'] ];
        if (step === 0 || kind === 'overview') boxes.forEach(([min, max, tone]) => cube(svg, project, min, max, tone));
        if (step > 0 || kind === 'overview') {
          for (let axis = 0; axis < 3; axis++) {
            const size = [6, 4, 5], other = [0, 1, 2].filter(value => value !== axis);
            for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
              const start: Position = [1, 1, 1];
              start[other[0]!] = a ? size[other[0]!]! - 1 : 1;
              start[other[1]!] = b ? size[other[1]!]! - 1 : 1;
              const end = [...start] as Position; end[axis] = size[axis]! - 1;
              capsule(svg, project, start, end, axis, ['value', 'reference', 'warning'][axis] as Tone);
            }
          }
        }
        dot(svg, project([3, 2, 2.5]), 'warning', 5);
        label(svg, middle, 25, '中心 (3,2,2.5)　半径1', { align: 'middle', size: 12 });
        box(svg, 12, 332, width - 24, 60, kind === 'overview' ? ['Box 3個 + Capsule 12本', '材質と物理を形に重ねる'] : [ ['Boxのサイズ', '(6,2,3) / (4,4,3) / (4,2,5)'], ['X・Y・Z方向に各4本', '高さ6 / 4 / 5　半径1'], ['ローカル境界 0〜size', '15個で丸い面・辺・角を覆う'] ][step]!, 'value');
      },
    });
  },
} satisfies VizModule;
