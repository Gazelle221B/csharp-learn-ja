import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

type Point = [number, number];

const examples = {
  'hermite-normals': { title: 'エルミート法線と接線の交点', control: '角の内角 θ（度）', min: 40, max: 160, step: 5, initial: 90 },
  'sharp-clamping': { title: '対角ケース6と9の分離と結合', control: '正方形の半径 r', min: 0.2, max: 0.8, step: 0.04, initial: 0.36 },
  'surface-wall-split': { title: '上面メッシュと壁メッシュの分担', control: '壁の深さ wallDepth', min: 0.05, max: 0.6, step: 0.05, initial: 0.25 },
  'wall-normal-split': { title: '壁の法線と陰影の切り替わり', control: '光の向き（度）', min: 0, max: 180, step: 5, initial: 60 },
};
type Kind = keyof typeof examples;

const SHARP_LIMIT_DEG = 135;

// Shift a label that would cross the SVG frame back inside it (slider extremes move the arrows).
function keepInside(node: SVGTextElement, svg: SVGSVGElement) {
  const frame = svg.viewBox.baseVal;
  const width = frame && frame.width > 0 ? frame.width : svg.clientWidth;
  const height = frame && frame.height > 0 ? frame.height : svg.clientHeight;
  let bounds: { x: number; y: number; width: number; height: number };
  try {
    bounds = node.getBBox();
  } catch {
    return;
  }
  if (!bounds || bounds.width === 0 || !width || !height) return;
  const margin = 3;
  let dx = 0;
  let dy = 0;
  if (bounds.x < margin) dx = margin - bounds.x;
  else if (bounds.x + bounds.width > width - margin) dx = width - margin - (bounds.x + bounds.width);
  if (bounds.y < margin) dy = margin - bounds.y;
  else if (bounds.y + bounds.height > height - margin) dy = height - margin - (bounds.y + bounds.height);
  if (dx) node.setAttribute('x', String(Number(node.getAttribute('x')) + dx));
  if (dy) node.setAttribute('y', String(Number(node.getAttribute('y')) + dy));
}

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

function polygon(svg: SVGSVGElement, pts: Point[], tone: Tone, opacity = 0.24, stroke = true) {
  return svgEl(svg, 'polygon', {
    points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '),
    fill: palette[tone], 'fill-opacity': opacity,
    stroke: stroke ? palette[tone] : 'none', 'stroke-width': 1.8, 'stroke-linejoin': 'round',
  });
}

function dot(svg: SVGSVGElement, p: Point, r: number, tone: Tone, hollow = false) {
  return svgEl(svg, 'circle', {
    cx: p[0], cy: p[1], r,
    fill: hollow ? 'var(--viz-surface, #fff)' : palette[tone],
    stroke: palette[tone], 'stroke-width': 1.8,
  });
}

const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Point, s: number): Point => [a[0] * s, a[1] * s];
const dotP = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
const norm = (a: Point): Point => {
  const l = Math.hypot(a[0], a[1]);
  return l < 1e-9 ? [0, 0] : [a[0] / l, a[1] / l];
};

// Same formula as VoxelGrid.ComputeIntersection.
function computeIntersection(p1: Point, n1: Point, p2: Point, n2: Point): Point {
  const d2: Point = [n2[1], -n2[0]];
  const denominator = dotP(n1, d2);
  if (Math.abs(denominator) < 1e-6) return mul(add(p1, p2), 0.5);
  const u2 = -dotP(n1, sub(p2, p1)) / denominator;
  return add(p2, mul(d2, u2));
}

// Same as VoxelGrid.IsBelowLine: negative determinant = right of start -> end.
function determinant(p: Point, start: Point, end: Point) {
  return (end[0] - start[0]) * (p[1] - start[1]) - (end[1] - start[1]) * (p[0] - start[0]);
}

