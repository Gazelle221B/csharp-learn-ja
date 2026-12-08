import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

type Point = [number, number];
type Edge = 'AB' | 'CD' | 'AC' | 'BD';

const examples = {
  'multi-state-patterns': { title: '多状態のセルと同値パターン', control: 'パターン', min: 0, max: 4, step: 1, initial: 2 },
  'parallel-connection': { title: '平行な輪郭と対角の橋渡し', control: 'maxParallelAngle（度）', min: 0, max: 15, step: 1, initial: 5 },
};
type Kind = keyof typeof examples;

// State 0 is empty. Fill states use the lesson's colors: 1 teal, 2 coral, 3 emerald.
const stateTone: Record<number, Tone> = { 0: 'neutral', 1: 'reference', 2: 'heap', 3: 'value' };

function svgEl<K extends keyof SVGElementTagNameMap>(
  svg: SVGSVGElement, name: K, attrs: Record<string, string | number>,
) {
  const node = document.createElementNS(svg.namespaceURI, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  svg.append(node);
  return node;
}

function line(svg: SVGSVGElement, p1: Point, p2: Point, tone: Tone, width = 1.6, dash?: string) {
  const attrs: Record<string, string | number> = {
    x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1],
    stroke: palette[tone], 'stroke-width': width, 'stroke-linecap': 'round',
  };
  if (dash) attrs['stroke-dasharray'] = dash;
  return svgEl(svg, 'line', attrs);
}

function polygon(svg: SVGSVGElement, pts: Point[], tone: Tone, opacity = 0.3) {
  return svgEl(svg, 'polygon', {
    points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '),
    fill: palette[tone], 'fill-opacity': opacity,
    stroke: palette[tone], 'stroke-width': 1.4, 'stroke-linejoin': 'round',
  });
}

function dot(svg: SVGSVGElement, p: Point, r: number, tone: Tone, hollow = false) {
  return svgEl(svg, 'circle', {
    cx: p[0], cy: p[1], r,
    fill: hollow ? 'var(--viz-surface, #fff)' : palette[tone],
    stroke: palette[tone], 'stroke-width': 1.8,
  });
}

// Explanation box like _lib/svg box(), with 22px between lines so the two text lines never touch.
// size shrinks the text on narrow stages (label() never goes below 12px).
function noteBox(svg: SVGSVGElement, x: number, y: number, width: number, height: number, lines: string[], tone: Tone, size = 14) {
  const color = palette[tone];
  svgEl(svg, 'rect', {
    x, y, width, height, rx: 8, stroke: color,
    fill: `color-mix(in srgb, ${color} 9%, var(--viz-surface, #fff))`,
  });
  lines.forEach((line, index) => {
    label(svg, x + width / 2, y + height / 2 + (index - (lines.length - 1) / 2) * 22, line, { align: 'middle', bold: index === 0, size });
  });
}

const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Point, s: number): Point => [a[0] * s, a[1] * s];
const dotP = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
const rotate = (v: Point, deg: number): Point => {
  const r = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)];
};

const A: Point = [0, 0];
const B: Point = [1, 0];
const C: Point = [0, 1];
const D: Point = [1, 1];

// ---- multi-state-patterns -------------------------------------------------------------------------

interface Pattern {
  name: string;
  states: [number, number, number, number];
  // Axis-aligned outlines: AB / CD store an x, AC / BD store a y.
  crossings: Partial<Record<Edge, number>>;
  feature: string;
  fills: string;
}

const patterns: Pattern[] = [
  { name: '0001', states: [1, 1, 1, 0], crossings: { CD: 0.55, BD: 0.6 }, feature: 'FeatureNE', fills: 'FillABC・FillD' },
  { name: '0011', states: [1, 1, 2, 2], crossings: { AC: 0.42, BD: 0.58 }, feature: 'FeatureEW', fills: 'FillAB・FillCD' },
  { name: '0012', states: [1, 1, 2, 0], crossings: { AC: 0.42, BD: 0.52, CD: 0.5 }, feature: 'FeatureNEW', fills: 'FillAB・FillC・FillD' },
  { name: '0102', states: [1, 2, 1, 3], crossings: { AB: 0.44, CD: 0.52, BD: 0.56 }, feature: 'FeatureNSE', fills: 'FillAC・FillB・FillD' },
  { name: '0123', states: [1, 2, 3, 0], crossings: { AB: 0.52, AC: 0.48, BD: 0.58, CD: 0.44 }, feature: 'FillJoinedCorners', fills: 'FillA・FillB・FillC・FillD' },
];

