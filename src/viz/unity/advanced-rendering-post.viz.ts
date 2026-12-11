import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

const kinds = [
  'bloom-pyramid', 'box-filter', 'bloom-threshold',
  'coc-curve', 'bokeh-kernel', 'dof-combine',
] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'bloom-pyramid': '半分ずつ縮めて、また広げる',
  'box-filter': '斜め4か所を読んで平均する',
  'bloom-threshold': 'しきい値で明るい所だけを残す',
  'coc-curve': '深度からぼけの大きさ（CoC）を決める',
  'bokeh-kernel': '円盤の上に並べた点で読む',
  'dof-combine': '元の絵とぼかした絵を混ぜる',
};

const surface = 'var(--viz-surface, #fff)';
type Point = [number, number];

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

const circle = (svg: SVGSVGElement, x: number, y: number, r: number, fill: string, stroke = 'none', width = 1.2) =>
  svgEl(svg, 'circle', { cx: x, cy: y, r, fill, stroke, 'stroke-width': width });

const polyline = (svg: SVGSVGElement, points: Point[], tone: Tone, width = 2, dash = '') =>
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

// グラフの枠です。x と y の範囲を、SVG の中の長方形に写します。
function plotFrame(left: number, top: number, right: number, bottom: number,
  xMin: number, xMax: number, yMin: number, yMax: number) {
  return {
    left, top, right, bottom,
    x: (value: number) => left + ((value - xMin) / (xMax - xMin)) * (right - left),
    y: (value: number) => bottom - ((value - yMin) / (yMax - yMin)) * (bottom - top),
  };
}

// ---- bloom-pyramid -----------------------------------------------------------------------------------
// 1280 × 720 の画面に Bloom を掛けるときの、縮めた画像の大きさです。原文と同じく、最初に半分へ縮め、
// そこから回数の分だけ半分にします。高さ（と幅）が 2 より小さくなる段は作らずに止めます。

interface PyramidState { iterations: number }
const SourceSize: Point = [1280, 720];

function pyramidModel(s: PyramidState) {
  const levels: Point[] = [];
  let width = Math.floor(SourceSize[0] / 2);
  let height = Math.floor(SourceSize[1] / 2);
  levels.push([width, height]);
  let stopped = false;
  for (let i = 1; i < s.iterations; i++) {
    width = Math.floor(width / 2);
    height = Math.floor(height / 2);
    if (height < 2 || width < 2) {
      stopped = true;
      break;
    }
    levels.push([width, height]);
  }
  return { levels, stopped };
}

const sizeText = ([w, h]: Point) => `${w} × ${h}`;

function pyramidNotes(s: PyramidState): string[] {
  const m = pyramidModel(s);
  const n = m.levels.length;
  const last = m.levels[n - 1]!;
  const stopText = m.stopped ? `回数は ${s.iterations} ですが、次の段は高さが 2 より小さくなるので、${n} 段で止めます。` : `回数 ${s.iterations} なので ${n} 段です。`;
  return [
    `縮める回数は ${s.iterations} です。元の絵は ${sizeText(SourceSize)} で、1段目は半分の ${sizeText(m.levels[0]!)} へ縮めます。このとき、しきい値より明るい所だけを残します。`,
    `${n === 1 ? '縮めるのは1段目だけです。' : `そこから半分ずつ縮め、一番小さい段は ${sizeText(last)} です。`}${stopText}`,
    n === 1
      ? '段が1つしかないので、広げる手順はありません。1段目がそのまま、にじみの画像です。'
      : `今度は小さい段から、1つ大きい段へ広げます。描き先には縮めたときの絵が残っているので、足し算で重ねます（${n - 1} 回）。`,
    `最後に、${sizeText(m.levels[0]!)} の段を元の絵の大きさへ広げながら、強さを掛けて元の絵に足します。`,
  ];
}

