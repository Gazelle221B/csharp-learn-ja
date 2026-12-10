import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { canvas, label } from '../_lib/svg';

type Point = [number, number];

const kinds = ['forward-vs-deferred', 'gbuffer-layout', 'fog-curves', 'distance-vs-depth', 'deferred-light-flow', 'light-volume'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'forward-vs-deferred': '光をいつ足すか：Forward と Deferred',
  'gbuffer-layout': 'G バッファの4枚に書く値',
  'fog-curves': '遠さと霧の色の割合',
  'distance-vs-depth': '距離と深度のちがい',
  'deferred-light-flow': '自分の光のパスが1つの画素でしていること',
  'light-volume': '点光源は、光の届く球の中だけを照らす',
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

const circle = (svg: SVGSVGElement, x: number, y: number, r: number, fill: string, stroke = 'none', extra: Record<string, string | number> = {}) =>
  svgEl(svg, 'circle', { cx: x, cy: y, r, fill, stroke, ...extra });

const fixed = (value: number, digits = 2) => {
  const text = value.toFixed(digits);
  return /^-0(\.0+)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
};
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: Tone, percent: number) => `color-mix(in srgb, ${palette[a]} ${Math.round(percent)}%, ${surface})`;
const rgb = (r: number, g: number, b: number) =>
  `rgb(${Math.round(clamp01(r) * 255)}, ${Math.round(clamp01(g) * 255)}, ${Math.round(clamp01(b) * 255)})`;
const snap = (value: number) => Math.round(value * 10000) / 10000;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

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

// ---- forward-vs-deferred -----------------------------------------------------------------------------
// URP の Forward は、物を1つ描くたびに、その物に当たる光を選んで足します（追加の光は1つの物に4つまで。この講座の検証用の設定）。
// Deferred は、物を全部 G バッファに書いてから、光を1つずつ画面に足します。

interface FlowState { objects: number; lights: number }
const PerObjectLimit = 4;

function flowNotes(s: FlowState): string[] {
  const reached = Math.min(s.lights, PerObjectLimit);
  const missed = s.lights - reached;
  return [
    `Forward：物を1つ描くたびに、その物に当たる光を先に選び、色を出し終えます。1つの物に足せる追加の光は ${PerObjectLimit} つまでなので、${s.lights} 個の光が届く床でも ${reached} 個ぶんしか明るくなりません${missed > 0 ? `（${missed} 個は足されません）` : ''}。描く回数は物の数と同じ ${s.objects} 回です。`,
    `Deferred：まず ${s.objects} 個の物を G バッファに書きます。ここでは光を足しません。書くのは面の色・反射の割合・法線・なめらかさと、光源から直接来ない光だけです。`,
    `次に、${s.lights} 個の光を1つずつ、書き終えた G バッファの上に足します。光は物を選ばず、画面の画素ごとに当たるので、${s.lights} 個ぜんぶが床に届きます。描く回数は 物 ${s.objects} ＋ 光 ${s.lights} ＝ ${s.objects + s.lights} 回です。`,
  ];
}

