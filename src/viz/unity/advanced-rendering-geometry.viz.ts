import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

const kinds = [
  'flat-normal', 'wire-barycentric',
  'tess-factor', 'partition-edge', 'edge-length',
  'displacement', 'culling-bias',
] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'flat-normal': '頂点の法線を混ぜるか、三角形の法線を使うか',
  'wire-barycentric': '辺までの近さで線の色を混ぜる',
  'tess-factor': '係数 n で三角形を分ける',
  'partition-edge': '1本の辺を、係数でいくつに分けるか',
  'edge-length': '画面の上での長さから係数を決める',
  'displacement': '高さの画像で頂点を動かす',
  'culling-bias': '視界の外の三角形を捨てるときの余白',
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
  svgEl(svg, 'rect', { x, y, width: Math.max(0, width), height: Math.max(0, height), fill, stroke, ...extra });

const line = (svg: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, tone: Tone, width = 1.4, dash = '') =>
  svgEl(svg, 'line', {
    x1, y1, x2, y2, stroke: palette[tone], 'stroke-width': width,
    ...(dash && { 'stroke-dasharray': dash }),
  });

const circle = (svg: SVGSVGElement, x: number, y: number, r: number, fill: string, stroke = 'none') =>
  svgEl(svg, 'circle', { cx: x, cy: y, r, fill, stroke });

const polygon = (svg: SVGSVGElement, points: [number, number][], fill: string, stroke: string, width = 1.2) =>
  svgEl(svg, 'polygon', {
    points: points.map(([x, y]) => `${x},${y}`).join(' '), fill, stroke, 'stroke-width': width, 'stroke-linejoin': 'round',
  });

const polyline = (svg: SVGSVGElement, points: [number, number][], tone: Tone, width = 2, dash = '') =>
  svgEl(svg, 'polyline', {
    points: points.map(([x, y]) => `${x},${y}`).join(' '), fill: 'none', stroke: palette[tone], 'stroke-width': width,
    'stroke-linejoin': 'round', ...(dash && { 'stroke-dasharray': dash }),
  });

const fixed = (value: number, digits = 2) => {
  const text = value.toFixed(digits);
  return /^-0(\.0+)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
};
const mix = (a: Tone, percent: number) => `color-mix(in srgb, ${palette[a]} ${Math.round(percent)}%, ${surface})`;
const snap = (value: number) => Math.round(value * 10000) / 10000;
const radians = (degrees: number) => (degrees * Math.PI) / 180;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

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

// ---- flat-normal -----------------------------------------------------------------------------------
// 球の表面を横から切った断面です。3つの頂点 A・B・C は半径 1 の円の上（150°, 90°, 30°）にあり、
// 頂点の法線は、球のメッシュと同じく円の中心から外へ向かう向きです。三角形（ここでは辺 AB と BC）の法線は、
// 辺の真ん中の向き（120°, 60°）です。点 P は A から C まで、辺に沿って動きます（位置 0〜2、1 が B）。
// 明るさは max(0, 法線・光の向き)。光の向きは、真上から角度だけ傾けた向きです。

interface FlatState { light: number; mode: number; position: number }
const flatModes = ['なめらか', '平ら'];
const vertexAngles = [150, 90, 30];

const unitAt = (degrees: number): [number, number] => [Math.cos(radians(degrees)), Math.sin(radians(degrees))];
const angleOf = ([x, y]: [number, number]) => (Math.atan2(y, x) * 180) / Math.PI;

function flatModel(s: FlatState) {
  const face = s.position < 1 ? 0 : 1;
  const t = face === 0 ? s.position : s.position - 1;
  const a = unitAt(vertexAngles[face]!);
  const b = unitAt(vertexAngles[face + 1]!);
  const point: [number, number] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // なめらか：2つの頂点の法線を混ぜてから長さを 1 にします。
  const blended: [number, number] = [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t];
  const length = Math.hypot(blended[0], blended[1]);
  const smooth: [number, number] = [blended[0] / length, blended[1] / length];
  // 平ら：辺の向きに直角な、外向きの向きです。
  const faceNormal = unitAt((vertexAngles[face]! + vertexAngles[face + 1]!) / 2);
  const normal = s.mode === 0 ? smooth : faceNormal;
  const toLight = unitAt(90 - s.light);
  const brightness = Math.max(0, normal[0] * toLight[0] + normal[1] * toLight[1]);
  return { face, t, point, smooth, faceNormal, normal, toLight, brightness };
}

function brightnessAt(position: number, s: FlatState) {
  return flatModel({ ...s, position }).brightness;
}

function flatNotes(s: FlatState): string[] {
  const m = flatModel(s);
  const name = flatModes[s.mode]!;
  const vertexText = `頂点 A・B・C の法線は、球の中心から外への向き（${vertexAngles.join('°・')}°）です。辺 AB の法線は 120°、辺 BC の法線は 60° です。`;
  const normalText = s.mode === 0
    ? `なめらか：P は辺 ${m.face === 0 ? 'AB' : 'BC'} の ${fixed(m.t)} の所なので、2つの頂点の法線を ${fixed(1 - m.t)} : ${fixed(m.t)} で混ぜて長さを 1 にし、${fixed(angleOf(m.smooth), 0)}° になります。`
    : `平ら：P がどこにあっても、辺 ${m.face === 0 ? 'AB' : 'BC'} の法線 ${fixed(angleOf(m.faceNormal), 0)}° を使います。ddx・ddy の外積でも、geometry のプログラムでも、この向きになります。`;
  const left = brightnessAt(0, s);
  const middle = brightnessAt(0.5, s);
  const right = brightnessAt(0.95, s);
  const stripText = s.mode === 0
    ? `明るさ（法線と光の向きの内積）は、P で ${fixed(m.brightness)} です。辺 AB の上で ${fixed(left)}（A）→ ${fixed(middle)}（真ん中）→ ${fixed(right)}（B の手前）と少しずつ変わり、つなぎ目は見えません。`
    : `明るさは、P で ${fixed(m.brightness)} です。辺 AB の上はどこでも ${fixed(middle)}、辺 BC の上はどこでも ${fixed(brightnessAt(1.5, s))} で、B で急に変わります。三角形が1枚ずつ見えます。`;
  return [
    `${vertexText} 光は真上から ${s.light}° 傾いた向きから来ます。${name}の陰影で、点 P（位置 ${fixed(s.position)}）の明るさを調べます。`,
    `${name}の陰影の、点 P の法線です。${normalText}`,
    stripText,
  ];
}

