import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Rgb = [number, number, number];

const kinds = ['metallic-smoothness', 'emission-add', 'occlusion-indirect', 'detail-mask'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'metallic-smoothness': '金属度の画像となめらかさの読み元',
  'emission-add': '発光は光の計算の後に足す',
  'occlusion-indirect': '遮蔽は間接光だけを暗くする',
  'detail-mask': '細部マスクで細部を付ける場所を決める',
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

const fixed = (value: number, digits = 2) => {
  const text = value.toFixed(digits);
  return /^-0(\.0+)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
};
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const rgb = ([r, g, b]: Rgb) =>
  `rgb(${Math.round(clamp01(r) * 255)}, ${Math.round(clamp01(g) * 255)}, ${Math.round(clamp01(b) * 255)})`;
const mix = (a: Tone, percent: number) => `color-mix(in srgb, ${palette[a]} ${Math.round(percent)}%, ${surface})`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// 小数の誤差（0.30000000000000004 など）を、スライダーの刻みに丸めます。
const snap = (value: number) => Math.round(value * 100) / 100;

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

// 横向きの棒（0〜max）。値の文字は棒の右に出します。
function bar(svg: SVGSVGElement, x: number, y: number, width: number, value: number, max: number,
  tone: Tone, text: string, height = 16) {
  rect(svg, x, y, width, height, mix('neutral', 8), palette.neutral, { 'stroke-opacity': 0.35 });
  rect(svg, x, y, (clamp01(value / max)) * width, height, mix(tone, 70));
  label(svg, x + width + 6, y + height / 2, text, { size: 12 });
}

// ---- metallic-smoothness ---------------------------------------------------------------------------
// 回路の画像の横 6 画素ぶんです。値は第9回の Rendering09Scene の画像と同じです。

const sources = ['Uniform', 'Albedo', 'Metallic'] as const;
interface MetalState { source: number; smoothness: number }

const texels = [
  { name: '基板', color: [0.08, 0.36, 0.2] as Rgb, r: 0, a: 0.35 },
  { name: '基板', color: [0.08, 0.36, 0.2] as Rgb, r: 0, a: 0.35 },
  { name: '配線', color: [1, 0.78, 0.36] as Rgb, r: 1, a: 0.9 },
  { name: '配線', color: [1, 0.78, 0.36] as Rgb, r: 1, a: 0.9 },
  { name: '基板', color: [0.08, 0.36, 0.2] as Rgb, r: 0, a: 0.35 },
  { name: '部品', color: [0.85, 0.95, 1] as Rgb, r: 0, a: 0.7 },
];
// 回路の色の画像の A は全部 1 です。
const albedoAlpha = 1;

const smoothnessOf = (s: MetalState, texel: (typeof texels)[number]) => {
  const base = s.source === 1 ? albedoAlpha : s.source === 2 ? texel.a : 1;
  return snap(base * s.smoothness);
};
const feel = (value: number) => (value >= 0.7 ? 'つやつや' : value >= 0.4 ? '少しつや' : 'ざらざら');

function metalNotes(s: MetalState): string[] {
  const values = (kind: string) => texels.filter((t) => t.name === kind)[0]!;
  const trace = smoothnessOf(s, values('配線'));
  const board = smoothnessOf(s, values('基板'));
  const part = smoothnessOf(s, values('部品'));
  const sourceText = [
    `読み元 Uniform（キーワードなし）なので、どの画素も 1 × ${fixed(s.smoothness)} = ${fixed(s.smoothness)} です。`,
    `読み元 Albedo（_SMOOTHNESS_ALBEDO）なので、色の画像の A を読みます。回路の色の画像の A は全部 1 なので、どの画素も 1 × ${fixed(s.smoothness)} = ${fixed(s.smoothness)} です。`,
    `読み元 Metallic（_SMOOTHNESS_METALLIC）なので、金属度の画像の A を読みます。配線は 0.9 × ${fixed(s.smoothness)} = ${fixed(trace)}、基板は 0.35 × ${fixed(s.smoothness)} = ${fixed(board)}、部品は 0.7 × ${fixed(s.smoothness)} = ${fixed(part)} です。`,
  ][s.source]!;
  return [
    `_METALLIC_MAP がオンなので、金属度は金属度の画像の R を読みます。配線の画素は R = 1 で金属、基板と部品の画素は R = 0 で金属ではありません。なめらかさは次の段階で、いまの設定（読み元 ${sources[s.source]}、_Smoothness ${fixed(s.smoothness)}）から求めます。`,
    `なめらかさは「読み元の値 × _Smoothness」です。${sourceText}`,
    `まとめると、配線は金属でなめらかさ ${fixed(trace)}（${feel(trace)}）、基板は金属でなくなめらかさ ${fixed(board)}（${feel(board)}）です。金属の配線だけが空の色を映します。`,
  ];
}

function renderMetal(stage: HTMLElement, step: number, width: number, s: MetalState, description: string) {
  const w = Math.min(width, 480);
  const left = 64;
  const cell = Math.min(52, (w - left - 12) / texels.length);
  const rows = [{ y: 40, text: '色' }, { y: 92, text: 'R' }, { y: 144, text: 'なめらかさ' }];
  const svg = canvas(stage, w, 236, description);
  label(svg, w / 2, 12, ['R を金属度として読む', 'なめらかさ = 読み元 × _Smoothness', '画素ごとの結果'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  label(svg, 6, rows[0]!.y + 20, rows[0]!.text, { size: 12 });
  label(svg, 6, rows[1]!.y + 12, '金属度', { size: 12 });
  label(svg, 6, rows[1]!.y + 30, '（R）', { size: 12 });
  label(svg, 6, rows[2]!.y + 12, 'なめら', { size: 12 });
  label(svg, 6, rows[2]!.y + 30, 'かさ', { size: 12 });
  texels.forEach((texel, index) => {
    const x = left + index * cell;
    rect(svg, x + 2, rows[0]!.y, cell - 4, 40, rgb(texel.color), palette.neutral, { 'stroke-opacity': 0.5 });
    const metalTone: Tone = texel.r ? 'accent' : 'neutral';
    rect(svg, x + 2, rows[1]!.y, cell - 4, 40, texel.r ? mix('accent', 30) : mix('neutral', 6), palette[metalTone], { 'stroke-width': texel.r ? 2 : 1 });
    label(svg, x + cell / 2, rows[1]!.y + 20, String(texel.r), { align: 'middle', size: 12, bold: texel.r === 1, tone: texel.r ? 'accent' : undefined });
    if (step >= 1) {
      const value = smoothnessOf(s, texel);
      rect(svg, x + 2, rows[2]!.y, cell - 4, 40, mix('reference', 6 + value * 50), palette.reference, { 'stroke-opacity': 0.6 });
      label(svg, x + cell / 2, rows[2]!.y + 20, fixed(value), { align: 'middle', size: 12 });
    } else {
      rect(svg, x + 2, rows[2]!.y, cell - 4, 40, mix('neutral', 4), palette.neutral, { 'stroke-opacity': 0.3, 'stroke-dasharray': '3 3' });
    }
    label(svg, x + cell / 2, 204, texel.name, { align: 'middle', size: 12 });
  });
  if (step === 2) {
    // 金属の画素の上に「空を映す」の印を付けます。
    const metalCells = texels.map((t, i) => (t.r ? i : -1)).filter((i) => i >= 0);
    const from = left + metalCells[0]! * cell + 2;
    const to = left + (metalCells[metalCells.length - 1]! + 1) * cell - 2;
    line(svg, [from, rows[1]!.y - 6], [to, rows[1]!.y - 6], 'accent', 2.4);
    label(svg, (from + to) / 2, 226, '金属：空を映す', { align: 'middle', size: 12, tone: 'accent' });
  } else {
    label(svg, w / 2, 226, `読み元 ${sources[s.source]}、_Smoothness ${fixed(s.smoothness)}`, { align: 'middle', size: 12 });
  }
}

// ---- emission-add ----------------------------------------------------------------------------------
// 灰色 0.5 のつやのない面に、光が真上から当たる場面です。分かりやすくするため、光の計算は「色 0.5 × 光の強さ」とします。

interface EmissionState { light: number; glow: number }

const emissionPixels = [
  { name: '部品の画素', map: 1 },
  { name: '基板の画素', map: 0 },
];

function emissionValues(s: EmissionState, map: number) {
  const lit = snap(0.5 * s.light);
  const emission = snap(map * s.glow);
  const sum = snap(lit + emission);
  return { lit, emission, sum, shown: Math.min(1, sum) };
}

function emissionNotes(s: EmissionState): string[] {
  const part = emissionValues(s, 1);
  const board = emissionValues(s, 0);
  return [
    `まず光の計算です。どちらの画素も 0.5 × 光の強さ ${fixed(s.light)} = ${fixed(part.lit)} です。光の強さが 0 なら、ここは 0 になります。発光の色の明るさ ${fixed(s.glow)} は、次の段階で足します。`,
    `次に発光を足します。発光 = 発光の画像の値 × _EmissionColor です。部品の画素は 1 × ${fixed(s.glow)} = ${fixed(part.emission)} を足して ${fixed(part.sum)}、基板の画素は画像が 0 なので ${fixed(board.emission)} を足して ${fixed(board.sum)} のままです。`,
    `HDR を使わない画面では、1 を超えた値は 1 で頭打ちになります。画面の値は、部品 ${fixed(part.shown)}、基板 ${fixed(board.shown)} です。${s.light === 0 ? '光が 0 でも、部品の画素は発光の分だけ光って見えます。' : '光を 0 にしても、部品の画素は発光の分が残ります。'}`,
  ];
}

function renderEmission(stage: HTMLElement, step: number, width: number, s: EmissionState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 232, description);
  label(svg, w / 2, 12, ['光の計算', '発光を足す', '画面に出る値'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 14;
  const barWidth = w - left - 78;
  const max = 2.5;
  const scale = barWidth / max;
  emissionPixels.forEach((pixel, index) => {
    const v = emissionValues(s, pixel.map);
    const y = 40 + index * 92;
    label(svg, left, y, pixel.name, { size: 12, bold: true });
    const by = y + 14;
    rect(svg, left, by, barWidth, 26, mix('neutral', 6), palette.neutral, { 'stroke-opacity': 0.35 });
    rect(svg, left, by, v.lit * scale, 26, mix('reference', 60));
    if (step >= 1) rect(svg, left + v.lit * scale, by, v.emission * scale, 26, mix('warning', 60));
    const total = step >= 1 ? v.sum : v.lit;
    label(svg, left + barWidth + 6, by + 13, step === 2 ? `→ ${fixed(v.shown)}` : fixed(total), { size: 12, bold: step === 2 });
    const parts = step >= 1 ? `光 ${fixed(v.lit)} ＋ 発光 ${fixed(v.emission)}` : `光 ${fixed(v.lit)}`;
    label(svg, left, by + 42, parts, { size: 12 });
  });
  // 1 の位置の線（画面の上限）。
  const oneX = left + scale;
  line(svg, [oneX, 46], [oneX, 186], step === 2 ? 'accent' : 'neutral', step === 2 ? 2 : 1, '4 3');
  label(svg, oneX, 206, step === 2 ? '1 で頭打ち' : '1', { align: 'middle', size: 12, tone: step === 2 ? 'accent' : undefined });
  if (step === 0) label(svg, left, 222, `発光の色 ${fixed(s.glow)}`, { size: 12, tone: 'warning' });
  label(svg, w - 8, 222, '青：光　赤：発光', { align: 'end', size: 12 });
}

// ---- occlusion-indirect ----------------------------------------------------------------------------
// 目地の奥の 1 画素です。直接の光 0.3、環境光 0.4、映り込み 0.2 が届くとします（例の値）。

interface OcclusionState { g: number; strength: number }

const direct = 0.3;
const ambient = 0.4;
const reflection = 0.2;

function occlusionValues(s: OcclusionState) {
  const occlusion = snap(lerp(1, s.g, s.strength));
  const ambientPart = snap(ambient * occlusion);
  const reflectionPart = snap(reflection * occlusion);
  const indirect = snap(ambientPart + reflectionPart);
  return { occlusion, ambientPart, reflectionPart, indirect, total: snap(direct + indirect), before: snap(direct + ambient + reflection) };
}

function occlusionNotes(s: OcclusionState): string[] {
  const v = occlusionValues(s);
  return [
    `この画素には、直接の光 ${fixed(direct)}、環境光 ${fixed(ambient)}、映り込み ${fixed(reflection)} が届くとします。遮蔽の画像の G は ${fixed(s.g)}、強さは ${fixed(s.strength)} です。遮蔽 = lerp(1, G, 強さ) = lerp(1, ${fixed(s.g)}, ${fixed(s.strength)}) = ${fixed(v.occlusion)} です。強さ 0 なら G にかかわらず 1（暗くしない）です。`,
    `間接光（環境光と映り込み）にだけ遮蔽を掛けます。環境光は ${fixed(ambient)} × ${fixed(v.occlusion)} = ${fixed(v.ambientPart)}、映り込みは ${fixed(reflection)} × ${fixed(v.occlusion)} = ${fixed(v.reflectionPart)}、合わせて ${fixed(v.indirect)} です。`,
    `直接の光 ${fixed(direct)} は掛けずにそのまま足します。合計は ${fixed(direct)} + ${fixed(v.indirect)} = ${fixed(v.total)}（遮蔽なしなら ${fixed(v.before)}）です。くぼみの奥でも、光がまっすぐ届く分は暗くなりません。`,
  ];
}

function renderOcclusion(stage: HTMLElement, step: number, width: number, s: OcclusionState, description: string) {
  const w = Math.min(width, 480);
  const v = occlusionValues(s);
  const svg = canvas(stage, w, 250, description);
  label(svg, w / 2, 12, ['遮蔽の値を求める', '間接光に掛ける', '直接の光を足す'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  // 0〜1 の数直線に、G、1、遮蔽の値を置きます。
  const left = 24;
  const right = w - 24;
  const nx = (value: number) => left + value * (right - left);
  const ny = 56;
  line(svg, [left, ny], [right, ny], 'neutral', 1.4);
  label(svg, left, ny + 16, '0', { align: 'middle', size: 12 });
  label(svg, right, ny + 16, '1', { align: 'middle', size: 12 });
  svgEl(svg, 'circle', { cx: nx(s.g), cy: ny, r: 5, fill: surface, stroke: palette.neutral, 'stroke-width': 1.5 });
  label(svg, nx(s.g), ny - 16, `G ${fixed(s.g)}`, { align: s.g < 0.15 ? 'start' : s.g > 0.85 ? 'end' : 'middle', size: 12 });
  svgEl(svg, 'circle', { cx: nx(v.occlusion), cy: ny, r: 6, fill: palette.accent, stroke: palette.accent, 'stroke-width': 1.5 });
  label(svg, nx(v.occlusion), ny + 32, `遮蔽 ${fixed(v.occlusion)}`, { align: v.occlusion < 0.15 ? 'start' : v.occlusion > 0.85 ? 'end' : 'middle', size: 12, tone: 'accent', bold: true });
  // 光の内訳の棒。
  const barLeft = 92;
  const barWidth = w - barLeft - 56;
  const rows: { name: string; value: number; tone: Tone; dim: boolean }[] = [
    { name: '直接の光', value: direct, tone: 'warning', dim: false },
    { name: '環境光', value: step >= 1 ? v.ambientPart : ambient, tone: 'reference', dim: step >= 1 && v.occlusion < 1 },
    { name: '映り込み', value: step >= 1 ? v.reflectionPart : reflection, tone: 'reference', dim: step >= 1 && v.occlusion < 1 },
  ];
  rows.forEach((row, index) => {
    const y = 112 + index * 30;
    label(svg, 8, y + 8, row.name, { size: 12 });
    bar(svg, barLeft, y, barWidth, row.value, 1, row.tone, fixed(row.value));
    if (row.dim) label(svg, barLeft + barWidth + 6, y + 22, `× ${fixed(v.occlusion)}`, { size: 12, tone: 'accent' });
  });
  if (step === 2) {
    const y = 210;
    label(svg, 8, y + 8, '合計', { size: 12, bold: true });
    bar(svg, barLeft, y, barWidth, v.total, 1, 'accent', fixed(v.total));
    label(svg, barLeft, y + 30, `遮蔽なしなら ${fixed(v.before)}`, { size: 12 });
  } else {
    label(svg, w / 2, 226, step === 0 ? '下：この画素に届く光（例の値）' : '直接の光は × しない', { align: 'middle', size: 12 });
  }
}

// ---- detail-mask -----------------------------------------------------------------------------------
// 色 0.6 の灰色の面に、細部の色（灰色）と、40° 傾いた細部の法線を重ねる場面です（Gamma の計算）。

interface DetailState { mask: number; detail: number }

const baseAlbedo = 0.6;
const detailTilt = 40;

function detailValues(s: DetailState) {
  const withDetail = snap(baseAlbedo * s.detail * 2);
  const albedo = snap(lerp(baseAlbedo, baseAlbedo * s.detail * 2, s.mask));
  // 細部の法線 (sin 40°, 0, cos 40°) を (0, 0, 1) から mask だけ混ぜ、平らな元の法線と whiteout で重ねます。
  const n: [number, number] = [Math.sin((detailTilt * Math.PI) / 180), Math.cos((detailTilt * Math.PI) / 180)];
  const mixed: [number, number] = [n[0] * s.mask, lerp(1, n[1], s.mask)];
  const angle = (Math.atan2(mixed[0], mixed[1]) * 180) / Math.PI;
  return { withDetail, albedo, angle: Math.round(angle * 10) / 10 };
}

function detailNotes(s: DetailState): string[] {
  const v = detailValues(s);
  const maskText = s.mask === 0 ? '細部を付けない場所' : s.mask === 1 ? '細部をそのまま付ける場所' : '細部を少しだけ付ける場所';
  return [
    `細部マスクの画像の A を読みます。この画素の値は ${fixed(s.mask)} で、${maskText}です（_DETAIL_MASK がオフなら、いつも 1 として扱います）。細部の色 ${fixed(s.detail)} は、次の段階で混ぜます。`,
    `細部の色 ${fixed(s.detail)} は × 2 して掛けるので、重ねた色は ${fixed(baseAlbedo)} × ${fixed(s.detail)} × 2 = ${fixed(v.withDetail)} です。マスクで混ぜると lerp(${fixed(baseAlbedo)}, ${fixed(v.withDetail)}, ${fixed(s.mask)}) = ${fixed(v.albedo)} になります。細部の色 0.5 なら色は変わりません（ここは Gamma の計算です。Linear では × 2 の代わりに約 4.59 を掛けるので、やはり 0.5 が「変えない」になります）。`,
    `細部の法線（${detailTilt}° 傾いた向き）も、平らな (0, 0, 1) からマスクの値だけ混ぜます。重ねた後の傾きは ${fixed(v.angle, 1)}° です。マスク 0 の場所は、細部の色も法線も消えます。`,
  ];
}

function renderDetail(stage: HTMLElement, step: number, width: number, s: DetailState, description: string) {
  const w = Math.min(width, 480);
  const v = detailValues(s);
  const svg = canvas(stage, w, 250, description);
  label(svg, w / 2, 12, ['マスクの値を読む', '細部の色を混ぜる', '細部の法線を混ぜる'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  // マスクの値の見本。
  const swatch = Math.min(64, (w - 40) / 4);
  const gap = (w - swatch * 3) / 4;
  const boxes: { title: string; fill: string; text: string; show: boolean }[] = [
    { title: 'マスク（A）', fill: rgb([s.mask, s.mask, s.mask]), text: fixed(s.mask), show: true },
    { title: '細部なし', fill: rgb([baseAlbedo, baseAlbedo, baseAlbedo]), text: fixed(baseAlbedo), show: step >= 1 },
    { title: '細部あり', fill: rgb([v.withDetail, v.withDetail, v.withDetail]), text: fixed(v.withDetail), show: step >= 1 },
  ];
  boxes.forEach((item, index) => {
    const x = gap + index * (swatch + gap);
    const y = 46;
    label(svg, x + swatch / 2, 32, item.title, { align: 'middle', size: 12 });
    if (item.show) {
      rect(svg, x, y, swatch, swatch, item.fill, palette.neutral, { 'stroke-opacity': 0.6 });
      label(svg, x + swatch / 2, y + swatch + 14, item.text, { align: 'middle', size: 12 });
    } else {
      rect(svg, x, y, swatch, swatch, 'none', palette.neutral, { 'stroke-opacity': 0.4, 'stroke-dasharray': '3 3' });
    }
  });
  const resultY = 46 + swatch + 36;
  if (step === 0) label(svg, gap, resultY + 12, `細部の色 ${fixed(s.detail)}（次の段階で混ぜる）`, { size: 12 });
  if (step >= 1) {
    const rx = gap;
    rect(svg, rx, resultY, swatch, 24, rgb([v.albedo, v.albedo, v.albedo]), palette.accent, { 'stroke-width': 2 });
    label(svg, rx + swatch + 8, resultY + 12, `混ぜた色 ${fixed(v.albedo)}`, { size: 12, tone: 'accent', bold: true });
  }
  if (step === 2) {
    // 面（横線）と、法線の矢印。
    const cx = w / 2;
    const base = resultY + 96;
    line(svg, [cx - 90, base], [cx + 90, base], 'neutral', 2);
    const length = 64;
    const flat: Point = [cx, base - length];
    line(svg, [cx, base], flat, 'neutral', 1.2, '4 3');
    const rad = (v.angle * Math.PI) / 180;
    arrow(svg, cx, base, cx + Math.sin(rad) * length, base - Math.cos(rad) * length, 'accent');
    label(svg, cx + 96, base - 8, `${fixed(v.angle, 1)}°`, { size: 12, tone: 'accent', bold: true });
    label(svg, Math.max(cx - 96, 64), base - 8, `細部 ${detailTilt}°`, { align: 'end', size: 12 });
  }
  const height = step === 2 ? resultY + 112 : resultY + 40;
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', `0 0 ${w} ${height}`);
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering の複雑な材質',
  summary: '金属度の画像となめらかさの読み元、発光の足し方、遮蔽を間接光だけに掛けること、細部マスクで細部の色と法線を混ぜることを、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'metallic-smoothness';
    const metalState: MetalState = { source: 2, smoothness: 1 };
    const emissionState: EmissionState = { light: 1, glow: 1 };
    const occlusionState: OcclusionState = { g: 0.2, strength: 1 };
    const detailState: DetailState = { mask: 1, detail: 0.25 };
    const notes = (): string[] => {
      switch (kind) {
        case 'metallic-smoothness': return metalNotes(metalState);
        case 'emission-add': return emissionNotes(emissionState);
        case 'occlusion-indirect': return occlusionNotes(occlusionState);
        case 'detail-mask': return detailNotes(detailState);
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
        if (kind === 'metallic-smoothness') {
          slider(controls, 'なめらかさの読み元', 0, 2, 1, metalState.source, (v) => sources[v]!, bind((v) => { metalState.source = v; }));
          slider(controls, '_Smoothness', 0, 1, 0.1, metalState.smoothness, (v) => v.toFixed(1), bind((v) => { metalState.smoothness = snap(v); }));
        } else if (kind === 'emission-add') {
          slider(controls, '光の強さ', 0, 1, 0.1, emissionState.light, (v) => v.toFixed(1), bind((v) => { emissionState.light = snap(v); }));
          slider(controls, '発光の色の明るさ', 0, 2, 0.25, emissionState.glow, (v) => v.toFixed(2), bind((v) => { emissionState.glow = snap(v); }));
        } else if (kind === 'occlusion-indirect') {
          slider(controls, '遮蔽の画像の G', 0, 1, 0.05, occlusionState.g, (v) => v.toFixed(2), bind((v) => { occlusionState.g = snap(v); }));
          slider(controls, 'Occlusion Strength', 0, 1, 0.1, occlusionState.strength, (v) => v.toFixed(1), bind((v) => { occlusionState.strength = snap(v); }));
        } else {
          slider(controls, 'マスクの値（A）', 0, 1, 0.25, detailState.mask, (v) => v.toFixed(2), bind((v) => { detailState.mask = snap(v); }));
          slider(controls, '細部の色', 0, 1, 0.05, detailState.detail, (v) => v.toFixed(2), bind((v) => { detailState.detail = snap(v); }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'metallic-smoothness') renderMetal(stage, step, width, metalState, description);
        else if (kind === 'emission-add') renderEmission(stage, step, width, emissionState, description);
        else if (kind === 'occlusion-indirect') renderOcclusion(stage, step, width, occlusionState, description);
        else renderDetail(stage, step, width, detailState, description);
      },
    });
  },
} satisfies VizModule;