function renderPyramid(stage: HTMLElement, step: number, width: number, s: PyramidState, description: string) {
  const w = Math.min(width, 520);
  const m = pyramidModel(s);
  const n = m.levels.length;
  // 元の絵の幅を W とすると、段は W/2, W/4 … なので、全部並べても 2W より短くなります。
  const sourceW = (w - 60) / 2.05;
  const sourceH = (sourceW * SourceSize[1]) / SourceSize[0];
  const top = 34;
  const h = Math.round(top + sourceH + 74);
  const svg = canvas(stage, w, h, description);
  const base = top + sourceH;
  let x = 12;
  const boxes: { x: number; w: number; h: number }[] = [];
  const sourceTone: Tone = step === 3 ? 'success' : 'neutral';
  rect(svg, x, top, sourceW, sourceH, mix(sourceTone, 14), palette[sourceTone], { 'stroke-width': 1.6 });
  label(svg, x + sourceW / 2, top + sourceH / 2, step === 3 ? '元の絵 ＋ にじみ' : '元の絵', { size: 12, align: 'middle', tone: sourceTone });
  x += sourceW + 6;
  m.levels.forEach(([lw], index) => {
    const bw = Math.max(2, (sourceW * lw) / SourceSize[0]);
    const bh = Math.max(2, (sourceH * lw) / SourceSize[0]);
    boxes.push({ x, w: bw, h: bh });
    const tone: Tone = step === 0 ? (index === 0 ? 'accent' : 'neutral')
      : step === 1 ? 'accent' : step === 2 ? (index < n - 1 ? 'value' : 'accent') : (index === 0 ? 'success' : 'value');
    const shown = step >= 1 || index === 0;
    rect(svg, x, base - bh, bw, bh, shown ? mix(tone, 22) : 'none', palette[shown ? tone : 'neutral'],
      { 'stroke-width': 1.2, ...(shown ? {} : { 'stroke-dasharray': '3 3' }) });
    x += bw + 4;
  });
  // 縮める向き（右へ）と広げる向き（左へ）の矢印です。
  const arrowY = base + 16;
  if (step === 0) arrow(svg, 12 + sourceW * 0.7, arrowY, boxes[0]!.x + boxes[0]!.w / 2, arrowY, 'accent');
  if (step === 1 && n > 1) arrow(svg, boxes[0]!.x, arrowY, boxes[n - 1]!.x + boxes[n - 1]!.w, arrowY, 'accent');
  if (step === 2 && n > 1) arrow(svg, boxes[n - 1]!.x + boxes[n - 1]!.w, arrowY, boxes[0]!.x, arrowY, 'value');
  if (step === 3) arrow(svg, boxes[0]!.x + boxes[0]!.w / 2, arrowY, 12 + sourceW * 0.7, arrowY, 'success');
  const caption = step === 0 ? '縮める（明るい所だけ）' : step === 1 ? '縮める' : step === 2 ? (n > 1 ? '広げて足す' : '広げる段なし') : '元の絵に足す';
  label(svg, w / 2, arrowY + 20, caption, { size: 12, align: 'middle', tone: step === 2 ? 'value' : step === 3 ? 'success' : 'accent' });
  label(svg, w / 2, 16, `${n} 段・一番小さい段 ${sizeText(m.levels[n - 1]!)}`, { size: 13, align: 'middle', bold: true, tone: 'accent' });
}

// ---- box-filter ----------------------------------------------------------------------------------------
// 斜め4か所を、間を混ぜて読む（Bilinear）ときの、まわりの画素の重みです。読む画像の画素の真ん中で考えます（原文の図と同じ）。
// 縮めるとき（delta 1）は、4か所がそれぞれ 2 × 2 画素のまん中に来るので、4 × 4 画素の平均です。
// 広げるとき（delta 0.5）は、4か所が真ん中の画素の角に来るので、3 × 3 画素に 1・2・1 の重みが付きます。

interface BoxState { mode: number }
const boxModes = ['縮める', '広げる'];

function boxWeights(mode: number) {
  const size = mode === 0 ? 4 : 3;
  const weights = Array.from({ length: size }, () => Array.from({ length: size }, () => 0));
  if (mode === 0) {
    for (const row of weights) row.fill(1);
  } else {
    const pattern = [[1, 2, 1], [2, 4, 2], [1, 2, 1]];
    pattern.forEach((row, y) => row.forEach((value, x) => { weights[y]![x] = value; }));
  }
  return { size, weights };
}

