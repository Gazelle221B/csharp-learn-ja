import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

type Vec3 = [number, number, number];
type Point = [number, number];
type Mat = number[][]; // row-major 4×4

const kinds = ['overview', 'matrix-trs', 'projection', 'shader-pipeline', 'uv-tiling-offset', 'mipmaps-filtering'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  overview: '頂点が画面の色になるまで',
  'matrix-trs': '行列の積と掛ける順番',
  projection: '正射影と透視投影',
  'shader-pipeline': '頂点シェーダーからフラグメントシェーダーへ',
  'uv-tiling-offset': 'Tiling・Offset と Wrap Mode',
  'mipmaps-filtering': 'Filter Mode とミップマップ',
};

const surface = 'var(--viz-surface, #fff)';

function svgEl<K extends keyof SVGElementTagNameMap>(
  svg: SVGSVGElement, name: K, attrs: Record<string, string | number>,
) {
  const node = document.createElementNS(svg.namespaceURI, name) as SVGElementTagNameMap[K];
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  svg.append(node);
  return node;
}

const rect = (svg: SVGSVGElement, x: number, y: number, width: number, height: number,
  fill: string, stroke = 'none', extra: Record<string, string | number> = {}) =>
  svgEl(svg, 'rect', { x, y, width, height, fill, stroke, ...extra });

const line = (svg: SVGSVGElement, a: Point, b: Point, tone: Tone, width = 1.4, dash = '') =>
  svgEl(svg, 'line', {
    x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: palette[tone], 'stroke-width': width,
    ...(dash && { 'stroke-dasharray': dash }),
  });

const dot = (svg: SVGSVGElement, p: Point, radius: number, fill: string, stroke = fill) =>
  svgEl(svg, 'circle', { cx: p[0], cy: p[1], r: radius, fill, stroke, 'stroke-width': 1.5 });

const polygon = (svg: SVGSVGElement, points: Point[], tone: Tone, fill = 0.18, dash = '') =>
  svgEl(svg, 'polygon', {
    points: points.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '),
    fill: palette[tone], 'fill-opacity': fill, stroke: palette[tone], 'stroke-width': 1.6,
    ...(dash && { 'stroke-dasharray': dash }),
  });

