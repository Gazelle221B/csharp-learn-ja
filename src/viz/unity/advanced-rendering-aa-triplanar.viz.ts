import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

const kinds = [
  'fxaa-contrast', 'fxaa-subpixel', 'fxaa-edge-search',
  'triplanar-weights', 'triplanar-blend-curve', 'triplanar-mirror',
] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'fxaa-contrast': '差が小さい画素を飛ばす',
  'fxaa-subpixel': 'まわりの平均から混ぜる量を決める',
  'fxaa-edge-search': '縁に沿って端を探す',
  'triplanar-weights': '面の向きから3つの重みを決める',
  'triplanar-blend-curve': '混ざる所の幅を変える',
  'triplanar-mirror': '裏返った模様を直す',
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

// 明るさの値を、そのままの灰色で塗ったマスです。文字は、地の明るさに合わせて黒か白にします。
function grayCell(svg: SVGSVGElement, x: number, y: number, size: number, value: number, text: string, outline: Tone | '' = '') {
  const level = Math.round(clamp(value, 0, 1) * 100);
  rect(svg, x, y, size, size, `color-mix(in srgb, #ffffff ${level}%, #111111)`, outline ? palette[outline] : '#8a8f99',
    { 'stroke-width': outline ? 3 : 1 });
  if (text) {
    const node = svgEl(svg, 'text', {
      x: x + size / 2, y: y + size / 2, fill: value > 0.55 ? '#111111' : '#ffffff', 'font-size': 12,
      'text-anchor': 'middle', 'dominant-baseline': 'central',
    });
    node.textContent = text;
  }
}

const fixed = (value: number, digits = 2) => {
  const text = value.toFixed(digits);
  return /^-0(\.0+)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
};
const mix = (a: Tone, percent: number) => `color-mix(in srgb, ${palette[a]} ${Math.round(percent)}%, ${surface})`;
const snap = (value: number) => Math.round(value * 1000000) / 1000000;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const degrees = (radians: number) => (radians * 180) / Math.PI;
const radians = (deg: number) => (deg * Math.PI) / 180;

interface Slider { input: HTMLInputElement; output: HTMLOutputElement; format: (value: number) => string }

