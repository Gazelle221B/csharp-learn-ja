import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Rgb = [number, number, number];

const kinds = [
  'light-attenuation', 'multi-pass-vs-urp', 'height-to-normal', 'normal-packing', 'whiteout-blending', 'tangent-space',
] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'light-attenuation': '点光源の弱まり方（逆二乗と範囲）',
  'multi-pass-vs-urp': 'ForwardAdd の描き重ねと URP の1パス',
  'height-to-normal': 'ハイトマップの差から法線へ',
  'normal-packing': '法線マップの色の詰め方と DXT5nm',
  'whiteout-blending': '平均と Whiteout ブレンド',
  'tangent-space': '接線空間と従法線の向き',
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
const degrees = (radians: number) => (radians * 180) / Math.PI;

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

// 2D の向き (x, y) を長さ length の矢印で描きます（画面の上が +y）。
function vector(svg: SVGSVGElement, origin: Point, direction: Point, length: number, tone: Tone) {
  const n = Math.hypot(direction[0], direction[1]) || 1;
  const end: Point = [origin[0] + (direction[0] / n) * length, origin[1] - (direction[1] / n) * length];
  arrow(svg, origin[0], origin[1], end[0], end[1], tone);
  return end;
}

// ---- light-attenuation ----------------------------------------------------------------------------

interface AttenuationState { range: number; height: number }

const inverseSquare = (d: number) => 1 / Math.max(d * d, 0.04);
const rangeFactor = (d: number, range: number) => {
  const f = (d * d) / (range * range);
  const s = clamp01(1 - f * f);
  return s * s;
};
const attenuation = (d: number, range: number) => inverseSquare(d) * rangeFactor(d, range);
// 床の上で真下から r 離れた点の明るさ（弱まり方 × dot(N, L)）。
const floorLight = (r: number, s: AttenuationState) => {
  const d = Math.hypot(r, s.height);
  return attenuation(d, s.range) * (s.height / d);
};

function attenuationNotes(s: AttenuationState): string[] {
  const reach = s.range > s.height ? Math.sqrt(s.range * s.range - s.height * s.height) : 0;
  const d2 = 2;
  return [
    reach > 0
      ? `高さ ${fixed(s.height, 1)} の点光源（Range ${fixed(s.range, 1)}）です。上の図の破線が光の届く範囲で、床には真下から ${fixed(reach, 2)} までしか光が届きません。`
      : `高さ ${fixed(s.height, 1)} の点光源（Range ${fixed(s.range, 1)}）です。Range が高さ以下なので、上の図の破線は床まで届かず、床はどこも照らされません。`,
    `逆二乗の法則：距離 d の明るさは 1 / d²。距離 2 では 1 / 4 = ${fixed(inverseSquare(d2), 3)} ですが、どれだけ遠くても 0 にはなりません。`,
    `範囲の係数 (1 − (d² / Range²)²)² は、Range ${fixed(s.range, 1)} でちょうど 0 になります。距離 2 では ${fixed(rangeFactor(d2, s.range), 3)} です。`,
    `URP の DistanceAttenuation は2つを掛けます。距離 2 の明るさは ${fixed(attenuation(d2, s.range), 3)} で、Range の外では必ず 0 です。`,
    `床の明るさは、さらに dot(N, L) = 高さ / 距離 を掛けたものです。真下は ${fixed(floorLight(0, s), 2)}、真下から 1 離れると ${fixed(floorLight(1, s), 2)} です。`,
  ];
}