function boxNotes(s: BoxState): string[] {
  const delta = s.mode === 0 ? 1 : 0.5;
  return [
    `${boxModes[s.mode]}ときは、読む画像の1画素の ${s.mode === 0 ? '1' : '0.5'} 倍だけ、斜め4方向にずらした所を読みます（delta ${delta}）。`,
    s.mode === 0
      ? '4か所は、それぞれ 2 × 2 画素のまん中です。間を混ぜて読むので、1か所で4画素の平均になります。'
      : '4か所は、真ん中の画素の4つの角です。1か所で、角を囲む4画素の平均になります。',
    s.mode === 0
      ? '4か所を平均すると、4 × 4 ＝ 16 画素を同じ重み（16分の1ずつ）で平均したことになります。'
      : '真ん中の画素は4か所すべてに、上下左右は2か所に、斜めは1か所に入ります。重みは 1・2・1 で、合計 16 です。',
  ];
}

function renderBox(stage: HTMLElement, step: number, width: number, s: BoxState, description: string) {
  const w = Math.min(width, 420);
  const { size, weights } = boxWeights(s.mode);
  const cell = Math.min(52, (w - 40) / 4);
  const gridW = cell * size;
  const top = 36;
  const h = Math.round(top + cell * 4 + 40);
  const svg = canvas(stage, w, h, description);
  const left = (w - gridW) / 2;
  const gridTop = top + (cell * 4 - gridW) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const weight = weights[y]![x]!;
      const fill = step >= 2 ? mix('value', 8 + weight * (s.mode === 0 ? 10 : 14)) : mix('neutral', 8);
      rect(svg, left + x * cell, gridTop + y * cell, cell, cell, fill, palette.neutral, { 'stroke-width': 1 });
      if (step >= 2) label(svg, left + (x + 0.5) * cell, gridTop + (y + 0.5) * cell, `${weight}`, { size: 13, align: 'middle', bold: true, tone: 'value' });
    }
  }
  // 描いている画素の真ん中（読む位置の基準）です。
  const cx = left + gridW / 2;
  const cy = gridTop + gridW / 2;
  circle(svg, cx, cy, 4, palette.accent);
  if (step >= 1) {
    const d = s.mode === 0 ? cell : cell / 2;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as Point[]) {
      line(svg, cx, cy, cx + dx * d, cy + dy * d, 'accent', 1.2, '3 3');
      circle(svg, cx + dx * d, cy + dy * d, 5, palette.warning, surface, 1.5);
    }
  }
  const total = weights.flat().reduce((a, b) => a + b, 0);
  label(svg, w / 2, 18, `${boxModes[s.mode]}・${size} × ${size} 画素`, { size: 13, align: 'middle', bold: true, tone: 'accent' });
  label(svg, w / 2, h - 14, step >= 2 ? `重みの合計 ${total}（16 で割る）` : '赤い点を読む', { size: 12, align: 'middle', tone: step >= 2 ? 'value' : 'warning' });
}

// ---- bloom-threshold ----------------------------------------------------------------------------------
// 明るさ b（R・G・B の一番大きい値）のうち、にじみに回す明るさです。
// かたい切り方は max(0, b − t)。やわらかさ s のときは knee k ＝ t × s とし、(b − t + k) を 0〜2k に止めて 2乗し 4k で割った値と比べ、大きいほうを使います。

interface ThresholdState { threshold: number; soft: number; brightness: number }

function kept(b: number, t: number, soft: number) {
  const knee = t * soft;
  let curve = clamp(b - t + knee, 0, 2 * knee);
  curve = (curve * curve) * (0.25 / (knee + 0.00001));
  return Math.max(curve, b - t, 0);
}

function thresholdNotes(s: ThresholdState): string[] {
  const knee = s.threshold * s.soft;
  const value = kept(s.brightness, s.threshold, s.soft);
  const ratio = s.brightness > 0 ? value / s.brightness : 0;
  const hard = Math.max(0, s.brightness - s.threshold);
  return [
    `しきい値 ${fixed(s.threshold, 1)}・やわらかさ ${fixed(s.soft, 2)}・明るさ ${fixed(s.brightness, 1)} です。かたい切り方では、明るさ b から、しきい値を引いた分だけを残します（負なら 0）。${fixed(s.threshold, 1)} 以下は、1つもにじみません。`,
    knee > 0
      ? `やわらかさ ${fixed(s.soft, 2)} では、knee ＝ ${fixed(s.threshold, 1)} × ${fixed(s.soft, 2)} ＝ ${fixed(knee, 2)} です。${fixed(s.threshold - knee, 2)} から ${fixed(s.threshold + knee, 2)} の間は、2乗の曲線で少しずつ残し始めます。`
      : `knee ＝ しきい値 × やわらかさ ＝ ${fixed(knee, 2)} なので、曲線の部分はなく、かたい切り方と同じです。`,
    `明るさ ${fixed(s.brightness, 1)} なら、${fixed(value, 3)} を残します（かたい切り方なら ${fixed(hard, 3)}）。色には、残す割合 ${s.brightness > 0 ? fixed(ratio, 3) : '0（明るさ 0 は残さない）'} を掛けます。`,
  ];
}