function slider(controls: HTMLElement, name: string, min: number, max: number, step: number,
  initial: number, format: (value: number) => string, change: (value: number) => void): Slider {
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
  return { input, output, format };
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

// ---- fxaa-contrast ---------------------------------------------------------------------------------------
// 真ん中と上下左右の5つの明るさのうち、一番明るい値と一番暗い値の差（contrast）を求め、
// max(Contrast Threshold, Relative Threshold × 一番明るい値) より小さければ、その画素は処理しません。
// 図では、上・右・下を真ん中と同じ明るさにして、左だけを変えます。

const contrastThresholds = [0.0312, 0.0625, 0.0833];
const relativeThresholds = [0.063, 0.125, 0.166, 0.25, 0.333];

interface ContrastState { center: number; left: number; contrastIndex: number; relativeIndex: number }

function contrastModel(s: ContrastState) {
  const values = [s.center, s.center, s.center, s.left, s.center];
  const highest = Math.max(...values);
  const lowest = Math.min(...values);
  const contrast = snap(highest - lowest);
  const fixedThreshold = contrastThresholds[s.contrastIndex]!;
  const relative = relativeThresholds[s.relativeIndex]!;
  const scaled = snap(relative * highest);
  const threshold = Math.max(fixedThreshold, scaled);
  return { highest, lowest, contrast, fixedThreshold, relative, scaled, threshold, skip: contrast < threshold };
}

function contrastNotes(s: ContrastState): string[] {
  const m = contrastModel(s);
  return [
    `真ん中は ${fixed(s.center)}、上・右・下も ${fixed(s.center)}、左は ${fixed(s.left)} です。5つのうち一番明るいのは ${fixed(m.highest)}、一番暗いのは ${fixed(m.lowest)} で、差は ${fixed(m.contrast, 4)} です。これを、Contrast Threshold ${fixed(m.fixedThreshold, 4)} と Relative Threshold ${fixed(m.relative, 3)} から決めるしきい値と比べます。`,
    `しきい値は、決まった値 Contrast Threshold ${fixed(m.fixedThreshold, 4)} と、一番明るい値 ${fixed(m.highest)} × Relative Threshold ${fixed(m.relative, 3)} ＝ ${fixed(m.scaled, 4)} の、大きいほうの ${fixed(m.threshold, 4)} です。`,
    m.skip
      ? `差 ${fixed(m.contrast, 4)} はしきい値 ${fixed(m.threshold, 4)} より小さいので、この画素は飛ばして、元の色のまま返します。`
      : `差 ${fixed(m.contrast, 4)} はしきい値 ${fixed(m.threshold, 4)} 以上なので、この画素は処理します（混ぜる量を求めます）。`,
  ];
}

function renderContrast(stage: HTMLElement, step: number, width: number, s: ContrastState, description: string) {
  const w = Math.min(width, 460);
  const cell = Math.min(40, (w - 40) / 7);
  const top = 40;
  const h = Math.round(top + cell * 3 + 46);
  const svg = canvas(stage, w, h, description);
  const m = contrastModel(s);
  const left = 12;
  // 上・右・下・左・真ん中のマスです。
  const cells: [number, number, number][] = [[1, 0, s.center], [2, 1, s.center], [1, 2, s.center], [0, 1, s.left], [1, 1, s.center]];
  for (const [cx, cy, value] of cells) {
    const outline: Tone | '' = value === m.highest && value === m.lowest ? '' : value === m.highest ? 'warning' : value === m.lowest ? 'reference' : '';
    grayCell(svg, left + cx * cell, top + cy * cell, cell, value, fixed(value), outline);
  }
  // 右側に、差としきい値の棒を並べます。
  const barLeft = left + cell * 3 + 18;
  const barRight = w - 12;
  const scale = Math.max(0.1, m.contrast, m.threshold) * 1.1;
  const bar = (y: number, name: string, value: number, tone: Tone) => {
    label(svg, barLeft, y - 10, `${name} ${fixed(value, 4)}`, { size: 12, tone });
    rect(svg, barLeft, y, barRight - barLeft, 12, mix('neutral', 8), palette.neutral, { rx: 3 });
    rect(svg, barLeft, y, ((barRight - barLeft) * value) / scale, 12, mix(tone, 60), 'none', { rx: 3 });
  };
  bar(top + 14, '差', m.contrast, 'accent');
  if (step >= 1) bar(top + 14 + 46, 'しきい値', m.threshold, 'warning');
  label(svg, w / 2, 16, step === 0 ? '一番明るい値 − 一番暗い値' : step === 1 ? 'しきい値は2つの大きいほう' : (m.skip ? '飛ばす（元の色のまま）' : '処理する'),
    { size: 13, align: 'middle', bold: true, tone: step === 2 ? (m.skip ? 'neutral' : 'success') : 'accent' });
  label(svg, left, h - 14, '赤枠：一番明るい　青枠：一番暗い', { size: 12 });
}

// ---- fxaa-subpixel ---------------------------------------------------------------------------------------
// 3 × 3 の明るさから、上下左右は重み 2、斜めは重み 1 の平均を求めます。平均と真ん中の差を contrast で割り、
// smoothstep(0, 1, ·) に通して2乗し、Subpixel Blending を掛けると、混ぜる量です。

const subpixelPatterns = ['横の縁', '細い線', '1つだけの点'];
const patternValues: number[][][] = [
  [[1, 1, 1], [0, 0, 0], [0, 0, 0]],
  [[0, 1, 0], [0, 1, 0], [0, 1, 0]],
  [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
];

interface SubpixelState { pattern: number; subpixel: number }

function subpixelModel(s: SubpixelState) {
  const g = patternValues[s.pattern]!;
  const at = (x: number, y: number) => g[y]![x]!;
  const mid = at(1, 1);
  const n = at(1, 0), e = at(2, 1), so = at(1, 2), w = at(0, 1);
  const ne = at(2, 0), nw = at(0, 0), se = at(2, 2), sw = at(0, 2);
  const highest = Math.max(mid, n, e, so, w);
  const lowest = Math.min(mid, n, e, so, w);
  const contrast = highest - lowest;
  const average = (2 * (n + e + so + w) + ne + nw + se + sw) / 12;
  const difference = Math.abs(average - mid);
  const ratio = clamp(difference / contrast, 0, 1);
  const smooth = smoothstep(0, 1, ratio);
  const blend = smooth * smooth * s.subpixel;
  // 縁の向きと、向こう側の画素です（シェーダーの DetermineEdge と同じ比べ方）。
  const horizontal = Math.abs(n + so - 2 * mid) * 2 + Math.abs(ne + se - 2 * e) + Math.abs(nw + sw - 2 * w);
  const vertical = Math.abs(e + w - 2 * mid) * 2 + Math.abs(ne + nw - 2 * n) + Math.abs(se + sw - 2 * so);
  const isHorizontal = horizontal >= vertical;
  const p = isHorizontal ? n : e;
  const q = isHorizontal ? so : w;
  const useP = !(Math.abs(p - mid) < Math.abs(q - mid));
  const opposite = useP ? p : q;
  const side = isHorizontal ? (useP ? '上' : '下') : (useP ? '右' : '左');
  const result = mid + (opposite - mid) * blend;
  return { mid, average, difference, contrast, ratio, smooth, blend, opposite, side, result };
}

function subpixelNotes(s: SubpixelState): string[] {
  const m = subpixelModel(s);
  return [
    `「${subpixelPatterns[s.pattern]}」の模様です（白 1、黒 0）。上下左右は重み 2、斜めは重み 1 で足し、合計の 12 で割ると、まわりの平均は ${fixed(m.average, 3)} です（Subpixel Blending は ${fixed(s.subpixel)} です）。`,
    `平均と真ん中 ${fixed(m.mid, 0)} の差 ${fixed(m.difference, 3)} を、真ん中と上下左右の明るさの差 ${fixed(m.contrast, 0)} で割ると ${fixed(m.ratio, 3)} です。なめらかな曲線（smoothstep）に通すと ${fixed(m.smooth, 3)}、2乗すると ${fixed(m.smooth * m.smooth, 3)} です。`,
    `Subpixel Blending ${fixed(s.subpixel)} を掛けて、混ぜる量は ${fixed(m.blend, 3)} です。この模様は縁の両端まで同じ距離なので、端を探して求める量は 0 で、この量がそのまま使われます。${m.side}の画素（${fixed(m.opposite, 0)}）の方へ ${fixed(m.blend, 3)} 画素ずらして読むので、真ん中は ${fixed(m.mid, 0)} から ${fixed(m.result, 3)} になります。`,
  ];
}

function renderSubpixel(stage: HTMLElement, step: number, width: number, s: SubpixelState, description: string) {
  const w = Math.min(width, 460);
  const cell = Math.min(44, (w - 40) / 6.5);
  const top = 40;
  const h = Math.round(top + cell * 3 + 44);
  const svg = canvas(stage, w, h, description);
  const m = subpixelModel(s);
  const g = patternValues[s.pattern]!;
  const left = 12;
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      const value = x === 1 && y === 1 && step === 2 ? m.result : g[y]![x]!;
      const weight = x === 1 && y === 1 ? '' : (x === 1 || y === 1) ? '×2' : '×1';
      grayCell(svg, left + x * cell, top + y * cell, cell, value, step === 0 ? weight : fixed(value, x === 1 && y === 1 && step === 2 ? 2 : 0),
        x === 1 && y === 1 ? 'accent' : '');
    }
  }
  const textLeft = left + cell * 3 + 18;
  const rows: [string, string, Tone, boolean][] = [
    ['平均', fixed(m.average, 3), 'reference', true],
    ['差の割合', fixed(m.ratio, 3), 'reference', step >= 1],
    ['曲線と2乗', fixed(m.smooth * m.smooth, 3), 'reference', step >= 1],
    ['混ぜる量', fixed(m.blend, 3), 'value', step >= 2],
  ];
  rows.forEach(([name, value, tone, shown], index) => {
    const y = top + 8 + index * (cell * 3 - 8) / 3.4;
    label(svg, textLeft, y, `${name}：${shown ? value : '…'}`, { size: 12, tone: shown ? tone : 'neutral', bold: index === 3 && shown });
  });
  label(svg, w / 2, 16, step === 0 ? '重み 2 と 1 で平均する' : step === 1 ? '差を 0〜1 にそろえる' : `真ん中 ${fixed(m.mid, 0)} → ${fixed(m.result, 3)}`,
    { size: 13, align: 'middle', bold: true, tone: 'accent' });
  label(svg, left, h - 14, `模様：${subpixelPatterns[s.pattern]}`, { size: 12 });
}