function renderAttenuation(stage: HTMLElement, step: number, width: number, s: AttenuationState, description: string) {
  const w = Math.min(width, 480);
  const sceneHeight = 120;
  // 床の到達距離の数と、グラフの上の Range の文字が重ならない間を空けます。
  const plotTop = sceneHeight + 66;
  const plotHeight = 150;
  const svg = canvas(stage, w, plotTop + plotHeight + 60, description);
  const left = 40;
  const right = w - 14;
  const maxDistance = 8;
  // 上：横から見た床と光源。範囲の円は床の上だけ描きます。
  const sceneScale = (right - left) / (maxDistance * 2);
  const cx = (left + right) / 2;
  const floorY = 16 + sceneHeight - 12;
  // 縦は光の高さの最大値 3 が見出しの下に収まる倍率にします。
  const heightScale = (floorY - 40) / 3;
  const map = (x: number, y: number): Point => [cx + x * sceneScale, floorY - y * heightScale];
  label(svg, w / 2, 8, '横から見た床と点光源', { align: 'middle', size: 12, bold: true });
  const reach = s.range > s.height ? Math.sqrt(s.range * s.range - s.height * s.height) : 0;
  const samples = 48;
  for (let i = 0; i < samples; i++) {
    const x = ((i + 0.5) / samples) * maxDistance * 2 - maxDistance;
    const value = clamp01(floorLight(Math.abs(x), s) * 0.8);
    const tone = value > 0 ? `color-mix(in srgb, ${palette.warning} ${Math.round(value * 85)}%, ${surface})` : surface;
    rect(svg, map(x - maxDistance / samples, 0)[0], floorY, sceneScale * (maxDistance * 2) / samples + 0.5, 10, tone);
  }
  line(svg, [left, floorY], [right, floorY], 'neutral', 1.5);
  const bulb = map(0, s.height);
  // 範囲の端：床の上の到達点を破線で示します。床まで届かないときは、真下へ Range の長さだけ伸ばします。
  if (reach > 0) {
    line(svg, bulb, map(-reach, 0), 'neutral', 1, '4 3');
    line(svg, bulb, map(reach, 0), 'neutral', 1, '4 3');
  } else {
    line(svg, bulb, map(0, s.height - s.range), 'neutral', 1, '4 3');
  }
  dot(svg, bulb, 6, palette.warning, palette.warning);
  label(svg, bulb[0], bulb[1] - 14, `高さ ${fixed(s.height, 1)}`, { align: 'middle', size: 12 });
  // 床まで届かないときは、明るさ 0 と読まれないように数ではなく言葉で示します。
  label(svg, map(reach, 0)[0], floorY + 22, reach > 0 ? `${fixed(reach, 1)}` : '床に届かない', { align: 'middle', size: 12, tone: 'warning' });

  // 下：距離と明るさのグラフ。
  const maxValue = 1.2;
  const px = (d: number) => left + (d / maxDistance) * (right - left);
  const py = (v: number) => plotTop + plotHeight - (Math.min(v, maxValue) / maxValue) * plotHeight;
  rect(svg, left, plotTop, right - left, plotHeight, 'none', palette.neutral, { 'stroke-opacity': 0.5 });
  label(svg, left - 6, py(0), '0', { align: 'end', size: 12 });
  label(svg, left - 6, py(1), '1', { align: 'end', size: 12 });
  line(svg, [left, py(1)], [right, py(1)], 'neutral', 1, '4 3');
  label(svg, left, plotTop + plotHeight + 14, '0', { align: 'middle', size: 12 });
  label(svg, right, plotTop + plotHeight + 14, `${maxDistance}`, { align: 'middle', size: 12 });
  // 最後の段だけ、横軸は光源からの距離 d ではなく、床の上で真下から測った距離 r です。
  const onFloor = step === 4;
  const edge = onFloor ? reach : s.range;
  if (!onFloor || reach > 0) {
    line(svg, [px(edge), plotTop], [px(edge), plotTop + plotHeight], 'accent', 1.2, '3 3');
  }
  const edgeText = onFloor ? (reach > 0 ? `床の端 ${fixed(reach, 1)}` : '床に届かない') : `Range ${fixed(s.range, 1)}`;
  label(svg, Math.min(Math.max(px(edge), left + 40), right - 40), plotTop - 10, edgeText, { align: 'middle', size: 12, tone: 'accent' });
  const ds = Array.from({ length: 81 }, (_, i) => 0.2 + (i / 80) * (maxDistance - 0.2));
  const curve = (f: (d: number) => number) => ds.map((d) => [px(d), py(f(d))] as Point);
  if (step === 0) {
    path(svg, curve((d) => attenuation(d, s.range)), 'neutral', 1.2, '3 3');
  }
  if (step === 1 || step === 3) path(svg, curve(inverseSquare), 'reference', step === 1 ? 2.5 : 1.2, step === 1 ? '' : '3 3');
  if (step === 2 || step === 3) path(svg, curve((d) => rangeFactor(d, s.range)), 'value', step === 2 ? 2.5 : 1.2, step === 2 ? '' : '3 3');
  if (step === 3) path(svg, curve((d) => attenuation(d, s.range)), 'warning', 2.8);
  if (onFloor) {
    // r = 0（光の真下）から描きます。
    const rs = Array.from({ length: 81 }, (_, i) => (i / 80) * maxDistance);
    path(svg, rs.map((r) => [px(r), py(floorLight(r, s))] as Point), 'warning', 2.8);
  }
  const legend = ['破線：URP の弱まり方', '青：1 / d²', '緑：範囲の係数', '赤：掛けたもの', '赤：床の上の明るさ'][step]!;
  label(svg, w / 2, plotTop + plotHeight + 36, `横は${onFloor ? '真下からの距離 r' : '距離 d'}　${legend}`, { align: 'middle', size: 12 });
}

// ---- multi-pass-vs-urp ----------------------------------------------------------------------------

interface PassState { lights: number; vertices: number; focus: 'passes' | 'vertex-sh' }

function passNotes(s: PassState): string[] {
  if (s.focus === 'vertex-sh') {
    return [
      `床の断面を ${s.vertices} 個の頂点で作り、真ん中の上に小さな点光源を置きました。赤い線がピクセルごとに計算した明るさです。`,
      `頂点ライト：${s.vertices} 個の頂点でだけ光を計算し、間は直線で混ぜます（紫）。頂点が少ないと、真ん中の明るい山を取りこぼします。`,
      '球面調和：上は空の色、横は暗い色、下は地面の色を、9つの係数にまとめます。法線の向きを動かすと、色が滑らかに変わります。',
    ];
  }
  const builtIn = s.lights;
  return [
    `1つの物に ${s.lights} 個の光が当たっています（1つは一番明るい平行光）。`,
    `Built-in：ForwardBase で1回、残りの ${s.lights - 1} 個は ForwardAdd で1つずつ描き重ねます。描画は物ごとに ${builtIn} 回です。`,
    `URP（Forward）：UniversalForward の1回の描画の中で、LIGHT_LOOP_BEGIN が追加の光 ${s.lights - 1} 個を順に足します。描画は1回です。`,
    'URP（Forward+）：画面を区画に分け、区画ごとに当たる光の一覧を持ちます。画素は自分の区画の光だけを足します。',
  ];
}