function renderThreshold(stage: HTMLElement, step: number, width: number, s: ThresholdState, description: string) {
  const w = Math.min(width, 480);
  const h = 290;
  const svg = canvas(stage, w, h, description);
  const maxB = 3;
  const f = plotFrame(40, 46, w - 16, h - 62, 0, maxB, 0, maxB);
  line(svg, f.left, f.bottom, f.right, f.bottom, 'neutral', 1.4);
  line(svg, f.left, f.top, f.left, f.bottom, 'neutral', 1.4);
  for (const tick of [0, 1, 2, 3]) {
    label(svg, f.x(tick), f.bottom + 14, `${tick}`, { size: 12, align: 'middle' });
    if (tick > 0) label(svg, f.left - 6, f.y(tick), `${tick}`, { size: 12, align: 'end' });
  }
  label(svg, f.right, f.bottom + 30, '明るさ b', { size: 12, align: 'end' });
  label(svg, f.left + 4, f.top - 26, '残す明るさ', { size: 12 });
  // 何も切らないとき（b そのもの）の線です。
  polyline(svg, [[f.x(0), f.y(0)], [f.x(maxB), f.y(maxB)]], 'neutral', 1, '3 4');
  const samples = Array.from({ length: 121 }, (_, i) => (maxB * i) / 120);
  polyline(svg, samples.map((b) => [f.x(b), f.y(Math.max(0, b - s.threshold))] as Point), 'reference', step >= 1 ? 1.4 : 2.4, step >= 1 ? '5 4' : '');
  if (step >= 1) polyline(svg, samples.map((b) => [f.x(b), f.y(kept(b, s.threshold, s.soft))] as Point), 'value', 2.6);
  line(svg, f.x(s.threshold), f.bottom, f.x(s.threshold), f.top, 'warning', 1, '2 3');
  label(svg, clamp(f.x(s.threshold), f.left + 24, f.right - 24), f.top - 8, `t ${fixed(s.threshold, 1)}`, { size: 12, align: 'middle', tone: 'warning' });
  if (step >= 2) {
    const value = kept(s.brightness, s.threshold, s.soft);
    const px = f.x(s.brightness);
    const py = f.y(value);
    line(svg, px, f.bottom, px, py, 'accent', 1.2, '3 3');
    circle(svg, px, py, 5, palette.accent, surface, 1.5);
    const right = px > (f.left + f.right) / 2;
    label(svg, px + (right ? -8 : 8), py - 12, fixed(value, 3), { size: 12, align: right ? 'end' : 'start', tone: 'accent', bold: true });
  }
  label(svg, w / 2, h - 8, step === 0 ? 'かたい切り方 max(0, b − t)' : `knee ${fixed(s.threshold * s.soft, 2)}`, { size: 12, align: 'middle', tone: step === 0 ? 'reference' : 'value' });
}

// ---- coc-curve -------------------------------------------------------------------------------------------
// CoC ＝ clamp((深度 − ピントの距離) ÷ 範囲, −1, 1) × ボケの大きさ。正はピントより奥、負は手前です。

interface CocState { focus: number; range: number; radius: number; depth: number }

const cocOf = (depth: number, s: CocState) => clamp((depth - s.focus) / s.range, -1, 1) * s.radius;