// A wedge with its apex inside a cell [0,1]^2 and corner A filled, interior angle theta.
function hermiteCell(thetaDeg: number) {
  const apex: Point = [0.55, 0.55];
  const toA = (225 * Math.PI) / 180;
  const half = (thetaDeg * Math.PI) / 360;
  const d1: Point = [Math.cos(toA + half), Math.sin(toA + half)];
  const d2: Point = [Math.cos(toA - half), Math.sin(toA - half)];
  const ex: Point = add(apex, mul(d1, -apex[1] / d1[1]));
  const ly: Point = add(apex, mul(d2, -apex[0] / d2[0]));
  const outward = (d: Point): Point => {
    const n: Point = [d[1], -d[0]];
    return dotP(n, sub([0, 0], apex)) < 0 ? n : [-n[0], -n[1]];
  };
  const n1 = outward(d1);
  const n2 = outward(d2);
  const dot = dotP(n1, mul(n2, -1));
  const limit = Math.cos((SHARP_LIMIT_DEG * Math.PI) / 180);
  // A tiny tolerance keeps θ = 135° itself sharp despite floating-point rounding of cos 135°.
  const sharp = dot >= limit - 1e-9 && dot < 0.9999;
  const point = computeIntersection(ex, n1, ly, n2);
  return { ex, ly, n1, n2, dot, limit, sharp, point };
}

function diagonalCell(caseId: 6 | 9, r: number) {
  // Squares of half-size r centered on the two filled corners of a [0,1]^2 cell.
  if (caseId === 6) {
    const ex: Point = [1 - r, 0], ry: Point = [1, r], tx: Point = [r, 1], ly: Point = [0, 1 - r];
    const p1: Point = [1 - r, r], p2: Point = [r, 1 - r];
    // Which side of B's outline segment ex -> point1 is C's corner point2 on? Equals r(1 - 2r).
    const det = determinant(p2, ex, p1);
    // Negative = right of the segment (IsBelowLine): the outlines cross and the two areas merge.
    const connected = det < 0;
    const pa: Point = [1 - r, 1 - r], pd: Point = [r, r];
    return { ex, ry, tx, ly, p1, p2, det, connected, near: pa, far: pd };
  }
  const ex: Point = [r, 0], ly: Point = [0, r], tx: Point = [1 - r, 1], ry: Point = [1, 1 - r];
  const p1: Point = [r, r], p2: Point = [1 - r, 1 - r];
  // Which side of A's outline segment ly -> point1 is D's corner point2 on? Equals r(1 - 2r).
  const det = determinant(p2, ly, p1);
  const connected = det < 0;
  const pb: Point = [r, 1 - r], pc: Point = [1 - r, r];
  return { ex, ry, tx, ly, p1, p2, det, connected, near: pb, far: pc };
}

// Outline of an island in [0,1]^2: straight sides plus one sharp notch, like a square with a bite.
const ISLAND: Point[] = [[0.12, 0.14], [0.78, 0.14], [0.78, 0.5], [0.56, 0.5], [0.56, 0.82], [0.12, 0.82]];