// ---- fxaa-edge-search ------------------------------------------------------------------------------------
// 右上がりの階段の1段です。長さ L 画素の段では、縁は行 0（暗い）と行 1（明るい）の間にあり、
// 段の左（x < 0）では縁が1つ下に、段の右（x ≥ L）では1つ上にずれます。縁の上（行 0 と行 1 の間）を左右へ歩き、
// 縁の明るさが変わった所を端とします。歩く位置は画素の真ん中から 1、1.5、2 … ずつ進み、間を混ぜて読むので、
// 右は x ≥ L、左は x ≤ 0 に届いた所で端が見つかります。最後まで見つからなければ、GUESS 画素先と見積もります。

const qualityNames = ['標準', 'LOW_QUALITY'];
const qualitySteps = [[1, 1.5, 2, 2, 2, 2, 2, 2, 2, 4], [1, 1.5, 2, 4]];
const qualityGuess = [8, 12];
const sideNames = ['明るい側', '暗い側'];

interface EdgeState { run: number; position: number; side: number; quality: number }

function searchSide(start: number, run: number, quality: number, direction: 1 | -1) {
  const steps = qualitySteps[quality]!;
  const samples: number[] = [];
  let offset = 0;
  let found = false;
  for (const step of steps) {
    offset += step;
    const x = start + direction * offset;
    samples.push(x);
    if (direction > 0 ? x >= run : x <= 0) {
      found = true;
      break;
    }
  }
  if (!found) offset += qualityGuess[quality]!;
  return { samples, found, distance: offset };
}

function edgeBlend(run: number, position: number, side: number, quality: number) {
  const start = position + 0.5;
  const p = searchSide(start, run, quality, 1);
  const n = searchSide(start, run, quality, -1);
  const positiveNearer = p.distance <= n.distance;
  const shortest = positiveNearer ? p.distance : n.distance;
  const raw = 0.5 - shortest / (p.distance + n.distance);
  // 端の先で、縁の明るさが明るくなる（差が 0 以上）かどうかです。右の端の先は暗く、左の端の先は明るくなります。
  // 端が見つからないときは、最後に読んだ所の差が 0 なので、0 以上として扱います。
  const deltaUp = positiveNearer ? !p.found : true;
  const brightPixel = side === 0;
  const blend = deltaUp === brightPixel ? 0 : raw;
  return { p, n, positiveNearer, shortest, raw, deltaUp, blend, nearerFound: positiveNearer ? p.found : n.found };
}

// 段の画素の明るさです（白 1、黒 0）。row は 2・1・0・−1 です。
function stairValue(x: number, row: number, run: number) {
  const boundary = x < 0 ? -1 : x >= run ? 1 : 0;
  return row > boundary ? 1 : 0;
}