const fixed = (value: number, digits = 2) => {
  const text = value.toFixed(digits);
  return /^-0(\.0+)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
};
const tuple = (values: number[], digits = 2) => `(${values.map((value) => fixed(value, digits)).join(', ')})`;
const rgb = (r: number, g: number, b: number) =>
  `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;

// A labelled slider that restarts the player from the first step when it changes.
function slider(controls: HTMLElement, name: string, min: number, max: number, step: number,
  initial: number, format: (value: number) => string, change: (value: number) => void) {
  const field = document.createElement('label');
  field.className = 'viz-field';
  const text = document.createElement('span');
  text.textContent = name;
  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(initial);
  input.setAttribute('aria-label', name);
  input.style.width = 'min(10rem, 100%)';
  const output = document.createElement('output');
  output.textContent = format(initial);
  input.addEventListener('input', () => {
    output.textContent = format(Number(input.value));
    change(Number(input.value));
  });
  field.append(text, input, output);
  controls.append(field);
}

// ---- matrices --------------------------------------------------------------------------------------

const identity = (): Mat => [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
const multiply = (a: Mat, b: Mat): Mat =>
  a.map((row) => b[0]!.map((_, column) => row.reduce((sum, value, k) => sum + value * b[k]![column]!, 0)));
const transform = (m: Mat, [x, y, z]: Vec3): Vec3 =>
  [0, 1, 2].map((r) => m[r]![0]! * x + m[r]![1]! * y + m[r]![2]! * z + m[r]![3]!) as Vec3;

function scaling(s: number): Mat {
  const m = identity();
  m[0]![0] = m[1]![1] = m[2]![2] = s;
  return m;
}
function moving(x: number, y: number): Mat {
  const m = identity();
  m[0]![3] = x;
  m[1]![3] = y;
  return m;
}
// Same product as RotationTransformation: R = Rx × Ry × Rz.
function rotating(xDeg: number, yDeg: number, zDeg: number): Mat {
  const [x, y, z] = [xDeg, yDeg, zDeg].map((deg) => (deg * Math.PI) / 180) as Vec3;
  const rx: Mat = [[1, 0, 0, 0], [0, Math.cos(x), -Math.sin(x), 0], [0, Math.sin(x), Math.cos(x), 0], [0, 0, 0, 1]];
  const ry: Mat = [[Math.cos(y), 0, Math.sin(y), 0], [0, 1, 0, 0], [-Math.sin(y), 0, Math.cos(y), 0], [0, 0, 0, 1]];
  const rz: Mat = [[Math.cos(z), -Math.sin(z), 0, 0], [Math.sin(z), Math.cos(z), 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
  return multiply(rx, multiply(ry, rz));
}

const cube: Vec3[] = [-1, 0, 1].flatMap((z) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x): Vec3 => [x, y, z])));

interface TrsState { x: number; y: number; move: number }
const trsScale = 0.7;

function trsMatrices({ x, y, move }: TrsState) {
  const r = rotating(x, y, 15);
  const s = scaling(trsScale);
  const t = moving(move, 0);
  return { r, srt: multiply(t, multiply(r, s)), trs: multiply(s, multiply(r, t)) };
}

function trsNotes(state: TrsState): string[] {
  const { r, srt, trs } = trsMatrices(state);
  const p: Vec3 = [1, 1, 1];
  return [
    `回転行列 R = Rx(${state.x}°) × Ry(${state.y}°) × Rz(15°) です。点 (1, 1, 1) は ${tuple(transform(r, p))} へ回ります。矢印は次に足す移動（X に ${fixed(state.move, 1)}）です。図は Z を省いて真正面から見ています。`,
    `S（0.7 倍）→ R → T の順は M = T × R × S です。移動量 ${fixed(state.move, 1)} は4列目にそのまま入り、点 (1, 1, 1) は ${tuple(transform(srt, p))} へ移ります。`,
    `順番を T → R → S にすると M = S × R × T です。移動量まで回転と 0.7 倍がかかり、点 (1, 1, 1) は ${tuple(transform(trs, p))} になります。` +
      (state.move === 0 ? '移動量が 0 のときは、2つの結果が一致します。' : '点線が正しい順の結果です。'),
  ];
}

function drawMatrix(svg: SVGSVGElement, m: Mat, size: number, x: number, y: number, cell: number, tone: Tone) {
  const width = cell * size;
  rect(svg, x, y, width, size * 24 + 8, `color-mix(in srgb, ${palette[tone]} 8%, ${surface})`, palette[tone], { rx: 8 });
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      label(svg, x + (column + 0.5) * cell, y + 16 + row * 24, fixed(m[row]![column]!), { size: 12, align: 'middle' });
    }
  }
}

function renderTrs(stage: HTMLElement, step: number, width: number, state: TrsState, description: string) {
  const w = Math.min(width, 480);
  const plot = Math.min(w - 16, 270);
  const matrixTop = 30;
  const plotTop = matrixTop + 4 * 24 + 34;
  const svg = canvas(stage, w, plotTop + plot + (step === 0 ? 48 : 30), description);
  const { r, srt, trs } = trsMatrices(state);
  const matrix = step === 0 ? r : step === 1 ? srt : trs;
  const size = step === 0 ? 3 : 4;
  const cell = Math.min(62, (w - 12) / 4);
  const tone: Tone = step === 2 ? 'warning' : step === 1 ? 'value' : 'accent';
  label(svg, w / 2, 14, step === 0 ? 'R = Rx × Ry × Rz' : step === 1 ? 'M = T × R × S' : 'M = S × R × T',
    { align: 'middle', bold: true, tone });
  drawMatrix(svg, matrix, size, (w - cell * size) / 2, matrixTop, cell, tone);

  const ox = w / 2;
  const oy = plotTop + plot / 2;
  const unit = plot / 5.6;
  const map = (p: Vec3): Point => [ox + p[0] * unit, oy - p[1] * unit];
  rect(svg, ox - plot / 2, plotTop, plot, plot, 'none', palette.neutral, { rx: 8, 'stroke-opacity': 0.5 });
  line(svg, [ox - plot / 2 + 8, oy], [ox + plot / 2 - 8, oy], 'neutral', 1);
  line(svg, [ox, plotTop + 8], [ox, plotTop + plot - 8], 'neutral', 1);
  if (step === 2) {
    for (const p of cube) dot(svg, map(transform(srt, p)), 3, 'none', palette.value).setAttribute('stroke-dasharray', '2 2');
  }
  for (const p of cube) dot(svg, map(transform(matrix, p)), 3.5, palette[tone]);
  const corner = map(transform(matrix, [1, 1, 1]));
  dot(svg, corner, 7, 'none', palette.text);
  label(svg, w / 2, plotTop + plot + 16, '丸で囲んだ点が (1, 1, 1)', { align: 'middle', size: 12 });
  if (step === 0) {
    if (state.move !== 0) arrow(svg, ox, oy, ox + state.move * unit, oy, 'value');
    label(svg, w / 2, plotTop + plot + 34, `次に足す移動: X に ${fixed(state.move, 1)}`,
      { align: 'middle', size: 12, tone: 'value' });
  }
}

// ---- projection ------------------------------------------------------------------------------------

function projectionNotes(f: number): string[] {
  return [
    `正射影は z を捨てます。高さ 2 の2本の柱は、z = 4 でも z = 8 でも高さ 2 のままです。焦点距離 f = ${f} は使いません。`,
    `透視投影は y' = f × y / z です。近い柱（z = 4）は ${f} × 2 / 4 = ${fixed((f * 2) / 4)} の高さで写ります。`,
    `遠い柱（z = 8）は ${f} × 2 / 8 = ${fixed((f * 2) / 8)} です。距離が2倍なので、高さは半分になります。`,
  ];
}

