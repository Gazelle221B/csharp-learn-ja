import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Rgb = [number, number, number];

const kinds = [
  'shadow-map', 'shadow-acne', 'shadow-cascades', 'reflect-cubemap', 'roughness-mip', 'box-projection',
] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'shadow-map': '光から見た深さと影の判定',
  'shadow-acne': 'シャドウアクネとバイアス',
  'shadow-cascades': '影のカスケード（距離で分けた影の画像）',
  'reflect-cubemap': '反射の向きとキューブマップ',
  'roughness-mip': '粗さとミップマップの段',
  'box-projection': 'ボックス投影',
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
const radians = (deg: number) => (deg * Math.PI) / 180;
const mix = (a: Tone, percent: number) => `color-mix(in srgb, ${palette[a]} ${Math.round(percent)}%, ${surface})`;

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

// ---- shadow-map ------------------------------------------------------------------------------------
// 横から見た床（x = −3〜5）と、x = −0.5〜0.5、高さ 1 の箱。光は左上から右下へ、床から angle 度の角度で進みます。

interface ShadowMapState { angle: number; point: number }

const floorMin = -3;
const floorMax = 5;
const boxHalf = 0.5;
const boxHeight = 1;
const texels = 24;

const lightDir = (angle: number): Point => [Math.cos(radians(angle)), -Math.sin(radians(angle))];
// 光の向きと直角な向き（影の画像の横方向）。
const lightSide = (angle: number): Point => [Math.sin(radians(angle)), Math.cos(radians(angle))];
// 深さ：基準の点から光の向きに測った距離です。基準の点は床と箱が見える範囲より十分手前に置きます。
const depthOrigin = (angle: number): Point => {
  const d = lightDir(angle);
  return [1 - d[0] * 8, 0.5 - d[1] * 8];
};
const depthOf = (p: Point, angle: number) => {
  const d = lightDir(angle);
  const o = depthOrigin(angle);
  return (p[0] - o[0]) * d[0] + (p[1] - o[1]) * d[1];
};
const sideOf = (p: Point, angle: number) => {
  const s = lightSide(angle);
  return p[0] * s[0] + p[1] * s[1];
};

// 影の画像の横位置 u を通る光線が、最初に当たる点（箱か床）。
function firstHit(u: number, angle: number): { point: Point; onBox: boolean } {
  const d = lightDir(angle);
  const s = lightSide(angle);
  const origin: Point = [u * s[0] - d[0] * 20, u * s[1] - d[1] * 20];
  // 箱との交わり（2D のスラブ法）。
  let tMin = -Infinity;
  let tMax = Infinity;
  const bounds: [number, number][] = [[-boxHalf, boxHalf], [0, boxHeight]];
  for (let axis = 0; axis < 2; axis++) {
    const o = origin[axis]!;
    const dir = d[axis]!;
    const [lo, hi] = bounds[axis]!;
    if (Math.abs(dir) < 1e-9) {
      if (o < lo || o > hi) { tMin = Infinity; break; }
    } else {
      const t1 = (lo - o) / dir;
      const t2 = (hi - o) / dir;
      tMin = Math.max(tMin, Math.min(t1, t2));
      tMax = Math.min(tMax, Math.max(t1, t2));
    }
  }
  const tFloor = -origin[1] / d[1];
  if (tMin <= tMax && tMin > 0 && tMin < tFloor) {
    return { point: [origin[0] + d[0] * tMin, origin[1] + d[1] * tMin], onBox: true };
  }
  return { point: [origin[0] + d[0] * tFloor, 0], onBox: false };
}

function shadowMapInfo(s: ShadowMapState) {
  const p: Point = [s.point, 0];
  const under = Math.abs(s.point) < boxHalf;
  const u = sideOf(p, s.angle);
  const hit = firstHit(u, s.angle);
  const dPoint = depthOf(p, s.angle);
  const dMap = depthOf(hit.point, s.angle);
  const shadowed = !under && dPoint > dMap + 1e-6;
  const uMin = sideOf([floorMin, 0], s.angle);
  const uMax = sideOf([floorMax, 0], s.angle);
  const texel = Math.min(texels - 1, Math.max(0, Math.floor(((u - uMin) / (uMax - uMin)) * texels)));
  const shadowEnd = boxHalf + boxHeight / Math.tan(radians(s.angle));
  return { p, under, u, hit, dPoint, dMap, shadowed, texel, uMin, uMax, shadowEnd };
}

function shadowMapNotes(s: ShadowMapState): string[] {
  const i = shadowMapInfo(s);
  const where = `床の点 x = ${fixed(s.point, 2)}`;
  if (i.under) {
    return [
      `光は床から ${s.angle}° の角度で左上から差します。影の画像の ${texels} 個の画素それぞれに、光から最初に当たった面までの距離（深さ）を書きます。`,
      `${where} は箱の真下です。床のこの点は箱にふさがれ、カメラからも光からも見えません。点を箱の外へ動かしてください。`,
      `${where} は箱の真下なので、比べる対象がありません。箱の外の点で、深さを比べた結果を確かめられます。`,
      'URP では、TransformWorldToShadowCoord が位置を影の画像の座標と深さに直し、GetMainLight(shadowCoord, positionWS, shadowMask) が比べた結果を shadowAttenuation に入れます。',
    ];
  }
  const verdict = i.shadowed
    ? `${fixed(i.dPoint, 2)} は ${fixed(i.dMap, 2)} より大きいので、光との間に箱があります。影です（shadowAttenuation = 0）。`
    : `2つの深さは同じ ${fixed(i.dPoint, 2)} です。光との間に何もないので、光が当たります（shadowAttenuation = 1）。`;
  return [
    `光は床から ${s.angle}° の角度で左上から差します。影の画像の ${texels} 個の画素それぞれに、光から最初に当たった面までの距離（深さ）を書きます。箱に当たる画素は近く、床に当たる画素は遠くなります。`,
    `${where} の光からの深さは ${fixed(i.dPoint, 2)} です。同じ光の線の上で影の画像に書かれた深さは ${fixed(i.dMap, 2)}（${i.hit.onBox ? '箱の面' : 'この床の点'}）です。`,
    verdict + ` この角度では、箱の右の x = ${fixed(boxHalf, 1)}〜${fixed(i.shadowEnd, 2)} が影になります。`,
    `URP では、TransformWorldToShadowCoord が位置を影の画像の座標と深さに直し、GetMainLight(shadowCoord, positionWS, shadowMask) が比べた結果を shadowAttenuation に入れます。この点は ${i.shadowed ? '0' : '1'} です。`,
  ];
}