function edgeNotes(s: EdgeState): string[] {
  const m = edgeBlend(s.run, s.position, s.side, s.quality);
  const steps = qualitySteps[s.quality]!.join('、');
  const nearer = m.positiveNearer ? '右' : '左';
  const value = s.side === 0 ? 1 : 0;
  const result = value + ((1 - value) - value) * m.blend;
  const pText = m.p.found ? `${fixed(m.p.distance, 1)} 画素` : `見つからず、${fixed(m.p.distance, 1)} 画素と見積もり`;
  const nText = m.n.found ? `${fixed(m.n.distance, 1)} 画素` : `見つからず、${fixed(m.n.distance, 1)} 画素と見積もり`;
  return [
    `長さ ${s.run} 画素の段の、左から ${s.position + 1} 番目の${sideNames[s.side]}の画素です（品質 ${qualityNames[s.quality]}）。縁の上を ${steps} 画素ずつ左右へ進みます。右の端までは ${pText}、左の端までは ${nText}です。この図では、端を探して求める量だけを使います（実際の FXAA は、まわりの平均から求めた量と比べて大きいほうを使います）。`,
    `近いのは${nearer}の端（${fixed(m.shortest, 1)} 画素）です。端に近いほど大きくなる量は、0.5 − ${fixed(m.shortest, 1)} ÷ (${fixed(m.p.distance, 1)} ＋ ${fixed(m.n.distance, 1)}) ＝ ${fixed(m.raw, 3)} です。`,
    !m.nearerFound
      ? `両側とも端が見つからず、距離が同じなので、混ぜる量は 0 です。この画素は、端を探して混ぜることはしません。`
      : m.blend > 0
        ? `${nearer}の端の先では、縁の明るさが${m.deltaUp ? '明るく' : '暗く'}なります。この画素は${sideNames[s.side]}なので向きが逆で、縁がこちらへ寄ってくる所です。混ぜる量は ${fixed(m.blend, 3)} で、明るさは ${fixed(value, 0)} から ${fixed(result, 3)} になります。`
        : `${nearer}の端の先では、縁の明るさが${m.deltaUp ? '明るく' : '暗く'}なります。この画素は${sideNames[s.side]}なので向きが同じで、縁はこの画素から離れていきます。混ぜる量は 0 で、明るさは ${fixed(value, 0)} のままです。`,
  ];
}

function renderEdge(stage: HTMLElement, step: number, width: number, s: EdgeState, description: string) {
  const w = Math.min(width, 620);
  const first = -4;
  const last = s.run + 4;
  const columns = last - first;
  const cell = Math.min(24, (w - 24) / columns);
  const left = (w - cell * columns) / 2;
  const top = 44;
  const rows = [2, 1, 0, -1];
  const h = Math.round(top + cell * rows.length + 58);
  const svg = canvas(stage, w, h, description);
  const m = edgeBlend(s.run, s.position, s.side, s.quality);
  const xOf = (x: number) => left + (x - first) * cell;
  const yOf = (row: number) => top + (2 - row) * cell;
  for (let x = first; x < last; x++) {
    for (const row of rows) {
      let value = stairValue(x, row, s.run);
      // 最後の段階では、この段の行 1 と行 0 を、それぞれの画素で求めた混ぜる量で塗り直します。
      if (step === 2 && x >= 0 && x < s.run && (row === 0 || row === 1)) {
        const b = edgeBlend(s.run, x, row === 1 ? 0 : 1, s.quality).blend;
        value = value + ((1 - value) - value) * b;
      }
      const target = x === s.position && row === (s.side === 0 ? 1 : 0);
      grayCell(svg, xOf(x), yOf(row), cell, value, '', target ? 'accent' : '');
    }
  }
  // 縁の線（行 0 と行 1 の間）と、読む位置です。
  const edgeY = yOf(0);
  line(svg, xOf(first), edgeY, xOf(last), edgeY, 'warning', 1, '4 3');
  const start = s.position + 0.5;
  const markerY = top + cell * rows.length + 14;
  const drawSide = (result: ReturnType<typeof searchSide>, direction: 1 | -1, nearer: boolean) => {
    for (const x of result.samples) {
      const px = clamp(xOf(x), xOf(first), xOf(last));
      circle(svg, px, edgeY, 3.5, surface, palette.reference, 1.4);
    }
    const endX = start + direction * result.distance;
    const px = clamp(xOf(endX), xOf(first) + 2, xOf(last) - 2);
    const tone: Tone = step >= 1 && nearer ? 'success' : 'reference';
    arrow(svg, xOf(start), markerY, px, markerY, tone);
    if (!result.found) label(svg, px, markerY + 16, `${fixed(result.distance, 1)} 先と見積もり`, { size: 12, align: direction > 0 ? 'end' : 'start', tone });
  };
  if (step <= 1) {
    drawSide(m.p, 1, m.positiveNearer);
    drawSide(m.n, -1, !m.positiveNearer);
  }
  label(svg, w / 2, 16, step === 0 ? `右 ${fixed(m.p.distance, 1)}・左 ${fixed(m.n.distance, 1)} 画素`
    : step === 1 ? `0.5 − ${fixed(m.shortest, 1)} ÷ ${fixed(m.p.distance + m.n.distance, 1)} ＝ ${fixed(m.raw, 3)}`
      : `混ぜる量 ${fixed(m.blend, 3)}`,
  { size: 13, align: 'middle', bold: true, tone: step === 2 ? 'value' : 'accent' });
  label(svg, 12, h - 12, step === 2 ? '段の画素をすべて塗り直した様子' : '紫の枠：調べる画素　点線：縁', { size: 12 });
}