function renderFlat(stage: HTMLElement, step: number, width: number, s: FlatState, description: string) {
  const w = Math.min(width, 480);
  const h = 300;
  const svg = canvas(stage, w, h, description);
  const m = flatModel(s);
  const cx = w / 2;
  const radius = Math.min(w * 0.36, 150);
  const cy = 80 + radius;
  const toScreen = ([x, y]: [number, number]): [number, number] => [cx + x * radius, cy - y * radius];
  const points = vertexAngles.map((angle) => toScreen(unitAt(angle)));
  // 円（本当の球の断面）は薄い点線、メッシュの辺は実線です。
  svgEl(svg, 'circle', { cx, cy, r: radius, fill: 'none', stroke: palette.neutral, 'stroke-width': 1, 'stroke-dasharray': '3 4' });
  polyline(svg, points, 'neutral', 2.4);
  const names = ['A', 'B', 'C'];
  points.forEach(([x, y], index) => {
    circle(svg, x, y, 4, palette.neutral);
    const n = unitAt(vertexAngles[index]!);
    if (step === 0 || s.mode === 0) arrow(svg, x, y, x + n[0] * 38, y - n[1] * 38, 'reference');
    label(svg, x + n[0] * 48, y - n[1] * 48 + 4, names[index]!, { size: 13, align: 'middle', bold: true });
  });
  if (step === 0 || s.mode === 1) {
    [120, 60].forEach((angle, index) => {
      const mid: [number, number] = [(points[index]![0] + points[index + 1]![0]) / 2, (points[index]![1] + points[index + 1]![1]) / 2];
      const n = unitAt(angle);
      arrow(svg, mid[0], mid[1], mid[0] + n[0] * 34, mid[1] - n[1] * 34, 'value');
    });
  }
  // 光の向き（左上の小さな矢印）。
  const toLight = m.toLight;
  arrow(svg, 34 + toLight[0] * 24, 34 - toLight[1] * 24, 34 - toLight[0] * 6, 34 + toLight[1] * 6, 'warning');
  label(svg, 34, 70, '光', { size: 12, align: 'middle', tone: 'warning' });
  if (step >= 1) {
    const [px, py] = toScreen(m.point);
    circle(svg, px, py, 6, palette.accent);
    arrow(svg, px, py, px + m.normal[0] * 56, py - m.normal[1] * 56, 'accent');
    label(svg, px - m.normal[0] * 18, py + m.normal[1] * 18 + 4, 'P', { size: 13, align: 'middle', tone: 'accent', bold: true });
  }
  if (step >= 2) {
    // 下の帯：A から C までの明るさです。
    const left = 24;
    const right = w - 24;
    const top = h - 46;
    const count = 40;
    for (let index = 0; index < count; index++) {
      const position = ((index + 0.5) / count) * 2;
      const value = brightnessAt(position, s);
      rect(svg, left + ((right - left) * index) / count, top, (right - left) / count + 0.6, 22, mix('neutral', 8 + value * 82));
    }
    rect(svg, left, top, right - left, 22, 'none', palette.neutral);
    const markerX = left + ((right - left) * s.position) / 2;
    line(svg, markerX, top - 6, markerX, top + 28, 'accent', 2);
    label(svg, left, top + 34, 'A', { size: 12 });
    label(svg, (left + right) / 2, top + 34, 'B', { size: 12, align: 'middle' });
    label(svg, right, top + 34, 'C', { size: 12, align: 'end' });
  }
  label(svg, w - 8, 14, `${flatModes[s.mode]}・P の明るさ ${fixed(m.brightness)}`, { size: 12, align: 'end', bold: true, tone: 'accent' });
}

// ---- wire-barycentric ------------------------------------------------------------------------------
// 画面の上の三角形です（単位は画素）。左の辺は縦で、反対の頂点 V2 は左の辺から右へ W ＝ 40 画素の所にあります。
// 点 P は左の辺から d 画素右の、縦の真ん中にあります。V2 の重心座標は d ÷ W、ほかの2つは (1 − d ÷ W) ÷ 2 です。
// 右へ1画素動くと V2 の重心座標は 1 ÷ W 変わり、上下に動いても変わらないので、fwidth（|ddx| ＋ |ddy|）は 1 ÷ W です。
// 線の色の混ぜ具合は smoothstep(太さ × fwidth, (太さ ＋ なめらかさ) × fwidth, 重心座標) です。

interface WireState { distance: number; thickness: number; smoothing: number }
const WireWidth = 40;

function wireModel(s: WireState) {
  const b2 = s.distance / WireWidth;
  const b0 = (1 - b2) / 2;
  const delta = 1 / WireWidth;
  const minimum = Math.min(b0, b2);
  const t = smoothstep(s.thickness * delta, (s.thickness + s.smoothing) * delta, minimum);
  return { b0, b1: b0, b2, delta, minimum, t };
}

const wireAt = (distance: number, s: WireState) => wireModel({ ...s, distance }).t;