function cocNotes(s: CocState): string[] {
  const raw = (s.depth - s.focus) / s.range;
  const clamped = clamp(raw, -1, 1);
  const coc = clamped * s.radius;
  const side = coc > 0 ? 'ピントより奥なので正' : coc < 0 ? 'ピントより手前なので負' : 'ピントの距離ちょうどなので 0';
  return [
    `ピントの距離 ${fixed(s.focus, 0)}・範囲 ${fixed(s.range, 1)}・ボケの大きさ ${fixed(s.radius, 0)} です。深度 ${fixed(s.depth, 1)} の画素では、(${fixed(s.depth, 1)} − ${fixed(s.focus, 0)}) ÷ ${fixed(s.range, 1)} ＝ ${fixed(raw, 2)} で、${side}です。`,
    `−1〜1 に止めると ${fixed(clamped, 2)} です。ピントの距離から範囲 ${fixed(s.range, 1)} 以上離れると、どれだけ離れても同じ大きさになります（${fixed(Math.max(0, s.focus - s.range), 1)} より手前と ${fixed(s.focus + s.range, 1)} より奥）。`,
    `ボケの大きさ ${fixed(s.radius, 0)} を掛けて、CoC は ${fixed(coc, 2)} です。半分の大きさの画像で、半径 ${fixed(Math.abs(coc), 2)} 画素までぼかします。`,
  ];
}

function renderCoc(stage: HTMLElement, step: number, width: number, s: CocState, description: string) {
  const w = Math.min(width, 480);
  const h = 290;
  const svg = canvas(stage, w, h, description);
  const maxDepth = 25;
  const yMax = step >= 2 ? 10 : 2;
  const f = plotFrame(40, 40, w - 16, h - 62, 0, maxDepth, -yMax, yMax);
  const zero = f.y(0);
  line(svg, f.left, zero, f.right, zero, 'neutral', 1.4);
  line(svg, f.left, f.top, f.left, f.bottom, 'neutral', 1.4);
  for (const tick of [0, 10, 20]) label(svg, f.x(tick), f.bottom + 14, `${tick}`, { size: 12, align: 'middle' });
  label(svg, f.right, f.bottom + 14, '深度', { size: 12, align: 'end' });
  const tickValue = step >= 2 ? 10 : 1;
  label(svg, f.left - 6, f.y(tickValue), `${tickValue}`, { size: 12, align: 'end' });
  label(svg, f.left - 6, f.y(-tickValue), `−${tickValue}`, { size: 12, align: 'end' });
  label(svg, f.left + 4, f.top - 20, step >= 2 ? 'CoC（画素）' : '÷ 範囲', { size: 12 });
  if (step < 2) {
    for (const v of [-1, 1]) line(svg, f.left, f.y(v), f.right, f.y(v), 'warning', 1, '2 4');
  }
  const samples = Array.from({ length: 201 }, (_, i) => (maxDepth * i) / 200);
  const value = (d: number) => {
    const raw = (d - s.focus) / s.range;
    if (step === 0) return clamp(raw, -yMax, yMax);
    return step === 1 ? clamp(raw, -1, 1) : cocOf(d, s);
  };
  polyline(svg, samples.map((d) => [f.x(d), f.y(value(d))] as Point), step === 0 ? 'reference' : 'value', 2.4);
  line(svg, f.x(s.focus), f.top + 6, f.x(s.focus), f.bottom + 20, 'success', 1, '3 3');
  label(svg, clamp(f.x(s.focus), f.left + 30, f.right - 30), f.bottom + 32, `ピント ${fixed(s.focus, 0)}`, { size: 12, align: 'middle', tone: 'success' });
  // 点の値は、説明の文と同じ値を書きます。段階 1 で枠（±2）を超えるときは、点を枠の端に置き、「枠の外」と書き添えます。
  const exact = step === 0 ? (s.depth - s.focus) / s.range : value(s.depth);
  const outside = Math.abs(exact) > yMax;
  const px = f.x(s.depth);
  const py = f.y(value(s.depth));
  circle(svg, px, py, 5, outside ? surface : palette.accent, palette.accent, 1.5);
  const right = px > (f.left + f.right) / 2;
  label(svg, px + (right ? -9 : 9), py < f.top + 20 ? py + 14 : py - 12, `${fixed(exact, 2)}${outside ? '（枠の外）' : ''}`, { size: 12, align: right ? 'end' : 'start', tone: 'accent', bold: true });
  label(svg, w / 2, h - 8, step === 0 ? '(深度 − ピント) ÷ 範囲' : step === 1 ? '−1〜1 に止める' : `× ボケの大きさ ${fixed(s.radius, 0)}`,
    { size: 12, align: 'middle', tone: 'value' });
}