// ---- triplanar-weights -----------------------------------------------------------------------------------
// 面の向き n ＝ (sin θ cos φ, cos θ, sin θ sin φ)。θ は真上からの傾き、φ は X から Z への回り方です。
// 重み ＝ |n| から Blend Offset を引いて 0 で止め、Blend Exponent 乗し、合計で割ります（高さはまだ使いません）。

interface WeightState { tilt: number; turn: number; offset: number; exponent: number }
const axisNames = ['X', 'Y', 'Z'];
const axisTones: Tone[] = ['warning', 'success', 'reference'];

function weightModel(s: WeightState) {
  const t = radians(s.tilt);
  const f = radians(s.turn);
  const normal = [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)];
  const absolute = normal.map((v) => Math.abs(v));
  const offset = absolute.map((v) => Math.max(0, v - s.offset));
  const powered = offset.map((v) => v ** s.exponent);
  const sum = powered.reduce((a, b) => a + b, 0);
  const weights = powered.map((v) => v / sum);
  return { normal, absolute, offset, powered, sum, weights };
}

const triple = (values: number[], digits = 3) => values.map((v, i) => `${axisNames[i]} ${fixed(v, digits)}`).join('・');

function weightNotes(s: WeightState): string[] {
  const m = weightModel(s);
  return [
    `真上から ${s.tilt}° 傾け、X から Z へ ${s.turn}° 回した面の向きは (${m.normal.map((v) => fixed(v, 3)).join(', ')}) です。符号を取って大きさだけにすると、${triple(m.absolute)} です。ここから Blend Offset ${fixed(s.offset)} と Blend Exponent ${s.exponent} で重みを決めます。`,
    `Blend Offset ${fixed(s.offset)} を引き、0 より小さければ 0 にします：${triple(m.offset)}。小さい成分は 0 になり、その向きの模様は使いません。`,
    `Blend Exponent ${s.exponent} 乗すると、${triple(m.powered, 4)} です。大きい成分ほど、ほかより大きくなります。`,
    `合計 ${fixed(m.sum, 4)} で割ると、重みは ${triple(m.weights)} です。3つを足すと 1 です。`,
  ];
}

function renderWeights(stage: HTMLElement, step: number, width: number, s: WeightState, description: string) {
  const w = Math.min(width, 440);
  const h = 262;
  const svg = canvas(stage, w, h, description);
  const m = weightModel(s);
  const values = step === 0 ? m.absolute : step === 1 ? m.offset : step === 2 ? m.powered : m.weights;
  const f = plotFrame(44, 56, w - 16, h - 46, 0, 3, 0, 1);
  line(svg, f.left, f.bottom, f.right, f.bottom, 'neutral', 1.4);
  line(svg, f.left, f.top, f.left, f.bottom, 'neutral', 1.4);
  for (const tick of [0, 0.5, 1]) label(svg, f.left - 6, f.y(tick), fixed(tick, 1), { size: 12, align: 'end' });
  if (step === 1 && s.offset > 0) {
    line(svg, f.left, f.y(s.offset), f.right, f.y(s.offset), 'neutral', 1, '3 3');
  }
  const slot = (f.right - f.left) / 3;
  values.forEach((value, index) => {
    const x = f.left + slot * index + slot * 0.22;
    const bw = slot * 0.56;
    const tone = axisTones[index]!;
    rect(svg, x, f.y(clamp(value, 0, 1)), bw, f.bottom - f.y(clamp(value, 0, 1)), mix(tone, 55), palette[tone]);
    label(svg, x + bw / 2, f.bottom + 14, axisNames[index]!, { size: 12, align: 'middle', bold: true, tone });
    label(svg, x + bw / 2, f.y(clamp(value, 0, 1)) - 12, fixed(value, step === 2 ? 4 : 3), { size: 12, align: 'middle', tone });
  });
  const titlesByStep = ['|向き|', `− Offset ${fixed(s.offset)}（0 で止める）`, `${s.exponent} 乗`, '合計で割る（重み）'];
  label(svg, w / 2, 16, titlesByStep[step]!, { size: 13, align: 'middle', bold: true, tone: 'accent' });
}

// ---- triplanar-blend-curve -------------------------------------------------------------------------------
// 向きを X（0°）から Y（90°）へ回したときの、X と Y の重みです。混ざる所は、どちらの重みも 0.1 以上の角度です。

interface CurveState { offset: number; exponent: number }

function curveWeights(angle: number, offset: number, exponent: number) {
  const x = Math.max(0, Math.abs(Math.cos(radians(angle))) - offset) ** exponent;
  const y = Math.max(0, Math.abs(Math.sin(radians(angle))) - offset) ** exponent;
  return { x: x / (x + y), y: y / (x + y) };
}

