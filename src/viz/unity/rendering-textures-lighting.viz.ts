import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Rgb = [number, number, number];

const kinds = [
  'detail-fade', 'texture-splatting', 'normal-transform', 'diffuse-blinn-phong', 'energy-conservation', 'lighting-stages',
] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'detail-fade': '細部の画像と色空間とミップマップ',
  'texture-splatting': 'Splat Map の割合で4枚を混ぜる',
  'normal-transform': '非一様な拡大縮小と法線',
  'diffuse-blinn-phong': '拡散反射と Blinn-Phong の鏡面反射',
  'energy-conservation': '金属度と滑らかさのエネルギー保存',
  'lighting-stages': '法線から PBR までの5段階',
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

const line = (svg: SVGSVGElement, a: Point, b: Point, tone: Tone, width = 1.4, dash = '') =>
  svgEl(svg, 'line', {
    x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: palette[tone], 'stroke-width': width,
    ...(dash && { 'stroke-dasharray': dash }),
  });

const dot = (svg: SVGSVGElement, p: Point, radius: number, fill: string, stroke = fill) =>
  svgEl(svg, 'circle', { cx: p[0], cy: p[1], r: radius, fill, stroke, 'stroke-width': 1.5 });

const path = (svg: SVGSVGElement, points: Point[], tone: Tone, width = 2, dash = '') =>
  svgEl(svg, 'path', {
    d: points.map((p, index) => `${index ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' '),
    fill: 'none', stroke: palette[tone], 'stroke-width': width, 'stroke-linejoin': 'round',
    ...(dash && { 'stroke-dasharray': dash }),
  });

const fixed = (value: number, digits = 2) => {
  const text = value.toFixed(digits);
  return /^-0(\.0+)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
};
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const rgb = ([r, g, b]: Rgb) =>
  `rgb(${Math.round(clamp01(r) * 255)}, ${Math.round(clamp01(g) * 255)}, ${Math.round(clamp01(b) * 255)})`;
const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toGamma = (value: number) => {
  const v = clamp01(value);
  return v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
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

function swatch(svg: SVGSVGElement, x: number, y: number, size: number, color: string, name: string, active = false) {
  rect(svg, x, y, size, size, color, active ? palette.accent : palette.neutral, { rx: 6, 'stroke-width': active ? 3 : 1 });
  label(svg, x + size / 2, y + size + 14, name, { align: 'middle', size: 12, bold: active });
}

// ---- detail-fade -----------------------------------------------------------------------------------

interface DetailState { detail: number; linear: number; mip: number }
const mainColor: Rgb = [0.86, 0.62, 0.42];
const linearDouble = 4.59479380;

const fadedDetail = ({ detail, mip }: DetailState) => detail + (0.5 - detail) * Math.min(1, mip / 3);
const detailFactor = (detail: number, linear: boolean) => (linear ? toLinear(detail) * linearDouble : detail * 2);
function detailResult(state: DetailState, useDouble: boolean, faded: boolean): Rgb {
  const linear = state.linear === 1;
  const d = faded ? fadedDetail(state) : state.detail;
  const factor = useDouble ? detailFactor(d, linear) : (linear ? toLinear(d) : d);
  return mainColor.map((c) => (linear ? toGamma(toLinear(c) * factor) : clamp01(c * factor))) as Rgb;
}

function detailNotes(state: DetailState): string[] {
  const linear = state.linear === 1;
  const space = linear ? 'Linear' : 'Gamma';
  const double = linear ? '4.59479' : '2';
  const shading = linear ? toLinear(state.detail) : state.detail;
  const faded = fadedDetail(state);
  return [
    `元の色に細部の値 ${fixed(state.detail)} をそのまま掛けると、1 より小さい数を掛けるので必ず暗くなります。${linear ? `Linear では 0〜1 の画像の値がリニアの ${fixed(shading, 3)} に直されてから掛かります。` : ''}`,
    `${space} では unity_ColorSpaceDouble = ${double} を掛けます。明るさの倍率は ${fixed(detailFactor(state.detail, linear), 3)} です。細部が 0.5 なら倍率がほぼ 1 になり、元の色をほぼ変えません。${linear ? '厳密な sRGB の式では 0.5 は約 0.214 なので、倍率は約 0.983 です。' : ''}`,
    `ミップマップのレベル ${state.mip} では、Fade Out Mip Maps で細部の値が ${fixed(faded)} まで灰色 0.5 に寄ります。倍率は ${fixed(detailFactor(faded, linear), 3)} で、遠くの模様は消えていきます。`,
  ];
}

function renderDetail(stage: HTMLElement, step: number, width: number, state: DetailState, description: string) {
  const w = Math.min(width, 480);
  const linear = state.linear === 1;
  const size = Math.min(64, (w - 48) / 3.6);
  const top = 26;
  const plotTop = top + size + 52;
  const plotHeight = 150;
  const svg = canvas(stage, w, plotTop + plotHeight + 86, description);
  label(svg, w / 2, 10, linear ? '色空間: Linear' : '色空間: Gamma', { align: 'middle', size: 12, bold: true });

  const d = step === 2 ? fadedDetail(state) : state.detail;
  const result = detailResult(state, step > 0, step === 2);
  const gap = (w - size * 3) / 4;
  const items: [string, string][] = [
    ['元の色', rgb(mainColor)], [`細部 ${fixed(d)}`, rgb([d, d, d])], ['結果', rgb(result)],
  ];
  items.forEach(([name, color], index) => {
    const x = gap + index * (size + gap);
    swatch(svg, x, top, size, color, name, index === 2);
    if (index < 2) label(svg, x + size + gap / 2, top + size / 2, index === 0 ? '×' : '=', { align: 'middle', size: 16, bold: true });
  });

  // 細部の値 d（横軸）と明るさの倍率（縦軸）。
  const left = 44;
  const right = w - 16;
  // Linear の曲線は 1 で 4.59479 まで上がるので、どちらの色空間でも 5 まで描きます。
  const maxFactor = 5;
  const map = (x: number, y: number): Point => [left + x * (right - left), plotTop + plotHeight - (Math.min(y, maxFactor) / maxFactor) * plotHeight];
  rect(svg, left, plotTop, right - left, plotHeight, 'none', palette.neutral, { 'stroke-opacity': 0.5 });
  line(svg, map(0, 1), map(1, 1), 'neutral', 1, '4 3');
  label(svg, left - 6, map(0, 1)[1], '1', { align: 'end', size: 12 });
  label(svg, left - 6, map(0, 2)[1], '2', { align: 'end', size: 12 });
  line(svg, map(0, linearDouble), map(1, linearDouble), 'neutral', 1, '2 4');
  label(svg, left - 6, map(0, linearDouble)[1], '4.59', { align: 'end', size: 12 });
  label(svg, left - 6, map(0, 0)[1], '0', { align: 'end', size: 12 });
  label(svg, left, plotTop + plotHeight + 14, '0', { align: 'middle', size: 12 });
  label(svg, map(0.5, 0)[0], plotTop + plotHeight + 14, '0.5', { align: 'middle', size: 12 });
  label(svg, right, plotTop + plotHeight + 14, '1', { align: 'middle', size: 12 });
  label(svg, (left + right) / 2, plotTop + plotHeight + 34, '細部の値 →  縦は明るさの倍率', { align: 'middle', size: 12 });
  const samples = Array.from({ length: 41 }, (_, i) => i / 40);
  const curve = (space: boolean, useDouble: boolean) =>
    samples.map((x) => map(x, useDouble ? detailFactor(x, space) : (space ? toLinear(x) : x)));
  if (step === 0) {
    path(svg, curve(linear, false), 'warning', 2.5);
  } else {
    path(svg, curve(!linear, true), 'neutral', 1.2, '3 3');
    path(svg, curve(linear, true), 'accent', 2.5);
  }
  const factor = step === 0 ? (linear ? toLinear(d) : d) : detailFactor(d, linear);
  dot(svg, map(d, factor), 6, palette.accent, surface);
  if (step === 2 && d !== state.detail) {
    dot(svg, map(state.detail, detailFactor(state.detail, linear)), 5, surface, palette.neutral);
    arrow(svg, map(state.detail, detailFactor(state.detail, linear))[0], map(state.detail, detailFactor(state.detail, linear))[1],
      map(d, factor)[0], map(d, factor)[1], 'value');
  }
  label(svg, w / 2, plotTop + plotHeight + 54, step === 0 ? '赤: 掛けるだけ（暗くなる）' : `紫: ${linear ? '× 4.59479' : '× 2'}　点線: もう一方の色空間`,
    { align: 'middle', size: 12, tone: step === 0 ? 'warning' : 'accent' });
  label(svg, w / 2, plotTop + plotHeight + 76, `ミップレベル ${state.mip}（3段目で使う）`, { align: 'middle', size: 12, bold: step === 2 });
}

// ---- texture-splatting -----------------------------------------------------------------------------

interface SplatState { r: number; g: number; b: number }
const tileColors: Rgb[] = [[0.36, 0.66, 0.27], [0.87, 0.75, 0.47], [0.24, 0.51, 0.82], [0.47, 0.39, 0.38]];
const tileNames = ['1 草', '2 砂', '3 水', '4 岩'];

function splatWeights({ r, g, b }: SplatState, normalized: boolean): number[] {
  const raw = [r, g, b, 1 - r - g - b];
  if (!normalized) return raw;
  const fixedWeights = [r, g, b, clamp01(1 - r - g - b)];
  const sum = fixedWeights.reduce((total, value) => total + value, 0);
  return fixedWeights.map((value) => value / Math.max(sum, 1e-4));
}
const mix = (weights: number[]): Rgb =>
  [0, 1, 2].map((channel) => weights.reduce((sum, weight, index) => sum + weight * tileColors[index]![channel]!, 0)) as Rgb;

function splatNotes(state: SplatState): string[] {
  const raw = splatWeights(state, false);
  const sum = state.r + state.g + state.b;
  const fixedW = splatWeights(state, true);
  return [
    `Splat Map の1画素は R = ${fixed(state.r)}、G = ${fixed(state.g)}、B = ${fixed(state.b)} です。4枚目の割合は 1 − R − G − B = ${fixed(raw[3]!)} です。${sum > 1 ? 'R + G + B が 1 を超えたので、4枚目が負になっています。' : ''}`,
    `そのまま混ぜると割合の合計は ${fixed(raw.reduce((t, v) => t + v, 0))} ですが、4枚目が負だと色を引き算してしまいます。R + G + B を 1 以下に描くのが原文の決まりです。`,
    `このシェーダーは 4 枚目を 0 未満にせず、合計で割って ${fixedW.map((v) => fixed(v)).join(' / ')} にそろえます。どの画素でも合計 1 なので、4 枚の色の範囲から外れません。`,
  ];
}

function renderSplat(stage: HTMLElement, step: number, width: number, state: SplatState, description: string) {
  const w = Math.min(width, 480);
  const weights = splatWeights(state, step === 2);
  const top = 22;
  const column = (w - 16) / 4;
  const barHeight = 110;
  const barTop = top + 58;
  const resultTop = barTop + barHeight + 56;
  const svg = canvas(stage, w, resultTop + 96, description);
  label(svg, w / 2, 8, step === 2 ? 'そろえた割合' : 'Splat Map から読んだ割合', { align: 'middle', size: 12, bold: true });
  const baseline = barTop + barHeight * (2 / 3);
  const scale = barHeight * (2 / 3);
  tileColors.forEach((color, index) => {
    const x = 8 + index * column;
    const size = Math.min(40, column - 16);
    rect(svg, x + (column - size) / 2, top + 8, size, size, rgb(color), palette.neutral, { rx: 6 });
    label(svg, x + column / 2, top + size + 20, tileNames[index]!, { align: 'middle', size: 12 });
    const weight = weights[index]!;
    // 正の割合は基準線より上（1.0 まで）、負の割合は下の余白に収まるだけ描きます。
    const height = Math.min(Math.abs(weight) * scale, weight >= 0 ? scale : barHeight - scale);
    const tone: Tone = weight < 0 ? 'warning' : 'value';
    rect(svg, x + column / 2 - 12, weight >= 0 ? baseline - height : baseline, 24, height, palette[tone], 'none', { rx: 3 });
    label(svg, x + column / 2, barTop + barHeight + 12, fixed(weight), { align: 'middle', size: 12, tone, bold: weight < 0 });
  });
  line(svg, [8, baseline], [w - 8, baseline], 'neutral', 1);
  line(svg, [8, baseline - scale], [w - 8, baseline - scale], 'neutral', 1, '4 3');
  label(svg, w - 8, baseline - scale - 8, '1.0', { align: 'end', size: 12 });
  const sum = weights.reduce((total, value) => total + value, 0);
  label(svg, w / 2, barTop + barHeight + 32, `合計 ${fixed(sum)}`, { align: 'middle', size: 12, bold: true, tone: Math.abs(sum - 1) < 0.005 ? 'success' : 'warning' });

  const half = Math.min(140, (w - 24) / 2);
  const colors: [string, Rgb, boolean][] = [
    ['そのまま混ぜた色', mix(splatWeights(state, false)), step === 1],
    ['シェーダーの色', mix(splatWeights(state, true)), step === 2],
  ];
  colors.forEach(([name, color, active], index) => {
    const x = (w - half * 2 - 8) / 2 + index * (half + 8);
    const outside = color.some((value) => value < 0 || value > 1);
    rect(svg, x, resultTop, half, 54, rgb(color), active ? palette.accent : palette.neutral, { rx: 8, 'stroke-width': active ? 3 : 1 });
    label(svg, x + half / 2, resultTop + 70, name, { align: 'middle', size: 12, bold: active });
    if (outside) label(svg, x + half / 2, resultTop + 88, '0〜1 の外の値あり', { align: 'middle', size: 12, tone: 'warning' });
  });
}

// ---- normal-transform ------------------------------------------------------------------------------

interface NormalState { sx: number; sy: number }
const normalAngle = (40 * Math.PI) / 180;

function normalVectors({ sx, sy }: NormalState) {
  const c = Math.cos(normalAngle);
  const s = Math.sin(normalAngle);
  const tangent: Point = [-s * sx, c * sy];
  const wrong: Point = [c * sx, s * sy];
  const correct: Point = [c / sx, s / sy];
  const angle = (a: Point, b: Point) => (Math.acos((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))) * 180) / Math.PI;
  return { point: [c * sx, s * sy] as Point, tangent, wrong, correct, wrongAngle: angle(tangent, wrong), correctAngle: angle(tangent, correct) };
}

function normalNotes(state: NormalState): string[] {
  const v = normalVectors(state);
  return [
    '拡大縮小する前の球（断面は円）です。面に沿う向き（接線、灰色）と、面に垂直な向き（法線、緑）は 90° です。',
    `拡大縮小 S = (${fixed(state.sx)}, ${fixed(state.sy)}) を接線に掛けると、接線は面に沿ったままです。同じ S を法線に掛けると、接線との角度が ${fixed(v.wrongAngle, 1)}° になり、面に垂直ではなくなります（赤）。`,
    `法線には逆行列の転置を掛けます。拡大縮小だけなら逆数 (1/${fixed(state.sx)}, 1/${fixed(state.sy)}) を掛けることになり、角度は ${fixed(v.correctAngle, 1)}° に戻ります（緑）。TransformObjectToWorldNormal がこの計算をします。`,
    `逆数を掛けると長さが変わり、三角形の中で混ぜても短くなります。フラグメントシェーダーで normalize して、長さ ${fixed(Math.hypot(...v.correct), 2)} を 1 に戻します。`,
  ];
}

function renderNormal(stage: HTMLElement, step: number, width: number, state: NormalState, description: string) {
  const w = Math.min(width, 480);
  const height = Math.min(w - 16, 300);
  const svg = canvas(stage, w, height + 76, description);
  const cx = w / 2;
  const cy = 24 + height / 2;
  const sx = step === 0 ? 1 : state.sx;
  const sy = step === 0 ? 1 : state.sy;
  // 倍率が最大 3 でも輪郭と矢印が枠に収まる縮尺です（中心から横は約 3.3、縦は 3 まで伸びます）。
  const unit = Math.min((w - 16) / 6.8, (height - 8) / 6.2);
  const map = ([x, y]: Point): Point => [cx + x * unit, cy - y * unit];
  label(svg, w / 2, 10, step === 0 ? 'オブジェクト空間（円）' : `拡大縮小 S = (${fixed(sx)}, ${fixed(sy)})`, { align: 'middle', size: 12, bold: true });
  rect(svg, 8, 22, w - 16, height, 'none', palette.neutral, { rx: 8, 'stroke-opacity': 0.4 });
  const outline = Array.from({ length: 73 }, (_, i) => {
    const t = (i / 72) * Math.PI * 2;
    return map([Math.cos(t) * sx, Math.sin(t) * sy]);
  });
  path(svg, outline, 'reference', 2);
  const v = step === 0 ? normalVectors({ sx: 1, sy: 1 }) : normalVectors(state);
  const origin = map(v.point);
  const draw = (direction: Point, tone: Tone, length: number) => {
    const n = Math.hypot(...direction);
    const end: Point = [origin[0] + (direction[0] / n) * length * unit, origin[1] - (direction[1] / n) * length * unit];
    arrow(svg, origin[0], origin[1], end[0], end[1], tone);
    return end;
  };
  const tangentLength = 0.9;
  draw(v.tangent, 'neutral', tangentLength);
  draw([-v.tangent[0], -v.tangent[1]], 'neutral', tangentLength);
  // 1: 倍率をそのまま掛けた法線だけ、2: それと逆数を掛けた法線、0 と 3: 長さ 1 の正しい法線。
  if (step === 1 || step === 2) draw(v.wrong, 'warning', 1);
  // normalize する前（段階 2）は、逆数を掛けたままの長さで描きます。
  if (step !== 1) draw(v.correct, 'success', step === 2 ? Math.min(2, Math.hypot(...v.correct)) : 1);
  dot(svg, origin, 4.5, palette.text);
  const legendY = height + 40;
  const legend: [string, Tone][] = step === 0
    ? [['接線', 'neutral'], ['法線 90°', 'success']]
    : step === 1 ? [['S × 接線', 'neutral'], [`S × 法線 ${fixed(v.wrongAngle, 0)}°`, 'warning']]
      : step === 2 ? [[`S × 法線 ${fixed(v.wrongAngle, 0)}°`, 'warning'], [`逆数 × 法線 ${fixed(v.correctAngle, 0)}°`, 'success']]
        : [['normalize 後', 'success'], ['長さ 1.00', 'success']];
  legend.forEach(([text, tone], index) => {
    label(svg, w / 4 + index * (w / 2), legendY, text, { align: 'middle', size: 12, tone, bold: true });
  });
  label(svg, w / 2, legendY + 22, step === 0 ? `倍率 (${fixed(state.sx)}, ${fixed(state.sy)}) は2段目から使う` : '黒い点が面の上の1点', { align: 'middle', size: 12 });
}

// ---- diffuse-blinn-phong ---------------------------------------------------------------------------

interface LightState { light: number; smoothness: number }
const viewAngle = -35;

function lightTerms({ light, smoothness }: LightState) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const l: Point = [Math.sin(toRad(light)), Math.cos(toRad(light))];
  const v: Point = [Math.sin(toRad(viewAngle)), Math.cos(toRad(viewAngle))];
  const sum: Point = [l[0] + v[0], l[1] + v[1]];
  const length = Math.hypot(...sum) || 1;
  const h: Point = [sum[0] / length, sum[1] / length];
  // cos(±90°) は 0 ではなく約 6e-17 になるので、ごく小さい値は裏側と同じ 0 にします。
  const nDotL = l[1] <= 1e-6 ? 0 : clamp01(l[1]);
  const nDotH = clamp01(h[1]);
  const exponent = 1 + smoothness * 100;
  const specular = nDotL > 0 ? nDotH ** exponent : 0;
  return { l, v, h, nDotL, nDotH, exponent, specular };
}

function lightNotes(state: LightState): string[] {
  const t = lightTerms(state);
  return [
    `光は法線から ${state.light}° 傾いた所から来ます。拡散反射の強さは saturate(dot(N, L)) = ${fixed(t.nDotL)} です（ランバートの余弦則）。見る位置には関係しません。${t.nDotL === 0 ? '裏側なので 0 です。' : ''}`,
    `視線 V（${viewAngle}°）と光 L のちょうど間の向きがハーフベクトル H = normalize(L + V) です。dot(N, H) = ${fixed(t.nDotH)} です。`,
    `鏡面反射は pow(dot(N, H), 1 + Smoothness × 100) = pow(${fixed(t.nDotH)}, ${fixed(t.exponent, 0)}) = ${fixed(t.specular, 3)} です。${t.nDotL === 0 ? '裏側では光らせないので 0 にします。' : ''}滑らかなほど曲線が細くなり、H が N にそろった時だけ光ります。`,
    `拡散 ${fixed(t.nDotL)} と鏡面 ${fixed(t.specular, 3)} を足した明るさが画素の色になります。鏡面はアルベドではなく鏡面の色（非金属は 0.04）を掛けます。`,
  ];
}

function renderLight(stage: HTMLElement, step: number, width: number, state: LightState, description: string) {
  const w = Math.min(width, 480);
  const t = lightTerms(state);
  const sceneHeight = 170;
  // 光が裏側（±110°）へ回ると L の矢印が地面より下を指すので、その分を空けます。
  const curveTop = sceneHeight + 72;
  const curveHeight = 110;
  const svg = canvas(stage, w, curveTop + curveHeight + 70, description);
  const origin: Point = [w / 2, sceneHeight - 10];
  const radius = Math.min(130, sceneHeight - 40, w / 2 - 40);
  rect(svg, 16, origin[1], w - 32, 10, `color-mix(in srgb, ${palette.neutral} 25%, ${surface})`, palette.neutral);
  const end = (d: Point, scale = 1): Point => [origin[0] + d[0] * radius * scale, origin[1] - d[1] * radius * scale];
  // 矢印の先の少し外側に名前を置きます。2本が同じ向きのときは、後の名前を横へずらします。
  const vectors: [string, Point, number, Tone][] = [['N', [0, 1], 1, 'neutral'], ['L', t.l, 1, 'warning']];
  if (step >= 1) vectors.push(['V', t.v, 1, 'reference'], ['H', t.h, 0.8, 'accent']);
  const placed: Point[] = [];
  for (const [name, direction, scale, tone] of vectors) {
    const tip = end(direction, scale);
    arrow(svg, origin[0], origin[1], tip[0], tip[1], tone);
    const spot: Point = [tip[0] + direction[0] * 14, tip[1] - direction[1] * 14];
    while (placed.some((p) => Math.abs(p[0] - spot[0]) < 16 && Math.abs(p[1] - spot[1]) < 16)) spot[0] += direction[0] >= 0 ? 16 : -16;
    placed.push(spot);
    label(svg, spot[0], spot[1], name, { size: 12, bold: true, align: 'middle', tone: tone === 'neutral' ? undefined : tone });
  }
  label(svg, w / 2, curveTop + curveHeight + 56, `滑らかさ ${fixed(state.smoothness)}（2段目から使う）`, { align: 'middle', size: 12, bold: step >= 1 });
  label(svg, 16, 10, `dot(N, L) = ${fixed(t.nDotL)}`, { size: 12, tone: 'warning', bold: step === 0 });
  label(svg, w - 16, 10, step >= 1 ? `dot(N, H) = ${fixed(t.nDotH)}` : '', { size: 12, tone: 'accent', align: 'end' });

  // 鏡面の曲線（横軸 dot(N, H)）、または最後の段階は明るさの棒。
  const left = 36;
  const right = w - 16;
  if (step < 3) {
    const map = (x: number, y: number): Point => [left + x * (right - left), curveTop + curveHeight - y * curveHeight];
    rect(svg, left, curveTop, right - left, curveHeight, 'none', palette.neutral, { 'stroke-opacity': 0.5 });
    const samples = Array.from({ length: 81 }, (_, i) => i / 80);
    if (step === 0) {
      path(svg, samples.map((x) => map(x, x)), 'warning', 2.5);
      dot(svg, map(t.nDotL, t.nDotL), 6, palette.warning, surface);
    } else {
      path(svg, samples.map((x) => map(x, x ** t.exponent)), 'accent', step === 2 ? 2.5 : 1.5);
      dot(svg, map(t.nDotH, t.specular), 6, palette.accent, surface);
    }
    label(svg, left, curveTop + curveHeight + 14, '0', { align: 'middle', size: 12 });
    label(svg, right, curveTop + curveHeight + 14, '1', { align: 'middle', size: 12 });
    label(svg, left - 6, curveTop, '1', { align: 'end', size: 12 });
    label(svg, (left + right) / 2, curveTop + curveHeight + 34,
      step === 0 ? '横: dot(N, L)　縦: 拡散の強さ' : `横: dot(N, H)　縦: pow(…, ${fixed(t.exponent, 0)})`, { align: 'middle', size: 12 });
    return;
  }
  const bars: [string, number, Tone][] = [['拡散', t.nDotL, 'warning'], ['鏡面', t.specular, 'accent'], ['合計', t.nDotL + t.specular, 'value']];
  const barWidth = (right - left) / 3;
  const maxValue = 2;
  bars.forEach(([name, value, tone], index) => {
    const x = left + index * barWidth + barWidth * 0.25;
    const height = (Math.min(value, maxValue) / maxValue) * curveHeight;
    rect(svg, x, curveTop + curveHeight - height, barWidth * 0.5, height, palette[tone], 'none', { rx: 3 });
    label(svg, x + barWidth * 0.25, curveTop + curveHeight + 14, name, { align: 'middle', size: 12 });
    label(svg, x + barWidth * 0.25, curveTop + curveHeight + 32, fixed(value), { align: 'middle', size: 12, bold: true, tone });
  });
  line(svg, [left, curveTop + curveHeight], [right, curveTop + curveHeight], 'neutral', 1);
  line(svg, [left, curveTop + curveHeight / 2], [right, curveTop + curveHeight / 2], 'neutral', 1, '4 3');
  label(svg, left - 6, curveTop + curveHeight / 2, '1', { align: 'end', size: 12 });
}

// ---- energy-conservation ---------------------------------------------------------------------------

interface EnergyState { metallic: number; smoothness: number }
const albedo: Rgb = [0.95, 0.55, 0.3];
const dielectric = 0.04;

function energy({ metallic }: EnergyState) {
  const oneMinusReflectivity = (1 - dielectric) - metallic * (1 - dielectric);
  const diffuse = albedo.map((c) => c * oneMinusReflectivity) as Rgb;
  const specular = albedo.map((c) => dielectric + (c - dielectric) * metallic) as Rgb;
  return { oneMinusReflectivity, diffuse, specular };
}

function energyNotes(state: EnergyState): string[] {
  const e = energy(state);
  const total = e.diffuse.map((value, i) => value + e.specular[i]!);
  return [
    `入ってくる光を 1 とします。非金属は 4%（kDielectricSpec = 0.04）だけ鏡のように反射し、残りが中へ入ります。金属度 ${fixed(state.metallic)} では OneMinusReflectivityMetallic = ${fixed(e.oneMinusReflectivity, 3)} が拡散へ回る割合です。`,
    `拡散はアルベド × ${fixed(e.oneMinusReflectivity, 3)}、鏡面の色は lerp(0.04, アルベド, ${fixed(state.metallic)}) です。R・G・B それぞれの合計は ${total.map((v) => fixed(v)).join(' / ')} で、1 を超えません。`,
    `滑らかさ ${fixed(state.smoothness)} は反射の広がりを決めます。粗さ (1 − 滑らかさ)² が小さいほど山は細く高くなりますが、山の下の面積（反射する光の量）はほぼ同じです。`,
  ];
}

function renderEnergy(stage: HTMLElement, step: number, width: number, state: EnergyState, description: string) {
  const w = Math.min(width, 480);
  const e = energy(state);
  const top = 26;
  const barHeight = 150;
  const svg = canvas(stage, w, top + barHeight + 188, description);
  const left = 44;
  const right = w - 12;
  label(svg, w / 2, top + barHeight + 176, step < 2 ? `滑らかさ ${fixed(state.smoothness)}（3段目で使う）` : `金属度 ${fixed(state.metallic)}（1〜2段目で使う）`, { align: 'middle', size: 12 });
  if (step < 2) {
    label(svg, w / 2, 10, step === 0 ? '光 1 の行き先（明るさの平均）' : 'R・G・B ごとの配分', { align: 'middle', size: 12, bold: true });
    const channels = step === 0 ? ['平均'] : ['R', 'G', 'B'];
    const columnWidth = (right - left) / channels.length;
    channels.forEach((name, index) => {
      const diffuse = step === 0 ? (e.diffuse[0] + e.diffuse[1] + e.diffuse[2]) / 3 : e.diffuse[index]!;
      const specular = step === 0 ? (e.specular[0] + e.specular[1] + e.specular[2]) / 3 : e.specular[index]!;
      const barWidth = Math.min(64, columnWidth * 0.6);
      const x = left + index * columnWidth + (columnWidth - barWidth) / 2;
      const bottom = top + barHeight;
      const specularHeight = specular * barHeight;
      const diffuseHeight = diffuse * barHeight;
      rect(svg, x, top, barWidth, barHeight, `color-mix(in srgb, ${palette.neutral} 14%, ${surface})`, palette.neutral);
      rect(svg, x, bottom - diffuseHeight, barWidth, diffuseHeight, palette.warning);
      rect(svg, x, bottom - diffuseHeight - specularHeight, barWidth, specularHeight, palette.reference);
      label(svg, x + barWidth / 2, bottom + 14, name, { align: 'middle', size: 12, bold: true });
      label(svg, x + barWidth / 2, bottom + 32, fixed(diffuse + specular), { align: 'middle', size: 12 });
    });
    label(svg, left - 6, top, '1.0', { align: 'end', size: 12 });
    label(svg, left - 6, top + barHeight, '0', { align: 'end', size: 12 });
    const legendTop = top + barHeight + 58;
    const legend: [string, string][] = [['鏡面（反射）', palette.reference], ['拡散（中で散る）', palette.warning], ['吸収', `color-mix(in srgb, ${palette.neutral} 14%, ${surface})`]];
    legend.forEach(([name, color], index) => {
      const y = legendTop + index * 22;
      rect(svg, left, y - 7, 14, 14, color, palette.neutral);
      label(svg, left + 22, y, name, { size: 12 });
    });
    const swatchSize = 44;
    const sx = right - swatchSize * 2 - 12;
    rect(svg, sx, legendTop - 7, swatchSize, swatchSize, rgb(e.diffuse), palette.neutral, { rx: 6 });
    rect(svg, sx + swatchSize + 12, legendTop - 7, swatchSize, swatchSize, rgb(e.specular), palette.neutral, { rx: 6 });
    label(svg, sx + swatchSize / 2, legendTop + swatchSize + 8, '拡散色', { align: 'middle', size: 12 });
    label(svg, sx + swatchSize * 1.5 + 12, legendTop + swatchSize + 8, '鏡面色', { align: 'middle', size: 12 });
    return;
  }
  // GGX の分布 D を、法線と H の角度ごとに描きます。
  label(svg, w / 2, 10, '反射の広がり（横: N と H の角度）', { align: 'middle', size: 12, bold: true });
  const plotHeight = barHeight + 60;
  const map = (x: number, y: number): Point => [left + x * (right - left), top + plotHeight - y * plotHeight];
  rect(svg, left, top, right - left, plotHeight, 'none', palette.neutral, { 'stroke-opacity': 0.5 });
  const distribution = (smoothness: number) => {
    const roughness = Math.max((1 - smoothness) ** 2, 0.0078125);
    const r2 = roughness * roughness;
    return (angle: number) => {
      const c = Math.cos(angle);
      const d = c * c * (r2 - 1) + 1;
      return r2 / (Math.PI * d * d);
    };
  };
  const samples = Array.from({ length: 121 }, (_, i) => (i / 120) * (Math.PI / 2));
  const peak = (s: number) => distribution(s)(0);
  const scaleTo = Math.max(peak(Math.min(0.85, state.smoothness)), 1e-3);
  const draw = (s: number, tone: Tone, widthValue: number, dash = '') =>
    path(svg, samples.map((a) => map(a / (Math.PI / 2), Math.min(1.05, distribution(s)(a) / scaleTo))), tone, widthValue, dash);
  draw(0.3, 'neutral', 1.2, '4 3');
  draw(state.smoothness, 'accent', 2.5);
  label(svg, left, top + plotHeight + 14, '0°', { align: 'middle', size: 12 });
  label(svg, right, top + plotHeight + 14, '90°', { align: 'middle', size: 12 });
  label(svg, w / 2, top + plotHeight + 36, `紫: 滑らかさ ${fixed(state.smoothness)}　点線: 0.30`, { align: 'middle', size: 12, tone: 'accent' });
  label(svg, w / 2, top + plotHeight + 56, `山の高さ ${fixed(peak(state.smoothness) / peak(0.3), 1)} 倍（0.30 と比べて）`, { align: 'middle', size: 12 });
}

// ---- lighting-stages -------------------------------------------------------------------------------

interface StageState { light: number; metallic: number }
const stageNames = ['ローカル法線', 'ワールド法線', '拡散反射', '+ 鏡面反射', '金属の PBR'];
const objectTurn = (35 * Math.PI) / 180;

function stageNotes(state: StageState): string[] {
  return [
    '1. ローカル法線：メッシュに書かれた法線を色にします。球を 35° 回した状態では、色も球と一緒に回ってしまいます。',
    '2. ワールド法線：TransformObjectToWorldNormal で世界の向きに直し、normalize します。上は緑、右は赤のように、置き方に関係なく同じ色になります。',
    `3. 拡散反射：光の向き（${state.light}°）と法線の内積でアルベドを暗くします。光が当たらない側は黒です。`,
    '4. + 鏡面反射：ハーフベクトルが法線にそろう場所に、小さく明るいハイライトが加わります。',
    `5. 金属の PBR：金属度 ${fixed(state.metallic)} では拡散が ${fixed(1 - state.metallic, 2)} 倍に減り、鏡面がアルベドの色を帯びます。`,
  ];
}

function stageColor(step: number, nx: number, ny: number, nz: number, state: StageState): Rgb {
  if (step === 0) {
    const lx = nx * Math.cos(objectTurn) + ny * Math.sin(objectTurn);
    const ly = -nx * Math.sin(objectTurn) + ny * Math.cos(objectTurn);
    return [lx * 0.5 + 0.5, ly * 0.5 + 0.5, -nz * 0.5 + 0.5];
  }
  if (step === 1) return [nx * 0.5 + 0.5, ny * 0.5 + 0.5, -nz * 0.5 + 0.5];
  const a = (state.light * Math.PI) / 180;
  const l = [Math.sin(a) * 0.8, 0.45, Math.cos(a) * 0.8];
  const length = Math.hypot(l[0]!, l[1]!, l[2]!);
  const L = l.map((v) => v / length);
  const N = [nx, ny, nz];
  const nDotL = clamp01(N[0]! * L[0]! + N[1]! * L[1]! + N[2]! * L[2]!);
  const metallic = step === 4 ? state.metallic : 0;
  const diffuseScale = step === 2 ? 1 : 0.96 * (1 - metallic);
  const diffuse = albedo.map((c) => c * diffuseScale * nDotL) as Rgb;
  if (step === 2) return diffuse;
  const H = [L[0]!, L[1]!, L[2]! + 1];
  const hl = Math.hypot(H[0]!, H[1]!, H[2]!);
  const nDotH = clamp01((N[0]! * H[0]! + N[1]! * H[1]! + N[2]! * H[2]!) / hl);
  const highlight = nDotL > 0 ? nDotH ** 60 : 0;
  return diffuse.map((value, i) => value + (dielectric + (albedo[i]! - dielectric) * metallic) * highlight * (step === 4 ? 2.2 : 1.6)) as Rgb;
}

function renderStages(stage: HTMLElement, step: number, width: number, state: StageState, description: string) {
  const w = Math.min(width, 480);
  const size = Math.min(w - 32, 200);
  const top = 24;
  const listTop = top + size + 18;
  const svg = canvas(stage, w, listTop + stageNames.length * 40 + 44, description);
  label(svg, w / 2, 10, stageNames[step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const cells = 26;
  const cell = size / cells;
  const left = (w - size) / 2;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const nx = ((x + 0.5) / cells) * 2 - 1;
      const ny = 1 - ((y + 0.5) / cells) * 2;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1) continue;
      // 手前 (+Z がこちら向き) の半球の法線です。
      const nz = Math.sqrt(1 - r2);
      rect(svg, left + x * cell, top + y * cell, cell + 0.4, cell + 0.4, rgb(stageColor(step, nx, ny, nz, state)));
    }
  }
  svgEl(svg, 'circle', { cx: w / 2, cy: top + size / 2, r: size / 2, fill: 'none', stroke: palette.neutral, 'stroke-width': 1.2 });
  stageNames.forEach((name, index) => {
    const y = listTop + index * 40;
    box(svg, 12, y, w - 24, 30, [`${index + 1}. ${name}`], index === step ? 'accent' : 'neutral');
    if (index === step) rect(svg, 12, y, w - 24, 30, 'none', palette.accent, { rx: 8, 'stroke-width': 2.5 });
  });
  const footTop = listTop + stageNames.length * 40 + 8;
  label(svg, w / 2, footTop, `光の向き ${state.light}°（3段目から使う）`, { align: 'middle', size: 12, tone: step >= 2 ? 'warning' : undefined });
  label(svg, w / 2, footTop + 22, `金属度 ${fixed(state.metallic, 1)}（5段目で使う）`, { align: 'middle', size: 12, tone: step === 4 ? 'accent' : undefined });
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering のテクスチャの合成と最初の光',
  summary: '細部の画像と Splat Map で画像を混ぜ、法線・拡散・鏡面・エネルギー保存から PBR まで、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'detail-fade';
    const detail: DetailState = { detail: 0.3, linear: 0, mip: 2 };
    const splat: SplatState = { r: 0.5, g: 0.3, b: 0.1 };
    const normal: NormalState = { sx: 2.5, sy: 1 };
    const lightState: LightState = { light: 30, smoothness: 0.5 };
    const energyState: EnergyState = { metallic: 0, smoothness: 0.6 };
    const stages: StageState = { light: -35, metallic: 1 };
    const notes = (): string[] => {
      switch (kind) {
        case 'detail-fade': return detailNotes(detail);
        case 'texture-splatting': return splatNotes(splat);
        case 'normal-transform': return normalNotes(normal);
        case 'diffuse-blinn-phong': return lightNotes(lightState);
        case 'energy-conservation': return energyNotes(energyState);
        case 'lighting-stages': return stageNotes(stages);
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
        if (kind === 'detail-fade') {
          slider(controls, '細部の値', 0, 1, 0.05, detail.detail, (v) => v.toFixed(2), bind((v) => { detail.detail = v; }));
          slider(controls, '色空間', 0, 1, 1, detail.linear, (v) => (v === 1 ? 'Linear' : 'Gamma'), bind((v) => { detail.linear = v; }));
          slider(controls, 'ミップレベル', 0, 4, 1, detail.mip, (v) => String(v), bind((v) => { detail.mip = v; }));
        } else if (kind === 'texture-splatting') {
          slider(controls, 'R', 0, 1, 0.05, splat.r, (v) => v.toFixed(2), bind((v) => { splat.r = v; }));
          slider(controls, 'G', 0, 1, 0.05, splat.g, (v) => v.toFixed(2), bind((v) => { splat.g = v; }));
          slider(controls, 'B', 0, 1, 0.05, splat.b, (v) => v.toFixed(2), bind((v) => { splat.b = v; }));
        } else if (kind === 'normal-transform') {
          slider(controls, '横の倍率 X', 0.5, 3, 0.25, normal.sx, (v) => v.toFixed(2), bind((v) => { normal.sx = v; }));
          slider(controls, '縦の倍率 Y', 0.5, 3, 0.25, normal.sy, (v) => v.toFixed(2), bind((v) => { normal.sy = v; }));
        } else if (kind === 'diffuse-blinn-phong') {
          slider(controls, '光の角度', -110, 110, 10, lightState.light, (v) => `${v}°`, bind((v) => { lightState.light = v; }));
          slider(controls, '滑らかさ', 0, 1, 0.05, lightState.smoothness, (v) => v.toFixed(2), bind((v) => { lightState.smoothness = v; }));
        } else if (kind === 'energy-conservation') {
          slider(controls, '金属度', 0, 1, 0.05, energyState.metallic, (v) => v.toFixed(2), bind((v) => { energyState.metallic = v; }));
          slider(controls, '滑らかさ', 0, 1, 0.05, energyState.smoothness, (v) => v.toFixed(2), bind((v) => { energyState.smoothness = v; }));
        } else {
          slider(controls, '光の向き', -90, 90, 5, stages.light, (v) => `${v}°`, bind((v) => { stages.light = v; }));
          slider(controls, '金属度', 0, 1, 0.1, stages.metallic, (v) => v.toFixed(1), bind((v) => { stages.metallic = v; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'detail-fade') renderDetail(stage, step, width, detail, description);
        else if (kind === 'texture-splatting') renderSplat(stage, step, width, splat, description);
        else if (kind === 'normal-transform') renderNormal(stage, step, width, normal, description);
        else if (kind === 'diffuse-blinn-phong') renderLight(stage, step, width, lightState, description);
        else if (kind === 'energy-conservation') renderEnergy(stage, step, width, energyState, description);
        else renderStages(stage, step, width, stages, description);
      },
    });
  },
} satisfies VizModule;