function edgePoint(edge: Edge, value: number): Point {
  if (edge === 'AB') return [value, 0];
  if (edge === 'CD') return [value, 1];
  if (edge === 'AC') return [0, value];
  return [1, value];
}

// With axis-aligned outlines a corner has a sharp feature exactly when both of its edges cross:
// the vertical line x = (AB or CD) meets the horizontal line y = (AC or BD).
function junction(p: Pattern): Point | null {
  const c = p.crossings;
  const corners: [Edge, Edge][] = [['AB', 'AC'], ['AB', 'BD'], ['CD', 'AC'], ['CD', 'BD']];
  const found: Point[] = [];
  for (const [xe, ye] of corners) {
    const x = c[xe];
    const y = c[ye];
    if (x !== undefined && y !== undefined) found.push([x, y]);
  }
  if (!found.length) return null;
  return mul(found.reduce((s, q) => add(s, q), [0, 0] as Point), 1 / found.length);
}

interface Region { state: number; points: Point[] }
interface Wall { state: number; from: Point; to: Point }

// The polygons and walls each pattern produces, in the same order as the VoxelRenderer Fill methods.
function build(p: Pattern) {
  const [a, b, c, d] = p.states;
  const e = (edge: Edge) => edgePoint(edge, p.crossings[edge]!);
  const f = junction(p);
  const regions: Region[] = [];
  const walls: Wall[] = [];
  const wall = (state: number, other: number, from: Point, to: Point) => {
    if (state > 0 && other === 0) walls.push({ state, from, to });
  };
  if (p.name === '0001') {
    regions.push({ state: a, points: [f!, e('BD'), B, A, C, e('CD')] });
    wall(a, d, e('CD'), f!);
    wall(a, d, f!, e('BD'));
  } else if (p.name === '0011') {
    regions.push({ state: a, points: [A, e('AC'), e('BD'), B] }, { state: c, points: [e('AC'), C, D, e('BD')] });
  } else if (p.name === '0012') {
    regions.push({ state: a, points: [f!, e('BD'), B, A, e('AC')] }, { state: c, points: [f!, e('AC'), C, e('CD')] });
    // FillAB: A-C is filled, so no AddFromAC; B-D borders the empty D: AddToBD. FillC: AddFromCD.
    wall(a, d, f!, e('BD'));
    wall(c, d, e('CD'), f!);
  } else if (p.name === '0102') {
    regions.push(
      { state: a, points: [f!, e('AB'), A, C, e('CD')] },
      { state: b, points: [f!, e('BD'), B, e('AB')] },
      { state: d, points: [f!, e('CD'), D, e('BD')] },
    );
  } else {
    regions.push(
      { state: a, points: [f!, e('AB'), A, e('AC')] },
      { state: b, points: [f!, e('BD'), B, e('AB')] },
      { state: c, points: [f!, e('AC'), C, e('CD')] },
    );
    wall(b, d, f!, e('BD'));
    wall(c, d, e('CD'), f!);
  }
  return { f, regions, walls };
}

function patternNotes(index: number): string[] {
  const p = patterns[index]!;
  const [a, b, c, d] = p.states;
  const { f, walls } = build(p);
  const kinds = new Set(p.states.filter((s) => s > 0)).size;
  if (p.name === '0001') {
    // Only one fill state plus the empty D: a plain two-state corner, nothing to average and no color seam.
    return [
      `隅の状態は A=${a}・B=${b}・C=${c}・D=${d} です（0 は空）。初めて出た順に番号を振り直すとパターン ${p.name} になります。塗る色は 1 つだけで、D は空です。`,
      `${p.feature} が辺 C-D と辺 B-D の交点から角の点 f (${f![0].toFixed(2)}, ${f![1].toFixed(2)}) を求めます。状態は 1 と空（0）の 2 つだけなので、第3回と同じ 2 状態の角です。平均する点も色の境目もありません。`,
      `FillABC が f を角にした上面を張り、空いた隅 D に面した側だけに AddCDBD(cell.i, f.position) で f を通る壁を 1 本立てます。D は空なので FillD は何も描きません。`,
    ];
  }
  return [
    `隅の状態は A=${a}・B=${b}・C=${c}・D=${d} です（0 は空）。初めて出た順に番号を振り直すとパターン ${p.name} になり、${kinds} 色の組み合わせが 15 通りのどれかにまとまります。`,
    f
      ? `${p.feature} が交点どうしの角の点を平均し、1 つの合流点 (${f[0].toFixed(2)}, ${f[1].toFixed(2)}) を作ります。${p.fills} が全員この点を使うので、色の境目に隙間も重なりもできません。`
      : `${p.feature} はまっすぐな境目なので角の点がありません。${p.fills} が同じ 2 つの交点を共有します。`,
    walls.length
      ? `壁は空いた隅（状態 0）に面した辺だけに立ちます。AddFrom* / AddTo* が合流点で止まる半分の壁を ${walls.length} 本作り、色どうしの境目には壁がありません。`
      : 'どの隅も塗られているので壁は 1 本もありません。色どうしの境目では、両方の上面が同じ交点を共有するだけです。',
  ];
}