function mixedRange(offset: number, exponent: number) {
  let from = -1;
  let to = -1;
  for (let i = 0; i <= 9000; i++) {
    const angle = i / 100;
    const weights = curveWeights(angle, offset, exponent);
    if (weights.x >= 0.1 && weights.y >= 0.1) {
      if (from < 0) from = angle;
      to = angle;
    }
  }
  return { from, to, width: from < 0 ? 0 : to - from };
}

const curveStages = (s: CurveState) => [
  { offset: 0, exponent: 1 },
  { offset: s.offset, exponent: 1 },
  { offset: s.offset, exponent: s.exponent },
];

function curveNotes(s: CurveState): string[] {
  const [a, b, c] = curveStages(s).map((stage) => mixedRange(stage.offset, stage.exponent));
  const zeroFrom = s.offset > 0 ? degrees(Math.asin(s.offset)) : 0;
  return [
    `向きを X（0°）から Y（90°）へ回します。大きさをそのまま合計で割ると（Offset 0・1 乗）、どちらの重みも 0.1 以上の「混ざる所」は ${fixed(a!.from, 1)}°〜${fixed(a!.to, 1)}° で、幅は ${fixed(a!.width, 1)}° です。ここから、Offset ${fixed(s.offset)} と ${s.exponent} 乗に変えていきます。`,
    s.offset > 0
      ? `Offset ${fixed(s.offset)} を引くと、成分が ${fixed(s.offset)} 以下の向きでは重みが 0 になります。Y の重みは ${fixed(zeroFrom, 1)}° まで、X の重みは ${fixed(90 - zeroFrom, 1)}° から 0 です。混ざる所は ${fixed(b!.width, 1)}° の幅です。`
      : `Offset が 0 なので、何も引きません。混ざる所は ${fixed(b!.width, 1)}° の幅のままです。`,
    `${s.exponent} 乗してから合計で割ると、大きいほうの重みがさらに大きくなります。混ざる所は ${fixed(c!.from, 1)}°〜${fixed(c!.to, 1)}° で、幅は ${fixed(c!.width, 1)}° です。`,
  ];
}

function renderCurve(stage: HTMLElement, step: number, width: number, s: CurveState, description: string) {
  const w = Math.min(width, 480);
  const h = 282;
  const svg = canvas(stage, w, h, description);
  const stageValues = curveStages(s)[step]!;
  const range = mixedRange(stageValues.offset, stageValues.exponent);
  const f = plotFrame(40, 58, w - 16, h - 56, 0, 90, 0, 1);
  if (range.width > 0) {
    rect(svg, f.x(range.from), f.top, f.x(range.to) - f.x(range.from), f.bottom - f.top, mix('accent', 12));
  }
  line(svg, f.left, f.bottom, f.right, f.bottom, 'neutral', 1.4);
  line(svg, f.left, f.top, f.left, f.bottom, 'neutral', 1.4);
  for (const tick of [0, 45, 90]) label(svg, f.x(tick), f.bottom + 14, `${tick}°`, { size: 12, align: 'middle' });
  for (const tick of [0, 1]) label(svg, f.left - 6, f.y(tick), `${tick}`, { size: 12, align: 'end' });
  line(svg, f.left, f.y(0.1), f.right, f.y(0.1), 'neutral', 1, '2 4');
  const samples = Array.from({ length: 181 }, (_, i) => i / 2);
  const points = samples.map((angle) => ({ angle, ...curveWeights(angle, stageValues.offset, stageValues.exponent) }));
  polyline(svg, points.map((p) => [f.x(p.angle), f.y(p.x)] as Point), 'warning', 2.4);
  polyline(svg, points.map((p) => [f.x(p.angle), f.y(p.y)] as Point), 'success', 2.4);
  label(svg, f.left + 6, f.top - 12, 'X の重み', { size: 12, tone: 'warning', bold: true });
  label(svg, f.right, f.top - 12, 'Y の重み', { size: 12, align: 'end', tone: 'success', bold: true });
  label(svg, w / 2, h - 14, `混ざる所 ${fixed(range.width, 1)}°（Offset ${fixed(stageValues.offset)}・${stageValues.exponent} 乗）`,
    { size: 12, align: 'middle', tone: 'accent', bold: true });
  label(svg, w / 2, 16, step === 0 ? '大きさを合計で割る' : step === 1 ? 'Offset を引く' : `${s.exponent} 乗する`, { size: 13, align: 'middle', bold: true, tone: 'accent' });
}

// ---- triplanar-mirror ------------------------------------------------------------------------------------
// 真上から見た箱の4つの横の面です。X の面は U に z を、Z の面は U に x を使います。
// 外から面を見たときの右が U の増える向きと逆なら、模様は裏返って見えます（−X の面と +Z の面）。そこでは U の符号を逆にします。

const faces = [
  { name: '+X', axis: 'X', coord: 'z', right: '+Z', mirrored: false, rule: '' },
  { name: '−X', axis: 'X', coord: 'z', right: '−Z', mirrored: true, rule: 'normal.x < 0' },
  { name: '+Z', axis: 'Z', coord: 'x', right: '−X', mirrored: true, rule: 'normal.z ≥ 0' },
  { name: '−Z', axis: 'Z', coord: 'x', right: '+X', mirrored: false, rule: '' },
];

interface MirrorState { face: number }