function notes(kind: Kind, value: number, caseId: 6 | 9): string[] {
  if (kind === 'hermite-normals') {
    const h = hermiteCell(value);
    return [
      `交点 Ex と Ly は位置だけでなく法線 n1・n2（塗られた側の外向き）を記録します。内角 θ=${value}° の角です。`,
      `接線（法線に垂直な線）を 2 本延ばし、ComputeIntersection で交点 (${h.point[0].toFixed(2)}, ${h.point[1].toFixed(2)}) を求めます。`,
      h.sharp
        ? `dot(n1, −n2) = ${h.dot.toFixed(2)} ≥ cos 135° = ${h.limit.toFixed(2)} なので鋭い角です。交点を足した四角形 AddQuadA を張ります。`
        : `dot(n1, −n2) = ${h.dot.toFixed(2)} < cos 135° = ${h.limit.toFixed(2)} なのでなだらかな角です。第2回と同じ三角形 AddTriangleA に戻します。`,
    ];
  }
  if (kind === 'sharp-clamping') {
    const d = diagonalCell(caseId, value);
    const corners = caseId === 6 ? 'B と C' : 'A と D';
    return [
      `ケース${caseId}は${corners}だけが塗られた対角の形です。各隅の 2 本の接線の交点 point1・point2 を求め、ClampToCell でセル内に収めます。`,
      `隅の輪郭どうしが交わるかを IsBelowLine の行列式で調べます。負なら交差です。いまの値は ${d.det.toFixed(3)} で、${d.connected ? '輪郭が交差しています' : '輪郭は離れています'}。`,
      d.connected
        ? `交差したので TriangulateCase${caseId}Connected を使い、2 つの隅を帯でつなぎます。空いた隅にも鋭い角が残ります。`
        : `離れているので AddQuad を 2 つ別々に張ります。対角の 2 つの塗り領域はつながりません。`,
    ];
  }
  if (kind === 'surface-wall-split') {
    return [
      `VoxelGridSurface は z = 0 の上面だけを作ります。第3回と同じ多角形を −Z 向き（カメラ側）の時計回りで張ります。`,
      `VoxelGridWall は交点ごとに頂点を 2 個置きます。添字 a が bottom（z = ${value.toFixed(2)}）、a + 1 が top（z = 0）です。`,
      'AddSection(a, b) は三角形 (a, b, b+1) と (a, b+1, a+1) を足します。塗りを右に見て進むので、表は外向きです。',
    ];
  }
  const light = (value * Math.PI) / 180;
  const l: Point = [Math.cos(light), Math.sin(light)];
  const na: Point = [0, 1];
  const nb: Point = [1, 0];
  const bright = (n: Point) => Math.max(0, dotP(norm(n), l));
  return [
    `曲面の壁は隣の交点と法線を共有し、明るさが少しずつ変わります。光の向き ${value}° では面 A ${bright(na).toFixed(2)}・面 B ${bright(nb).toFixed(2)} です。`,
    `角の頂点を 1 組だけ共有すると、法線が平均 ${bright(add(na, nb)).toFixed(2)} になり、両面へ明るさがにじみます。`,
    'AddSection(a, b, extraPoint) は角の頂点を 2 組に複製し、normals[a] と normals[b] を分けます。明るさが角でくっきり切り替わります。',
  ];
}