// ---- parallel-connection --------------------------------------------------------------------------

const BAND_SPLIT_DEG = 3;
const BAND_HALF_WIDTH = 0.16;

function bandCell(outside: number, maxAngle: number) {
  const center: Point = [0.5, 0.5];
  const n1 = rotate([Math.SQRT1_2, -Math.SQRT1_2], BAND_SPLIT_DEG / 2);
  const n2 = rotate([-Math.SQRT1_2, Math.SQRT1_2], -BAND_SPLIT_DEG / 2);
  // Point on the segment from p to q where (x - center) . n = w.
  const cross = (p: Point, q: Point, n: Point): Point => {
    const f0 = dotP(sub(p, center), n) - BAND_HALF_WIDTH;
    const f1 = dotP(sub(q, center), n) - BAND_HALF_WIDTH;
    return add(p, mul(sub(q, p), f0 / (f0 - f1)));
  };
  const ab = cross(A, B, n1);
  const bd = cross(D, B, n1);
  const ac = cross(A, C, n2);
  const cd = cross(D, C, n2);
  // Stored normals point from the higher state to the lower one (Validate*Normal keeps this true).
  const sign = outside > 1 ? -1 : 1;
  const stored1 = mul(n1, sign);
  const stored2 = mul(n2, sign);
  // HasConnectionAD: flip = (a < b) == (a < c), always true here because b and c share a state.
  const dot = dotP(stored1, mul(stored2, -1));
  const limit = Math.cos((maxAngle * Math.PI) / 180);
  // IsParallel uses a strict >. At exactly BAND_SPLIT_DEG the two values are equal in theory, but JS
  // rounding can leave dot 1 ULP above limit; the epsilon keeps that equal case "not parallel".
  const bridged = dot > limit + 1e-12;
  const middle = mul(add(add(ab, ac), add(bd, cd)), 0.25);
  return { ab, bd, ac, cd, stored1, stored2, dot, limit, bridged, middle };
}

function parallelNotes(outside: number, maxAngle: number): string[] {
  const band = bandCell(outside, maxAngle);
  const result = band.bridged
    ? 'HasConnectionAD が true になり、FillADToB と FillADToC が A から D まで帯をつなぎます。'
    : outside === 0
      ? '平行とみなされず、A と D は別々の三角形になります。帯がここで切れ、間に穴が開きます。'
      : '平行とみなされず、4 隅が AverageNESW の 1 点で合流します。帯は中央でくびれて途切れます。';
  return [
    outside === 0
      ? '状態 1 の細い帯が対角 A→D を通り、外側は空（状態 0）です。法線は高い状態から低い状態へ、帯の外へ向きます。'
      : '外側を状態 2 で塗りました。2 > 1 なので Validate*Normal が残った交点の法線を反転し、法線は帯の内側（2 → 1）を向きます。',
    `帯の 2 本の輪郭は ${BAND_SPLIT_DEG}° だけ傾きが違います。IsParallel は dot(n1, −n2) = ${band.dot.toFixed(4)} を cos ${maxAngle}° = ${band.limit.toFixed(4)} と比べ、前の方が大きいときだけ平行とみなします。${maxAngle === BAND_SPLIT_DEG ? '今は 2 つが同じ値なので、平行とはみなしません。' : ''}`,
    result,
  ];
}

// ---- module ---------------------------------------------------------------------------------------