function renderFlow(stage: HTMLElement, step: number, width: number, s: FlowState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 300, description);
  label(svg, w / 2, 12, ['Forward：物ごとに光を選ぶ', 'Deferred 1：物を G バッファに書く', 'Deferred 2：光を画面に足す'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 10;
  const inner = w - 20;
  // 上の段：光、下の段：物。
  const lightY = 48;
  const lightGap = inner / s.lights;
  const lights: Point[] = Array.from({ length: s.lights }, (_, i) => [left + lightGap * (i + 0.5), lightY]);
  label(svg, left, 30, `光 ${s.lights} 個`, { size: 12 });
  lights.forEach(([x, y], i) => {
    const reached = step === 0 ? i < PerObjectLimit : step === 2;
    circle(svg, x, y, Math.min(9, lightGap * 0.32), reached ? mix('warning', 70) : mix('neutral', 12), palette[reached ? 'warning' : 'neutral'], { 'stroke-opacity': 0.6 });
  });
  const objectY = 232;
  const objectGap = inner / s.objects;
  label(svg, left, objectY + 40, `物 ${s.objects} 個`, { size: 12 });
  const objects: Point[] = Array.from({ length: s.objects }, (_, i) => [left + objectGap * (i + 0.5), objectY]);
  const size = Math.min(30, objectGap * 0.6);
  objects.forEach(([x, y]) => rect(svg, x - size / 2, y - size / 2, size, size, mix('reference', step === 1 ? 45 : 22), palette.reference));

  if (step === 0) {
    // 物ごとに、届く光のうち上限までを線で結びます。
    objects.forEach(([x, y]) => {
      lights.forEach(([lx, ly], i) => {
        if (i < PerObjectLimit) line(svg, [lx, ly + 9], [x, y - size / 2], 'warning', 1.2);
      });
    });
    if (s.lights > PerObjectLimit) {
      lights.slice(PerObjectLimit).forEach(([lx, ly]) => label(svg, lx, ly + 22, '×', { align: 'middle', size: 13, bold: true, tone: 'neutral' }));
    }
    label(svg, w / 2, 150, `1つの物に足す光：${Math.min(s.lights, PerObjectLimit)} / ${s.lights}`, { align: 'middle', size: 13, bold: true });
  } else {
    // G バッファ（画面と同じ大きさの画像）を真ん中に置きます。
    const gx = left + 10;
    const gw = inner - 20;
    const gy = 120;
    rect(svg, gx, gy, gw, 56, mix('value', step === 1 ? 18 : 30), palette.value, { rx: 6 });
    label(svg, w / 2, gy + 18, 'G バッファ（画面と同じ大きさ）', { align: 'middle', size: 12, bold: true });
    label(svg, w / 2, gy + 38, step === 1 ? '面の色・反射・法線・なめらかさ' : '光を1つずつ足す', { align: 'middle', size: 12 });
    if (step === 1) objects.forEach(([x, y]) => line(svg, [x, y - size / 2], [x, gy + 56], 'reference', 1.4));
    else lights.forEach(([lx, ly]) => line(svg, [lx, ly + 9], [lx, gy], 'warning', 1.2));
  }
  const forwardDraws = s.objects;
  const deferredDraws = s.objects + s.lights;
  label(svg, w / 2, 290, step === 0 ? `描く回数 ${forwardDraws}` : `描く回数 ${step === 1 ? s.objects : deferredDraws}${step === 2 ? `（物 ${s.objects} ＋ 光 ${s.lights}）` : ''}`, { align: 'middle', size: 12 });
}

// ---- gbuffer-layout --------------------------------------------------------------------------------
// URP の PackGBuffersBRDFData が書く値です（金属度の流れ）。反射の割合 = 0.04 + 0.96 × 金属度。

interface LayoutState { metallic: number; smoothness: number; tilt: number }
const baseColor: [number, number, number] = [0.8, 0.45, 0.2];

const reflectivity = (s: LayoutState) => snap(0.04 + 0.96 * s.metallic);
const normalOf = (s: LayoutState): [number, number, number] => [Math.sin(radians(s.tilt)), 0, -Math.cos(radians(s.tilt))];

function layoutNotes(s: LayoutState): string[] {
  const n = normalOf(s);
  const shown = n.map((v) => v * 0.5 + 0.5);
  return [
    `GBuffer0 の RGB は面の色 (${baseColor.map((v) => fixed(v)).join(', ')}) です。金属度を変えても、ここは変わりません。A には「影を受けない」などの印を詰めます。`,
    `GBuffer1 の R は反射の割合です。0.04 ＋ 0.96 × 金属度 ${fixed(s.metallic)} ＝ ${fixed(reflectivity(s))}。A は遮蔽で、遮蔽の画像がなければ 1 です。光のパスは、この R から金属度を逆に求めます。`,
    `GBuffer2 の RGB は法線です。板を右へ ${s.tilt} 度傾けると、法線は (${n.map((v) => fixed(v)).join(', ')})。色にするときは × 0.5 ＋ 0.5 で (${shown.map((v) => fixed(v)).join(', ')}) になります。A はなめらかさ ${fixed(s.smoothness)} です。`,
    'GBuffer3 は画面の色そのものです。G バッファを書く段階で、環境光と空の映り込みと発光をここに書いておき、後の光のパスがこの上に光を足していきます。',
  ];
}

function renderLayout(stage: HTMLElement, step: number, width: number, s: LayoutState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 292, description);
  label(svg, w / 2, 12, `GBuffer${step} を見る`, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 76;
  const cell = Math.min(80, (w - left - 8) / 4);
  label(svg, 4, 40, '', { size: 12 });
  ['R', 'G', 'B', 'A'].forEach((channel, i) => label(svg, left + cell * (i + 0.5), 38, channel, { align: 'middle', size: 12, bold: true }));
  const n = normalOf(s);
  const r = reflectivity(s);
  const rows: { name: string; cells: { text: string; fill: string }[] }[] = [
    { name: 'GBuffer0', cells: [
      { text: fixed(baseColor[0]), fill: rgb(baseColor[0], 0, 0) },
      { text: fixed(baseColor[1]), fill: rgb(0, baseColor[1], 0) },
      { text: fixed(baseColor[2]), fill: rgb(0, 0, baseColor[2]) },
      { text: '印', fill: mix('neutral', 10) },
    ] },
    { name: 'GBuffer1', cells: [
      { text: fixed(r), fill: rgb(r, r, r) },
      { text: '0', fill: mix('neutral', 6) },
      { text: '0', fill: mix('neutral', 6) },
      { text: '1', fill: rgb(1, 1, 1) },
    ] },
    { name: 'GBuffer2', cells: [
      { text: fixed(n[0]), fill: rgb(n[0] * 0.5 + 0.5, 0, 0) },
      { text: fixed(n[1]), fill: rgb(0, n[1] * 0.5 + 0.5, 0) },
      { text: fixed(n[2]), fill: rgb(0, 0, n[2] * 0.5 + 0.5) },
      { text: fixed(s.smoothness), fill: rgb(s.smoothness, s.smoothness, s.smoothness) },
    ] },
    { name: 'GBuffer3', cells: [
      { text: '環境光', fill: mix('value', 16) },
      { text: '＋ 空', fill: mix('value', 16) },
      { text: '＋ 発光', fill: mix('value', 16) },
      { text: '', fill: mix('neutral', 4) },
    ] },
  ];
  rows.forEach((row, index) => {
    const y = 52 + index * 56;
    const active = index === step;
    label(svg, 4, y + 22, row.name, { size: 12, bold: active, tone: active ? 'accent' : undefined });
    row.cells.forEach((item, i) => {
      const x = left + cell * i;
      rect(svg, x + 2, y, cell - 4, 44, item.fill, palette[active ? 'accent' : 'neutral'], { 'stroke-width': active ? 2 : 1, 'stroke-opacity': active ? 1 : 0.4, opacity: active ? 1 : 0.55 });
      if (item.text) {
        rect(svg, x + cell / 2 - 26, y + 12, 52, 20, surface, 'none', { rx: 4, opacity: 0.85 });
        label(svg, x + cell / 2, y + 22, item.text, { align: 'middle', size: 12 });
      }
    });
  });
}

// ---- fog-curves ------------------------------------------------------------------------------------
// URP の式です。z はカメラの Near からの遠さ。Linear は始まり 1・終わり 11 で固定します。
// Exponential は exp2(−(濃さ ÷ √ln2) × z) ＝ e^(−0.83 × 濃さ × z)、Exponential Squared は e^(−(濃さ × z)²)。

interface FogState { mode: number; density: number; z: number }
const modeNames = ['Linear', 'Exponential', 'Exponential Squared'];
const expScale = Math.sqrt(Math.log(2));
const FogStart = 1;
const FogEnd = 11;
const ZMax = 20;

function remaining(mode: number, density: number, z: number) {
  if (mode === 0) return clamp01((FogEnd - z) / (FogEnd - FogStart));
  if (mode === 1) return clamp01(Math.exp(-expScale * density * z));
  return clamp01(Math.exp(-((density * z) ** 2)));
}

function fogNotes(s: FogState): string[] {
  const f = remaining(s.mode, s.density, s.z);
  const formula = s.mode === 0
    ? `(終わり ${FogEnd} − 遠さ) ÷ (終わり ${FogEnd} − 始まり ${FogStart})`
    : s.mode === 1
      ? `e の (−0.83 × 濃さ ${fixed(s.density)} × 遠さ) 乗`
      : `e の (−(濃さ ${fixed(s.density)} × 遠さ)²) 乗`;
  const densityNote = s.mode === 0 ? 'Linear は濃さを使わず、始まりと終わりの遠さで決まります。' : '';
  return [
    `物の遠さは ${s.z} です（カメラの Near から測ります）。式は ${modeNames[s.mode]} で、${formula} が「物の色が残る割合」です。${densityNote}`,
    `遠さ ${s.z} では、物の色が ${fixed(f)}、霧の色が ${fixed(1 - f)} の割合で残ります。グラフの線は、遠さ 0〜${ZMax} で残る割合がどう減るかです。`,
    `画素の色 ＝ 物の色 × ${fixed(f)} ＋ 霧の色 × ${fixed(1 - f)}。下の帯は、赤い物が遠くへ行くにつれて霧の色に変わっていく様子です。`,
  ];
}

function renderFog(stage: HTMLElement, step: number, width: number, s: FogState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 316, description);
  label(svg, w / 2, 12, ['遠さを測る', '残る割合を求める', '霧の色と混ぜる'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 40;
  const right = w - 12;
  const top = 34;
  const height = 150;
  const xOf = (z: number) => left + (z / ZMax) * (right - left);
  const yOf = (f: number) => top + (1 - f) * height;
  line(svg, [left, top + height], [right, top + height], 'neutral', 1);
  line(svg, [left, top], [left, top + height], 'neutral', 1);
  label(svg, left - 6, top, '1', { align: 'end', size: 12 });
  label(svg, left - 6, top + height, '0', { align: 'end', size: 12 });
  label(svg, right, top + height + 14, `遠さ ${ZMax}`, { align: 'end', size: 12 });
  label(svg, left, top + height + 14, '0', { align: 'middle', size: 12 });
  // 3つの式を薄く、選んだ式を濃く描きます。
  for (let mode = 0; mode < 3; mode++) {
    const points: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const z = (i / 80) * ZMax;
      points.push(`${xOf(z)},${yOf(remaining(mode, s.density, z))}`);
    }
    const active = mode === s.mode;
    svgEl(svg, 'polyline', { points: points.join(' '), fill: 'none', stroke: palette[active ? 'accent' : 'neutral'], 'stroke-width': active ? 2.4 : 1, 'stroke-opacity': active ? 1 : 0.45 });
  }
  const f = remaining(s.mode, s.density, s.z);
  line(svg, [xOf(s.z), top], [xOf(s.z), top + height], 'value', 1.4, '4 3');
  if (step >= 1) {
    circle(svg, xOf(s.z), yOf(f), 5, palette.accent);
    const textX = xOf(s.z) > (left + right) / 2 ? xOf(s.z) - 8 : xOf(s.z) + 8;
    label(svg, textX, Math.max(top + 10, yOf(f) - 14), `残る ${fixed(f)}`, { align: xOf(s.z) > (left + right) / 2 ? 'end' : 'start', size: 12, bold: true });
  }
  // 下の帯：遠さ 0〜ZMax の赤い物に、霧の色（灰色がかった青）を混ぜた色です。
  const bandY = 236;
  const fogColor = [0.62, 0.68, 0.76];
  const objectColor = [0.85, 0.3, 0.25];
  const segments = 40;
  for (let i = 0; i < segments; i++) {
    const z = ((i + 0.5) / segments) * ZMax;
    const r = remaining(s.mode, s.density, z);
    const c = objectColor.map((v, k) => v * r + fogColor[k]! * (1 - r));
    rect(svg, xOf((i / segments) * ZMax), bandY, (right - left) / segments + 0.5, 28, step === 2 ? rgb(c[0]!, c[1]!, c[2]!) : mix('neutral', 8));
  }
  label(svg, left, bandY - 12, step === 2 ? '物の色と霧の色を、残る割合で混ぜる' : '（3番目の段階で色を混ぜます）', { size: 12 });
  if (step === 2) {
    const c = objectColor.map((v, k) => v * f + fogColor[k]! * (1 - f));
    rect(svg, xOf(s.z) - 10, bandY + 34, 20, 20, rgb(c[0]!, c[1]!, c[2]!), palette.neutral);
    label(svg, Math.min(Math.max(xOf(s.z), left + 36), right - 36), bandY + 66, `遠さ ${s.z} の色`, { align: 'middle', size: 12 });
  }
}

// ---- distance-vs-depth -----------------------------------------------------------------------------
// 上から見た図です。カメラは下、柱は奥行き 6 の所に横一列。カメラを回すと、深度は変わり、距離は変わりません。

interface DepthState { turn: number; pillar: number }
const PillarDepth = 6;
const pillarXs = [-4, -2, 0, 2, 4];
const DepthDensity = 0.12;

function pillarMeasures(s: DepthState) {
  const x = pillarXs[s.pillar]!;
  const distance = Math.hypot(x, PillarDepth);
  const forward: Point = [Math.sin(radians(s.turn)), Math.cos(radians(s.turn))];
  const depth = x * forward[0] + PillarDepth * forward[1];
  return { x, distance, depth };
}
const exp2Fog = (z: number) => 1 - Math.exp(-((DepthDensity * z) ** 2));

function depthNotes(s: DepthState): string[] {
  const { x, distance, depth } = pillarMeasures(s);
  return [
    `距離は、カメラから柱までのまっすぐな長さです。横に ${fixed(x, 0)}、奥に ${PillarDepth} の柱なら √(${fixed(x, 0)}² ＋ ${PillarDepth}²) ＝ ${fixed(distance)}。カメラの向きに関係なく同じです。`,
    `深度は、カメラの向き（点線）に沿った奥行きです。カメラを ${s.turn} 度回すと、この柱の深度は ${fixed(depth)} です。距離 ${fixed(distance)} より長くはなりません。`,
    `Exponential Squared の濃さ ${DepthDensity} で比べると、霧の色の割合は 深度 ${fixed(exp2Fog(depth))}、距離 ${fixed(exp2Fog(distance))} です。深度で決めると、カメラを回しただけで端の柱の霧が変わります。`,
  ];
}

function renderDepth(stage: HTMLElement, step: number, width: number, s: DepthState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 332, description);
  label(svg, w / 2, 12, ['距離：まっすぐな長さ', '深度：向きに沿った奥行き', '霧の濃さを比べる'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const scale = Math.min(26, (w - 40) / 10);
  const origin: Point = [w / 2, 296];
  const toScreen = (x: number, z: number): Point => [origin[0] + x * scale, origin[1] - z * scale];
  // 柱の列
  pillarXs.forEach((x, i) => {
    const [px, py] = toScreen(x, PillarDepth);
    const active = i === s.pillar;
    rect(svg, px - 8, py - 8, 16, 16, mix(active ? 'reference' : 'neutral', active ? 60 : 18), palette[active ? 'reference' : 'neutral']);
  });
  // カメラと向き
  circle(svg, origin[0], origin[1], 7, palette.text);
  label(svg, origin[0], origin[1] + 18, 'カメラ', { align: 'middle', size: 12 });
  const forward: Point = [Math.sin(radians(s.turn)), Math.cos(radians(s.turn))];
  line(svg, origin, toScreen(forward[0] * 9, forward[1] * 9), 'neutral', 1.2, '5 4');
  const { x, distance, depth } = pillarMeasures(s);
  const pillar = toScreen(x, PillarDepth);
  if (step === 0 || step === 2) {
    line(svg, origin, pillar, 'accent', 2.2);
    const mid: Point = [(origin[0] + pillar[0]) / 2, (origin[1] + pillar[1]) / 2];
    label(svg, mid[0] + (x >= 0 ? 10 : -10), mid[1], `距離 ${fixed(distance)}`, { align: x >= 0 ? 'start' : 'end', size: 12, bold: true, tone: 'accent' });
  }
  if (step >= 1) {
    // 柱をカメラの向きの線へ垂直に下ろした点までが深度です。
    const foot = toScreen(forward[0] * depth, forward[1] * depth);
    line(svg, origin, foot, 'value', 2.2);
    line(svg, pillar, foot, 'value', 1, '3 3');
    label(svg, foot[0] + (forward[0] >= 0 ? -10 : 10), foot[1] - 12, `深度 ${fixed(depth)}`, { align: forward[0] >= 0 ? 'end' : 'start', size: 12, bold: true, tone: 'value' });
  }
  if (step === 2) {
    const barLeft = 12;
    const barWidth = Math.min(140, w / 3);
    [['深度', exp2Fog(depth), 'value'], ['距離', exp2Fog(distance), 'accent']].forEach(([name, value, tone], i) => {
      const y = 30 + i * 26;
      label(svg, barLeft, y + 8, String(name), { size: 12 });
      rect(svg, barLeft + 34, y, barWidth, 16, mix('neutral', 8), palette.neutral, { 'stroke-opacity': 0.4 });
      rect(svg, barLeft + 34, y, barWidth * Number(value), 16, mix(tone as Tone, 60));
      label(svg, barLeft + 40 + barWidth, y + 8, fixed(Number(value)), { size: 12 });
    });
  }
}

// ---- deferred-light-flow ---------------------------------------------------------------------------
// 横から見た図です。左上のカメラから画素の向きへ線を伸ばし、深度で止めた所が世界の位置です。
// そこから光の向きへ線を伸ばし、箱に当たれば影（× 0）、当たらなければ光が届きます（× 1）。

interface LightState { pixel: number; sun: number; shadows: number }
const Camera: Point = [0, 4];
const Box = { left: 5, right: 6.5, top: 1.6 };
const GroundEnd = 12;

function hitPoint(s: LightState): Point {
  // 画素の向き：下へ 20〜60 度（床の端より手前に当たる範囲）
  const angle = radians(20 + s.pixel * 40);
  const dir: Point = [Math.cos(angle), -Math.sin(angle)];
  // 箱の上の面か、左の面か、床に当たる所を探します。
  let best: Point = [Camera[0] + dir[0] * (Camera[1] / -dir[1]), 0];
  const tTop = (Box.top - Camera[1]) / dir[1];
  const xTop = Camera[0] + dir[0] * tTop;
  if (tTop > 0 && xTop >= Box.left && xTop <= Box.right) best = [xTop, Box.top];
  const tLeft = (Box.left - Camera[0]) / dir[0];
  const yLeft = Camera[1] + dir[1] * tLeft;
  if (tLeft > 0 && yLeft >= 0 && yLeft <= Box.top && tLeft < (best[0] - Camera[0]) / dir[0]) best = [Box.left, yLeft];
  return best;
}

function inShadow(point: Point, sunDegrees: number) {
  // 光は右上から来ます。点から光の来る向きへ進み、箱に入るかを調べます。
  const toSun: Point = [Math.cos(radians(sunDegrees)), Math.sin(radians(sunDegrees))];
  for (let t = 0.02; t < 12; t += 0.02) {
    const x = point[0] + toSun[0] * t;
    const y = point[1] + toSun[1] * t;
    if (x > Box.left + 0.001 && x < Box.right - 0.001 && y > 0.001 && y < Box.top - 0.001) return true;
  }
  return false;
}

function normalAt(point: Point): Point {
  if (Math.abs(point[1] - Box.top) < 1e-6 && point[0] >= Box.left && point[0] <= Box.right) return [0, 1];
  if (Math.abs(point[0] - Box.left) < 1e-6) return [-1, 0];
  return [0, 1];
}

function lightNotes(s: LightState): string[] {
  const p = hitPoint(s);
  const n = normalAt(p);
  const toSun: Point = [Math.cos(radians(s.sun)), Math.sin(radians(s.sun))];
  const ndotl = Math.max(0, n[0] * toSun[0] + n[1] * toSun[1]);
  const shadowed = s.shadows === 1 && inShadow(p, s.sun);
  const surfaceName = p[1] === 0 ? '床' : n[0] < 0 ? '箱の左の面' : '箱の上の面';
  return [
    `この画素の G バッファから、面の色・反射の割合・法線・なめらかさと、深度を読みます。この画素に写っているのは${surfaceName}です。`,
    `画面の位置と深度から、写っている物の世界の位置を作り直します。カメラから画素の向きへ進み、深度の所で止めると (${fixed(p[0], 1)}, ${fixed(p[1], 1)}) です。`,
    `光の向きと法線から N·L ＝ ${fixed(ndotl)}。${s.shadows === 1 ? (shadowed ? '光の来る向きへ進むと箱に当たるので、影の値は 0 です。' : '光の来る向きへ進んでも何にも当たらないので、影の値は 1 です。') : '影を省いているので、影の値はいつも 1 です。'}`,
    `画素の色 ＝ 写しておいた GBuffer3（環境光・空・発光）＋ 主光源の光 × ${shadowed ? 0 : 1}。${shadowed ? 'この画素は影なので、GBuffer3 の色のままです。' : `主光源の光は N·L ${fixed(ndotl)} の明るさで足されます。`}`,
  ];
}

function renderLight(stage: HTMLElement, step: number, width: number, s: LightState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 292, description);
  // 光の高さと影の設定は、どの段階でも下に出しておきます。
  label(svg, 12, 280, `光の高さ ${s.sun}°・影を${s.shadows === 1 ? '計算する' : '省く'}`, { size: 12 });
  label(svg, w / 2, 12, ['G バッファを読む', '世界の位置を作り直す', '光と影を求める', 'GBuffer3 に足す'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const scale = (w - 30) / GroundEnd;
  const base = 240;
  const toScreen = (x: number, y: number): Point => [15 + x * scale, base - y * scale];
  // 床と箱
  line(svg, toScreen(0, 0), toScreen(GroundEnd, 0), 'neutral', 2);
  const [bx, by] = toScreen(Box.left, Box.top);
  rect(svg, bx, by, (Box.right - Box.left) * scale, Box.top * scale, mix('reference', 30), palette.reference);
  // カメラ
  const cam = toScreen(Camera[0], Camera[1]);
  circle(svg, cam[0], cam[1], 7, palette.text);
  label(svg, cam[0] + 10, cam[1] - 12, 'カメラ', { size: 12 });
  const p = hitPoint(s);
  const hit = toScreen(p[0], p[1]);
  line(svg, cam, hit, step >= 1 ? 'accent' : 'neutral', step >= 1 ? 2 : 1, step >= 1 ? '' : '4 3');
  if (step >= 1) {
    circle(svg, hit[0], hit[1], 5, palette.accent);
    label(svg, Math.min(Math.max(hit[0], 40), w - 40), hit[1] + 18, `(${fixed(p[0], 1)}, ${fixed(p[1], 1)})`, { align: 'middle', size: 12 });
  }
  if (step >= 2) {
    const toSun: Point = [Math.cos(radians(s.sun)), Math.sin(radians(s.sun))];
    // 光の来る向きの線は、図の枠の中で止めます。
    const reach = Math.min(6, (GroundEnd + 0.4 - p[0]) / Math.max(toSun[0], 1e-6), (Camera[1] + 1.6 - p[1]) / Math.max(toSun[1], 1e-6));
    const far = toScreen(p[0] + toSun[0] * reach, p[1] + toSun[1] * reach);
    const shadowed = s.shadows === 1 && inShadow(p, s.sun);
    line(svg, hit, far, shadowed ? 'neutral' : 'warning', 1.6, shadowed ? '4 3' : '');
    label(svg, Math.min(hit[0] + 12, w - 84), hit[1] - 22, '光の来る向き', { align: 'start', size: 12, tone: 'warning' });
    label(svg, 12, 34, s.shadows === 1 ? `影の値 ${shadowed ? 0 : 1}` : '影を省く（値 1）', { size: 12, bold: true });
  }
  if (step === 3) {
    const shadowed = s.shadows === 1 && inShadow(p, s.sun);
    const n = normalAt(p);
    const toSun: Point = [Math.cos(radians(s.sun)), Math.sin(radians(s.sun))];
    const ndotl = Math.max(0, n[0] * toSun[0] + n[1] * toSun[1]);
    const indirect = 0.2;
    const total = indirect + (shadowed ? 0 : ndotl * 0.7);
    const barX = 12;
    const barW = Math.min(180, w / 2.6);
    rect(svg, barX, 46, barW, 14, mix('neutral', 8), palette.neutral, { 'stroke-opacity': 0.4 });
    rect(svg, barX, 46, barW * indirect, 14, mix('value', 60));
    rect(svg, barX + barW * indirect, 46, barW * (total - indirect), 14, mix('warning', 60));
    label(svg, barX + barW + 6, 53, 'GBuffer3 ＋ 主光源', { size: 12 });
  }
}

// ---- light-volume ----------------------------------------------------------------------------------
// 横から見た図です。点光源の光が届く球を描き、球の前の面と後ろの面のあいだに物の面がある画素だけを照らします。

interface VolumeState { surface: number; range: number }
const LightAt = 8;

function volumeNotes(s: VolumeState): string[] {
  const front = LightAt - s.range;
  const back = LightAt + s.range;
  const inside = s.surface >= front && s.surface <= back;
  const where = s.surface < front ? '球より手前' : s.surface > back ? '球より奥' : '球の中';
  return [
    `点光源の光は、届く範囲 ${s.range} の球の中にしか届きません。そこで画面いっぱいではなく、この球の形だけを描きます。この画素の線では、球の手前の面が遠さ ${fixed(front, 1)}、奥の面が ${fixed(back, 1)} です。`,
    `この画素に写っている面は遠さ ${s.surface} で、${where}です。深度と球の2つの面を比べ、手前の面より奥、奥の面より手前のときだけ「照らす」と印を付けます。`,
    inside
      ? `面が球の中にあるので、この画素に点光源の光を足します。球の外の画素は、光の計算そのものをしません。`
      : `面が球の外にあるので、この画素には光を足しません。光の計算そのものを飛ばすので、そのぶん速くなります。`,
  ];
}

function renderVolume(stage: HTMLElement, step: number, width: number, s: VolumeState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 262, description);
  label(svg, w / 2, 12, ['光が届く球を描く', '面が球の中かを調べる', '中の画素だけ照らす'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 30;
  const scale = Math.min((w - left - 20) / 16, 21);
  const axisY = 136;
  const xOf = (z: number) => left + z * scale;
  // カメラと画素の線
  circle(svg, left - 12, axisY, 7, palette.text);
  label(svg, left - 12, axisY + 20, 'カメラ', { align: 'start', size: 12 });
  line(svg, [left, axisY], [xOf(16), axisY], 'neutral', 1, '4 3');
  // 光の球
  const front = LightAt - s.range;
  const back = LightAt + s.range;
  circle(svg, xOf(LightAt), axisY, s.range * scale, mix('warning', step === 0 ? 22 : 12), palette.warning, { 'stroke-width': 1.5 });
  circle(svg, xOf(LightAt), axisY, 5, palette.warning);
  label(svg, xOf(LightAt) + 8, axisY - 10, '点光源', { align: 'start', size: 12, tone: 'warning' });
  if (step >= 1) {
    line(svg, [xOf(front), axisY - 26], [xOf(front), axisY + 26], 'warning', 2);
    line(svg, [xOf(back), axisY - 26], [xOf(back), axisY + 26], 'warning', 2);
    label(svg, xOf(front), axisY + 40, `手前 ${fixed(front, 1)}`, { align: 'middle', size: 12 });
    label(svg, xOf(back), axisY + 60, `奥 ${fixed(back, 1)}`, { align: 'middle', size: 12 });
  }
  // 物の面（画素に写っている所）
  const inside = s.surface >= front && s.surface <= back;
  const lit = step === 2 && inside;
  rect(svg, xOf(s.surface) - 3, axisY - 46, 6, 92, lit ? palette.warning : mix('reference', 70));
  label(svg, xOf(s.surface), axisY - 56, `面 ${s.surface}`, { align: 'middle', size: 12, bold: true });
  if (step === 2) {
    label(svg, w / 2, 252, inside ? 'この画素に光を足す' : 'この画素は光の計算をしない', { align: 'middle', size: 13, bold: true, tone: inside ? 'warning' : 'neutral' });
  }
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering の Deferred と霧',
  summary: 'Forward と Deferred で光を足す時と回数、G バッファの4枚に書く値、霧の3つの式と遠さ、距離と深度のちがい、自分の光のパスが1つの画素でする計算、点光源の球の中だけを照らす方法を、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'forward-vs-deferred';
    const flowState: FlowState = { objects: 3, lights: 6 };
    const layoutState: LayoutState = { metallic: 0, smoothness: 0.3, tilt: 30 };
    const fogState: FogState = { mode: 2, density: 0.12, z: 8 };
    const depthState: DepthState = { turn: 0, pillar: 4 };
    const lightState: LightState = { pixel: 0.5, sun: 50, shadows: 1 };
    const volumeState: VolumeState = { surface: 6, range: 3 };
    const notes = (): string[] => {
      switch (kind) {
        case 'forward-vs-deferred': return flowNotes(flowState);
        case 'gbuffer-layout': return layoutNotes(layoutState);
        case 'fog-curves': return fogNotes(fogState);
        case 'distance-vs-depth': return depthNotes(depthState);
        case 'deferred-light-flow': return lightNotes(lightState);
        case 'light-volume': return volumeNotes(volumeState);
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
        if (kind === 'forward-vs-deferred') {
          slider(controls, '物の数', 1, 6, 1, flowState.objects, (v) => `${v}`, bind((v) => { flowState.objects = v; }));
          slider(controls, '光の数', 1, 12, 1, flowState.lights, (v) => `${v}`, bind((v) => { flowState.lights = v; }));
        } else if (kind === 'gbuffer-layout') {
          slider(controls, '_Metallic', 0, 1, 0.25, layoutState.metallic, (v) => v.toFixed(2), bind((v) => { layoutState.metallic = snap(v); }));
          slider(controls, '_Smoothness', 0, 1, 0.1, layoutState.smoothness, (v) => v.toFixed(1), bind((v) => { layoutState.smoothness = snap(v); }));
          slider(controls, '板を右へ傾ける角度', -60, 60, 15, layoutState.tilt, (v) => `${v}°`, bind((v) => { layoutState.tilt = v; }));
        } else if (kind === 'fog-curves') {
          slider(controls, '霧の式', 0, 2, 1, fogState.mode, (v) => modeNames[v]!, bind((v) => { fogState.mode = v; }));
          slider(controls, '濃さ', 0.04, 0.3, 0.02, fogState.density, (v) => v.toFixed(2), bind((v) => { fogState.density = snap(v); }));
          slider(controls, '物の遠さ', 0, ZMax, 1, fogState.z, (v) => `${v}`, bind((v) => { fogState.z = v; }));
        } else if (kind === 'distance-vs-depth') {
          slider(controls, 'カメラを回す角度', -40, 40, 10, depthState.turn, (v) => `${v}°`, bind((v) => { depthState.turn = v; }));
          slider(controls, '柱', 0, 4, 1, depthState.pillar, (v) => `左から ${v + 1} 本目`, bind((v) => { depthState.pillar = v; }));
        } else if (kind === 'deferred-light-flow') {
          slider(controls, '画素の位置', 0, 1, 0.05, lightState.pixel, (v) => v.toFixed(2), bind((v) => { lightState.pixel = snap(v); }));
          slider(controls, '光の高さ', 20, 80, 5, lightState.sun, (v) => `${v}°`, bind((v) => { lightState.sun = v; }));
          slider(controls, '影', 0, 1, 1, lightState.shadows, (v) => (v === 1 ? '計算する' : '省く'), bind((v) => { lightState.shadows = v; }));
        } else {
          slider(controls, '面の遠さ', 1, 15, 1, volumeState.surface, (v) => `${v}`, bind((v) => { volumeState.surface = v; }));
          slider(controls, '光の届く範囲', 1, 5, 1, volumeState.range, (v) => `${v}`, bind((v) => { volumeState.range = v; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'forward-vs-deferred') renderFlow(stage, step, width, flowState, description);
        else if (kind === 'gbuffer-layout') renderLayout(stage, step, width, layoutState, description);
        else if (kind === 'fog-curves') renderFog(stage, step, width, fogState, description);
        else if (kind === 'distance-vs-depth') renderDepth(stage, step, width, depthState, description);
        else if (kind === 'deferred-light-flow') renderLight(stage, step, width, lightState, description);
        else renderVolume(stage, step, width, volumeState, description);
      },
    });
  },
} satisfies VizModule;