function wireNotes(s: WireState): string[] {
  const m = wireModel(s);
  const percent = Math.round((1 - m.t) * 100);
  return [
    `太さ ${fixed(s.thickness, 1)}・なめらかさ ${fixed(s.smoothing, 1)} の線です。P は左の辺から ${fixed(s.distance, 1)} 画素の所です。重心座標は (${fixed(m.b0, 3)}, ${fixed(m.b1, 3)}, ${fixed(m.b2, 3)}) で、3つを足すと 1 です。一番小さい ${fixed(m.minimum, 3)} が、一番近い辺までの近さを表します。`,
    `右へ1画素動くと、V2 の重心座標は 1 ÷ ${WireWidth} ＝ ${fixed(m.delta, 3)} 変わります。上下では変わらないので fwidth は ${fixed(m.delta, 3)} です。${fixed(m.minimum, 3)} ÷ ${fixed(m.delta, 3)} ＝ ${fixed(m.minimum / m.delta, 1)} 画素ぶん、辺から離れています。`,
    `太さ ${fixed(s.thickness, 1)}・なめらかさ ${fixed(s.smoothing, 1)} なので、${fixed(s.thickness, 1)} 画素までは線の色、${fixed(s.thickness + s.smoothing, 1)} 画素からは面の色、その間は混ぜます。P は線の色が ${percent}%（smoothstep の値 ${fixed(m.t)}）です。`,
  ];
}

function renderWire(stage: HTMLElement, step: number, width: number, s: WireState, description: string) {
  const w = Math.min(width, 480);
  const h = 290;
  const svg = canvas(stage, w, h, description);
  const m = wireModel(s);
  // 上：三角形と P。三角形の幅 W を、図の上で scale 倍します。
  const left = 30;
  const scale = Math.min((w - 70) / WireWidth, 9);
  const top = 26;
  const height = 120;
  const v0: [number, number] = [left, top + height];
  const v1: [number, number] = [left, top];
  const v2: [number, number] = [left + WireWidth * scale, top + height / 2];
  polygon(svg, [v0, v1, v2], mix('value', 14), palette.neutral);
  const px = left + s.distance * scale;
  const py = top + height / 2;
  circle(svg, px, py, 5, palette.accent);
  label(svg, px + 8, py - 12, 'P', { size: 13, tone: 'accent', bold: true });
  label(svg, v1[0] - 4, v1[1] - 10, 'V1', { size: 12, align: 'middle' });
  label(svg, v0[0] - 4, v0[1] + 12, 'V0', { size: 12, align: 'middle' });
  label(svg, v2[0] + 4, v2[1] - 14, 'V2', { size: 12, align: 'end' });
  if (step >= 1) {
    line(svg, left, py + 18, px, py + 18, 'accent', 1.6);
    label(svg, (left + px) / 2, py + 30, `${fixed(s.distance, 1)} 画素`, { size: 12, align: 'middle', tone: 'accent' });
  }
  // 下：左の辺から 12 画素までの、1画素ずつの色の帯です。
  const stripTop = 196;
  const cells = 12;
  const cell = (w - 60) / cells;
  for (let index = 0; index < cells; index++) {
    const t = wireAt(index + 0.5, s);
    rect(svg, 30 + index * cell, stripTop, cell - 1, 26, mix('value', 14));
    rect(svg, 30 + index * cell, stripTop, cell - 1, 26, palette.text, 'none', { opacity: (1 - t) * 0.85 });
  }
  rect(svg, 30, stripTop, cells * cell, 26, 'none', palette.neutral);
  label(svg, 30, stripTop - 12, '辺', { size: 12 });
  label(svg, 30 + cells * cell, stripTop - 12, '12 画素', { size: 12, align: 'end' });
  if (step >= 2) {
    const thicknessX = 30 + Math.min(cells, s.thickness) * cell;
    const smoothX = 30 + Math.min(cells, s.thickness + s.smoothing) * cell;
    line(svg, thicknessX, stripTop - 4, thicknessX, stripTop + 34, 'warning', 2);
    line(svg, smoothX, stripTop - 4, smoothX, stripTop + 34, 'success', 2, '4 3');
    label(svg, 30, stripTop + 46, '■ 線の色', { size: 12, tone: 'warning' });
    label(svg, w - 30, stripTop + 46, '面の色 ▢', { size: 12, align: 'end', tone: 'success' });
  }
  const markerX = 30 + Math.min(cells, s.distance) * cell;
  line(svg, markerX, stripTop - 8, markerX, stripTop + 30, 'accent', 2.4);
  label(svg, w - 8, 14, `重心座標の最小 ${fixed(m.minimum, 3)}`, { size: 12, align: 'end', bold: true, tone: 'accent' });
}

// ---- tess-factor -----------------------------------------------------------------------------------
// 係数 n（整数、どの辺も内側も同じ n）で、三角形1つがどう分かれるかです。
// 外側の輪は、辺を n 個に分けた 3n 個の点です。その内側に、係数 n − 2 の三角形が入れ子になります（n − 2 が 0 なら真ん中の1点、
// 1 なら三角形1つ）。隣り合う2つの輪の間は、外側の辺の数 3n と内側の辺の数 3(n − 2) を足した数の三角形でつなぎます。

interface TessState { factor: number }

function triangleCount(n: number): number {
  if (n <= 1) return 1;
  if (n === 2) return 6;
  return 3 * n + 3 * (n - 2) + triangleCount(n - 2);
}

type Point = [number, number];