export default {
  title: 'Marching Squares の複数の色',
  summary: '4 隅に複数の状態があるセルの同値パターンと合流点、空いた隅だけに立つ半分の壁、平行な輪郭の橋渡しを操作して追います。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? (props.kind as Kind)
      : 'multi-state-patterns';
    const example = examples[kind];
    let value = example.initial;
    let outside = 0;
    const notes = () => (kind === 'multi-state-patterns' ? patternNotes(value) : parallelNotes(outside, value));

    return mountPlayer(el, ctx, {
      title: example.title,
      summary: notes().join(' '),
      steps: notes,
      setup(controls, reset) {
        const field = document.createElement('label');
        field.className = 'viz-field';
        const name = document.createElement('span');
        name.textContent = example.control;
        const input = document.createElement('input');
        input.type = 'range';
        input.min = String(example.min);
        input.max = String(example.max);
        input.step = String(example.step);
        input.value = String(value);
        input.setAttribute('aria-label', example.control);
        input.style.width = 'min(12rem, 100%)';
        const output = document.createElement('output');
        const show = () => {
          output.textContent = kind === 'multi-state-patterns' ? patterns[value]!.name : `${value}°`;
        };
        show();
        input.addEventListener('input', () => {
          value = Number(input.value);
          show();
          reset();
        });
        field.append(name, input, output);
        controls.append(field);

        if (kind === 'parallel-connection') {
          const toggle = document.createElement('label');
          toggle.className = 'viz-field';
          const toggleName = document.createElement('span');
          toggleName.textContent = '帯の外側';
          const select = document.createElement('select');
          select.setAttribute('aria-label', '帯の外側の状態');
          for (const [id, text] of [[0, '状態 0（空）'], [2, '状態 2（別の色）']] as [number, string][]) {
            const option = document.createElement('option');
            option.value = String(id);
            option.textContent = text;
            select.append(option);
          }
          select.addEventListener('change', () => {
            outside = Number(select.value);
            reset();
          });
          toggle.append(toggleName, select);
          controls.append(toggle);
        }
      },
      render(stage, step, width) {
        const text = notes();
        const size = Math.min(width - 96, 250);
        const ox = width / 2 - size / 2;
        const oy = 56;
        const boxY = oy + size + 40;
        const height = boxY + 64 + 16;
        const svg = canvas(stage, width, height, text[step]!);
        // Narrow stages (about 265px at a 320px viewport): smaller note text and a wider note box.
        const narrow = width < 300;
        const noteSize = narrow ? 12 : 14;
        const noteX = narrow ? 8 : 12;
        const map = (p: Point): Point => [ox + p[0] * size, oy + (1 - p[1]) * size];
        polygon(svg, [A, B, D, C].map(map), 'neutral', 0.03);

        const cornerLabel = (p: Point, name: string, state: number) => {
          const s = map(p);
          dot(svg, s, 7, stateTone[state]!, state === 0);
          label(svg, s[0] + (p[0] === 0 ? -14 : 14), s[1] + (p[1] === 0 ? 14 : -14), `${name}=${state}`,
            { align: p[0] === 0 ? 'end' : 'start', size: 12, bold: true, tone: state === 0 ? undefined : stateTone[state] });
        };

        if (kind === 'multi-state-patterns') {
          const p = patterns[value]!;
          const { f, regions, walls } = build(p);
          label(svg, width / 2, 20, `パターン ${p.name}`, { align: 'middle', bold: true, size: 13 });
          for (const region of regions) polygon(svg, region.points.map(map), stateTone[region.state]!, step === 0 ? 0.14 : 0.3);
          if (step >= 1) {
            for (const [edge, v] of Object.entries(p.crossings) as [Edge, number][]) dot(svg, map(edgePoint(edge, v)), 4.5, 'warning', true);
            if (f) {
              const s = map(f);
              dot(svg, s, 6, 'accent');
              label(svg, s[0] + 10, s[1] - 12, 'f', { size: 13, bold: true, tone: 'accent' });
            }
          }
          if (step === 2) {
            for (const w of walls) line(svg, map(w.from), map(w.to), 'warning', 5);
          }
          cornerLabel(A, 'A', p.states[0]);
          cornerLabel(B, 'B', p.states[1]);
          cornerLabel(C, 'C', p.states[2]);
          cornerLabel(D, 'D', p.states[3]);
          const single = p.name === '0001';
          const lines = step === 0
            ? [`パターン ${p.name}`, narrow ? p.fills : `塗り分け: ${p.fills}`]
            : step === 1
              ? [p.feature, f ? `${single ? '角の点' : '合流点'} f = (${f[0].toFixed(2)}, ${f[1].toFixed(2)})` : '角の点なし（まっすぐ）']
              : single
                ? ['壁は空いた隅 D に面した側だけ', 'AddCDBD が f を通る 1 本']
                : walls.length ? ['壁は空いた隅に面した辺だけ', `半分の壁 ${walls.length} 本（赤い太線）`] : ['壁なし', '色どうしの境目に壁は立たない'];
          noteBox(svg, noteX, boxY, width - noteX * 2, 64, lines, step === 2 && walls.length ? 'warning' : step === 1 ? 'accent' : 'neutral', noteSize);
          return;
        }

        const band = bandCell(outside, value);
        label(svg, width / 2, 20, `maxParallelAngle = ${value}°`, { align: 'middle', bold: true, size: 13 });
        const showResult = step === 2;
        const bandTone = stateTone[1]!;
        if (!showResult) {
          polygon(svg, [A, band.ab, band.bd, D, band.cd, band.ac].map(map), bandTone, 0.14);
          if (outside > 0) {
            polygon(svg, [band.ab, B, band.bd].map(map), stateTone[outside]!, 0.14);
            polygon(svg, [band.cd, C, band.ac].map(map), stateTone[outside]!, 0.14);
          }
        } else if (band.bridged) {
          polygon(svg, [A, band.ab, band.bd, D, band.cd, band.ac].map(map), bandTone, 0.32);
          if (outside > 0) {
            polygon(svg, [band.ab, B, band.bd].map(map), stateTone[outside]!, 0.32);
            polygon(svg, [band.cd, C, band.ac].map(map), stateTone[outside]!, 0.32);
          } else {
            line(svg, map(band.bd), map(band.ab), 'warning', 5);
            line(svg, map(band.ac), map(band.cd), 'warning', 5);
          }
        } else if (outside === 0) {
          polygon(svg, [A, band.ab, band.ac].map(map), bandTone, 0.32);
          polygon(svg, [D, band.cd, band.bd].map(map), bandTone, 0.32);
          line(svg, map(band.ac), map(band.ab), 'warning', 5);
          line(svg, map(band.bd), map(band.cd), 'warning', 5);
        } else {
          const m = band.middle;
          polygon(svg, [m, band.ab, A, band.ac].map(map), bandTone, 0.32);
          polygon(svg, [m, band.cd, D, band.bd].map(map), bandTone, 0.32);
          polygon(svg, [m, band.bd, B, band.ab].map(map), stateTone[outside]!, 0.32);
          polygon(svg, [m, band.ac, C, band.cd].map(map), stateTone[outside]!, 0.32);
          dot(svg, map(m), 5.5, 'accent');
        }
        if (!showResult) {
          line(svg, map(band.ab), map(band.bd), 'neutral', 1.4, '6 4');
          line(svg, map(band.ac), map(band.cd), 'neutral', 1.4, '6 4');
          // Arrows start partway along each outline so they stay inside the cell and apart from each other.
          const along = (p: Point, q: Point, t: number): Point => add(p, mul(sub(q, p), t));
          const arrows: [Point, Point, string][] = [
            [along(band.ab, band.bd, 0.3), band.stored1, 'n1'],
            [along(band.ac, band.cd, 0.7), band.stored2, 'n2'],
          ];
          for (const [p, n, name] of arrows) {
            const s = map(p);
            const e = map(add(p, mul(n, 0.12)));
            arrow(svg, s[0], s[1], e[0], e[1], 'success');
            label(svg, e[0] + (n[0] >= 0 ? 8 : -8), e[1] + (n[1] >= 0 ? -8 : 8), name, { align: n[0] >= 0 ? 'start' : 'end', size: 12, bold: true, tone: 'success' });
          }
        }
        for (const p of [band.ab, band.bd, band.ac, band.cd]) dot(svg, map(p), 4, 'warning', true);
        cornerLabel(A, 'A', 1);
        cornerLabel(B, 'B', outside);
        cornerLabel(C, 'C', outside);
        cornerLabel(D, 'D', 1);
        const lines = step === 0
          ? outside === 0 ? ['法線は帯（1）から外（0）へ', '高い状態 → 低い状態'] : ['外側を 2 で塗る → 法線を反転', 'Validate*Normal: 2 → 1 の向き']
          : step === 1
            ? [`dot(n1, −n2) = ${band.dot.toFixed(4)}`, `cos ${value}° = ${band.limit.toFixed(4)}`]
            : band.bridged ? ['平行 → 帯をつなぐ', 'FillADToB・FillADToC'] : outside === 0 ? ['平行でない → 帯が切れる', 'FillA・FillD が別々'] : ['平行でない → 中央で合流', 'FillJoinedCorners'];
        noteBox(svg, noteX, boxY, width - noteX * 2, 64, lines, step === 2 ? (band.bridged ? 'value' : 'warning') : step === 1 ? 'accent' : 'neutral', noteSize);
      },
    });
  },
} satisfies VizModule;