function renderPasses(stage: HTMLElement, step: number, width: number, s: PassState, description: string) {
  const w = Math.min(width, 480);
  if (s.focus === 'vertex-sh') {
    renderVertexSh(stage, step, w, s, description);
    return;
  }
  const rowHeight = 30;
  const listTop = 64;
  const svg = canvas(stage, w, listTop + 6 * (rowHeight + 6) + 96, description);
  label(svg, w / 2, 10, ['光の数', 'Built-in の描画', 'URP Forward の描画', 'URP Forward+ の区画'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  // 光の丸。
  const gap = Math.min(44, (w - 32) / 6);
  for (let i = 0; i < 6; i++) {
    const x = w / 2 + (i - 2.5) * gap;
    dot(svg, [x, 36], 11, i < s.lights ? `color-mix(in srgb, ${palette.warning} ${i === 0 ? 85 : 55}%, ${surface})` : surface, palette.neutral);
    if (i < s.lights) label(svg, x, 36, i === 0 ? '主' : `${i}`, { align: 'middle', size: 12, bold: i === 0 });
  }
  if (step === 0 || step === 1) {
    const rows = step === 0 ? 1 : s.lights;
    for (let i = 0; i < rows; i++) {
      const y = listTop + i * (rowHeight + 6);
      const name = step === 0 ? '物を描く（まだ未定）' : i === 0 ? 'ForwardBase（主ライト）' : `ForwardAdd（光 ${i}）`;
      box(svg, 16, y, w - 32, rowHeight, [name], i === 0 ? 'accent' : 'warning');
    }
    label(svg, w / 2, listTop + 6 * (rowHeight + 6) + 20, step === 0 ? `光 ${s.lights} 個` : `描画 ${s.lights} 回`, { align: 'middle', size: 14, bold: true, tone: step === 1 ? 'warning' : undefined });
  } else if (step === 2) {
    box(svg, 16, listTop, w - 32, rowHeight, ['UniversalForward（1回）'], 'success');
    for (let i = 1; i < s.lights; i++) {
      const y = listTop + i * (rowHeight + 6);
      box(svg, 40, y, w - 56, rowHeight, [`ループ ${i}：光 ${i} を足す`], 'value');
    }
    label(svg, w / 2, listTop + 6 * (rowHeight + 6) + 20, '描画 1 回', { align: 'middle', size: 14, bold: true, tone: 'success' });
  } else {
    const cells = 6;
    const size = Math.min((w - 32) / cells, 36);
    const gridLeft = (w - size * cells) / 2;
    const lightsAt: Point[] = [[1.2, 1.4], [4.3, 1.1], [2.8, 3.6], [5.1, 4.6], [0.8, 4.8]].slice(0, s.lights - 1) as Point[];
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        const count = lightsAt.filter(([lx, ly]) => Math.hypot(lx - (x + 0.5), ly - (y + 0.5)) < 1.6).length;
        rect(svg, gridLeft + x * size, listTop + y * size, size - 2, size - 2,
          `color-mix(in srgb, ${palette.value} ${Math.min(80, count * 30)}%, ${surface})`, palette.neutral, { 'stroke-opacity': 0.4 });
        if (count) label(svg, gridLeft + (x + 0.5) * size - 1, listTop + (y + 0.5) * size - 1, String(count), { align: 'middle', size: 12 });
      }
    }
    lightsAt.forEach(([lx, ly]) => dot(svg, [gridLeft + lx * size, listTop + ly * size], 5, palette.warning));
    label(svg, w / 2, listTop + 6 * (rowHeight + 6) + 20, '数字：その区画で足す光の数', { align: 'middle', size: 12 });
  }
  label(svg, w / 2, listTop + 6 * (rowHeight + 6) + 46, `光の数 ${s.lights}（1段目から反映）`, { align: 'middle', size: 12 });
}

// 断面の床（−1〜1）。光は x = 0、高さ 0.35、Range 0.6。
const pixelLight = (x: number) => {
  const h = 0.35;
  const d = Math.hypot(x, h);
  return clamp01(attenuation(d * 4, 2.6) * (h / d) * 1.1);
};