function renderProjection(stage: HTMLElement, step: number, width: number, f: number, description: string) {
  const w = Math.min(width, 480);
  const sideTop = 30;
  const unitY = 28;
  const ground = sideTop + 4.2 * unitY;
  const screenTop = ground + 62;
  const screenHeight = 150;
  const svg = canvas(stage, w, screenTop + screenHeight + 34, description);
  label(svg, w / 2, 12, '横から見た図（右へ行くほど遠い）', { align: 'middle', size: 12, bold: true });

  const unitZ = (w - 40) / 8.8;
  const at = (z: number, y: number): Point => [20 + z * unitZ, ground - y * unitY];
  line(svg, at(0, 0), at(8.8, 0), 'neutral', 1.2);
  dot(svg, at(0, 0), 5, palette.neutral);
  label(svg, at(0, 0)[0], ground + 16, '目', { align: 'middle', size: 12 });
  const posts: [number, Tone][] = [[4, 'value'], [8, 'reference']];
  for (const [z, tone] of posts) {
    line(svg, at(z, 0), at(z, 2), tone, 6);
    label(svg, at(z, 0)[0], ground + 16, `z=${z}`, { align: 'middle', size: 12, tone });
    if (step === 0) {
      // Parallel rays: the screen at the left receives the same height.
      line(svg, at(z, 2), at(0, 2), tone, 1, '4 3');
    } else if (step === (z === 4 ? 1 : 2) || step === 2) {
      const end = Math.max(z, f);
      line(svg, at(0, 0), at(end, (2 * end) / z), tone, 1, '4 3');
      dot(svg, at(f, (2 * f) / z), 3.5, palette[tone]);
    }
  }
  const planeX = at(step === 0 ? 0 : f, 0)[0];
  line(svg, [planeX, ground], [planeX, ground - 4.1 * unitY], 'accent', 2, '6 3');
  label(svg, Math.min(w - 30, Math.max(30, planeX)), ground + 36, step === 0 ? '画面' : `画面 f=${f}`,
    { align: 'middle', size: 12, tone: 'accent' });

  const half = (w - 24) / 2;
  const bottom = screenTop + screenHeight - 22;
  const panels: { name: string; heights: number[] }[] = [
    { name: '正射影', heights: [2, 2] },
    { name: '透視投影', heights: [(f * 2) / 4, (f * 2) / 8] },
  ];
  panels.forEach((panel, index) => {
    const x = 8 + index * (half + 8);
    const active = index === (step === 0 ? 0 : 1);
    rect(svg, x, screenTop, half, screenHeight, 'none', active ? palette.accent : palette.neutral,
      { rx: 8, 'stroke-width': active ? 2.5 : 1 });
    label(svg, x + half / 2, screenTop + screenHeight + 18, panel.name,
      { align: 'middle', size: 12, bold: active });
    panel.heights.forEach((height, bar) => {
      const barX = x + half * (bar === 0 ? 0.3 : 0.7);
      const barHeight = height * 24;
      rect(svg, barX - 9, bottom - barHeight, 18, barHeight, palette[bar === 0 ? 'value' : 'reference']);
      label(svg, barX, bottom - barHeight - 10, fixed(height, 1), { align: 'middle', size: 12 });
      label(svg, barX, bottom + 12, bar === 0 ? '近' : '遠', { align: 'middle', size: 12 });
    });
  });
}

// ---- overview --------------------------------------------------------------------------------------

const overviewBoxes = [
  '頂点 (x, y, z, 1)',
  '行列 S → R → T → P',
  '頂点シェーダー（URP）',
  'ラスタライズと補間',
  'フラグメントシェーダー',
];