export default {
  title: 'Marching Squares の鋭い角と壁',
  summary: 'エルミート法線と接線の交点、対角ケースの分離と結合、上面と壁のメッシュ分担、壁の法線と陰影を操作して追います。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? (props.kind as Kind)
      : 'hermite-normals';
    const example = examples[kind];
    let value = example.initial;
    let caseId: 6 | 9 = 6;
    let gradientSeed = 0;

    return mountPlayer(el, ctx, {
      title: example.title,
      summary: notes(kind, value, caseId).join(' '),
      steps: () => notes(kind, value, caseId),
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
        output.textContent = Number.isInteger(example.step) ? String(value) : value.toFixed(2);
        input.addEventListener('input', () => {
          value = Number(input.value);
          output.textContent = Number.isInteger(example.step) ? String(Math.round(value)) : value.toFixed(2);
          reset();
        });
        field.append(name, input, output);
        controls.append(field);

        if (kind === 'sharp-clamping') {
          const toggle = document.createElement('label');
          toggle.className = 'viz-field';
          const toggleName = document.createElement('span');
          toggleName.textContent = '対角ケース';
          const select = document.createElement('select');
          select.setAttribute('aria-label', '対角ケース');
          for (const id of [6, 9]) {
            const option = document.createElement('option');
            option.value = String(id);
            option.textContent = id === 6 ? 'ケース6（B と C）' : 'ケース9（A と D）';
            select.append(option);
          }
          select.addEventListener('change', () => {
            caseId = select.value === '9' ? 9 : 6;
            reset();
          });
          toggle.append(toggleName, select);
          controls.append(toggle);
        }
      },
      render(stage, step, width) {
        const compact = width < 460;
        const text = notes(kind, value, caseId);

        if (kind === 'hermite-normals') {
          const size = Math.min(width - 72, 250);
          // Room above the cell so the normal arrows and their labels stay below the heading.
          const oy = Math.round(40 + 0.22 * size + 24);
          const height = oy + size + 104;
          const svg = canvas(stage, width, height, text[step]!);
          const ox = width / 2 - size / 2;
          const map = (p: Point): Point => [ox + p[0] * size, oy + (1 - p[1]) * size];
          const h = hermiteCell(value);
          label(svg, width / 2, 20, `内角 θ = ${value}°（上限 ${SHARP_LIMIT_DEG}°）`, { align: 'middle', bold: true, size: 13 });

          polygon(svg, [map([0, 0]), map([1, 0]), map([1, 1]), map([0, 1])], 'neutral', 0.03);
          const showSharp = step === 2 ? h.sharp : step >= 1;
          const fill: Point[] = showSharp && h.sharp
            ? [[0, 0], h.ly, h.point, h.ex]
            : step === 2 ? [[0, 0], h.ly, h.ex] : [[0, 0], h.ly, [0.55, 0.55], h.ex];
          polygon(svg, fill.map(map), step === 2 ? (h.sharp ? 'value' : 'reference') : 'neutral', step === 2 ? 0.3 : 0.12, step === 2);
          if (step < 2) {
            line(svg, map(h.ly), map([0.55, 0.55]), 'neutral', 1.2, '5 4');
            line(svg, map([0.55, 0.55]), map(h.ex), 'neutral', 1.2, '5 4');
          }

          if (step >= 1) {
            for (const [p, n] of [[h.ex, h.n1], [h.ly, h.n2]] as [Point, Point][]) {
              // Draw each tangent from a little before its crossing to a little past the corner point,
              // then keep it inside a slightly enlarged cell so it never runs over the note box.
              const t: Point = [n[1], -n[0]];
              const reach = dotP(sub(h.point, p), t);
              let from = Math.min(0, reach) - 0.12;
              let to = Math.max(0, reach) + 0.12;
              for (const axis of [0, 1]) {
                if (Math.abs(t[axis]!) < 1e-6) continue;
                // Below the cell only a short stub, so a vertical tangent (θ = 90°) stays clear of the note box.
                const low = axis === 1 ? -0.06 : -0.12;
                const a = (low - p[axis]!) / t[axis]!;
                const b = (1.12 - p[axis]!) / t[axis]!;
                from = Math.max(from, Math.min(a, b));
                to = Math.min(to, Math.max(a, b));
              }
              if (to > from) line(svg, map(add(p, mul(t, from))), map(add(p, mul(t, to))), 'accent', 1.3, '6 4');
            }
            dot(svg, map(h.point), 6, h.sharp ? 'heap' : 'warning', !h.sharp);
          }
          for (const [p, n, name] of [[h.ex, h.n1, 'n1'], [h.ly, h.n2, 'n2']] as [Point, Point, string][]) {
            const s = map(p);
            const e = map(add(p, mul(n, 0.22)));
            arrow(svg, s[0], s[1], e[0], e[1], 'success');
            dot(svg, s, 4.5, 'warning');
            keepInside(label(svg, e[0] + (n[0] >= 0 ? 6 : -6), e[1] - 8, name, { align: n[0] >= 0 ? 'start' : 'end', size: 12, tone: 'success', bold: true }), svg);
          }
          const corners: [Point, string][] = [[[0, 0], 'A'], [[1, 0], 'B'], [[0, 1], 'C'], [[1, 1], 'D']];
          for (const [p, name] of corners) {
            const s = map(p);
            dot(svg, s, 5, name === 'A' ? 'reference' : 'neutral', name !== 'A');
            label(svg, s[0] + (p[0] === 0 ? -10 : 10), s[1] + (p[1] === 0 ? 12 : -12), name, { align: 'middle', size: 12 });
          }
          const lines = step === 0
            ? ['交点 + 外向き法線 = エルミートデータ', 'xNormal / yNormal に保存']
            : step === 1
              ? ['接線どうしの交点', `(${h.point[0].toFixed(2)}, ${h.point[1].toFixed(2)})`]
              : h.sharp ? ['鋭い角: AddQuadA', `${h.dot.toFixed(2)} ≥ ${h.limit.toFixed(2)}`] : ['なだらか: AddTriangleA', `${h.dot.toFixed(2)} < ${h.limit.toFixed(2)}`];
          box(svg, 12, oy + size + 30, width - 24, 64, lines, step === 2 ? (h.sharp ? 'value' : 'reference') : 'neutral');
          return;
        }

        if (kind === 'sharp-clamping') {
          const height = 410;
          const svg = canvas(stage, width, height, text[step]!);
          const size = Math.min(width - 72, 250);
          const ox = width / 2 - size / 2;
          const oy = 44;
          const map = (p: Point): Point => [ox + p[0] * size, oy + (1 - p[1]) * size];
          const d = diagonalCell(caseId, value);
          label(svg, width / 2, 20, `ケース${caseId}・r = ${value.toFixed(2)}`, { align: 'middle', bold: true, size: 13 });
          polygon(svg, [map([0, 0]), map([1, 0]), map([1, 1]), map([0, 1])], 'neutral', 0.03);

          const filled: Point[] = caseId === 6 ? [[1, 0], [0, 1]] : [[0, 0], [1, 1]];
          if (step === 2 && d.connected) {
            const band: Point[] = caseId === 6
              ? [[1, 0], d.ex, d.near, d.ly, [0, 1], d.tx, d.far, d.ry]
              : [[0, 0], d.ly, d.far, d.tx, [1, 1], d.ry, d.near, d.ex];
            polygon(svg, band.map(map), 'value', 0.3);
            dot(svg, map(d.near), 5.5, 'heap');
            dot(svg, map(d.far), 5.5, 'heap');
          } else {
            const quad1: Point[] = caseId === 6 ? [[1, 0], d.ex, d.p1, d.ry] : [[0, 0], d.ly, d.p1, d.ex];
            const quad2: Point[] = caseId === 6 ? [[0, 1], d.tx, d.p2, d.ly] : [[1, 1], d.ry, d.p2, d.tx];
            const tone: Tone = step === 2 ? 'reference' : 'neutral';
            polygon(svg, quad1.map(map), tone, step === 2 ? 0.3 : 0.14);
            polygon(svg, quad2.map(map), tone, step === 2 ? 0.3 : 0.14);
          }
          if (step >= 1) {
            const outline1: Point[] = caseId === 6 ? [d.ex, d.p1, d.ry] : [d.ly, d.p1, d.ex];
            const outline2: Point[] = caseId === 6 ? [d.ly, d.p2, d.tx] : [d.ry, d.p2, d.tx];
            for (const outline of [outline1, outline2]) {
              line(svg, map(outline[0]!), map(outline[1]!), d.connected ? 'warning' : 'accent', 2, '6 4');
              line(svg, map(outline[1]!), map(outline[2]!), d.connected ? 'warning' : 'accent', 2, '6 4');
            }
          }
          for (const [p, name] of [[d.p1, 'point1'], [d.p2, 'point2']] as [Point, string][]) {
            const s = map(p);
            dot(svg, s, 4.5, 'warning', true);
            const right = p[0] > 0.5;
            label(svg, s[0] + (right ? 8 : -8), s[1] + (p[1] > 0.5 ? -12 : 12), name, { align: right ? 'start' : 'end', size: 12 });
          }
          for (const p of filled) dot(svg, map(p), 6, 'reference');
          const lines = step === 0
            ? ['ClampToCell でセル内へ', 'point1・point2 を求める']
            : step === 1
              ? [`行列式 = ${d.det.toFixed(3)}`, d.connected ? '輪郭が交差 → 結合' : '輪郭は離れている']
              : d.connected ? [`Case${caseId}Connected`, '帯でつなぐ（五角形×2）'] : ['AddQuad × 2', '隅ごとに別の四角形'];
          box(svg, 12, oy + size + 34, width - 24, 64, lines, step === 2 ? (d.connected ? 'value' : 'reference') : 'neutral');
          return;
        }

        if (kind === 'surface-wall-split') {
          const kx = 0.55;
          const ky = 0.42;
          const maxDepth = examples['surface-wall-split'].max;
          // The island spans x 0.12..0.78 and y 0.14..0.82. Short "b" labels sit on its left,
          // the longer "a（bottom）" / "a+1（top）" labels on its right.
          const leftRoom = 40;
          const rightRoom = 96;
          const spanX = 0.66 + maxDepth * kx;
          const size = Math.min(230, (width - leftRoom - rightRoom - 8) / spanX);
          const depth = value;
          const startX = Math.max(4, (width - (leftRoom + spanX * size + rightRoom)) / 2);
          const ox = startX + leftRoom - 0.12 * size;
          // The far (z = depth) top edge of the island starts 52px below the frame top.
          const oy = 52 - 0.18 * size + depth * ky * size;
          // Lowest drawing = near bottom edge (z = 0) at the deepest wall, plus the normal arrow and its label.
          const contentBottom = 52 + (0.68 + maxDepth * ky) * size + 50;
          const boxY = contentBottom + 14;
          const height = Math.ceil(boxY + 64 + 16);
          const svg = canvas(stage, width, height, text[step]!);
          const project = (p: Point, z: number): Point => [ox + (p[0] + z * kx) * size, oy + (1 - p[1]) * size - z * ky * size];
          label(svg, width / 2, 20, `wallDepth = ${depth.toFixed(2)}`, { align: 'middle', bold: true, size: 13 });

          // Wall quads, drawn back to front (bottom outline lies behind the surface).
          const n = ISLAND.length;
          if (step >= 1) {
            for (let k = 0; k < n; k++) {
              const a = ISLAND[k]!;
              const b = ISLAND[(k + 1) % n]!;
              polygon(svg, [project(a, depth), project(b, depth), project(b, 0), project(a, 0)], 'warning', 0.22);
            }
          }
          polygon(svg, ISLAND.map((p) => project(p, 0)), 'value', step === 0 ? 0.34 : 0.22);

          if (step >= 1) {
            // The outline runs counterclockwise, so on the front edge we walk right -> left
            // (a = right end, b = left end) to keep the filled island on the right-hand side.
            const pa = ISLAND[1]!;
            const pb = ISLAND[0]!;
            const aBottom = project(pa, depth);
            const aTop = project(pa, 0);
            const bBottom = project(pb, depth);
            const bTop = project(pb, 0);
            dot(svg, aBottom, 5, 'warning');
            dot(svg, aTop, 5, 'success');
            dot(svg, bBottom, 5, 'warning');
            dot(svg, bTop, 5, 'success');
            keepInside(label(svg, aTop[0] + 8, aTop[1] + 14, 'a+1（top）', { align: 'start', size: 12 }), svg);
            keepInside(label(svg, aBottom[0] + 8, aBottom[1] - 12, 'a（bottom）', { align: 'start', size: 12 }), svg);
            keepInside(label(svg, bTop[0] - 8, bTop[1] + 14, 'b+1', { align: 'end', size: 12 }), svg);
            keepInside(label(svg, bBottom[0] - 8, bBottom[1] - 10, 'b', { align: 'end', size: 12 }), svg);
            if (step === 2) {
              polygon(svg, [aBottom, bBottom, bTop], 'heap', 0.3);
              const mid = project([(pa[0] + pb[0]) / 2, pa[1]], 0);
              arrow(svg, mid[0], mid[1], mid[0], mid[1] + 28, 'heap');
              label(svg, mid[0], mid[1] + 42, '外向き法線（−Y）', { align: 'middle', size: 12, tone: 'heap' });
            }
          }
          const lines = step === 0
            ? ['VoxelGridSurface', '上面だけ（z = 0）']
            : step === 1
              ? ['VoxelGridWall', `bottom = ${depth.toFixed(2)} / top = 0`]
              : ['(a, b, b+1) と (a, b+1, a+1)', 'top < bottom で表が外向き'];
          box(svg, 12, boxY, width - 24, 64, lines, step === 0 ? 'value' : step === 1 ? 'warning' : 'heap');
          return;
        }

        // wall-normal-split
        // Compact stacks the three strips; leave room so the light dial clears the note box.
        const height = compact ? 510 : 380;
        const svg = canvas(stage, width, height, text[step]!);
        const light = (value * Math.PI) / 180;
        const l: Point = [Math.cos(light), Math.sin(light)];
        const shade = (n: Point) => 0.12 + 0.88 * Math.max(0, dotP(norm(n), l));
        const panelW = compact ? width - 40 : (width - 60) / 3;
        const stripH = 46;
        const defs = svgEl(svg, 'defs', {});
        const seed = gradientSeed++;
        const gradient = (stops: [number, number][]) => {
          const id = `wall-shade-${seed}-${defs.childNodes.length}`;
          const g = document.createElementNS(svg.namespaceURI, 'linearGradient');
          g.setAttribute('id', id);
          for (const [offset, opacity] of stops) {
            const stop = document.createElementNS(svg.namespaceURI, 'stop');
            stop.setAttribute('offset', String(offset));
            stop.setAttribute('stop-color', palette.warning);
            stop.setAttribute('stop-opacity', opacity.toFixed(3));
            g.append(stop);
          }
          defs.append(g);
          return `url(#${id})`;
        };
        const na: Point = [0, 1];
        const nb: Point = [1, 0];
        const panels: { title: string; stops: [number, number][]; seam: boolean; tone: Tone }[] = [
          {
            title: '曲面: 法線を補間',
            stops: Array.from({ length: 9 }, (_, k) => {
              const t = k / 8;
              const angle = Math.PI / 2 - t * (Math.PI / 2);
              return [t, shade([Math.cos(angle), Math.sin(angle)])] as [number, number];
            }),
            seam: false,
            tone: 'neutral',
          },
          {
            title: '角を 1 組で共有',
            stops: [[0, shade(na)], [0.5, shade(add(na, nb))], [1, shade(nb)]],
            seam: false,
            tone: 'reference',
          },
          {
            title: '角を 2 組に複製',
            stops: [[0, shade(na)], [0.5, shade(na)], [0.5, shade(nb)], [1, shade(nb)]],
            seam: true,
            tone: 'value',
          },
        ];
        const visible = step + 1;
        panels.slice(0, visible).forEach((panel, index) => {
          const x = compact ? 20 : 20 + index * (panelW + 10);
          const y = compact ? 54 + index * 104 : 84;
          label(svg, x + panelW / 2, y - 16, panel.title, { align: 'middle', bold: true, size: 12, tone: panel.tone });
          svgEl(svg, 'rect', {
            x, y, width: panelW, height: stripH, rx: 4,
            fill: gradient(panel.stops), stroke: palette[panel.tone], 'stroke-width': 1.5,
          });
          if (panel.seam || index === 1) {
            line(svg, [x + panelW / 2, y - 4], [x + panelW / 2, y + stripH + 4], panel.tone, 1.4, panel.seam ? undefined : '3 3');
          }
          label(svg, x + panelW * 0.25, y + stripH + 14, '面 A', { align: 'middle', size: 12 });
          label(svg, x + panelW * 0.75, y + stripH + 14, '面 B', { align: 'middle', size: 12 });
        });
        // Light direction indicator.
        const cx = width / 2;
        const cy = compact ? 54 + 3 * 104 + 10 : 220;
        svgEl(svg, 'circle', { cx, cy, r: 26, fill: 'none', stroke: palette.neutral, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' });
        arrow(svg, cx + l[0] * 26, cy - l[1] * 26, cx, cy, 'warning');
        label(svg, cx + 36, cy, `光 ${value}°`, { align: 'start', size: 12 });
        const lines = step === 0
          ? ['曲面: 隣の交点と法線を共有', '明るさがなめらかに変化']
          : step === 1
            ? ['1 組で共有: 平均法線', '角の明るさが両面ににじむ']
            : ['2 組に複製: normals[a] / [b]', '角で明るさがくっきり切り替わる'];
        box(svg, 12, height - 76, width - 24, 60, lines, step === 0 ? 'neutral' : step === 1 ? 'reference' : 'value');
      },
    });
  },
} satisfies VizModule;