// ---- bokeh-kernel ---------------------------------------------------------------------------------------
// 円盤の上の点の並びです。真ん中に1つ、内側の輪に n 個、外側の輪に 2n 個（小さい並び n ＝ 5、中くらい n ＝ 7）。
// 内側の輪の半径は (1 ＋ 1/n) ÷ (2 ＋ 1/n)、外側は 1 です。ボケの大きさを掛けて画素の長さにします。
// 点の CoC が c のとき、距離 r の点の重みは saturate((c − r ＋ 2) ÷ 2) です。

interface KernelState { size: number; radius: number; coc: number }
const kernelNames = ['小さい（16 点）', '中くらい（22 点）'];

function kernelPoints(size: number) {
  const perRing = size === 0 ? 5 : 7;
  const points: Point[] = [[0, 0]];
  for (let ring = 1; ring <= 2; ring++) {
    const bias = 1 / perRing;
    const radius = (ring + bias) / (2 + bias);
    const count = ring * perRing;
    for (let i = 0; i < count; i++) {
      const angle = (2 * Math.PI * i) / count;
      points.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
    }
  }
  return points;
}

const weigh = (coc: number, radius: number) => clamp((coc - radius + 2) / 2, 0, 1);

function kernelNotes(s: KernelState): string[] {
  const points = kernelPoints(s.size);
  const perRing = s.size === 0 ? 5 : 7;
  const inner = (1 + 1 / perRing) / (2 + 1 / perRing);
  const weights = points.map(([x, y]) => weigh(s.coc, Math.hypot(x, y) * s.radius));
  const full = weights.filter((v) => v >= 1).length;
  const partial = weights.filter((v) => v > 0 && v < 1).length;
  return [
    `${kernelNames[s.size]}の並び（ボケの大きさ ${fixed(s.radius, 0)}、点の CoC ${fixed(s.coc, 1)}）です。真ん中に1つ、半径 ${fixed(inner, 3)} の輪に ${perRing} 個、半径 1 の輪に ${perRing * 2} 個、合わせて ${points.length} 点です。`,
    `ボケの大きさ ${fixed(s.radius, 0)} を掛けると、内側の輪は ${fixed(inner * s.radius, 2)} 画素、外側の輪は ${fixed(s.radius, 0)} 画素離れた所を読みます（半分の大きさの画像の画素）。`,
    `読んだ点の CoC が ${fixed(s.coc, 1)} なら、その点のぼけは ${fixed(s.coc, 1)} 画素まで届きます。重み 1 で入る点は ${full} 個、少しだけ入る点は ${partial} 個、届かない点は ${points.length - full - partial} 個です。`,
  ];
}

function renderKernel(stage: HTMLElement, step: number, width: number, s: KernelState, description: string) {
  const w = Math.min(width, 420);
  // 一番大きい円（半径 R）の上に、見出しと円の長さの文字が重ならない余白を取ります。
  const R = Math.min(w - 40, 280) / 2;
  const cx = w / 2;
  const cy = 56 + R;
  const h = Math.round(cy + R + 16);
  const svg = canvas(stage, w, h, description);
  const maxRadius = 10;
  const unit = R / (step >= 1 ? maxRadius : 1);
  const points = kernelPoints(s.size);
  const scale = step >= 1 ? s.radius : 1;
  if (step >= 1) {
    circle(svg, cx, cy, s.radius * unit, 'none', palette.neutral);
    label(svg, cx, cy - s.radius * unit - 14, `${fixed(s.radius, 0)} 画素`, { size: 12, align: 'middle' });
  } else {
    circle(svg, cx, cy, unit, 'none', palette.neutral);
    label(svg, cx, cy - unit - 14, '半径 1', { size: 12, align: 'middle' });
  }
  if (step >= 2) {
    const reach = Math.max(0, s.coc) * unit;
    circle(svg, cx, cy, reach, mix('value', 10), palette.value, 1.4);
  }
  for (const [x, y] of points) {
    const r = Math.hypot(x, y) * scale;
    const weight = step >= 2 ? weigh(s.coc, r) : 1;
    const tone: Tone = step >= 2 ? (weight >= 1 ? 'value' : weight > 0 ? 'accent' : 'warning') : 'accent';
    circle(svg, cx + x * scale * unit, cy - y * scale * unit, 4.5, step >= 2 && weight <= 0 ? surface : palette[tone], palette[tone], 1.4);
  }
  label(svg, w / 2, 14, `${kernelNames[s.size]}・ボケ ${fixed(s.radius, 0)}${step >= 2 ? `・CoC ${fixed(s.coc, 1)}` : ''}`, { size: 13, align: 'middle', bold: true, tone: 'accent' });
}