function renderVertexSh(stage: HTMLElement, step: number, w: number, s: PassState, description: string) {
  const plotTop = 28;
  const plotHeight = 130;
  const circleTop = plotTop + plotHeight + 64;
  const radius = Math.min(70, (w - 40) / 4);
  const svg = canvas(stage, w, circleTop + radius * 2 + 56, description);
  label(svg, w / 2, 10, ['ピクセルごとの光', '頂点ごとの光', '球面調和の環境光'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 20;
  const right = w - 20;
  const px = (x: number) => left + ((x + 1) / 2) * (right - left);
  const py = (v: number) => plotTop + plotHeight - v * (plotHeight - 10);
  rect(svg, left, plotTop, right - left, plotHeight, 'none', palette.neutral, { 'stroke-opacity': 0.5 });
  const xs = Array.from({ length: 121 }, (_, i) => -1 + (i / 120) * 2);
  path(svg, xs.map((x) => [px(x), py(pixelLight(x))] as Point), 'warning', step === 0 ? 2.8 : 1.4, step === 0 ? '' : '3 3');
  const vertices = Array.from({ length: s.vertices }, (_, i) => -1 + (i / (s.vertices - 1)) * 2);
  const vertexValues = vertices.map(pixelLight);
  if (step >= 1) path(svg, vertices.map((x, i) => [px(x), py(vertexValues[i]!)] as Point), 'accent', 2.8);
  vertices.forEach((x, i) => dot(svg, [px(x), py(step >= 1 ? vertexValues[i]! : 0)], 4, palette.accent));
  dot(svg, [px(0), plotTop + 12], 6, palette.warning);
  label(svg, w / 2, plotTop + plotHeight + 16, `頂点 ${s.vertices} 個（紫の点）`, { align: 'middle', size: 12 });
  label(svg, w / 2, plotTop + plotHeight + 36, step === 0 ? '赤：画素ごとの明るさ' : '赤の破線：画素ごと　紫：頂点で混ぜた値', { align: 'middle', size: 12 });

  // 球面調和：法線の向きごとの環境光。上 = 空、横 = 暗い、下 = 地面。
  const sky: Rgb = [0.35, 0.55, 1];
  const equator: Rgb = [0.12, 0.12, 0.14];
  const ground: Rgb = [1, 0.55, 0.2];
  const ambient = (ny: number): Rgb => {
    const up = clamp01(ny);
    const down = clamp01(-ny);
    return [0, 1, 2].map((c) => equator[c]! * (1 - up - down) + sky[c]! * up + ground[c]! * down) as Rgb;
  };
  const cx = w / 2;
  const cy = circleTop + radius;
  const cells = 22;
  const cell = (radius * 2) / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const nx = ((x + 0.5) / cells) * 2 - 1;
      const ny = 1 - ((y + 0.5) / cells) * 2;
      if (nx * nx + ny * ny > 1) continue;
      const color = step === 2 ? rgb(ambient(ny)) : `color-mix(in srgb, ${palette.neutral} 18%, ${surface})`;
      rect(svg, cx - radius + x * cell, circleTop + y * cell, cell + 0.4, cell + 0.4, color);
    }
  }
  svgEl(svg, 'circle', { cx, cy, r: radius, fill: 'none', stroke: palette.neutral, 'stroke-width': 1.2 });
  label(svg, cx, circleTop + radius * 2 + 18, step === 2 ? '上：空　横：暗い色　下：地面（SampleSH）' : '3段目で環境光の色を塗ります', { align: 'middle', size: 12 });
}

// ---- height-to-normal -----------------------------------------------------------------------------

interface HeightState { position: number; bump: number }
const heights = [0.1, 0.1, 0.15, 0.35, 0.65, 0.85, 0.9, 0.9, 0.85, 0.6, 0.3, 0.15, 0.1];

function heightAt(x: number) {
  const i = Math.max(0, Math.min(heights.length - 1, x));
  const a = Math.floor(i);
  const b = Math.min(heights.length - 1, a + 1);
  return heights[a]! + (heights[b]! - heights[a]!) * (i - a);
}

function heightNotes(s: HeightState): string[] {
  const forward = heightAt(s.position + 1) - heightAt(s.position);
  const central = heightAt(s.position + 0.5) - heightAt(s.position - 0.5);
  const n: Point = [-central * s.bump, 1];
  return [
    `白黒の画像の1列を、高さの棒にしました。いまの場所は ${s.position} 番目の画素、高さは ${fixed(heightAt(s.position))} です。強さ _BumpScale = ${fixed(s.bump, 1)}。`,
    `前進差分：1画素右との差 ${fixed(forward)}。これは今の場所と右の間の傾きで、半画素右にずれています。`,
    `中心差分：半画素右 − 半画素左 = ${fixed(central)}。今の場所をはさむので、ずれがありません。`,
    `法線は (−差 × _BumpScale, 1) = (${fixed(n[0])}, 1) を normalize したもの。坂を上る向きと逆へ ${fixed(Math.abs(degrees(Math.atan(n[0]))), 1)}° 傾きます。`,
  ];
}