const overviewNotes = [
  'メッシュの頂点は、物ごとの座標（オブジェクト空間）で書かれています。',
  '拡大縮小 S、回転 R、平行移動 T、投影 P を掛け合わせると、1枚の 4×4 行列になります。',
  '頂点シェーダーがその行列を頂点に掛け、画面を基準にした座標（クリップ空間）を返します。',
  'GPU が三角形の内側の画素を探し、頂点の値を場所に合わせて混ぜます。',
  'フラグメントシェーダーが、混ざった値から画素の色を決めます。',
];

const objectTriangle: Point[] = [[-0.45, -0.4], [0.45, -0.4], [0, 0.45]];
const placedTriangle: Point[] = [[-0.62, -0.18], [0.35, -0.62], [0.55, 0.66]];

function barycentric(p: Point, [a, b, c]: Point[]): Vec3 {
  const area = (b![1] - c![1]) * (a![0] - c![0]) + (c![0] - b![0]) * (a![1] - c![1]);
  const u = ((b![1] - c![1]) * (p[0] - c![0]) + (c![0] - b![0]) * (p[1] - c![1])) / area;
  const v = ((c![1] - a![1]) * (p[0] - c![0]) + (a![0] - c![0]) * (p[1] - c![1])) / area;
  return [u, v, 1 - u - v];
}

function renderOverview(stage: HTMLElement, step: number, width: number, description: string) {
  const w = Math.min(width, 480);
  const size = Math.min(w - 16, 230);
  const top = 28;
  const boxTop = top + size + 18;
  const svg = canvas(stage, w, boxTop + overviewBoxes.length * 48 - 8, description);
  const left = (w - size) / 2;
  const map = ([x, y]: Point): Point => [left + ((x + 1) / 2) * size, top + ((1 - y) / 2) * size];
  label(svg, w / 2, 12, ['オブジェクト空間', '行列で動かした位置', 'クリップ空間（−1〜1）', '画素の場所', '画素の色'][step]!,
    { align: 'middle', size: 12, bold: true });
  rect(svg, left, top, size, size, 'none', palette.neutral, { rx: 6 });
  if (step >= 3) {
    const cells = 12;
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        const center: Point = [((x + 0.5) / cells) * 2 - 1, 1 - ((y + 0.5) / cells) * 2];
        const weights = barycentric(center, placedTriangle);
        if (weights.some((value) => value < 0)) continue;
        rect(svg, left + (x * size) / cells, top + (y * size) / cells, size / cells - 1, size / cells - 1,
          step === 3 ? palette.neutral : rgb(...weights));
      }
    }
    polygon(svg, placedTriangle.map(map), 'neutral', 0);
  } else {
    line(svg, map([-0.95, 0]), map([0.95, 0]), 'neutral', 1);
    line(svg, map([0, -0.95]), map([0, 0.95]), 'neutral', 1);
    if (step === 1) polygon(svg, objectTriangle.map(map), 'neutral', 0, '4 4');
    const triangle = step === 0 ? objectTriangle : placedTriangle;
    polygon(svg, triangle.map(map), step === 0 ? 'reference' : 'value');
    triangle.forEach((point, index) => dot(svg, map(point), 5, [rgb(1, 0, 0), rgb(0, 0.7, 0), rgb(0.1, 0.4, 1)][index]!));
  }
  overviewBoxes.forEach((text, index) => {
    const y = boxTop + index * 48;
    box(svg, 8, y, w - 16, 32, [text], index === step ? 'accent' : 'neutral');
    if (index === step) rect(svg, 8, y, w - 16, 32, 'none', palette.accent, { rx: 8, 'stroke-width': 2.5 });
    if (index > 0) arrow(svg, w / 2, y - 15, w / 2, y - 2, 'neutral');
  });
}

// ---- shader-pipeline -------------------------------------------------------------------------------

const vertices: { name: string; position: Vec3; uv: Point }[] = [
  { name: 'V0', position: [-0.5, -0.5, 0], uv: [0, 0] },
  { name: 'V1', position: [0.5, -0.5, 0], uv: [1, 0] },
  { name: 'V2', position: [0, 0.5, 0], uv: [0.5, 1] },
];
const weights: Vec3 = [0.25, 0.25, 0.5];
const mixed = {
  uv: [0, 1].map((axis) => vertices.reduce((sum, v, i) => sum + v.uv[axis]! * weights[i]!, 0)) as Point,
  position: [0, 1, 2].map((axis) => vertices.reduce((sum, v, i) => sum + v.position[axis]! * weights[i]!, 0)) as Vec3,
};