function mirrorNotes(s: MirrorState): string[] {
  const face = faces[s.face]!;
  return [
    `${face.name} の面は ${face.axis} の向きから映すので、U に世界の ${face.coord} を使います。世界の ${face.coord} が大きい所ほど、U も大きくなります。`,
    `外からこの面を見ると、目の右は世界の ${face.right} の向きです。${face.mirrored ? `U は目の左へ行くほど大きくなるので、模様は左右が裏返って見えます。` : 'U は目の右へ行くほど大きいので、模様はそのまま読めます。'}`,
    face.mirrored
      ? `そこで ${face.rule} の面では、U の符号を逆にします（U ＝ −${face.coord}）。これで目の右ほど U が大きくなり、F が正しい向きで読めます。`
      : `この面は直しません。直すのは −X の面（normal.x < 0）と +Z の面（normal.z ≥ 0）の2つです。`,
  ];
}

function renderMirror(stage: HTMLElement, step: number, width: number, s: MirrorState, description: string) {
  const w = Math.min(width, 420);
  const size = Math.min(w - 190, 150);
  const half = size / 2;
  const margin = half * 0.55 + 44;
  const cx = w / 2;
  const cy = 46 + margin + half;
  const h = Math.round(cy + half + margin + 40);
  const svg = canvas(stage, w, h, description);
  rect(svg, cx - half, cy - half, size, size, mix('neutral', 8), palette.neutral, { 'stroke-width': 1.4 });
  // 面ごとの、U が増える向き（画面の向き）です。X は右、Z は上です。
  const uDirection: Point[] = [[0, -1], [0, -1], [1, 0], [1, 0]];
  const faceCenter: Point[] = [[cx + half, cy], [cx - half, cy], [cx, cy - half], [cx, cy + half]];
  const outward: Point[] = [[1, 0], [-1, 0], [0, -1], [0, 1]];
  const viewerRight: Point[] = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  faces.forEach((face, index) => {
    const [fx, fy] = faceCenter[index]!;
    const [ox, oy] = outward[index]!;
    let [ux, uy] = uDirection[index]!;
    if (step === 2 && face.mirrored) {
      ux = -ux;
      uy = -uy;
    }
    const selected = index === s.face;
    const bad = step === 1 && face.mirrored;
    const tone: Tone = bad ? 'warning' : step === 2 && face.mirrored ? 'success' : 'accent';
    const ax = fx + ox * 10;
    const ay = fy + oy * 10;
    arrow(svg, ax - ux * half * 0.6, ay - uy * half * 0.6, ax + ux * half * 0.6, ay + uy * half * 0.6, tone);
    if (selected) line(svg, fx - (ux === 0 ? 0 : half), fy - (uy === 0 ? 0 : half), fx + (ux === 0 ? 0 : half), fy + (uy === 0 ? 0 : half), 'accent', 4);
    label(svg, cx + ox * (half + 34), cy + oy * (half + 26), face.name, { size: 12, align: 'middle', bold: selected, tone: selected ? 'accent' : 'neutral' });
  });
  // 選んだ面の外に立つ目と、目の右の向きです。
  const [fx, fy] = faceCenter[s.face]!;
  const [ox, oy] = outward[s.face]!;
  const ex = fx + ox * (half * 0.55 + 36);
  const ey = fy + oy * (half * 0.55 + 30);
  if (step >= 1) {
    circle(svg, ex, ey, 7, surface, palette.success, 2);
    const [rx, ry] = viewerRight[s.face]!;
    arrow(svg, ex, ey, ex + rx * 30, ey + ry * 30, 'success');
    label(svg, ex + rx * 30 + (rx === 0 ? 12 : 0), ey + ry * 30 + (ry === 0 ? -12 : 0), '右', { size: 12, align: 'middle', tone: 'success', bold: true });
  }
  // 外から見た F の見え方です。
  const face = faces[s.face]!;
  const mirroredNow = face.mirrored && step < 2;
  const fText = svgEl(svg, 'text', {
    x: 0, y: 0, 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central',
    fill: palette[mirroredNow && step >= 1 ? 'warning' : 'text'],
    transform: `translate(${w - 34} ${h - 20}) scale(${mirroredNow && step >= 1 ? -1 : 1} 1)`,
  });
  fText.textContent = 'F';
  label(svg, w - 52, h - 20, step >= 1 ? '外から見た F' : '', { size: 12, align: 'end' });
  label(svg, 12, h - 20, 'X →　Z ↑（真上から）', { size: 12 });
  label(svg, w / 2, 16, step === 0 ? `U ＝ ${face.coord}（${face.name} の面）` : step === 1 ? (face.mirrored ? '裏返って見える' : 'そのまま読める') : (face.mirrored ? `U ＝ −${face.coord} に直す` : '直さない'),
    { size: 13, align: 'middle', bold: true, tone: step === 1 && face.mirrored ? 'warning' : 'accent' });
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Advanced Rendering の FXAA と Triplanar Mapping',
  summary: 'FXAA で明るさの差としきい値から処理する画素を選ぶ所、まわりの平均から混ぜる量を決める所、縁に沿って端を探して混ぜる量を決める所、Triplanar Mapping で面の向きから3つの重みを決める所、Offset と何乗かで混ざる所の幅が変わる所、裏返った模様を U の符号で直す所を、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'fxaa-contrast';
    const contrastState: ContrastState = { center: 0.5, left: 0.55, contrastIndex: 0, relativeIndex: 0 };
    const subpixelState: SubpixelState = { pattern: 1, subpixel: 1 };
    const edgeState: EdgeState = { run: 8, position: 6, side: 0, quality: 0 };
    const weightState: WeightState = { tilt: 45, turn: 0, offset: 0.25, exponent: 2 };
    const curveState: CurveState = { offset: 0.25, exponent: 2 };
    const mirrorState: MirrorState = { face: 1 };
    const notes = (): string[] => {
      switch (kind) {
        case 'fxaa-contrast': return contrastNotes(contrastState);
        case 'fxaa-subpixel': return subpixelNotes(subpixelState);
        case 'fxaa-edge-search': return edgeNotes(edgeState);
        case 'triplanar-weights': return weightNotes(weightState);
        case 'triplanar-blend-curve': return curveNotes(curveState);
        case 'triplanar-mirror': return mirrorNotes(mirrorState);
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
        if (kind === 'fxaa-contrast') {
          slider(controls, '真ん中の明るさ', 0, 1, 0.05, contrastState.center, (v) => fixed(v), bind((v) => { contrastState.center = snap(v); }));
          slider(controls, '左の明るさ', 0, 1, 0.05, contrastState.left, (v) => fixed(v), bind((v) => { contrastState.left = snap(v); }));
          slider(controls, 'Contrast Threshold', 0, contrastThresholds.length - 1, 1, contrastState.contrastIndex,
            (v) => fixed(contrastThresholds[v]!, 4), bind((v) => { contrastState.contrastIndex = v; }));
          slider(controls, 'Relative Threshold', 0, relativeThresholds.length - 1, 1, contrastState.relativeIndex,
            (v) => fixed(relativeThresholds[v]!, 3), bind((v) => { contrastState.relativeIndex = v; }));
        } else if (kind === 'fxaa-subpixel') {
          slider(controls, '模様', 0, subpixelPatterns.length - 1, 1, subpixelState.pattern, (v) => subpixelPatterns[v]!, bind((v) => { subpixelState.pattern = v; }));
          slider(controls, 'Subpixel Blending', 0, 1, 0.25, subpixelState.subpixel, (v) => fixed(v), bind((v) => { subpixelState.subpixel = snap(v); }));
        } else if (kind === 'fxaa-edge-search') {
          let position: Slider | undefined;
          slider(controls, '段の長さ', 2, 16, 1, edgeState.run, (v) => `${v} 画素`, bind((v) => {
            edgeState.run = v;
            edgeState.position = Math.min(edgeState.position, v - 1);
            if (position) {
              position.input.max = String(v);
              position.input.value = String(edgeState.position + 1);
              position.output.textContent = position.format(edgeState.position + 1);
            }
          }));
          position = slider(controls, '左から何番目', 1, edgeState.run, 1, edgeState.position + 1, (v) => `${v} 番目`,
            bind((v) => { edgeState.position = v - 1; }));
          slider(controls, '画素の側', 0, 1, 1, edgeState.side, (v) => sideNames[v]!, bind((v) => { edgeState.side = v; }));
          slider(controls, '品質', 0, 1, 1, edgeState.quality, (v) => qualityNames[v]!, bind((v) => { edgeState.quality = v; }));
        } else if (kind === 'triplanar-weights') {
          slider(controls, '真上からの傾き', 0, 90, 5, weightState.tilt, (v) => `${v}°`, bind((v) => { weightState.tilt = v; }));
          slider(controls, 'X から Z へ回す', 0, 90, 15, weightState.turn, (v) => `${v}°`, bind((v) => { weightState.turn = v; }));
          slider(controls, 'Blend Offset', 0, 0.5, 0.05, weightState.offset, (v) => fixed(v), bind((v) => { weightState.offset = snap(v); }));
          slider(controls, 'Blend Exponent', 1, 8, 1, weightState.exponent, (v) => `${v}`, bind((v) => { weightState.exponent = v; }));
        } else if (kind === 'triplanar-blend-curve') {
          slider(controls, 'Blend Offset', 0, 0.5, 0.05, curveState.offset, (v) => fixed(v), bind((v) => { curveState.offset = snap(v); }));
          slider(controls, 'Blend Exponent', 1, 8, 1, curveState.exponent, (v) => `${v}`, bind((v) => { curveState.exponent = v; }));
        } else {
          slider(controls, '面', 0, faces.length - 1, 1, mirrorState.face, (v) => faces[v]!.name, bind((v) => { mirrorState.face = v; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'fxaa-contrast') renderContrast(stage, step, width, contrastState, description);
        else if (kind === 'fxaa-subpixel') renderSubpixel(stage, step, width, subpixelState, description);
        else if (kind === 'fxaa-edge-search') renderEdge(stage, step, width, edgeState, description);
        else if (kind === 'triplanar-weights') renderWeights(stage, step, width, weightState, description);
        else if (kind === 'triplanar-blend-curve') renderCurve(stage, step, width, curveState, description);
        else renderMirror(stage, step, width, mirrorState, description);
      },
    });
  },
} satisfies VizModule;