function renderHeight(stage: HTMLElement, step: number, width: number, s: HeightState, description: string) {
  const w = Math.min(width, 480);
  const plotTop = 28;
  const plotHeight = 200;
  const svg = canvas(stage, w, plotTop + plotHeight + 70, description);
  label(svg, w / 2, 10, ['高さの画像の1列', '前進差分', '中心差分', '傾いた法線'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 20;
  const right = w - 20;
  const column = (right - left) / heights.length;
  const baseline = plotTop + plotHeight;
  const scale = (plotHeight - 50) * Math.min(1, 0.45 + s.bump * 0.2);
  const hy = (h: number) => baseline - h * scale;
  heights.forEach((h, i) => {
    const active = i === s.position;
    rect(svg, left + i * column + 1, hy(h), column - 2, baseline - hy(h),
      `color-mix(in srgb, ${palette.neutral} ${Math.round(20 + h * 50)}%, ${surface})`, active ? palette.accent : 'none',
      { 'stroke-width': 2 });
  });
  const cx = (x: number) => left + (x + 0.5) * column;
  path(svg, heights.map((h, i) => [cx(i), hy(h)] as Point), 'reference', 1.6);
  const here: Point = [cx(s.position), hy(heightAt(s.position))];
  dot(svg, here, 5, palette.accent);
  if (step === 1) {
    const next: Point = [cx(s.position + 1), hy(heightAt(s.position + 1))];
    line(svg, here, next, 'warning', 3);
    dot(svg, next, 4, palette.warning);
  }
  if (step >= 2) {
    const a: Point = [cx(s.position - 0.5), hy(heightAt(s.position - 0.5))];
    const b: Point = [cx(s.position + 0.5), hy(heightAt(s.position + 0.5))];
    line(svg, a, b, 'success', 3);
    dot(svg, a, 4, palette.success);
    dot(svg, b, 4, palette.success);
  }
  if (step === 3) {
    const central = heightAt(s.position + 0.5) - heightAt(s.position - 0.5);
    // 画面の縦は高さを scale 倍、横は column 倍しているので、見た目の傾きに合わせて矢印を描きます。
    vector(svg, here, [-central * s.bump * scale / column, 1], 56, 'accent');
    vector(svg, here, [0, 1], 40, 'neutral');
  }
  label(svg, w / 2, baseline + 18, `いまの画素 ${s.position}`, { align: 'middle', size: 12 });
  label(svg, w / 2, baseline + 40, `強さ ${fixed(s.bump, 1)}（棒の高さと矢印の傾きに反映）`, { align: 'middle', size: 12 });
}

// ---- normal-packing -------------------------------------------------------------------------------

interface PackState { x: number; y: number }

const packed = (s: PackState) => {
  const zz = Math.max(0, 1 - s.x * s.x - s.y * s.y);
  const z = Math.sqrt(zz);
  return { z, r: s.x * 0.5 + 0.5, g: s.y * 0.5 + 0.5, b: z * 0.5 + 0.5 };
};

function packNotes(s: PackState): string[] {
  const p = packed(s);
  const wrongX = p.r * p.r * 2 - 1;
  return [
    `法線 (${fixed(s.x)}, ${fixed(s.y)}, ${fixed(p.z)})。長さが1なので、z は sqrt(1 − x² − y²) で決まります。`,
    `色に詰める：n × 0.5 + 0.5 で R = ${fixed(p.r)}、G = ${fixed(p.g)}、B = ${fixed(p.b)}。平らな面は (0.5, 0.5, 1) の薄い青紫です。`,
    `DXT5nm：x を A、y を G に入れ、R は 1 にします（${fixed(1)}, ${fixed(p.g)}, 0, ${fixed(p.r)}）。z は保存しません。`,
    `URP の読み方：x = R × A × 2 − 1 = ${fixed(s.x)}、y = G × 2 − 1 = ${fixed(s.y)}、z = sqrt(1 − x² − y²) = ${fixed(p.z)}。A = 1 で作った画像でも同じ x に戻ります。`,
    `R と A の両方に x を入れると、R × A = ${fixed(p.r * p.r)} になり、x は ${fixed(wrongX)}（正しくは ${fixed(s.x)}）にずれます。`,
  ];
}

// 棒の長さは value の大きさです。shown を渡すと、棒の下にはその数（符号付き）を書きます。
function channelBars(svg: SVGSVGElement, x: number, y: number, width: number,
  values: [string, number, Tone, number?][]) {
  const barHeight = 80;
  const column = width / values.length;
  values.forEach(([name, value, tone, shown], i) => {
    const cx = x + i * column + column / 2;
    const size = clamp01(Math.abs(value));
    rect(svg, cx - 14, y, 28, barHeight, 'none', palette.neutral, { 'stroke-opacity': 0.4 });
    rect(svg, cx - 14, y + barHeight * (1 - size), 28, barHeight * size, palette[tone]);
    label(svg, cx, y + barHeight + 14, name, { align: 'middle', size: 12, bold: true });
    label(svg, cx, y + barHeight + 32, fixed(shown ?? value), { align: 'middle', size: 12 });
  });
}

function renderPacking(stage: HTMLElement, step: number, width: number, s: PackState, description: string) {
  const w = Math.min(width, 480);
  const p = packed(s);
  const top = 24;
  const size = Math.min(130, (w - 40) / 2);
  const barsTop = top + size + 40;
  const svg = canvas(stage, w, barsTop + 150, description);
  label(svg, w / 2, 10, ['法線の向き', 'RGB に詰める', 'DXT5nm の詰め方', 'UnpackNormalScale で戻す', 'R と A に x を入れた失敗'][step]!, { align: 'middle', size: 12, bold: true, tone: step === 4 ? 'warning' : 'accent' });
  // 左：上から見た法線の xy（円の中の点）。
  const cx = 20 + size / 2;
  const cy = top + size / 2 + 6;
  svgEl(svg, 'circle', { cx, cy, r: size / 2, fill: 'none', stroke: palette.neutral, 'stroke-width': 1.2 });
  line(svg, [cx - size / 2, cy], [cx + size / 2, cy], 'neutral', 1, '3 3');
  line(svg, [cx, cy - size / 2], [cx, cy + size / 2], 'neutral', 1, '3 3');
  const tip: Point = [cx + s.x * size / 2, cy - s.y * size / 2];
  arrow(svg, cx, cy, tip[0], tip[1], 'accent');
  dot(svg, tip, 4, palette.accent);
  label(svg, cx, top + size + 20, 'x（右）と y（上）', { align: 'middle', size: 12 });
  // 右：色の見本。
  const swatchX = w - 20 - size;
  const color: Rgb = step === 2 ? [1, p.g, 0] : [p.r, p.g, p.b];
  rect(svg, swatchX, top + 6, size, size, step === 0 ? surface : rgb(color), palette.neutral, { rx: 8 });
  label(svg, swatchX + size / 2, top + size + 20, step === 0 ? '色はまだ未定' : step === 2 ? 'RGB の見た目' : '法線マップの色', { align: 'middle', size: 12 });
  const barsWidth = w - 40;
  if (step === 0) {
    channelBars(svg, 20, barsTop, barsWidth, [['x', s.x, 'reference', s.x], ['y', s.y, 'value', s.y], ['z', p.z, 'accent']]);
    label(svg, w / 2, barsTop + 132, '棒の長さは大きさ。− は左・下向き', { align: 'middle', size: 12 });
  } else if (step === 1) {
    channelBars(svg, 20, barsTop, barsWidth, [['R', p.r, 'warning'], ['G', p.g, 'value'], ['B', p.b, 'reference'], ['A', 1, 'neutral']]);
  } else if (step === 2) {
    channelBars(svg, 20, barsTop, barsWidth, [['R', 1, 'neutral'], ['G', p.g, 'value'], ['B', 0, 'neutral'], ['A', p.r, 'warning']]);
  } else if (step === 3) {
    channelBars(svg, 20, barsTop, barsWidth, [['R × A', p.r, 'warning'], ['G', p.g, 'value'], ['z（計算）', p.z, 'accent']]);
  } else {
    channelBars(svg, 20, barsTop, barsWidth, [['R × A', p.r * p.r, 'warning'], ['正しい値', p.r, 'success'], ['G', p.g, 'value']]);
  }
}

// ---- whiteout-blending ----------------------------------------------------------------------------

interface WhiteoutState { main: number; detail: number }
const normalOf = (slope: number) => {
  const length = Math.hypot(slope, 1);
  return [slope / length, 1 / length] as Point;
};

function blendResults(s: WhiteoutState) {
  const a = normalOf(s.main);
  const b = normalOf(s.detail);
  const average: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const whiteout: Point = [a[0] + b[0], a[1] * b[1]];
  const angle = (n: Point) => degrees(Math.atan2(n[0], n[1]));
  return { a, b, average, whiteout, angle };
}

function whiteoutNotes(s: WhiteoutState): string[] {
  const r = blendResults(s);
  return [
    `大きな坂の法線は ${fixed(r.angle(r.a), 1)}°、細部の粒の法線は ${fixed(r.angle(r.b), 1)}° 傾いています（どちらも真上から測った角度）。`,
    `単純な平均：(A + B) / 2 は ${fixed(r.angle(r.average), 1)}°。片方が平らだと、もう片方の傾きが半分ほどに弱まります。`,
    `Whiteout：xy は足し、z は掛けます。(${fixed(r.whiteout[0])}, ${fixed(r.whiteout[1])}) を normalize して ${fixed(r.angle(r.whiteout), 1)}°。坂の傾きを保ったまま粒が乗ります。`,
    `比べると、平均 ${fixed(r.angle(r.average), 1)}° に対して Whiteout は ${fixed(r.angle(r.whiteout), 1)}°。細部が平ら（0）なら、Whiteout は大きな坂の ${fixed(r.angle(r.a), 1)}° をそのまま残します。`,
  ];
}

function renderWhiteout(stage: HTMLElement, step: number, width: number, s: WhiteoutState, description: string) {
  const w = Math.min(width, 480);
  const r = blendResults(s);
  const height = 230;
  const svg = canvas(stage, w, height + 90, description);
  label(svg, w / 2, 10, ['2つの法線', '単純な平均', 'Whiteout', '平均と Whiteout'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const origin: Point = [w / 2, height];
  const length = Math.min(170, height - 40);
  line(svg, [20, height], [w - 20, height], 'neutral', 1.5);
  // 面の目安：真上と ±60° の補助線。
  vector(svg, origin, [0, 1], length * 0.6, 'neutral');
  vector(svg, origin, r.a, length, step === 0 ? 'reference' : 'neutral');
  vector(svg, origin, r.b, length, step === 0 ? 'value' : 'neutral');
  if (step === 1 || step === 3) vector(svg, origin, r.average, length, 'warning');
  if (step >= 2) vector(svg, origin, r.whiteout, length, 'success');
  const legend: [string, Tone][] = step === 0
    ? [[`坂 ${fixed(r.angle(r.a), 0)}°`, 'reference'], [`粒 ${fixed(r.angle(r.b), 0)}°`, 'value']]
    : step === 1 ? [[`平均 ${fixed(r.angle(r.average), 0)}°`, 'warning'], ['灰：元の2つ', 'neutral']]
      : step === 2 ? [[`Whiteout ${fixed(r.angle(r.whiteout), 0)}°`, 'success'], ['灰：元の2つ', 'neutral']]
        : [[`平均 ${fixed(r.angle(r.average), 0)}°`, 'warning'], [`Whiteout ${fixed(r.angle(r.whiteout), 0)}°`, 'success']];
  legend.forEach(([text, tone], index) => label(svg, w / 4 + index * (w / 2), height + 24, text, { align: 'middle', size: 12, bold: true, tone }));
  label(svg, w / 2, height + 50, `坂の傾き ${fixed(s.main, 1)}　粒の傾き ${fixed(s.detail, 1)}`, { align: 'middle', size: 12 });
}

// ---- tangent-space --------------------------------------------------------------------------------

interface TangentState { w: number; mirror: number; bump: number }

function tangentFrame(s: TangentState) {
  // 画面の右が +X、上が +Y。N は手前向きなので図では点で表します。
  const tangent: Point = [s.mirror, 0];
  // cross(N, T)：N = 手前 (0, 0, −1)、T = (±1, 0, 0) → (0, −T.x, 0)。
  const crossNT: Point = [0, -tangent[0]];
  const binormal: Point = [0, crossNT[1] * s.w * s.mirror];
  const binormalWithoutFix: Point = [0, crossNT[1] * s.w];
  return { tangent, crossNT, binormal, binormalWithoutFix };
}

function tangentNotes(s: TangentState): string[] {
  const f = tangentFrame(s);
  const sign = (v: number) => (v > 0 ? '上 (+Y)' : '下 (−Y)');
  return [
    `四角形に画像を貼りました。拡大縮小の X は ${s.mirror > 0 ? '+1' : '−1'}、tangent.w は ${s.w > 0 ? '+1' : '−1'} です。接線 T は ${s.mirror > 0 ? '右' : '左'} を向きます。`,
    `外積 cross(N, T) は ${sign(f.crossNT[1])} です。tangent.w を掛けると ${sign(f.crossNT[1] * s.w)}。Unity のふつうの四角形は w = −1 で、従法線が上を向きます。UV を鏡のように反転して貼ったメッシュでは、w の符号が逆（+1）になります。`,
    `GetOddNegativeScale() = ${s.mirror > 0 ? '+1' : '−1'} を掛けて、従法線 B は ${sign(f.binormal[1])}。${s.mirror < 0 ? '掛けないと ' + sign(f.binormalWithoutFix[1]) + ' になり、上下のでこぼこが逆に見えます。' : 'ふつうの物では何も変わりません。'}`,
    `接線空間の法線 (0, ${fixed(s.bump, 1)}, 1) は、n.x × T + n.y × B + n.z × N で ${f.binormal[1] * s.bump > 0 ? '上' : f.binormal[1] * s.bump < 0 ? '下' : '手前'} へ傾きます。${f.binormal[1] > 0 ? '従法線が上を向いているので、画像の「上」がワールドの上と一致します。' : '従法線が下を向いているので、画像の「上」がワールドの下になり、でこぼこが上下逆に見えます。'}`,
  ];
}

function renderTangent(stage: HTMLElement, step: number, width: number, s: TangentState, description: string) {
  const w = Math.min(width, 480);
  const f = tangentFrame(s);
  const size = Math.min(200, w - 120);
  const top = 30;
  const svg = canvas(stage, w, top + size + 96, description);
  label(svg, w / 2, 10, ['接線 T', 'cross(N, T) × tangent.w', '× GetOddNegativeScale()', 'ワールドの法線'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = (w - size) / 2;
  // 四角形と、画像の「上」を示す矢印模様。鏡なら左右が反転します。
  rect(svg, left, top, size, size, `color-mix(in srgb, ${palette.neutral} 10%, ${surface})`, palette.neutral, { rx: 6 });
  const center: Point = [left + size / 2, top + size / 2];
  label(svg, left + 14, top + size - 12, s.mirror > 0 ? 'UV 0' : 'UV 1', { align: 'start', size: 12 });
  label(svg, left + size - 14, top + size - 12, s.mirror > 0 ? 'UV 1' : 'UV 0', { align: 'end', size: 12 });
  dot(svg, center, 6, surface, palette.reference);
  dot(svg, center, 2, palette.reference);
  const length = size * 0.38;
  vector(svg, center, f.tangent, length, 'warning');
  if (step === 1) vector(svg, center, [0, f.crossNT[1] * s.w], length, 'success');
  if (step >= 2) vector(svg, center, f.binormal, length, 'success');
  if (step === 2 && s.mirror < 0) vector(svg, [center[0] + 26, center[1]], f.binormalWithoutFix, length * 0.8, 'neutral');
  if (step === 3) vector(svg, center, [0, f.binormal[1] * s.bump], length * Math.min(1, Math.abs(s.bump) + 0.2), 'accent');
  label(svg, w / 2, top + size + 18, `赤 T：${s.mirror > 0 ? '右' : '左'}　緑 B：${(step >= 2 ? f.binormal[1] : f.crossNT[1] * s.w) > 0 ? '上' : '下'}　青 N：手前`, { align: 'middle', size: 12 });
  label(svg, w / 2, top + size + 40, `tangent.w ${s.w > 0 ? '+1' : '−1'}　X の符号 ${s.mirror > 0 ? '+1' : '−1'}`, { align: 'middle', size: 12 });
  label(svg, w / 2, top + size + 62, `法線マップの傾き n.y = ${fixed(s.bump, 1)}`, { align: 'middle', size: 12, tone: step === 3 ? 'accent' : undefined });
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering の複数のライトと凹凸表現',
  summary: '点光源の弱まり方、URP の1パスの光、頂点ライトと球面調和、ハイトマップと法線マップ、Whiteout、接線空間を段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'light-attenuation';
    const attenuationState: AttenuationState = { range: 4, height: 1 };
    const passState: PassState = { lights: 3, vertices: 3, focus: props.focus === 'vertex-sh' ? 'vertex-sh' : 'passes' };
    const heightState: HeightState = { position: 4, bump: 1 };
    const packState: PackState = { x: -0.45, y: 0.2 };
    const whiteoutState: WhiteoutState = { main: -1, detail: 0.6 };
    // Unity の Quad（法線 (0, 0, −1)、接線 (1, 0, 0)）は tangent.w = −1 です。
    const tangentState: TangentState = { w: -1, mirror: 1, bump: 0.6 };
    const notes = (): string[] => {
      switch (kind) {
        case 'light-attenuation': return attenuationNotes(attenuationState);
        case 'multi-pass-vs-urp': return passNotes(passState);
        case 'height-to-normal': return heightNotes(heightState);
        case 'normal-packing': return packNotes(packState);
        case 'whiteout-blending': return whiteoutNotes(whiteoutState);
        case 'tangent-space': return tangentNotes(tangentState);
      }
    };

    return mountPlayer(el, ctx, {
      title: passState.focus === 'vertex-sh' ? '頂点ライトと球面調和' : titles[kind],
      summary: notes().join(' '),
      steps: notes,
      setup(controls, reset) {
        const bind = (apply: (value: number) => void) => (value: number) => {
          apply(value);
          reset();
        };
        if (kind === 'light-attenuation') {
          slider(controls, 'Range', 1, 8, 0.5, attenuationState.range, (v) => v.toFixed(1), bind((v) => { attenuationState.range = v; }));
          slider(controls, '光の高さ', 0.5, 3, 0.25, attenuationState.height, (v) => v.toFixed(2), bind((v) => { attenuationState.height = v; }));
        } else if (kind === 'multi-pass-vs-urp') {
          if (passState.focus === 'vertex-sh') {
            slider(controls, '頂点の数', 2, 9, 1, passState.vertices, (v) => String(v), bind((v) => { passState.vertices = v; }));
          } else {
            slider(controls, '光の数', 1, 6, 1, passState.lights, (v) => String(v), bind((v) => { passState.lights = v; }));
          }
        } else if (kind === 'height-to-normal') {
          slider(controls, '画素の位置', 1, heights.length - 2, 1, heightState.position, (v) => String(v), bind((v) => { heightState.position = v; }));
          slider(controls, '_BumpScale', 0, 3, 0.25, heightState.bump, (v) => v.toFixed(2), bind((v) => { heightState.bump = v; }));
        } else if (kind === 'normal-packing') {
          slider(controls, '傾き x', -0.9, 0.9, 0.05, packState.x, (v) => v.toFixed(2), bind((v) => { packState.x = v; }));
          slider(controls, '傾き y', -0.4, 0.4, 0.05, packState.y, (v) => v.toFixed(2), bind((v) => { packState.y = v; }));
        } else if (kind === 'whiteout-blending') {
          slider(controls, '坂の傾き', -2, 2, 0.1, whiteoutState.main, (v) => v.toFixed(1), bind((v) => { whiteoutState.main = v; }));
          slider(controls, '粒の傾き', -2, 2, 0.1, whiteoutState.detail, (v) => v.toFixed(1), bind((v) => { whiteoutState.detail = v; }));
        } else {
          slider(controls, 'tangent.w', -1, 1, 2, tangentState.w, (v) => (v > 0 ? '+1' : '−1'), bind((v) => { tangentState.w = v; }));
          slider(controls, 'X の符号', -1, 1, 2, tangentState.mirror, (v) => (v > 0 ? '+1' : '−1'), bind((v) => { tangentState.mirror = v; }));
          slider(controls, 'n.y', -1, 1, 0.1, tangentState.bump, (v) => v.toFixed(1), bind((v) => { tangentState.bump = v; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'light-attenuation') renderAttenuation(stage, step, width, attenuationState, description);
        else if (kind === 'multi-pass-vs-urp') renderPasses(stage, step, width, passState, description);
        else if (kind === 'height-to-normal') renderHeight(stage, step, width, heightState, description);
        else if (kind === 'normal-packing') renderPacking(stage, step, width, packState, description);
        else if (kind === 'whiteout-blending') renderWhiteout(stage, step, width, whiteoutState, description);
        else renderTangent(stage, step, width, tangentState, description);
      },
    });
  },
} satisfies VizModule;