const pipelineNotes = [
  'VertexData：頂点ごとに、位置（POSITION）と UV（TEXCOORD0）を受け取ります。',
  'MyVertexProgram：TransformObjectToHClip で画面を基準にした位置を求め、UV と元の位置を Interpolators に載せます。',
  `Interpolators：画素 P は V0・V1・V2 を ${weights.join('・')} の割合で混ぜた場所です。uv = ${tuple(mixed.uv)}、localPosition = ${tuple(mixed.position)} が届きます。`,
  'MyFragmentProgram：混ざった値から色を返します。UV 表示は (frac(u), frac(v), 0) で、frac は 0 以上 1 未満の小数部だけを取り出します。LocalPos 表示は位置に 0.5 を足した色です。',
];

function renderPipeline(stage: HTMLElement, step: number, width: number, description: string) {
  const w = Math.min(width, 480);
  const size = Math.min(w - 16, 220);
  const top = 34;
  const infoTop = top + size + 34;
  const svg = canvas(stage, w, infoTop + 104, description);
  const names = ['VertexData', 'MyVertexProgram', 'Interpolators', 'MyFragmentProgram'];
  label(svg, w / 2, 14, `${step + 1}. ${names[step]}`, { align: 'middle', bold: true, tone: 'accent' });
  // Object space before the vertex program, the screen frame afterwards.
  const scale = step === 0 ? size * 0.6 : size * 0.72;
  const map = (p: Vec3): Point => [w / 2 + p[0] * scale, top + size / 2 - p[1] * scale];
  rect(svg, (w - size) / 2, top, size, size, 'none', palette.neutral, { rx: 6, 'stroke-dasharray': step === 0 ? '5 4' : 'none' });
  const corners = vertices.map((v) => map(v.position));
  polygon(svg, corners, step === 0 ? 'neutral' : 'reference', step >= 2 ? 0.22 : 0.08);
  vertices.forEach((vertex, index) => {
    const [x, y] = corners[index]!;
    dot(svg, [x, y], 6, rgb(vertex.uv[0], vertex.uv[1], 0), palette.text);
    label(svg, x, index === 2 ? y - 17 : y + 19, vertex.name, { align: 'middle', size: 12, bold: true });
  });
  if (step >= 2) {
    const p = map(mixed.position);
    for (const corner of corners) line(svg, p, corner, 'accent', 1, '3 3');
    dot(svg, p, 6, step === 3 ? rgb(mixed.uv[0], mixed.uv[1], 0) : surface, palette.accent);
    label(svg, p[0] + 16, p[1] - 2, 'P', { align: 'middle', bold: true, tone: 'accent' });
  }
  label(svg, w / 2, top + size + 16, step === 0 ? '物ごとの座標' : '画面の中の位置', { align: 'middle', size: 12 });

  if (step === 3) {
    const half = (w - 24) / 2;
    const swatches: [string, string][] = [
      ['UV 表示', rgb(mixed.uv[0], mixed.uv[1], 0)],
      ['LocalPos 表示', rgb(mixed.position[0] + 0.5, mixed.position[1] + 0.5, mixed.position[2] + 0.5)],
    ];
    swatches.forEach(([name, color], index) => {
      const x = 8 + index * (half + 8);
      rect(svg, x, infoTop, half, 62, color, palette.neutral, { rx: 8 });
      label(svg, x + half / 2, infoTop + 80, name, { align: 'middle', size: 12 });
    });
    return;
  }
  const rows = step === 2
    ? [`重み ${weights.join(' / ')}`, `uv ${tuple(mixed.uv)}`, `local ${tuple(mixed.position)}`]
    : vertices.map((v) => step === 0
      ? `${v.name} pos ${tuple(v.position, 1)} uv ${tuple(v.uv, 1)}`
      : `${v.name} uv ${tuple(v.uv, 1)} local ${tuple(v.position, 1)}`);
  rect(svg, 4, infoTop, w - 8, 92, `color-mix(in srgb, ${palette.accent} 7%, ${surface})`, palette.neutral, { rx: 8 });
  rows.forEach((row, index) => label(svg, w / 2, infoTop + 20 + index * 26, row, { align: 'middle', size: 12 }));
}

// ---- uv-tiling-offset ------------------------------------------------------------------------------

interface UvState { tiling: number; offset: number }
const screenUv: Point = [0.8, 0.6];

const sample = (uv: Point, { tiling, offset }: UvState): Point => [uv[0] * tiling + offset, uv[1] * tiling + offset];
const repeat = (value: number) => value - Math.floor(value);
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const texel = (u: number, v: number) => {
  if (Math.abs(u - 0.5) < 0.03 || Math.abs(v - 0.5) < 0.03) return 'rgb(24, 28, 40)';
  return v < 0.5 ? (u < 0.5 ? 'rgb(225, 70, 70)' : 'rgb(60, 180, 90)') : (u < 0.5 ? 'rgb(60, 110, 225)' : 'rgb(240, 200, 50)');
};