function renderShadowMap(stage: HTMLElement, step: number, width: number, s: ShadowMapState, description: string) {
  const w = Math.min(width, 480);
  const sceneTop = 30;
  const sceneHeight = 170;
  const barTop = sceneTop + sceneHeight + 52;
  const barHeight = 46;
  const svg = canvas(stage, w, barTop + barHeight + 66, description);
  const i = shadowMapInfo(s);
  label(svg, w / 2, 10, ['影の画像に深さを書く', '同じ光の線の深さを読む', '深さを比べる', 'URP の関数'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 14;
  const right = w - 14;
  const scale = (right - left) / (floorMax - floorMin);
  const floorY = sceneTop + sceneHeight - 14;
  const map = (p: Point): Point => [left + (p[0] - floorMin) * scale, floorY - p[1] * scale];
  // 光の線：各画素の中心から、最初に当たる点まで。
  const d = lightDir(s.angle);
  for (let k = 0; k < texels; k++) {
    const u = i.uMin + ((k + 0.5) / texels) * (i.uMax - i.uMin);
    const hit = firstHit(u, s.angle);
    const reach = (hit.point[1] + 4) / -d[1];
    const start: Point = [hit.point[0] - d[0] * reach, hit.point[1] - d[1] * reach];
    const highlight = step >= 1 && k === i.texel && !i.under;
    line(svg, map(start), map(hit.point), highlight ? 'accent' : 'warning', highlight ? 2.2 : 0.8, highlight ? '' : '2 3');
    dot(svg, map(hit.point), highlight ? 4 : 2.2, palette[hit.onBox ? 'value' : 'warning']);
  }
  // 床：段階 2 以降は影と光の当たる所を塗り分けます。
  const segments = 64;
  for (let k = 0; k < segments; k++) {
    const x0 = floorMin + (k / segments) * (floorMax - floorMin);
    const x1 = floorMin + ((k + 1) / segments) * (floorMax - floorMin);
    const xm = (x0 + x1) / 2;
    const inShadow = xm > boxHalf && xm < i.shadowEnd;
    const fill = step >= 2 ? (inShadow ? mix('neutral', 70) : mix('warning', 35)) : mix('neutral', 18);
    rect(svg, map([x0, 0])[0], floorY, map([x1, 0])[0] - map([x0, 0])[0] + 0.5, 8, fill);
  }
  line(svg, map([floorMin, 0]), map([floorMax, 0]), 'neutral', 1.5);
  const boxTopLeft = map([-boxHalf, boxHeight]);
  rect(svg, boxTopLeft[0], boxTopLeft[1], boxHalf * 2 * scale, boxHeight * scale, mix('value', 30), palette.value);
  // 選んだ床の点。
  const point = map(i.p);
  dot(svg, point, 6, surface, palette[i.under ? 'neutral' : 'accent']);
  label(svg, Math.min(Math.max(point[0], left + 30), right - 30), floorY + 24, `x = ${fixed(s.point, 2)}`, { align: 'middle', size: 12, tone: 'accent' });

  // 影の画像（1列）：明るいほど遠い。
  label(svg, w / 2, barTop - 16, '影の画像（1列）：濃いほど光に近い', { align: 'middle', size: 12 });
  const cell = (right - left) / texels;
  const depths = Array.from({ length: texels }, (_, k) => depthOf(firstHit(i.uMin + ((k + 0.5) / texels) * (i.uMax - i.uMin), s.angle).point, s.angle));
  const lo = Math.min(...depths);
  const hi = Math.max(...depths);
  depths.forEach((value, k) => {
    const t = hi > lo ? (value - lo) / (hi - lo) : 0;
    rect(svg, left + k * cell, barTop, cell - 1, barHeight, mix('reference', 85 - t * 70),
      step >= 1 && k === i.texel && !i.under ? palette.accent : 'none', { 'stroke-width': 2.5 });
  });
  const bottom = barTop + barHeight;
  if (step === 0) {
    label(svg, w / 2, bottom + 20, `画素 ${texels} 個　深さ ${fixed(lo, 2)}〜${fixed(hi, 2)}`, { align: 'middle', size: 12 });
  } else if (i.under) {
    label(svg, w / 2, bottom + 20, '箱の真下：比べられません', { align: 'middle', size: 12, tone: 'warning' });
  } else {
    label(svg, w / 2, bottom + 20, `点の深さ ${fixed(i.dPoint, 2)}　画像の深さ ${fixed(i.dMap, 2)}`, { align: 'middle', size: 12, tone: 'accent' });
    if (step >= 2) {
      label(svg, w / 2, bottom + 44, i.shadowed ? '影：shadowAttenuation = 0' : '光が当たる：shadowAttenuation = 1',
        { align: 'middle', size: 13, bold: true, tone: i.shadowed ? 'neutral' : 'warning' });
    }
  }
}

// ---- shadow-acne -----------------------------------------------------------------------------------
// 光すれすれの平らな床。影の画像の画素の幅を 1 として、画素の中心の深さだけを覚えます。

interface AcneState { angle: number; depth: number; normal: number }

const acneTexels = 6;

function acneInfo(s: AcneState) {
  const sin = Math.sin(radians(s.angle));
  const tan = Math.tan(radians(s.angle));
  // ApplyShadowBias：光から遠ざける (Depth) と、面の内側へ (1 − dot(N, L)) × Normal 動かす。床では N·L = sin θ。
  const inward = s.normal * (1 - sin);
  // 床を内側へ h 下げると、同じ光の線の上の深さは h / sin θ 増えます。
  const offset = s.depth + inward / sin;
  const fraction = clamp01(0.5 - offset * tan);
  return { sin, tan, inward, offset, fraction };
}

function acneNotes(s: AcneState): string[] {
  const a = acneInfo(s);
  const stripes = a.fraction > 0
    ? `床の ${fixed(a.fraction * 100, 0)}% が、自分の影の中にいると判定され、縞模様（シャドウアクネ）になります。`
    : '床はどこも自分の影より手前にあり、縞模様は出ません。';
  return [
    `光は床から ${s.angle}° です。影の画像の画素（線の1本）は、それぞれ画素の真ん中で床に当たった深さだけを覚えます。画素の中の床は斜めなので、半分は覚えた深さより遠くなります。`,
    `床の各点を、自分の画素に覚えた深さと比べます。${stripes}`,
    `Depth Bias ${fixed(s.depth, 2)} は影を描く面を光から ${fixed(s.depth, 2)} 画素ぶん遠ざけ、Normal Bias ${fixed(s.normal, 2)} は面の内側へ ${fixed(s.normal, 2)} × (1 − sin ${s.angle}°) = ${fixed(a.inward, 2)} 画素ぶん動かします。覚える深さは合わせて ${fixed(a.offset, 2)} 画素ぶん遠くなり、${a.fraction > 0 ? `縞模様は ${fixed(a.fraction * 100, 0)}% 残ります` : '縞模様は消えます'}。`,
    'URP は影の画像を描くとき、SetGlobalDepthBias(1, 2.5) で面の傾きに合わせた小さなずれも足します。そのため平らな床は、バイアス 0 でも縞模様になりません。第7回のテストで、このずれを打ち消すと、20° で床の約半分（Gamma で 50.9%、Linear で 50.4%）が縞になりました。',
  ];
}

function renderAcne(stage: HTMLElement, step: number, width: number, s: AcneState, description: string) {
  const w = Math.min(width, 480);
  const a = acneInfo(s);
  const top = 34;
  const viewHeight = 200;
  const svg = canvas(stage, w, top + viewHeight + 116, description);
  label(svg, w / 2, 10, ['画素が覚える深さ', '比べると縞模様', 'バイアスで遠ざける', 'URP の固定のずれ'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const d = lightDir(s.angle);
  const side = lightSide(s.angle);
  // 床の上の x は、光の横方向 u = x sin θ。画素 k は u = k〜k+1 を受け持ちます。
  const xRange = acneTexels / a.sin;
  // 床を下げた量（内側）と、深さを遠ざけた量を図に収めます。
  const below = (a.offset) * a.sin + 0.6 * Math.cos(radians(s.angle));
  const above = 0.6 * Math.cos(radians(s.angle));
  const left = 18;
  const right = w - 18;
  const scale = Math.min((right - left) / (xRange + 0.6), (viewHeight - 30) / (above + below + 0.3));
  const floorY = top + 10 + above * scale;
  const x0 = (w - xRange * scale) / 2;
  const map = (p: Point): Point => [x0 + p[0] * scale, floorY - p[1] * scale];
  // 覚えた深さの面（光と直角な短い線）。
  for (let k = 0; k < acneTexels; k++) {
    const u0 = k;
    const u1 = k + 1;
    const center = (k + 0.5) / a.sin;
    // バイアスなしで画素の中心が床に当たる点。
    const hitPlain: Point = [center, 0];
    const tilePlain = [u0, u1].map((u) => {
      const offsetU = u - (k + 0.5);
      return [hitPlain[0] + side[0] * offsetU, hitPlain[1] + side[1] * offsetU] as Point;
    });
    const shifted = tilePlain.map((p) => [p[0] + d[0] * a.offset, p[1] + d[1] * a.offset] as Point);
    if (step >= 2) path(svg, tilePlain.map(map), 'neutral', 1.2, '3 3');
    path(svg, shifted.map(map), 'reference', 2.6);
  }
  // 床：自分の画素の深さより遠い所を影として塗ります。
  const samples = 240;
  for (let k = 0; k < samples; k++) {
    const xa = (k / samples) * xRange;
    const xb = ((k + 1) / samples) * xRange;
    const xm = (xa + xb) / 2;
    const u = xm * a.sin;
    const within = u - Math.floor(u) - 0.5;
    const shadowed = step >= 1 && within * (1 / a.tan) > a.offset;
    rect(svg, map([xa, 0])[0], floorY, map([xb, 0])[0] - map([xa, 0])[0] + 0.4, 9,
      shadowed ? mix('neutral', 75) : mix('warning', step >= 1 ? 40 : 14));
  }
  line(svg, map([0, 0]), map([xRange, 0]), 'neutral', 1.2);
  // 光の向き。
  const origin: Point = [right - 40, top + 6];
  arrow(svg, origin[0], origin[1], origin[0] + d[0] * 34, origin[1] - d[1] * 34, 'warning');
  const bottom = top + viewHeight;
  label(svg, w / 2, bottom + 14, `光 ${s.angle}°　画素 ${acneTexels} 個`, { align: 'middle', size: 12 });
  label(svg, w / 2, bottom + 38, `青：覚えた深さ${step >= 2 ? '　破線：バイアス前' : ''}`, { align: 'middle', size: 12 });
  label(svg, w / 2, bottom + 62, step === 0 ? '床の塗り分けは2段目から' : `縞模様（灰色）の割合 ${fixed(a.fraction * 100, 0)}%`, { align: 'middle', size: 13, bold: step >= 1, tone: step >= 1 && a.fraction > 0 ? 'warning' : undefined });
  label(svg, w / 2, bottom + 86, `Depth ${fixed(s.depth, 2)}　Normal ${fixed(s.normal, 2)}　ずれ ${fixed(a.offset, 2)} 画素`, { align: 'middle', size: 12 });
}

// ---- shadow-cascades -------------------------------------------------------------------------------

interface CascadeState { count: number; distance: number }

// URP アセットの既定の区切り（Max Distance に対する割合）。UniversalRenderPipelineAsset.cs の m_CascadeNSplit。
const cascadeSplits: Record<number, number[]> = {
  1: [1],
  2: [0.25, 1],
  3: [0.1, 0.3, 1],
  4: [0.067, 0.2, 0.467, 1],
};
const cascadeTones: Tone[] = ['success', 'value', 'warning', 'heap'];
// 解像度 2048 の影の画像を、カスケードの数で分けたときの1区画の1辺。
const tileResolution = (count: number) => (count === 1 ? 2048 : 1024);

function cascadeInfo(s: CascadeState) {
  const splits = cascadeSplits[s.count]!;
  const bands = splits.map((ratio, index) => {
    const near = index === 0 ? 0 : splits[index - 1]! * s.distance;
    const far = ratio * s.distance;
    return { near, far, depth: far - near };
  });
  return { bands, tile: tileResolution(s.count) };
}

function cascadeNotes(s: CascadeState): string[] {
  const c = cascadeInfo(s);
  const ranges = c.bands.map((b, index) => `${index}: ${fixed(b.near, 1)}〜${fixed(b.far, 1)} m`).join('、');
  const first = c.bands[0]!;
  const last = c.bands[c.bands.length - 1]!;
  return [
    `カメラから Max Distance ${s.distance} m までの影を、${s.count} 枚の影の画像（カスケード）で描きます。上の図は真上から見たカメラの視野です。`,
    `区切りは URP アセットの既定の割合です。${ranges}。解像度 2048 の影の画像を${s.count === 1 ? 'そのまま1枚で使い' : `分けて、1区画は ${c.tile} × ${c.tile} 画素になり`}ます。`,
    s.count === 1
      ? `1枚だけなので、近くも遠くも同じ細かさです。${fixed(first.depth, 1)} m の奥行きを、1枚の画素で受け持ちます。`
      : `どの区画も画素の数は同じなので、受け持つ奥行きが短い区画ほど細かい影になります。一番近い区画は ${fixed(first.depth, 1)} m、一番遠い区画は ${fixed(last.depth, 1)} m を受け持ちます。（実際の1画素の幅は、視野の横の広がりも含めて決まるので、奥行きだけでは計算できません。）`,
    `画素ごとに ComputeCascadeIndex が、内側の区画から順に「この位置が入るか」を調べ、最初に入った区画の影の画像を読みます。${s.distance} m より遠い所は影を受けません。`,
  ];
}

function renderCascades(stage: HTMLElement, step: number, width: number, s: CascadeState, description: string) {
  const w = Math.min(width, 480);
  const c = cascadeInfo(s);
  const top = 30;
  const fanHeight = 220;
  const barTop = top + fanHeight + 56;
  const barHeight = 18 * 4 + 12;
  const svg = canvas(stage, w, barTop + barHeight + 46, description);
  label(svg, w / 2, 10, ['影の届く距離', '区切りと区画の大きさ', '1画素の細かさ', '画素ごとに区画を選ぶ'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  // 視野（真上から）：カメラは下、奥が上。最大 60 m を基準にします。
  const camera: Point = [w / 2, top + fanHeight];
  const maxDepth = 60;
  const depthScale = (fanHeight - 16) / maxDepth;
  const halfAngle = radians(30);
  const at = (depth: number, sideRatio: number): Point =>
    [camera[0] + sideRatio * depth * Math.tan(halfAngle) * depthScale, camera[1] - depth * depthScale];
  const fan = (near: number, far: number, fill: string) => {
    const points = [at(near, -1), at(far, -1), at(far, 1), at(near, 1)];
    svgEl(svg, 'path', {
      d: points.map((p, index) => `${index ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z',
      fill, stroke: 'none',
    });
  };
  fan(0, maxDepth, mix('neutral', 8));
  c.bands.forEach((band, index) => {
    const fill = step === 0 ? mix('accent', 22) : mix(cascadeTones[index]!, 38);
    fan(band.near, band.far, fill);
  });
  path(svg, [at(maxDepth, -1), camera, at(maxDepth, 1)], 'neutral', 1.2);
  line(svg, at(s.distance, -1), at(s.distance, 1), 'accent', 2);
  label(svg, at(s.distance, 1)[0], at(s.distance, 1)[1] - 10, `${s.distance} m`, { align: 'end', size: 12, tone: 'accent' });
  dot(svg, camera, 5, palette.neutral);
  label(svg, camera[0], camera[1] + 14, 'カメラ', { align: 'middle', size: 12 });
  if (step >= 1) {
    // 区切りの位置は左の縁に短い線で示し、数字は視野の下に1行で並べます（近い区切りどうしの数字が重ならないように）。
    const inner = c.bands.slice(0, -1);
    inner.forEach((band) => {
      const edge = at(band.far, -1);
      line(svg, [edge[0] - 8, edge[1]], edge, 'neutral', 1.4);
    });
    label(svg, w / 2, top + fanHeight + 34,
      inner.length ? `区切り：${inner.map((band) => `${fixed(band.far, 1)} m`).join('・')}` : '区切りなし（1区画）',
      { align: 'middle', size: 12 });
  }
  if (step === 3) {
    // 例の画素：Max Distance の 0.6 倍の距離。
    const sample = s.distance * 0.6;
    const index = c.bands.findIndex((band) => sample <= band.far);
    const p = at(sample, 0.3);
    dot(svg, p, 6, surface, palette.accent);
    label(svg, p[0] + 10, p[1], `${fixed(sample, 1)} m → 区画 ${index}`, { size: 12, tone: 'accent' });
    const beyond = at(Math.min(maxDepth - 2, s.distance + (maxDepth - s.distance) / 2), -0.2);
    if (s.distance < maxDepth - 4) label(svg, beyond[0], beyond[1], '影なし', { align: 'middle', size: 12 });
  }
  // 区画ごとに受け持つ奥行き。短いほど細かい影になります。
  const left = 92;
  const right = w - 16;
  const longest = Math.max(...c.bands.map((b) => b.depth));
  c.bands.forEach((band, index) => {
    const y = barTop + index * 18;
    label(svg, left - 8, y + 7, `区画 ${index}`, { align: 'end', size: 12 });
    const length = step >= 2 ? ((right - left) * band.depth) / Math.max(longest, 1e-6) : 0;
    rect(svg, left, y, length, 14, mix(cascadeTones[index]!, 70));
  });
  label(svg, w / 2, barTop + barHeight + 6, step >= 2 ? `棒：受け持つ奥行き（最大 ${fixed(longest, 1)} m）` : `1区画 ${c.tile} × ${c.tile} 画素`, { align: 'middle', size: 12 });
}

// ---- reflect-cubemap -------------------------------------------------------------------------------
// 横から見た球。カメラは左にあり、右へ向かって見ています。

interface ReflectState { angle: number }

const skyTop: Rgb = [0.24, 0.45, 0.85];
const skyHorizon: Rgb = [0.78, 0.86, 0.95];
const ground: Rgb = [0.32, 0.25, 0.18];
// Rendering08Scene.SkyColor と同じ式です。
const skyColor = (y: number): Rgb => {
  const lerp = (a: Rgb, b: Rgb, t: number) => [0, 1, 2].map((c) => a[c]! + (b[c]! - a[c]!) * t) as Rgb;
  return y >= 0 ? lerp(skyHorizon, skyTop, Math.sqrt(y)) : lerp(skyHorizon, ground, clamp01(-y * 4));
};

function reflectInfo(s: ReflectState) {
  const a = radians(s.angle);
  const normal: Point = [-Math.cos(a), Math.sin(a)];
  const view: Point = [1, 0];
  const dotVN = view[0] * normal[0] + view[1] * normal[1];
  const r: Point = [view[0] - 2 * dotVN * normal[0], view[1] - 2 * dotVN * normal[1]];
  const where = r[1] > 0.05 ? '空' : r[1] < -0.05 ? '地面' : '地平線';
  return { normal, view, dotVN, r, where, color: skyColor(r[1]) };
}

function reflectNotes(s: ReflectState): string[] {
  const f = reflectInfo(s);
  return [
    `カメラから右へまっすぐ見た線 V = (1, 0) が、球の ${s.angle >= 0 ? '上' : '下'}側 ${Math.abs(s.angle)}° の点に当たります。そこの法線は N = (${fixed(f.normal[0])}, ${fixed(f.normal[1])}) です。`,
    `反射の向きは R = V − 2 (V·N) N です。V·N = ${fixed(f.dotVN)} なので、R = (${fixed(f.r[0])}, ${fixed(f.r[1])}) になります。HLSL では reflect(−viewDirWS, normalWS) と書きます。`,
    `R の先の${f.where}の色をキューブマップから読みます。R の y が ${fixed(f.r[1])} なので、${f.r[1] > 0.05 ? '上ほど濃い空の青' : f.r[1] < -0.05 ? '地面の茶色' : '白っぽい地平線の色'}が映ります。`,
    'URP では GlossyEnvironmentReflection(R, positionWS, perceptualRoughness, occlusion, normalizedScreenSpaceUV) が unity_SpecCube0 を読み、DecodeHDREnvironment で色に直します。',
  ];
}

function renderReflect(stage: HTMLElement, step: number, width: number, s: ReflectState, description: string) {
  const w = Math.min(width, 480);
  const f = reflectInfo(s);
  const size = Math.min(w - 20, 300);
  const top = 30;
  const svg = canvas(stage, w, top + size + 72, description);
  label(svg, w / 2, 10, ['見る線と法線', '反射の向き R', 'キューブマップを読む', 'URP の関数'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const center: Point = [w / 2, top + size / 2];
  const ringRadius = size / 2 - 6;
  // まわりの空（キューブマップを横から見た輪）。
  const pieces = 72;
  for (let k = 0; k < pieces; k++) {
    const a0 = (k / pieces) * Math.PI * 2;
    const a1 = ((k + 1) / pieces) * Math.PI * 2;
    const y = Math.sin((a0 + a1) / 2);
    const p0: Point = [center[0] + Math.cos(a0) * ringRadius, center[1] - Math.sin(a0) * ringRadius];
    const p1: Point = [center[0] + Math.cos(a1) * ringRadius, center[1] - Math.sin(a1) * ringRadius];
    svgEl(svg, 'line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: rgb(skyColor(y)), 'stroke-width': 10 });
  }
  const sphere = size * 0.2;
  svgEl(svg, 'circle', { cx: center[0], cy: center[1], r: sphere, fill: mix('neutral', 14), stroke: palette.neutral, 'stroke-width': 1.5 });
  const hit: Point = [center[0] + f.normal[0] * sphere, center[1] - f.normal[1] * sphere];
  // カメラからの線。
  line(svg, [center[0] - ringRadius + 14, hit[1]], hit, 'neutral', 1.6);
  label(svg, center[0] - ringRadius + 16, hit[1] + (s.angle >= 0 ? 18 : -14), 'V', { size: 12, bold: true });
  arrow(svg, hit[0], hit[1], hit[0] + f.normal[0] * 44, hit[1] - f.normal[1] * 44, 'success');
  label(svg, hit[0] + f.normal[0] * 54, hit[1] - f.normal[1] * 54, 'N', { align: 'middle', size: 12, bold: true, tone: 'success' });
  if (step >= 1) {
    // 球の点から輪まで R を伸ばします。
    const ox = hit[0] - center[0];
    const oy = -(hit[1] - center[1]);
    const b = ox * f.r[0] + oy * f.r[1];
    const cTerm = ox * ox + oy * oy - (ringRadius - 6) * (ringRadius - 6);
    const t = -b + Math.sqrt(b * b - cTerm);
    const end: Point = [hit[0] + f.r[0] * t, hit[1] - f.r[1] * t];
    arrow(svg, hit[0], hit[1], end[0], end[1], 'accent');
    label(svg, (hit[0] + end[0]) / 2 + 8, (hit[1] + end[1]) / 2 - 10, 'R', { size: 12, bold: true, tone: 'accent' });
    if (step >= 2) dot(svg, end, 8, rgb(f.color), palette.accent);
  }
  const bottom = top + size;
  label(svg, w / 2, bottom + 18, `点の位置 ${s.angle}°　R = (${fixed(f.r[0])}, ${fixed(f.r[1])})`, { align: 'middle', size: 12 });
  if (step >= 2) {
    rect(svg, w / 2 - 70, bottom + 34, 26, 22, rgb(f.color), palette.neutral);
    label(svg, w / 2 - 36, bottom + 45, `映る色：${f.where}`, { size: 12 });
  }
}

// ---- roughness-mip ---------------------------------------------------------------------------------

interface MipState { smoothness: number }

const mipCount = 6;
const mipFor = (smoothness: number) => {
  const r = 1 - smoothness;
  return r * (1.7 - 0.7 * r) * mipCount;
};

function mipNotes(s: MipState): string[] {
  const r = 1 - s.smoothness;
  const mip = mipFor(s.smoothness);
  const low = Math.floor(mip + 1e-9);
  const high = Math.min(mipCount, low + 1);
  const t = mip - low;
  const size = 128 >> Math.min(mipCount, Math.round(mip));
  return [
    `Smoothness ${fixed(s.smoothness)} の粗さは r = 1 − ${fixed(s.smoothness)} = ${fixed(r)} です。PerceptualRoughnessToMipmapLevel は r × (1.7 − 0.7 r) × 6 = ${fixed(mip)} を、読む段の番号にします。`,
    t < 1e-6 || low === mipCount
      ? `段 ${low} をそのまま読みます。`
      : `段 ${low} と段 ${high} の間なので、2つを ${fixed(1 - t)} : ${fixed(t)} の割合で混ぜて読みます。`,
    `128 × 128 のプローブなら、段 ${Math.round(mip)} は ${size} × ${size} 画素です。段が進むほど小さく、ぼやけた画像になるので、粗い面の映り込みはぼやけます。`,
  ];
}

function renderMip(stage: HTMLElement, step: number, width: number, s: MipState, description: string) {
  const w = Math.min(width, 480);
  const mip = mipFor(s.smoothness);
  const low = Math.floor(mip + 1e-9);
  const t = mip - low;
  const top = 30;
  const plotHeight = 120;
  const chainTop = top + plotHeight + 66;
  const chainHeight = 100;
  const svg = canvas(stage, w, chainTop + chainHeight + 60, description);
  label(svg, w / 2, 10, ['粗さから段の番号へ', '2つの段を混ぜる', '小さい段ほどぼやける'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  // グラフ：横 Smoothness、縦 段の番号。
  const left = 40;
  const right = w - 16;
  const px = (smoothness: number) => left + smoothness * (right - left);
  const py = (level: number) => top + plotHeight - (level / mipCount) * plotHeight;
  rect(svg, left, top, right - left, plotHeight, 'none', palette.neutral, { 'stroke-opacity': 0.5 });
  label(svg, left - 6, py(0), '0', { align: 'end', size: 12 });
  label(svg, left - 6, py(mipCount), '6', { align: 'end', size: 12 });
  label(svg, left, top + plotHeight + 14, '0', { align: 'middle', size: 12 });
  label(svg, right, top + plotHeight + 14, '1', { align: 'middle', size: 12 });
  label(svg, (left + right) / 2, top + plotHeight + 30, '横：Smoothness　縦：読む段', { align: 'middle', size: 12 });
  const samples = Array.from({ length: 61 }, (_, i) => i / 60);
  path(svg, samples.map((v) => [px(v), py(mipFor(v))] as Point), 'reference', 2.4);
  const here: Point = [px(s.smoothness), py(mip)];
  line(svg, [here[0], top + plotHeight], here, 'accent', 1, '3 3');
  dot(svg, here, 5, palette.accent);
  label(svg, Math.min(here[0] + 8, right - 60), Math.max(here[1] - 12, top + 8), `段 ${fixed(mip)}`, { size: 12, tone: 'accent' });
  // ミップの段（128 から 2 まで）を並べます。
  const totalUnits = 64 + 32 + 16 + 8 + 4 + 2 + 1;
  const unit = Math.min((w - 24 - 6 * 4) / totalUnits, chainHeight / 64);
  let x = (w - (totalUnits * unit + 6 * 4)) / 2;
  const usedBoxes: { center: number; top: number }[] = [];
  for (let level = 0; level <= mipCount; level++) {
    const side = (64 >> level) * unit;
    const y = chainTop + chainHeight - side;
    const used = step >= 1 && (level === low || (level === low + 1 && t > 1e-6));
    // 段 0 で 1 マス 16 画素の市松模様（8 × 8 マス）は、段 4 で 1 マス 1 画素になり、段 5 からは平均の灰色になります。
    const cells = 8;
    const cellSide = side / cells;
    if (step >= 2 && level <= 4) {
      for (let cy = 0; cy < cells; cy++) {
        for (let cx = 0; cx < cells; cx++) {
          rect(svg, x + cx * cellSide, y + cy * cellSide, cellSide, cellSide, (cx + cy) % 2 ? mix('neutral', 75) : mix('neutral', 8));
        }
      }
    } else {
      rect(svg, x, y, side, side, step >= 2 ? mix('neutral', 42) : mix('neutral', 14));
    }
    rect(svg, x, y, side, side, 'none', used ? palette.accent : palette.neutral, { 'stroke-width': used ? 3 : 1 });
    label(svg, x + side / 2, chainTop + chainHeight + 14, String(level), { align: 'middle', size: 12, bold: used, tone: used ? 'accent' : undefined });
    if (used) usedBoxes.push({ center: x + side / 2, top: y });
    x += side + 4;
  }
  if (step === 1 && usedBoxes.length) {
    // 混ぜる割合は、使う段の上に1つの文字でまとめます（小さい段どうしは近すぎて、別々の文字だと重なるため）。
    const mid = usedBoxes.reduce((sum, box) => sum + box.center, 0) / usedBoxes.length;
    const text = usedBoxes.length === 2 ? `${fixed(1 - t)} : ${fixed(t)}` : '1.00';
    label(svg, Math.min(Math.max(mid, 48), w - 48), Math.min(...usedBoxes.map((box) => box.top)) - 12, text, { align: 'middle', size: 12, tone: 'accent' });
  }
  label(svg, w / 2, chainTop + chainHeight + 38, step >= 1 ? `読む段：${low}${t > 1e-6 && low < mipCount ? ` と ${low + 1}` : ''}` : '下：段 0（128 画素）〜段 6（2 画素）', { align: 'middle', size: 12 });
}

// ---- box-projection --------------------------------------------------------------------------------
// 真上から見た部屋（幅 8、奥行き 6）。プローブは部屋の真ん中、床の点は手前寄りの z = −1.5 にあります。

interface BoxState { x: number; angle: number }

const room = { minX: -4, maxX: 4, minZ: -3, maxZ: 3 };
const pointZ = -1.5;
const walls = {
  left: { name: '左の壁（オレンジ）', tone: 'warning' as Tone },
  right: { name: '右の壁（緑）', tone: 'success' as Tone },
  back: { name: '奥の壁（白）', tone: 'neutral' as Tone },
  front: { name: '手前の壁（青）', tone: 'reference' as Tone },
};
type Wall = keyof typeof walls;

// 点 origin から向き dir に進んで、部屋の壁に当たる距離と壁。
function hitWall(origin: Point, dir: Point): { t: number; wall: Wall; point: Point } {
  const candidates: { t: number; wall: Wall }[] = [];
  if (dir[0] > 1e-9) candidates.push({ t: (room.maxX - origin[0]) / dir[0], wall: 'right' });
  if (dir[0] < -1e-9) candidates.push({ t: (room.minX - origin[0]) / dir[0], wall: 'left' });
  if (dir[1] > 1e-9) candidates.push({ t: (room.maxZ - origin[1]) / dir[1], wall: 'back' });
  if (dir[1] < -1e-9) candidates.push({ t: (room.minZ - origin[1]) / dir[1], wall: 'front' });
  const best = candidates.reduce((a, b) => (b.t < a.t ? b : a));
  return { ...best, point: [origin[0] + dir[0] * best.t, origin[1] + dir[1] * best.t] };
}

function boxInfo(s: BoxState) {
  const dir: Point = [Math.cos(radians(s.angle)), Math.sin(radians(s.angle))];
  const point: Point = [s.x, pointZ];
  const plain = hitWall([0, 0], dir);
  const projected = hitWall(point, dir);
  const corrected: Point = projected.point;
  const length = Math.hypot(corrected[0], corrected[1]);
  return { dir, point, plain, projected, corrected: [corrected[0] / length, corrected[1] / length] as Point };
}

function boxNotes(s: BoxState): string[] {
  const b = boxInfo(s);
  const same = b.plain.wall === b.projected.wall;
  return [
    `床の点 P = (${fixed(s.x, 1)}, ${fixed(pointZ, 1)}) の反射の向きは R = (${fixed(b.dir[0])}, ${fixed(b.dir[1])}) です。キューブマップは部屋の真ん中で撮ったので、R をそのまま使うと、真ん中から R の向きに見える${walls[b.plain.wall].name}を映します。P を動かしても変わりません。`,
    `本当は P から R の向きに進みます。${fixed(b.projected.t, 2)} 進んだところで${walls[b.projected.wall].name}にぶつかります。${same ? '今の位置では、たまたま同じ壁です。' : 'プローブの真ん中から見た壁とは違う壁です。'}`,
    `向きを「ぶつかった点 − プローブの位置」= (${fixed(b.corrected[0])}, ${fixed(b.corrected[1])}) に直して読むと、キューブマップからも${walls[b.projected.wall].name}の色が出ます。これがボックス投影です。URP では _REFLECTION_PROBE_BOX_PROJECTION のとき BoxProjectedCubemapDirection が同じ計算をします。`,
  ];
}

function renderBox(stage: HTMLElement, step: number, width: number, s: BoxState, description: string) {
  const w = Math.min(width, 480);
  const b = boxInfo(s);
  const top = 30;
  const margin = 18;
  const scale = Math.min((w - margin * 2) / (room.maxX - room.minX), 220 / (room.maxZ - room.minZ));
  const roomWidth = (room.maxX - room.minX) * scale;
  const roomHeight = (room.maxZ - room.minZ) * scale;
  const ox = (w - roomWidth) / 2;
  const svg = canvas(stage, w, top + roomHeight + 84, description);
  label(svg, w / 2, 10, ['そのままの向き', 'P から壁までの距離', '直した向き'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const map = (p: Point): Point => [ox + (p[0] - room.minX) * scale, top + (room.maxZ - p[1]) * scale];
  rect(svg, ox, top, roomWidth, roomHeight, mix('neutral', 6));
  const wallLine = (a: Point, c: Point, wall: Wall) => line(svg, map(a), map(c), walls[wall].tone, 6);
  wallLine([room.minX, room.minZ], [room.minX, room.maxZ], 'left');
  wallLine([room.maxX, room.minZ], [room.maxX, room.maxZ], 'right');
  wallLine([room.minX, room.maxZ], [room.maxX, room.maxZ], 'back');
  wallLine([room.minX, room.minZ], [room.maxX, room.minZ], 'front');
  const probe = map([0, 0]);
  dot(svg, probe, 6, palette.heap);
  label(svg, probe[0], probe[1] + 16, 'プローブ', { align: 'middle', size: 12 });
  const p = map(b.point);
  dot(svg, p, 6, surface, palette.accent);
  label(svg, p[0], p[1] + 16, 'P', { align: 'middle', size: 12, bold: true, tone: 'accent' });
  // そのままの向き：プローブから R。
  const plainEnd = map(b.plain.point);
  arrow(svg, probe[0], probe[1], plainEnd[0], plainEnd[1], step === 0 ? 'heap' : 'neutral');
  if (step >= 1) {
    const hitEnd = map(b.projected.point);
    arrow(svg, p[0], p[1], hitEnd[0], hitEnd[1], 'accent');
    dot(svg, hitEnd, 5, palette.accent);
    if (step >= 2) line(svg, probe, hitEnd, 'heap', 2.4, '5 3');
  }
  const bottom = top + roomHeight;
  label(svg, w / 2, bottom + 20, step === 0 ? `映る壁：${walls[b.plain.wall].name}` : `P から ${fixed(b.projected.t, 2)} 進んで${walls[b.projected.wall].name}`, { align: 'middle', size: 12 });
  label(svg, w / 2, bottom + 44, step === 2 ? `直した向き (${fixed(b.corrected[0])}, ${fixed(b.corrected[1])})` : `R = (${fixed(b.dir[0])}, ${fixed(b.dir[1])})`, { align: 'middle', size: 12, tone: step === 2 ? 'heap' : undefined });
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering の影と反射',
  summary: '光から見た深さの比べ方、シャドウアクネとバイアス、カスケード、反射の向きとキューブマップ、粗さとミップの段、ボックス投影を段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'shadow-map';
    const shadowMapState: ShadowMapState = { angle: 45, point: 1 };
    const acneState: AcneState = { angle: 20, depth: 0, normal: 0 };
    const cascadeState: CascadeState = { count: 4, distance: 50 };
    const reflectState: ReflectState = { angle: 20 };
    const mipState: MipState = { smoothness: 0.5 };
    const boxState: BoxState = { x: 2, angle: 70 };
    const notes = (): string[] => {
      switch (kind) {
        case 'shadow-map': return shadowMapNotes(shadowMapState);
        case 'shadow-acne': return acneNotes(acneState);
        case 'shadow-cascades': return cascadeNotes(cascadeState);
        case 'reflect-cubemap': return reflectNotes(reflectState);
        case 'roughness-mip': return mipNotes(mipState);
        case 'box-projection': return boxNotes(boxState);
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
        if (kind === 'shadow-map') {
          slider(controls, '光の角度', 25, 80, 5, shadowMapState.angle, (v) => `${v}°`, bind((v) => { shadowMapState.angle = v; }));
          slider(controls, '床の点 x', -3, 5, 0.25, shadowMapState.point, (v) => v.toFixed(2), bind((v) => { shadowMapState.point = v; }));
        } else if (kind === 'shadow-acne') {
          slider(controls, '光の角度', 10, 80, 5, acneState.angle, (v) => `${v}°`, bind((v) => { acneState.angle = v; }));
          slider(controls, 'Depth Bias', 0, 3, 0.25, acneState.depth, (v) => v.toFixed(2), bind((v) => { acneState.depth = v; }));
          slider(controls, 'Normal Bias', 0, 3, 0.25, acneState.normal, (v) => v.toFixed(2), bind((v) => { acneState.normal = v; }));
        } else if (kind === 'shadow-cascades') {
          slider(controls, 'カスケードの数', 1, 4, 1, cascadeState.count, (v) => String(v), bind((v) => { cascadeState.count = v; }));
          slider(controls, 'Max Distance', 10, 60, 5, cascadeState.distance, (v) => `${v} m`, bind((v) => { cascadeState.distance = v; }));
        } else if (kind === 'reflect-cubemap') {
          slider(controls, '球の上の点', -80, 80, 5, reflectState.angle, (v) => `${v}°`, bind((v) => { reflectState.angle = v; }));
        } else if (kind === 'roughness-mip') {
          slider(controls, 'Smoothness', 0, 1, 0.05, mipState.smoothness, (v) => v.toFixed(2), bind((v) => { mipState.smoothness = Math.round(v * 100) / 100; }));
        } else {
          slider(controls, '床の点 x', -3.5, 3.5, 0.5, boxState.x, (v) => v.toFixed(1), bind((v) => { boxState.x = v; }));
          slider(controls, '反射の向き', 20, 160, 10, boxState.angle, (v) => `${v}°`, bind((v) => { boxState.angle = v; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'shadow-map') renderShadowMap(stage, step, width, shadowMapState, description);
        else if (kind === 'shadow-acne') renderAcne(stage, step, width, acneState, description);
        else if (kind === 'shadow-cascades') renderCascades(stage, step, width, cascadeState, description);
        else if (kind === 'reflect-cubemap') renderReflect(stage, step, width, reflectState, description);
        else if (kind === 'roughness-mip') renderMip(stage, step, width, mipState, description);
        else renderBox(stage, step, width, boxState, description);
      },
    });
  },
} satisfies VizModule;