// ---- dof-combine ---------------------------------------------------------------------------------------
// 元の絵と、ぼかした絵（半分の大きさ）を混ぜる割合です。
// x ＝ smoothstep(0.1, 1, |CoC|)（元の大きさの CoC）、y ＝ ぼかした絵の α（手前のぼけの重み）。割合 ＝ x ＋ y − x × y。

interface CombineState { coc: number; front: number }

function combineModel(s: CombineState) {
  const x = smoothstep(0.1, 1, Math.abs(s.coc));
  const y = s.front;
  return { x, y, t: x + y - x * y };
}

function combineNotes(s: CombineState): string[] {
  const m = combineModel(s);
  return [
    `この画素の CoC は ${fixed(s.coc, 2)}、手前のぼけは ${fixed(s.front, 2)} です。CoC の絶対値を smoothstep(0.1, 1, ·) に通すと ${fixed(m.x, 3)} です。0.1 より小さければ 0（元の絵のまま）、1 以上なら 1（ぼかした絵）です。`,
    `ぼかした絵の α には、手前のぼけがどれだけ重なったか ${fixed(m.y, 2)} が入っています。ピントの合った所にも、手前の物のぼけは広がってきます。`,
    `2つを合わせた割合は ${fixed(m.x, 3)} ＋ ${fixed(m.y, 2)} − ${fixed(m.x, 3)} × ${fixed(m.y, 2)} ＝ ${fixed(m.t, 3)} です。元の絵を ${fixed(1 - m.t, 3)}、ぼかした絵を ${fixed(m.t, 3)} の割合で混ぜます。`,
  ];
}