function uvNotes(state: UvState): string[] {
  const uv = sample(screenUv, state);
  return [
    `画面の点 uv = ${tuple(screenUv)} は、uv × ${state.tiling} + ${state.offset} で ${tuple(uv)} を読みます。`,
    `Repeat は小数の部分だけを使います。読む場所は ${tuple([repeat(uv[0]), repeat(uv[1])])} です。画像が何度も並びます。`,
    `Clamp は 0〜1 の外を端に切り詰めます。読む場所は ${tuple([clamp(uv[0]), clamp(uv[1])])} です。端の色が伸びます。`,
  ];
}

function renderUv(stage: HTMLElement, step: number, width: number, state: UvState, description: string) {
  const w = Math.min(width, 480);
  const size = Math.min(w - 40, 240);
  const top = 30;
  const previewTop = top + size + 78;
  const preview = Math.min((w - 24) / 2, 150);
  const svg = canvas(stage, w, previewTop + preview + 8, description);
  label(svg, w / 2, 12, '画像の座標（四角は 0〜1 の範囲）', { align: 'middle', size: 12, bold: true });
  const low = -0.5;
  const span = 4.5;
  const left = (w - size) / 2 + 8;
  const map = ([u, v]: Point): Point => [left + ((u - low) / span) * size, top + size - ((v - low) / span) * size];
  const unit = size / span;
  rect(svg, left, top, size, size, 'none', palette.neutral, { rx: 4 });
  // The texture itself, and faintly what Repeat or Clamp see around it.
  const cells = 36;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const u = low + ((x + 0.5) / cells) * span;
      const v = low + ((y + 0.5) / cells) * span;
      const inside = u >= 0 && u < 1 && v >= 0 && v < 1;
      if (!inside && step === 0) continue;
      const color = step === 2 ? texel(clamp(u), clamp(v)) : texel(repeat(u), repeat(v));
      rect(svg, left + (x * size) / cells, top + size - ((y + 1) * size) / cells, size / cells, size / cells, color,
        'none', { 'fill-opacity': inside ? 1 : 0.3 });
    }
  }
  rect(svg, map([0, 1])[0], map([0, 1])[1], unit, unit, 'none', palette.text, { 'stroke-width': 2 });
  for (let tick = 0; tick <= 3; tick++) {
    label(svg, map([tick, low])[0], top + size + 12, String(tick), { align: 'middle', size: 12 });
    label(svg, left - 8, map([low, tick])[1], String(tick), { align: 'end', size: 12 });
  }
  const uv = sample(screenUv, state);
  const read: Point = step === 2 ? [clamp(uv[0]), clamp(uv[1])] : [repeat(uv[0]), repeat(uv[1])];
  if (step > 0) line(svg, map(uv), map(read), 'accent', 1.5, '4 3');
  dot(svg, map(uv), 6, surface, palette.text);
  if (step > 0) dot(svg, map(read), 5, palette.accent, surface);
  label(svg, w / 2, top + size + 32, `○ uv' = ${tuple(uv)}`, { align: 'middle', size: 12 });
  label(svg, w / 2, top + size + 50, step === 0 ? '● 読む場所は次の段階で' : `● 読む場所 ${tuple(read)}`,
    { align: 'middle', size: 12, tone: 'accent' });

  const modes: [string, (value: number) => number][] = [['Repeat', repeat], ['Clamp', clamp]];
  const total = preview * 2 + 8;
  modes.forEach(([name, wrap], index) => {
    const x = (w - total) / 2 + index * (preview + 8);
    const pixels = 20;
    for (let j = 0; j < pixels; j++) {
      for (let i = 0; i < pixels; i++) {
        const at = sample([(i + 0.5) / pixels, (j + 0.5) / pixels], state);
        rect(svg, x + (i * preview) / pixels, previewTop + preview - ((j + 1) * preview) / pixels,
          preview / pixels, preview / pixels, texel(wrap(at[0]), wrap(at[1])));
      }
    }
    const active = step === index + 1;
    rect(svg, x, previewTop, preview, preview, 'none', active ? palette.accent : palette.neutral,
      { 'stroke-width': active ? 3 : 1 });
    dot(svg, [x + screenUv[0] * preview, previewTop + (1 - screenUv[1]) * preview], 5, 'none', 'white');
    label(svg, x + preview / 2, previewTop - 10, `貼った面: ${name}`, { align: 'middle', size: 12, bold: active });
  });
}

// ---- mipmaps-filtering -----------------------------------------------------------------------------