// 輪の点です。corners は三角形の3つの角、segments は1辺の分け方です。
function ringPoints(corners: Point[], segments: number): Point[] {
  if (segments === 0) {
    const cx = (corners[0]![0] + corners[1]![0] + corners[2]![0]) / 3;
    const cy = (corners[0]![1] + corners[1]![1] + corners[2]![1]) / 3;
    return [[cx, cy]];
  }
  const points: Point[] = [];
  for (let side = 0; side < 3; side++) {
    const a = corners[side]!;
    const b = corners[(side + 1) % 3]!;
    for (let index = 0; index < segments; index++) {
      const t = index / segments;
      points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return points;
}

function shrink(corners: Point[], factor: number): Point[] {
  const cx = (corners[0]![0] + corners[1]![0] + corners[2]![0]) / 3;
  const cy = (corners[0]![1] + corners[1]![1] + corners[2]![1]) / 3;
  return corners.map(([x, y]) => [cx + (x - cx) * factor, cy + (y - cy) * factor] as Point);
}

// 2つの輪の間を三角形でつなぎます（周りの割合が小さい方の点から順に進めます）。
function stripTriangles(outer: Point[], inner: Point[]): [Point, Point, Point][] {
  const result: [Point, Point, Point][] = [];
  const outerCount = outer.length;
  const innerCount = inner.length;
  if (innerCount === 1) {
    for (let index = 0; index < outerCount; index++) result.push([outer[index]!, outer[(index + 1) % outerCount]!, inner[0]!]);
    return result;
  }
  let i = 0;
  let j = 0;
  while (i < outerCount || j < innerCount) {
    const nextOuter = (i + 1) / outerCount;
    const nextInner = (j + 1) / innerCount;
    if (j >= innerCount || (i < outerCount && nextOuter <= nextInner)) {
      result.push([outer[i % outerCount]!, outer[(i + 1) % outerCount]!, inner[j % innerCount]!]);
      i += 1;
    } else {
      result.push([inner[j % innerCount]!, inner[(j + 1) % innerCount]!, outer[i % outerCount]!]);
      j += 1;
    }
  }
  return result;
}

function tessellate(corners: Point[], n: number): { triangles: [Point, Point, Point][]; rings: Point[][] } {
  if (n <= 1) return { triangles: [[corners[0]!, corners[1]!, corners[2]!]], rings: [corners] };
  const outer = ringPoints(corners, n);
  const innerCorners = shrink(corners, (n - 2) / n);
  const inner = ringPoints(innerCorners, n - 2);
  const triangles = stripTriangles(outer, inner);
  if (n - 2 >= 1) {
    const rest = tessellate(innerCorners, n - 2);
    return { triangles: [...triangles, ...rest.triangles], rings: [outer, ...rest.rings] };
  }
  return { triangles, rings: [outer, inner] };
}

function tessNotes(s: TessState): string[] {
  const n = s.factor;
  const inner = n - 2;
  const innerText = n === 1 ? '係数 1 は分けないので、内側の輪はありません。'
    : inner === 0 ? '内側の係数は 2 − 2 ＝ 0 なので、内側は真ん中の1点です。'
      : `内側に、係数 ${n} − 2 ＝ ${inner} の三角形が入ります（${inner === 1 ? '分けない三角形1つ' : `さらに同じ分け方で ${triangleCount(inner)} 個`}）。`;
  const ring = n === 1 ? 0 : 3 * n + 3 * Math.max(0, inner);
  const countText = n === 1
    ? '三角形は 1 個のままです。'
    : `外側の輪と内側の間は、外の辺 ${3 * n} 本と内の辺 ${3 * Math.max(0, inner)} 本で ${ring} 個の三角形です。合わせて ${triangleCount(n)} 個、四角形（三角形2つ）なら ${triangleCount(n) * 2} 個です。`;
  return [
    `係数 ${n}：外側の3つの辺を、それぞれ ${n} 個に分けます（点は ${n === 1 ? 3 : 3 * n} 個）。`,
    innerText,
    countText,
  ];
}

function renderTess(stage: HTMLElement, step: number, width: number, s: TessState, description: string) {
  const w = Math.min(width, 480);
  const h = 290;
  const svg = canvas(stage, w, h, description);
  const size = Math.min(w - 60, 300);
  const cx = w / 2;
  const top = 30;
  const triangleHeight = (size * Math.sqrt(3)) / 2;
  const corners: Point[] = [[cx - size / 2, top + triangleHeight], [cx, top], [cx + size / 2, top + triangleHeight]];
  const { triangles, rings } = tessellate(corners, s.factor);
  polygon(svg, corners, mix('value', 10), palette.neutral, 2);
  if (step >= 2) {
    triangles.forEach((triangle) => polygon(svg, triangle, 'none', palette.reference, 1));
  } else if (step >= 1) {
    rings.slice(1).forEach((ring) => {
      if (ring.length === 1) circle(svg, ring[0]![0], ring[0]![1], 4, palette.accent);
      else polygon(svg, [...ring], 'none', palette.accent, 1.6);
    });
  }
  (rings[0] ?? corners).forEach(([x, y]) => circle(svg, x, y, 3.4, palette.warning));
  const caption = [
    `外側の辺を ${s.factor} 個ずつ`,
    s.factor <= 2 ? (s.factor === 1 ? '内側なし' : '内側は1点') : `内側は係数 ${s.factor - 2}`,
    `三角形 ${triangleCount(s.factor)} 個`,
  ][step]!;
  label(svg, w / 2, h - 18, caption, { align: 'middle', size: 14, bold: true, tone: 'accent' });
}

// ---- partition-edge --------------------------------------------------------------------------------
// 1本の辺を、係数 f と数え方でいくつに分けるかです。
// integer：f を整数に切り上げ、同じ長さに分けます。
// fractional_odd：f を奇数に切り上げた N 個に分けます。N − 2 個の古い区切りに、新しい区切りが2つ加わり、
//   新しい2つの部分の長さは t ÷ N（t ＝ (f − (N − 2)) ÷ 2）、残りの N − 2 個は余りを同じ長さで分けます。
//   t が 1 になると N 個がそろい、t が 0 に近いと N − 2 個の等分に近づくので、係数につれてなめらかに変わります。
// fractional_even：f を偶数に切り上げた N 個に分けます（2 より小さい係数は 2）。分け方は fractional_odd と同じです。
// 短い2つは、辺の真ん中をはさんで左右対称の位置に入ります。係数 2.5 の撮影画像で、
// fractional_odd が約 0.25・0.5・0.25、fractional_even が約 0.44・0.06・0.06・0.44 と、この式と同じになることを確かめました。

interface PartitionState { factor: number; mode: number }
const partitionModes = ['integer', 'fractional_odd', 'fractional_even'];

function partition(f: number, mode: number): number[] {
  if (mode === 0) {
    const count = Math.max(1, Math.ceil(f - 1e-9));
    return Array.from({ length: count }, () => 1 / count);
  }
  const factor = mode === 2 ? Math.max(2, f) : Math.max(1, f);
  let count = Math.ceil(factor - 1e-9);
  if (mode === 1 && count % 2 === 0) count += 1;
  if (mode === 2 && count % 2 === 1) count += 1;
  if (count === 1) return [1];
  const grow = (factor - (count - 2)) / 2;
  const partial = grow / count;
  const full = count > 2 ? (1 - 2 * partial) / (count - 2) : 0;
  // 長い所を左右に半分ずつ並べ、短い2つを真ん中の両側に置きます。
  const half = (count - 2) / 2;
  const leftFull = Math.floor(half);
  const rightFull = count - 2 - leftFull;
  const center = (count - 2) % 2 === 1;
  if (center) {
    return [...Array(leftFull).fill(full), partial, full, partial, ...Array(rightFull - 1).fill(full)];
  }
  return [...Array(leftFull).fill(full), partial, partial, ...Array(rightFull).fill(full)];
}

function partitionNotes(s: PartitionState): string[] {
  const pieces = partition(s.factor, s.mode);
  const name = partitionModes[s.mode]!;
  const count = pieces.length;
  const longest = Math.max(...pieces);
  const shortest = Math.min(...pieces);
  const rounding = s.mode === 0
    ? `integer は ${fixed(s.factor)} を整数に切り上げて ${count} にします。`
    : s.mode === 1
      ? `fractional_odd は ${fixed(s.factor)} を奇数に切り上げて ${count} にします。`
      : `fractional_even は ${fixed(Math.max(2, s.factor))} を偶数に切り上げて ${count} にします${s.factor < 2 ? '（2 より小さい係数は 2 として扱います）' : ''}。`;
  const lengthText = s.mode === 0 || count <= 2 || longest - shortest < 1e-6
    ? `${count} 個とも同じ長さ ${fixed(1 / count, 3)} です。`
    : `辺の長さを 1 として、長い所 ${fixed(longest, 3)} が ${count - 2} 個、真ん中の近くに新しく加わった短い所 ${fixed(shortest, 3)} が2個です。`;
  const smooth = s.mode === 0
    ? '係数を少し変えただけで、切り上げた数が変わる所で分け方が急に変わります。'
    : '係数を少しずつ上げると、短い2つが少しずつ伸び、ちょうど次の数になると全部そろいます。急に変わりません。';
  return [`係数 ${fixed(s.factor)}、${name}：${rounding}`, lengthText, smooth];
}

function renderPartition(stage: HTMLElement, step: number, width: number, s: PartitionState, description: string) {
  const w = Math.min(width, 480);
  const h = 220;
  const svg = canvas(stage, w, h, description);
  const left = 24;
  const right = w - 24;
  const y = 96;
  const pieces = partition(s.factor, s.mode);
  const longest = Math.max(...pieces);
  let x = left;
  pieces.forEach((piece, index) => {
    const next = x + (right - left) * piece;
    const short = s.mode > 0 && piece < longest - 1e-6;
    rect(svg, x, y - 14, next - x, 28, step >= 1 ? mix(short ? 'warning' : 'value', short ? 30 : 18) : mix('neutral', 8), palette.neutral);
    if (step >= 1 && next - x > 34) {
      label(svg, (x + next) / 2, y + 30, fixed(piece, 2), { size: 12, align: 'middle', tone: short ? 'warning' : 'value' });
    }
    circle(svg, x, y, 3.6, palette.accent);
    if (index === pieces.length - 1) circle(svg, next, y, 3.6, palette.accent);
    x = next;
  });
  label(svg, left, 30, `${partitionModes[s.mode]}・係数 ${fixed(s.factor)}`, { size: 13, bold: true });
  label(svg, right, 30, `${pieces.length} 個`, { size: 13, bold: true, align: 'end', tone: 'accent' });
  if (step >= 2) {
    label(svg, w / 2, h - 30, s.mode === 0 ? '切り上げる所で急に変わる' : '短い2つが伸びて、なめらかに変わる',
      { size: 13, align: 'middle', bold: true, tone: 'accent' });
  }
}

// ---- edge-length -----------------------------------------------------------------------------------
// Edge の係数は、辺の長さ（世界の単位）× 画面の高さ（画素）÷（なってほしい長さ（画素）× カメラまでの距離）です。
// 辺の長さ ÷ 距離 × 画面の高さ は、画角がおよそ 53° のときの、辺の画面の上での長さ（画素）です。
// ここでは辺の長さ 1、画面の高さ 1080 画素とします。係数は 1〜64 に収まり、fractional_odd で奇数に切り上げた数に分かれます。

interface EdgeState { distance: number; target: number }
const ScreenHeight = 1080;

function edgeModel(s: EdgeState) {
  const pixels = ScreenHeight / s.distance;
  const raw = pixels / s.target;
  const factor = clamp(raw, 1, 64);
  let pieces = Math.ceil(factor - 1e-9);
  if (pieces % 2 === 0) pieces += 1;
  return { pixels, raw, factor, pieces };
}

function edgeNotes(s: EdgeState): string[] {
  const m = edgeModel(s);
  const limit = m.raw > 64 ? `64 より大きいので、GPU は 64 にします。`
    : m.raw < 1 ? `1 より小さいので 1（分けない）にします。` : 'この値をそのまま係数にします。';
  return [
    `1本を ${s.target} 画素ほどにしたい設定です。長さ 1 の辺が、カメラから ${s.distance} 離れています。画面の高さ ${ScreenHeight} 画素 × 1 ÷ ${s.distance} ＝ ${fixed(m.pixels, 1)} 画素ほどの長さに見えます。`,
    `1本を ${s.target} 画素ずつにしたいので、${fixed(m.pixels, 1)} ÷ ${s.target} ＝ ${fixed(m.raw, 2)} です。${limit}`,
    `係数 ${fixed(m.factor, 2)} を fractional_odd で数えると、辺は ${m.pieces} 個に分かれます。近づくほど係数が大きくなり、遠い物は少なく分けます。`,
  ];
}

function renderEdge(stage: HTMLElement, step: number, width: number, s: EdgeState, description: string) {
  const w = Math.min(width, 480);
  const h = 240;
  const svg = canvas(stage, w, h, description);
  const m = edgeModel(s);
  // 上：横から見た図。左に目、右へ距離 d の所に縦の辺。
  const eyeX = 30;
  const axisY = 80;
  const maxDistance = 20;
  const edgeX = eyeX + ((w - 80) * s.distance) / maxDistance;
  circle(svg, eyeX, axisY, 6, palette.text);
  label(svg, eyeX, axisY + 20, '目', { size: 12, align: 'middle' });
  line(svg, edgeX, axisY - 26, edgeX, axisY + 26, 'value', 3);
  line(svg, eyeX, axisY, edgeX, axisY - 26, 'neutral', 1, '3 3');
  line(svg, eyeX, axisY, edgeX, axisY + 26, 'neutral', 1, '3 3');
  label(svg, (eyeX + edgeX) / 2, axisY + 40, `距離 ${s.distance}`, { size: 12, align: 'middle' });
  label(svg, Math.min(edgeX + 8, w - 8), axisY - 34, '辺 1', { size: 12, align: Math.min(edgeX + 8, w - 8) > w - 40 ? 'end' : 'start', tone: 'value' });
  // 下：画面の上での長さを横棒で。1080 画素を図の幅にします。
  const barLeft = 24;
  const barRight = w - 24;
  const barY = 160;
  const barLength = ((barRight - barLeft) * Math.min(m.pixels, ScreenHeight)) / ScreenHeight;
  rect(svg, barLeft, barY - 10, barRight - barLeft, 20, mix('neutral', 6), palette.neutral);
  rect(svg, barLeft, barY - 10, barLength, 20, mix('value', 26));
  label(svg, barLeft, barY - 22, `画面の上で ${fixed(m.pixels, 0)} 画素`, { size: 12 });
  for (let index = 1; index < m.pieces; index++) {
    const x = barLeft + (barLength * index) / m.pieces;
    line(svg, x, barY - 10, x, barY + 10, step >= 2 ? 'accent' : 'neutral', step >= 2 ? 1.4 : 0.8);
  }
  label(svg, barRight, barY + 24, `1本 ${s.target} 画素`, { size: 12, align: 'end' });
  const caption = [
    `${fixed(m.pixels, 0)} 画素に見える`,
    `係数 ${fixed(m.raw, 2)}${m.raw > 64 ? ' → 64' : m.raw < 1 ? ' → 1' : ''}`,
    `${m.pieces} 個に分かれる`,
  ][step]!;
  label(svg, w / 2, h - 18, caption, { align: 'middle', size: 14, bold: true, tone: 'accent' });
}

// ---- displacement ----------------------------------------------------------------------------------
// 平らな面（長さ 2）を横から見た断面です。高さの画像は、真ん中に半径 0.3 の丸いこぶ（頂上 1）があり、ほかは 0.5 です。
// 面は係数で同じ長さに分け、分けた点（頂点）だけを (高さ − 0.5) × 強さ だけ上へ動かします。頂点の間は直線です。

interface DisplaceState { strength: number; factor: number }

const bumpHeight = (u: number) => {
  const r = Math.abs(u - 1) / 0.3;
  return r < 1 ? 0.5 + 0.25 * (1 + Math.cos(r * Math.PI)) : 0.5;
};

function displaceModel(s: DisplaceState) {
  const vertices = Array.from({ length: s.factor + 1 }, (_, index) => {
    const u = (2 * index) / s.factor;
    const height = bumpHeight(u);
    return { u, height, offset: (height - 0.5) * s.strength };
  });
  const top = vertices.reduce((best, vertex) => (vertex.offset > best.offset ? vertex : best), vertices[0]!);
  return { vertices, top, peak: 0.5 * s.strength };
}

function displaceNotes(s: DisplaceState): string[] {
  const m = displaceModel(s);
  return [
    `強さ ${fixed(s.strength, 1)} で動かす、高さの画像の断面です。真ん中のこぶの頂上が 1、ほかは 0.5 です。面を係数 ${s.factor} で ${s.factor} 個に分けると、頂点は ${s.factor + 1} 個です。`,
    `頂点ごとに、高さを読んで (高さ − 0.5) × 強さ ${fixed(s.strength, 1)} だけ法線の向き（上）へ動かします。一番高く動いた頂点は ${fixed(m.top.u, 2)} の所で、高さ ${fixed(m.top.height, 2)}、${fixed(m.top.offset, 3)} 上がります。`,
    `こぶの頂上は本当は ${fixed(m.peak, 3)} 上がるはずです。頂点の間は直線なので、${Math.abs(m.top.offset - m.peak) < 1e-6 ? '頂上に頂点があり、高さは合っています。' : `頂上に頂点がなく、${fixed(m.peak - m.top.offset, 3)} 低くなります。係数を上げると頂点が増え、形が近づきます。`}`,
  ];
}

function renderDisplace(stage: HTMLElement, step: number, width: number, s: DisplaceState, description: string) {
  const w = Math.min(width, 480);
  const h = 250;
  const svg = canvas(stage, w, h, description);
  const m = displaceModel(s);
  const left = 24;
  const right = w - 24;
  const base = 170;
  const scaleY = 220;
  const xOf = (u: number) => left + ((right - left) * u) / 2;
  // 面（動かす前）。
  line(svg, left, base, right, base, 'neutral', 2);
  label(svg, left, base + 16, '動かす前の面', { size: 12 });
  // 本当の形（高さの画像どおりに動いた形）は点線です。
  const truth: Point[] = Array.from({ length: 81 }, (_, index) => {
    const u = (2 * index) / 80;
    return [xOf(u), base - (bumpHeight(u) - 0.5) * s.strength * scaleY * (step >= 1 ? 1 : 0)] as Point;
  });
  if (step === 0) {
    const curve: Point[] = Array.from({ length: 81 }, (_, index) => {
      const u = (2 * index) / 80;
      return [xOf(u), 70 - (bumpHeight(u) - 0.5) * 80] as Point;
    });
    polyline(svg, curve, 'reference', 2);
    label(svg, right, 26, '高さの画像', { size: 12, align: 'end', tone: 'reference' });
  } else {
    polyline(svg, truth, 'reference', 1.4, '4 4');
  }
  const moved: Point[] = m.vertices.map((vertex) => [xOf(vertex.u), base - (step >= 1 ? vertex.offset * scaleY : 0)] as Point);
  if (step >= 1) polyline(svg, moved, 'value', 2.6);
  m.vertices.forEach((vertex, index) => {
    const [x, y] = moved[index]!;
    if (step >= 1 && vertex.offset > 1e-6) arrow(svg, x, base, x, y, 'accent');
    circle(svg, x, y, 3.6, palette.warning);
  });
  if (step >= 2) {
    const peakY = base - m.peak * scaleY;
    line(svg, xOf(1) - 30, peakY, xOf(1) + 30, peakY, 'success', 2);
    label(svg, xOf(1) + 34, peakY, `本当の頂上 ${fixed(m.peak, 2)}`, { size: 12, tone: 'success' });
  }
  label(svg, w / 2, h - 18, `強さ ${fixed(s.strength, 1)}・係数 ${s.factor}・頂上の頂点 ${fixed(m.top.offset, 3)}`,
    { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- culling-bias ----------------------------------------------------------------------------------
// 横から見た図です。カメラは地面から 1.5 の高さで水平に前を見ています。視界の下の面は 30° 下を向いた面です
// （画角 60°）。地面の三角形は、カメラから前へ 1〜2 の所にあります。高さ 1 の画像で、強さ × 0.5 だけ上へ動きます。
// 面からの距離は、視界の内側を正にした値です。3つ（断面では2つ）の頂点が全部「− 余白の割合 × 強さ」より小さいと捨てます。

interface CullState { strength: number; bias: number }
const CameraHeight = 1.5;
const planeNormal: Point = [Math.sin(radians(30)), Math.cos(radians(30))];

const planeDistance = (t: number, y: number) => t * planeNormal[0] + (y - CameraHeight) * planeNormal[1];

function cullModel(s: CullState) {
  const lift = 0.5 * s.strength;
  const bias = -s.bias * s.strength;
  const before = [planeDistance(1, 0), planeDistance(2, 0)];
  const after = [planeDistance(1, lift), planeDistance(2, lift)];
  const culled = before.every((d) => d < bias);
  const visible = after.some((d) => d > 0);
  return { lift, bias, before, after, culled, visible, hole: culled && visible };
}

function cullNotes(s: CullState): string[] {
  const m = cullModel(s);
  return [
    `余白の割合は ${fixed(s.bias, 2)} です。動かす前の頂点は、視界の下の面から ${fixed(m.before[0]!)} と ${fixed(m.before[1]!)}（負は視界の外）です。強さ ${fixed(s.strength, 2)} なら、頂点は ${fixed(m.lift, 3)} 上がります。`,
    `余白は −${fixed(s.bias, 2)} × ${fixed(s.strength, 2)} ＝ ${fixed(m.bias, 3)} です。${m.culled ? `2つとも ${fixed(m.bias, 3)} より小さいので、係数を 0 にして捨てます。` : `${fixed(m.bias, 3)} 以上の頂点があるので、捨てずに分けます。`}`,
    `動かした後は ${fixed(m.after[0]!)} と ${fixed(m.after[1]!)} です。${m.visible ? '正の頂点があるので、見えるはずの三角形です。' : 'どちらも負なので、見えない三角形です。'}${m.hole ? '捨ててしまったので、穴が開きます。' : m.culled ? '捨てても絵は変わりません。' : '描くので、絵は正しいままです。'}`,
  ];
}

function renderCull(stage: HTMLElement, step: number, width: number, s: CullState, description: string) {
  const w = Math.min(width, 480);
  const h = 260;
  const svg = canvas(stage, w, h, description);
  const m = cullModel(s);
  const unit = Math.min((w - 60) / 3.4, 100);
  const camX = 30;
  const ground = 200;
  const xOf = (t: number) => camX + t * unit;
  const yOf = (y: number) => ground - y * unit;
  // 地面と、カメラ、視界の下の面。
  line(svg, camX - 10, ground, w - 10, ground, 'neutral', 1.4);
  circle(svg, xOf(0), yOf(CameraHeight), 6, palette.text);
  label(svg, xOf(0) + 10, yOf(CameraHeight) - 14, 'カメラ', { size: 12 });
  const reach = (CameraHeight / Math.tan(radians(30)));
  line(svg, xOf(0), yOf(CameraHeight), xOf(reach), yOf(0), 'warning', 1.6, '5 4');
  line(svg, xOf(0), yOf(CameraHeight), xOf(3.2), yOf(CameraHeight), 'neutral', 1, '2 4');
  // 持ち上げた後の頂点の文字と重ならないように、地面の下の2段目に書きます。
  label(svg, Math.min(xOf(reach), w - 10), ground + 36, '視界の下の面', { size: 12, tone: 'warning', align: xOf(reach) + 90 > w ? 'end' : 'start' });
  // 動かす前の三角形（断面）。
  const tone: Tone = step >= 1 && m.culled ? 'warning' : 'value';
  line(svg, xOf(1), yOf(0), xOf(2), yOf(0), tone, 5);
  label(svg, xOf(1.5), yOf(0) + 16, step >= 1 ? (m.culled ? '捨てる' : '残す') : '三角形', { size: 12, align: 'middle', tone });
  if (step >= 2) {
    const liftedTone: Tone = m.hole ? 'warning' : m.visible ? 'success' : 'neutral';
    line(svg, xOf(1), yOf(m.lift), xOf(2), yOf(m.lift), liftedTone, 3, m.culled ? '6 4' : '');
    arrow(svg, xOf(1.5), yOf(0) - 4, xOf(1.5), yOf(m.lift) + 4, 'accent');
    label(svg, xOf(2) + 6, yOf(m.lift), m.hole ? '穴' : m.visible ? '見える' : '見えない', { size: 12, tone: liftedTone, bold: true });
  }
  label(svg, w / 2, 18, `強さ ${fixed(s.strength, 2)}・余白 ${fixed(m.bias, 3)}`, { size: 13, align: 'middle', bold: true, tone: 'accent' });
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Advanced Rendering の平らな陰影・テッセレーション・変位',
  summary: '頂点の法線を混ぜるなめらかな陰影と三角形ごとの平らな陰影、重心座標と fwidth で描く線、係数で三角形を分ける形と辺の分け方、画面の上での長さから決める係数、高さの画像で頂点を動かす変位、視界の外を捨てるときの余白を、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'flat-normal';
    const flatState: FlatState = { light: 30, mode: 0, position: 0.5 };
    const wireState: WireState = { distance: 1.5, thickness: 1, smoothing: 1 };
    const tessState: TessState = { factor: 3 };
    const partitionState: PartitionState = { factor: 2.5, mode: 1 };
    const edgeState: EdgeState = { distance: 6, target: 50 };
    const displaceState: DisplaceState = { strength: 0.4, factor: 4 };
    const cullState: CullState = { strength: 1, bias: 0.5 };
    const notes = (): string[] => {
      switch (kind) {
        case 'flat-normal': return flatNotes(flatState);
        case 'wire-barycentric': return wireNotes(wireState);
        case 'tess-factor': return tessNotes(tessState);
        case 'partition-edge': return partitionNotes(partitionState);
        case 'edge-length': return edgeNotes(edgeState);
        case 'displacement': return displaceNotes(displaceState);
        case 'culling-bias': return cullNotes(cullState);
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
        if (kind === 'flat-normal') {
          slider(controls, '陰影', 0, 1, 1, flatState.mode, (v) => flatModes[v]!, bind((v) => { flatState.mode = v; }));
          slider(controls, '光の傾き', -60, 60, 15, flatState.light, (v) => `${v}°`, bind((v) => { flatState.light = v; }));
          slider(controls, 'P の位置', 0, 1.75, 0.25, flatState.position, (v) => fixed(v), bind((v) => { flatState.position = snap(v); }));
        } else if (kind === 'wire-barycentric') {
          slider(controls, '辺からの距離', 0, 10, 0.5, wireState.distance, (v) => `${fixed(v, 1)} 画素`, bind((v) => { wireState.distance = snap(v); }));
          slider(controls, '太さ', 0, 4, 0.5, wireState.thickness, (v) => fixed(v, 1), bind((v) => { wireState.thickness = snap(v); }));
          slider(controls, 'なめらかさ', 0.5, 4, 0.5, wireState.smoothing, (v) => fixed(v, 1), bind((v) => { wireState.smoothing = snap(v); }));
        } else if (kind === 'tess-factor') {
          slider(controls, '係数', 1, 6, 1, tessState.factor, (v) => `${v}`, bind((v) => { tessState.factor = v; }));
        } else if (kind === 'partition-edge') {
          slider(controls, '数え方', 0, 2, 1, partitionState.mode, (v) => partitionModes[v]!, bind((v) => { partitionState.mode = v; }));
          slider(controls, '係数', 1, 6, 0.25, partitionState.factor, (v) => fixed(v), bind((v) => { partitionState.factor = snap(v); }));
        } else if (kind === 'edge-length') {
          slider(controls, '距離', 2, 20, 1, edgeState.distance, (v) => `${v}`, bind((v) => { edgeState.distance = v; }));
          slider(controls, 'なってほしい長さ', 5, 100, 5, edgeState.target, (v) => `${v} 画素`, bind((v) => { edgeState.target = v; }));
        } else if (kind === 'displacement') {
          slider(controls, '強さ', 0, 1, 0.1, displaceState.strength, (v) => fixed(v, 1), bind((v) => { displaceState.strength = snap(v); }));
          slider(controls, '係数', 1, 16, 1, displaceState.factor, (v) => `${v}`, bind((v) => { displaceState.factor = v; }));
        } else {
          slider(controls, '強さ', 0.25, 1, 0.25, cullState.strength, (v) => fixed(v), bind((v) => { cullState.strength = snap(v); }));
          slider(controls, '余白の割合', 0, 1, 0.25, cullState.bias, (v) => fixed(v), bind((v) => { cullState.bias = snap(v); }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'flat-normal') renderFlat(stage, step, width, flatState, description);
        else if (kind === 'wire-barycentric') renderWire(stage, step, width, wireState, description);
        else if (kind === 'tess-factor') renderTess(stage, step, width, tessState, description);
        else if (kind === 'partition-edge') renderPartition(stage, step, width, partitionState, description);
        else if (kind === 'edge-length') renderEdge(stage, step, width, edgeState, description);
        else if (kind === 'displacement') renderDisplace(stage, step, width, displaceState, description);
        else renderCull(stage, step, width, cullState, description);
      },
    });
  },
} satisfies VizModule;