function renderCombine(stage: HTMLElement, step: number, width: number, s: CombineState, description: string) {
  const w = Math.min(width, 460);
  const h = 230;
  const svg = canvas(stage, w, h, description);
  const m = combineModel(s);
  const left = 24;
  const right = w - 24;
  const barW = right - left;
  const rows: { name: string; value: number; tone: Tone; shown: boolean }[] = [
    { name: 'CoC から', value: m.x, tone: 'reference', shown: true },
    { name: '手前のぼけ', value: m.y, tone: 'heap', shown: step >= 1 },
    { name: '混ぜる割合', value: m.t, tone: 'value', shown: step >= 2 },
  ];
  rows.forEach((row, index) => {
    const y = 40 + index * 52;
    label(svg, left, y - 10, row.name, { size: 12, tone: row.shown ? row.tone : 'neutral' });
    rect(svg, left, y, barW, 16, mix('neutral', 8), palette.neutral, { rx: 4 });
    if (row.shown) {
      rect(svg, left, y, barW * row.value, 16, mix(row.tone, 55), 'none', { rx: 4 });
      label(svg, right, y - 10, fixed(row.value, 3), { size: 12, align: 'end', tone: row.tone, bold: true });
    }
  });
  // 混ぜた結果の色の帯です。左が元の絵（くっきり）、右がぼかした絵の色の見本です。
  const y = 40 + 3 * 52 - 6;
  const t = step >= 2 ? m.t : step === 1 ? m.y : m.x;
  rect(svg, left, y, barW, 18, mix('accent', 12 + 60 * t), palette.accent, { rx: 4 });
  label(svg, left, y + 32, '元の絵', { size: 12 });
  label(svg, right, y + 32, 'ぼかした絵', { size: 12, align: 'end' });
  const mx = left + barW * t;
  line(svg, mx, y - 4, mx, y + 22, 'accent', 2.4);
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Advanced Rendering の Bloom と Depth of Field',
  summary: 'Bloom で画像を半分ずつ縮めて広げる段の大きさ、斜め4か所を読む箱形のぼかしの重み、しきい値とやわらかいしきい値の曲線、Depth of Field の深度から CoC を決める式、円盤の上の点の並びと重み、元の絵とぼかした絵を混ぜる割合を、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'bloom-pyramid';
    const pyramidState: PyramidState = { iterations: 4 };
    const boxState: BoxState = { mode: 0 };
    const thresholdState: ThresholdState = { threshold: 1, soft: 0.5, brightness: 1.2 };
    const cocState: CocState = { focus: 6, range: 3, radius: 4, depth: 8 };
    const kernelState: KernelState = { size: 1, radius: 4, coc: 3 };
    const combineState: CombineState = { coc: 0.5, front: 0.2 };
    const notes = (): string[] => {
      switch (kind) {
        case 'bloom-pyramid': return pyramidNotes(pyramidState);
        case 'box-filter': return boxNotes(boxState);
        case 'bloom-threshold': return thresholdNotes(thresholdState);
        case 'coc-curve': return cocNotes(cocState);
        case 'bokeh-kernel': return kernelNotes(kernelState);
        case 'dof-combine': return combineNotes(combineState);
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
        if (kind === 'bloom-pyramid') {
          slider(controls, '縮める回数', 1, 12, 1, pyramidState.iterations, (v) => `${v}`, bind((v) => { pyramidState.iterations = v; }));
        } else if (kind === 'box-filter') {
          slider(controls, '向き', 0, 1, 1, boxState.mode, (v) => boxModes[v]!, bind((v) => { boxState.mode = v; }));
        } else if (kind === 'bloom-threshold') {
          slider(controls, 'しきい値', 0, 2, 0.1, thresholdState.threshold, (v) => fixed(v, 1), bind((v) => { thresholdState.threshold = snap(v); }));
          slider(controls, 'やわらかさ', 0, 1, 0.25, thresholdState.soft, (v) => fixed(v), bind((v) => { thresholdState.soft = snap(v); }));
          slider(controls, '明るさ b', 0, 3, 0.1, thresholdState.brightness, (v) => fixed(v, 1), bind((v) => { thresholdState.brightness = snap(v); }));
        } else if (kind === 'coc-curve') {
          slider(controls, 'ピントの距離', 1, 20, 1, cocState.focus, (v) => `${v}`, bind((v) => { cocState.focus = v; }));
          slider(controls, '範囲', 0.5, 6, 0.5, cocState.range, (v) => fixed(v, 1), bind((v) => { cocState.range = snap(v); }));
          slider(controls, 'ボケの大きさ', 1, 10, 1, cocState.radius, (v) => `${v}`, bind((v) => { cocState.radius = v; }));
          slider(controls, '深度', 0.5, 25, 0.5, cocState.depth, (v) => fixed(v, 1), bind((v) => { cocState.depth = snap(v); }));
        } else if (kind === 'bokeh-kernel') {
          slider(controls, '並び', 0, 1, 1, kernelState.size, (v) => kernelNames[v]!, bind((v) => { kernelState.size = v; }));
          slider(controls, 'ボケの大きさ', 1, 10, 1, kernelState.radius, (v) => `${v}`, bind((v) => { kernelState.radius = v; }));
          slider(controls, '点の CoC', 0, 10, 0.5, kernelState.coc, (v) => fixed(v, 1), bind((v) => { kernelState.coc = snap(v); }));
        } else {
          slider(controls, 'CoC', -4, 4, 0.1, combineState.coc, (v) => fixed(v, 1), bind((v) => { combineState.coc = snap(v); }));
          slider(controls, '手前のぼけ', 0, 1, 0.1, combineState.front, (v) => fixed(v, 1), bind((v) => { combineState.front = snap(v); }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'bloom-pyramid') renderPyramid(stage, step, width, pyramidState, description);
        else if (kind === 'box-filter') renderBox(stage, step, width, boxState, description);
        else if (kind === 'bloom-threshold') renderThreshold(stage, step, width, thresholdState, description);
        else if (kind === 'coc-curve') renderCoc(stage, step, width, cocState, description);
        else if (kind === 'bokeh-kernel') renderKernel(stage, step, width, kernelState, description);
        else renderCombine(stage, step, width, combineState, description);
      },
    });
  },
} satisfies VizModule;