interface MipState { x: number; distance: number }
const texels: Vec3[][] = [
  [[0.9, 0.3, 0.3], [0.95, 0.75, 0.2], [0.2, 0.7, 0.35], [0.25, 0.45, 0.9]],
  [[0.95, 0.9, 0.85], [0.9, 0.3, 0.3], [0.95, 0.75, 0.2], [0.2, 0.7, 0.35]],
  [[0.25, 0.45, 0.9], [0.95, 0.9, 0.85], [0.9, 0.3, 0.3], [0.95, 0.75, 0.2]],
  [[0.2, 0.7, 0.35], [0.25, 0.45, 0.9], [0.95, 0.9, 0.85], [0.9, 0.3, 0.3]],
];
const sampleRow = 0.4;
const mipLevel = (distance: number) => Math.min(2, Math.max(0, Math.round(Math.log2(distance))));

function bilinear(u: number, v: number) {
  const x = u * 4 - 0.5;
  const y = v * 4 - 0.5;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = x - x0;
  const ty = y - y0;
  const at = (index: number) => Math.min(3, Math.max(0, index));
  const parts = [
    { x: at(x0), y: at(y0), weight: (1 - tx) * (1 - ty) },
    { x: at(x0 + 1), y: at(y0), weight: tx * (1 - ty) },
    { x: at(x0), y: at(y0 + 1), weight: (1 - tx) * ty },
    { x: at(x0 + 1), y: at(y0 + 1), weight: tx * ty },
  ];
  const color = [0, 1, 2].map((channel) =>
    parts.reduce((sum, part) => sum + texels[part.y]![part.x]![channel]! * part.weight, 0)) as Vec3;
  return { parts, color };
}

const nearest = (u: number, v: number) => ({ x: Math.min(3, Math.floor(u * 4)), y: Math.min(3, Math.floor(v * 4)) });

function mipNotes(state: MipState): string[] {
  const near = nearest(state.x, sampleRow);
  const level = mipLevel(state.distance);
  const color = bilinear(state.x, sampleRow).color.map((value) => Math.round(value * 255));
  return [
    `Point：読む位置にいちばん近い画素（左から ${near.x + 1} 番目、下から ${near.y + 1} 番目）の色をそのまま使います。`,
    `Bilinear：周りの4画素を、近いほど大きい割合で混ぜます。結果は RGB(${color.join(', ')}) です。`,
    `ミップマップ：距離が ${state.distance} 倍なので、画像が約 1/${state.distance} の大きさに写ります。レベル ${level}（${4 >> level}×${4 >> level}）を読みます。レベル 0 が上の 4×4 の画像です。`,
  ];
}

function renderMip(stage: HTMLElement, step: number, width: number, state: MipState, description: string) {
  const w = Math.min(width, 480);
  const cell = Math.min(56, (w - 16) / 4);
  const grid = cell * 4;
  const top = 30;
  const resultTop = top + grid + 14;
  const chainTop = resultTop + 92;
  const svg = canvas(stage, w, chainTop + 96, description);
  label(svg, w / 2, 12, '4×4 画素の拡大図', { align: 'middle', size: 12, bold: true });
  const left = (w - grid) / 2;
  const place = (x: number, y: number): Point => [left + x * cell, top + (3 - y) * cell];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const [px, py] = place(x, y);
      rect(svg, px, py, cell, cell, rgb(...texels[y]![x]!), surface);
    }
  }
  const near = nearest(state.x, sampleRow);
  const blend = bilinear(state.x, sampleRow);
  const sampleX = left + state.x * grid;
  const sampleY = top + (1 - sampleRow) * grid;
  if (step === 0) {
    const [px, py] = place(near.x, near.y);
    rect(svg, px + 2, py + 2, cell - 4, cell - 4, 'none', palette.text, { 'stroke-width': 4 });
  } else if (step === 1) {
    // Edge texels can appear twice after clamping, so add the weights per texel.
    const totals = new Map<string, number>();
    for (const part of blend.parts) totals.set(`${part.x},${part.y}`, (totals.get(`${part.x},${part.y}`) ?? 0) + part.weight);
    for (const [key, weight] of totals) {
      const [x, y] = key.split(',').map(Number) as Point;
      const [px, py] = place(x, y);
      rect(svg, px + 2, py + 2, cell - 4, cell - 4, 'none', palette.text, { 'stroke-width': 3 });
      rect(svg, px + cell / 2 - 18, py + cell - 23, 36, 17, surface, 'none', { rx: 4 });
      label(svg, px + cell / 2, py + cell - 14, `${Math.round(weight * 100)}%`, { align: 'middle', size: 12 });
    }
  }
  dot(svg, [sampleX, sampleY], 5, 'white', 'black');

  const result = step === 0 ? texels[near.y]![near.x]! : blend.color;
  rect(svg, w / 2 - 36, resultTop, 72, 40, rgb(...result), palette.neutral, { rx: 6 });
  label(svg, w / 2, resultTop + 56, step === 0 ? 'Point の結果' : 'Bilinear の結果', { align: 'middle', size: 12 });

  const level = mipLevel(state.distance);
  label(svg, w / 2, chainTop - 10, `ミップマップ（距離 ${state.distance}）`, { align: 'middle', size: 12, bold: true });
  const sizes = [56, 36, 22];
  const total = sizes.reduce((sum, value) => sum + value, 0) + 2 * 26;
  let x = (w - total) / 2;
  sizes.forEach((size, index) => {
    // Each smaller level holds the average of the texels it covers.
    const parts = 4 >> index;
    const block = 4 / parts;
    for (let j = 0; j < parts; j++) {
      for (let i = 0; i < parts; i++) {
        const color = [0, 1, 2].map((channel) => {
          let sum = 0;
          for (let b = 0; b < block; b++) {
            for (let a = 0; a < block; a++) sum += texels[j * block + b]![i * block + a]![channel]!;
          }
          return sum / (block * block);
        }) as Vec3;
        rect(svg, x + (i * size) / parts, chainTop + 6 + ((parts - 1 - j) * size) / parts, size / parts, size / parts, rgb(...color));
      }
    }
    if (index === level) {
      rect(svg, x - 3, chainTop + 3, size + 6, size + 6, 'none', palette.accent, { 'stroke-width': 3 });
    }
    label(svg, x + size / 2, chainTop + 78, `${parts}×${parts}`, { align: 'middle', size: 12, bold: index === level });
    x += size + 26;
  });
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering の行列とシェーダー',
  summary: '頂点を行列で動かし、投影し、シェーダーで画像の色を読むまでを、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'overview';
    const trs: TrsState = { x: 25, y: 35, move: 1 };
    const uv: UvState = { tiling: 2, offset: 0.25 };
    const mip: MipState = { x: 0.45, distance: 2 };
    let focal = 4;
    const notes = (): string[] => {
      switch (kind) {
        case 'overview': return overviewNotes;
        case 'matrix-trs': return trsNotes(trs);
        case 'projection': return projectionNotes(focal);
        case 'shader-pipeline': return pipelineNotes;
        case 'uv-tiling-offset': return uvNotes(uv);
        case 'mipmaps-filtering': return mipNotes(mip);
      }
    };

    return mountPlayer(el, ctx, {
      title: titles[kind],
      summary: notes().join(' '),
      steps: notes,
      setup(controls, reset) {
        const bind = (apply: (value: number) => void) => (value: number) => {
          apply(value);
          reset();
        };
        if (kind === 'matrix-trs') {
          slider(controls, 'X 回転', -90, 90, 5, trs.x, (v) => `${v}°`, bind((v) => { trs.x = v; }));
          slider(controls, 'Y 回転', -90, 90, 5, trs.y, (v) => `${v}°`, bind((v) => { trs.y = v; }));
          slider(controls, '移動量 X', -1, 1, 0.5, trs.move, (v) => v.toFixed(1), bind((v) => { trs.move = v; }));
        } else if (kind === 'projection') {
          slider(controls, '焦点距離 f', 1, 8, 0.5, focal, (v) => String(v), bind((v) => { focal = v; }));
        } else if (kind === 'uv-tiling-offset') {
          slider(controls, 'Tiling', 0.5, 3, 0.25, uv.tiling, (v) => String(v), bind((v) => { uv.tiling = v; }));
          slider(controls, 'Offset', -0.5, 1, 0.25, uv.offset, (v) => String(v), bind((v) => { uv.offset = v; }));
        } else if (kind === 'mipmaps-filtering') {
          slider(controls, '読む位置', 0.05, 0.95, 0.05, mip.x, (v) => v.toFixed(2), bind((v) => { mip.x = v; }));
          slider(controls, '面までの距離', 1, 4, 1, mip.distance, (v) => String(v), bind((v) => { mip.distance = v; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'overview') renderOverview(stage, step, width, description);
        else if (kind === 'matrix-trs') renderTrs(stage, step, width, trs, description);
        else if (kind === 'projection') renderProjection(stage, step, width, focal, description);
        else if (kind === 'shader-pipeline') renderPipeline(stage, step, width, description);
        else if (kind === 'uv-tiling-offset') renderUv(stage, step, width, uv, description);
        else renderMip(stage, step, width, mip, description);
      },
    });
  },
} satisfies VizModule;
