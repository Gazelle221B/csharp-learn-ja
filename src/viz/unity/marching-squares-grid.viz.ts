import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

type Point = [number, number];
const f = Math.fround;

const examples = {
  overview: { title: 'Marching Squares 全体の流れ', control: 'チャンク解像度', min: 4, max: 12, step: 2, initial: 8 },
  'chunk-grid': { title: 'チャンク分割とギャップセル', control: 'クリック X', min: -0.8, max: 0.8, step: 0.2, initial: 0 },
  'cell-cases': { title: '16通りのセル構成とビットマスク', control: 'cellType (0〜15)', min: 0, max: 15, step: 1, initial: 7 },
  'stencil-brush': { title: '四角形と円形ステンシルの比較', control: '半径 radius', min: 1, max: 3, step: 1, initial: 2 },
  'vertex-cache': { title: '1次元頂点キャッシュの再利用', control: '処理する列 x', min: 0, max: 3, step: 1, initial: 1 },
  'edge-crossing': { title: '中点固定と厳密交点の比較', control: '円の半径 r', min: 0.25, max: 0.45, step: 0.02, initial: 0.33 },
};
type Kind = keyof typeof examples;

const CASE_TRIANGLES = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 2];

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
    stroke: palette[tone], 'stroke-width': width,
  };
  if (dash) attrs['stroke-dasharray'] = dash;
  return svgEl(svg, 'line', attrs);
}

function polygon(svg: SVGSVGElement, pts: Point[], tone: Tone, opacity = 0.24) {
  return svgEl(svg, 'polygon', {
    points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '),
    fill: palette[tone], 'fill-opacity': opacity,
    stroke: palette[tone], 'stroke-width': 1.8, 'stroke-linejoin': 'round',
  });
}

function dot(svg: SVGSVGElement, p: Point, r: number, tone: Tone, hollow = false) {
  return svgEl(svg, 'circle', {
    cx: p[0], cy: p[1], r,
    fill: hollow ? 'var(--viz-surface, #fff)' : palette[tone],
    stroke: palette[tone], 'stroke-width': 1.8,
  });
}

// Polygons in normalized cell coordinates [0..1] x [0..1] (y up), matching VoxelGrid.TriangulateCell.
function cellPolygons(
  cellType: number,
  axPos = 0.5,
  ayPos = 0.5,
  byPos = 0.5,
  cxPos = 0.5,
): Point[][] {
  const a: Point = [0, 0];
  const b: Point = [1, 0];
  const c: Point = [0, 1];
  const d: Point = [1, 1];
  const ax: Point = [axPos, 0];
  const ay: Point = [0, ayPos];
  const by: Point = [1, byPos];
  const cx: Point = [cxPos, 1];
  switch (cellType) {
    case 0: return [];
    case 1: return [[a, ay, ax]];
    case 2: return [[b, ax, by]];
    case 3: return [[a, ay, by, b]];
    case 4: return [[c, cx, ay]];
    case 5: return [[a, c, cx, ax]];
    case 6: return [[b, ax, by], [c, cx, ay]];
    case 7: return [[a, c, cx, by, b]];
    case 8: return [[d, by, cx]];
    case 9: return [[a, ay, ax], [d, by, cx]];
    case 10: return [[ax, cx, d, b]];
    case 11: return [[b, a, ay, cx, d]];
    case 12: return [[ay, c, d, by]];
    case 13: return [[c, d, by, ax, a]];
    case 14: return [[d, b, ax, ay, c]];
    case 15: return [[a, c, d, b]];
    default: return [];
  }
}

function analyzeEdgeCrossing(r: number) {
  const res = 8;
  const voxelSize = f(1 / res);
  const pos = (i: number) => f((i + 0.5) * voxelSize);
  const sqrRadius = f(r * r);
  const state: boolean[][] = Array.from({ length: res }, (_, y) =>
    Array.from({ length: res }, (_, x) => {
      const dx = f(pos(x) - 0.5);
      const dy = f(pos(y) - 0.5);
      return f(f(dx * dx) + f(dy * dy)) <= sqrRadius;
    }),
  );
  const row = 5;
  const dySample = f(pos(row) - 0.5); // 0.6875 - 0.5 = 0.1875
  const dxSample = f(Math.sqrt(Math.max(0, f(sqrRadius - f(dySample * dySample)))));
  const xExactSample = f(0.5 + dxSample);
  let xMidSample = 0.75;
  for (let x = 4; x < res - 1; x++) {
    if (state[row]![x] !== state[row]![x + 1]) {
      xMidSample = f((pos(x) + pos(x + 1)) * 0.5);
      break;
    }
  }
  return { res, voxelSize, pos, sqrRadius, state, dySample, dxSample, xExactSample, xMidSample };
}
function formatCaseBits(cellType: number) {
  const a = cellType & 1 ? 1 : 0;
  const b = cellType & 2 ? 1 : 0;
  const c = cellType & 4 ? 1 : 0;
  const d = cellType & 8 ? 1 : 0;
  return { a, b, c, d, bits: `${d}${c}${b}${a}` };
}

function notes(kind: Kind, value: number): string[] {
  if (kind === 'overview') {
    const res = Math.round(value);
    const totalVoxels = (res * 2) * (res * 2);
    return [
      `2×2チャンク（各${res}×${res}）で空間を計${totalVoxels}個のボクセルへ分けます。編集時は影響チャンクだけ再構築します。`,
      '第1回では4隅のオン・オフを4ビットの番号（0〜15）へ変換し、辺の中点を使って時計回りの三角形を張ります。',
      '第2回では1次元の行キャッシュで頂点を共有し、辺上の厳密交点を平方根で求めて滑らかな曲線を描きます。',
    ];
  }
  if (kind === 'chunk-grid') {
    const voxelSize = f(1 / 8);
    const centerX = Math.floor(f((value + 1) / voxelSize));
    const xStart = Math.max(0, Math.floor((centerX - 1 - 1) / 8));
    const xEnd = Math.min(1, Math.floor((centerX + 1) / 8));
    return [
      `8×8チャンク×2（voxelSize=0.125, radius=1）で X=${value.toFixed(1)} を整数格子 centerX=${centerX} へ直します。`,
      `継ぎ目のギャップセルは隣のチャンクを読むため、xStart−1 を含めてチャンク [${xStart}..${xEnd}] を更新します。`,
      '更新ループは xEnd→xStart、yEnd→yStart の逆順で回し、隣の更新を先に済ませてから自分の継ぎ目を三角化します。',
    ];
  }
  if (kind === 'cell-cases') {
    const k = Math.round(value);
    const { a, b, c, d, bits } = formatCaseBits(k);
    const tris = CASE_TRIANGLES[k]!;
    return [
      `左下a=${a}(1)・右下b=${b}(2)・左上c=${c}(4)・右上d=${d}(8) をビット和でまとめると 2進 ${bits}₂ = ケース ${k} です。`,
      `オンとオフが切り替わる辺の中点を選びます。ケース ${k} は ${tris} 枚の三角形（${tris * 3} インデックス）を作ります。`,
      '全16通りで XY 平面の −Z 側から見て時計回り（外積の Z < 0）に頂点を並べ、表面法線を −Z にそろえます。',
    ];
  }
  if (kind === 'stencil-brush') {
    const r = Math.round(value);
    const sqCount = (2 * r + 1) * (2 * r + 1);
    let ciCount = 0;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) ciCount++;
    return [
      `半径 r=${r} のとき、走査範囲 [center−${r} .. center+${r}] は一辺 ${2 * r + 1} マスで最大 ${sqCount} 個を調べます。`,
      `四角形は範囲内の ${sqCount} 個すべてを塗り、円形は x²+y² <= ${r * r} を満たす ${ciCount} 個だけを塗ります。`,
      'fillType を false にすると同じステンシルで穴を開けられ、中点固定では斜め45度の階段状輪郭になります。',
    ];
  }
  if (kind === 'vertex-cache') {
    const col = Math.round(value);
    const ci = col * 2;
    return [
      `各行のキャッシュ配列は長さ resolution×2+1 です。行を進めるとき SwapRowCaches で rowCacheMin と rowCacheMax を入れ替えます。`,
      `列 x=${col}（添字 i=${ci}）では上辺 c–d を rowCacheMax[${ci + 1}, ${ci + 2}] へ、右辺 b–d を edgeCacheMax へ登録します。`,
      '左隣と下隣の頂点番号は既にキャッシュにあるため、同じ座標の頂点を二重登録せずに三角形を共有できます。',
    ];
  }
  const { dySample, dxSample, xExactSample, xMidSample } = analyzeEdgeCrossing(f(value));
  const r = f(value);
  return [
    `8×8格子（voxelSize=0.125）の水平線 y=0.6875（dy=${dySample.toFixed(4)}）を見ます。半径 r=${r.toFixed(2)} の第1回は辺の中点 ${xMidSample.toFixed(4)} へ固定します。`,
    `第2回は dx = √(r² − dy²) = ${dxSample.toFixed(4)} から厳密交点 x = ${xExactSample.toFixed(4)} を求め、円周上へ頂点を置きます。`,
    '両端の state が同じになった辺は番兵値 float.MinValue へ戻し、未交差と交点座標を 1 つの float で区別します。',
  ];
}

export default {
  title: 'Marching Squares の格子・16ケース・頂点キャッシュ・厳密交点',
  summary: 'チャンク分割、16通りのビットマスク三角化、四角形と円形ステンシル、1次元頂点キャッシュ、平方根による厳密交点を操作して追います。',
  mount(el, ctx, props = {}) {
    const kind: Kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? (props.kind as Kind)
      : 'overview';
    const example = examples[kind];
    let value = example.initial;

    return mountPlayer(el, ctx, {
      title: example.title,
      summary: notes(kind, value).join(' '),
      steps: () => notes(kind, value),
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
        output.textContent = String(value);
        input.addEventListener('input', () => {
          value = Number(input.value);
          output.textContent = Number.isInteger(example.step) ? String(Math.round(value)) : value.toFixed(2);
          reset();
        });
        field.append(name, input, output);
        controls.append(field);
      },
      render(stage, step, width) {
        const compact = width < 460;
        const height = (kind === 'stencil-brush' || kind === 'edge-crossing') && compact ? 470 : 390;
        const svg = canvas(stage, width, height, notes(kind, value)[step]!);
        const mid = width / 2;

        if (kind === 'overview') {
          const res = Math.round(value);
          const gridSize = Math.min(width - 48, 210);
          const ox = mid - gridSize / 2;
          const oy = 46;
          const stepPx = gridSize / (res * 2);
          label(svg, mid, 22, `2×2 チャンク（各 ${res}×${res}）`, { align: 'middle', bold: true, size: 13 });
          for (let i = 0; i <= res * 2; i++) {
            const isSeam = i === 0 || i === res || i === res * 2;
            const t: Tone = isSeam ? (step === 0 ? 'warning' : 'neutral') : 'neutral';
            const w = isSeam ? 2 : 0.7;
            line(svg, [ox + i * stepPx, oy], [ox + i * stepPx, oy + gridSize], t, w);
            line(svg, [ox, oy + i * stepPx], [ox + gridSize, oy + i * stepPx], t, w);
          }
          const cx = ox + gridSize * 0.5;
          const cy = oy + gridSize * 0.5;
          const rad = gridSize * 0.34;
          if (step === 1) {
            const pts: Point[] = [];
            for (let k = 0; k < 8; k++) {
              const ang = (k * Math.PI) / 4;
              pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
            }
            polygon(svg, pts, 'reference', 0.25);
          } else if (step === 2) {
            svgEl(svg, 'circle', {
              cx, cy, r: rad,
              fill: palette.value, 'fill-opacity': 0.24,
              stroke: palette.value, 'stroke-width': 2.2,
            });
            for (let k = 0; k < 12; k++) {
              const ang = (k * Math.PI) / 6;
              dot(svg, [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad], 3.2, 'heap');
            }
          } else {
            svgEl(svg, 'rect', {
              x: ox, y: oy, width: gridSize / 2, height: gridSize / 2,
              fill: palette.reference, 'fill-opacity': 0.12, stroke: 'none',
            });
            svgEl(svg, 'rect', {
              x: ox + gridSize / 2, y: oy + gridSize / 2, width: gridSize / 2, height: gridSize / 2,
              fill: palette.value, 'fill-opacity': 0.12, stroke: 'none',
            });
          }
          const summaryLines = step === 0
            ? [`計 ${(res * 2) * (res * 2)} ボクセルを4分割`, '影響チャンクのみ再構築']
            : step === 1
              ? ['第1回: 16ケースと中点三角化', 'ギャップセルで継ぎ目を結合']
              : ['第2回: 1次元キャッシュ + 厳密交点', '重複頂点を削減し滑らかな曲線へ'];
          box(svg, 12, 282, width - 24, 86, summaryLines, step === 2 ? 'value' : 'reference');
          return;
        }

        if (kind === 'chunk-grid') {
          const gridW = Math.min(width - 40, 240);
          const ox = mid - gridW / 2;
          const oy = 46;
          const cell = gridW / 16;
          const voxelSize = f(1 / 8);
          const clickVoxelX = Math.floor(f((value + 1) / voxelSize));
          const xStart = Math.max(0, Math.floor((clickVoxelX - 2) / 8));
          const xEnd = Math.min(1, Math.floor((clickVoxelX + 1) / 8));
          label(svg, mid, 22, `X = ${value.toFixed(1)} → centerX = ${clickVoxelX}（radius=1）`, { align: 'middle', bold: true, size: 13 });

          for (let cy = 0; cy < 2; cy++) {
            for (let cx = 0; cx < 2; cx++) {
              const active = cx >= xStart && cx <= xEnd;
              const rx = ox + cx * gridW / 2;
              const ry = oy + (1 - cy) * gridW / 2;
              svgEl(svg, 'rect', {
                x: rx, y: ry, width: gridW / 2, height: gridW / 2,
                fill: active ? palette.reference : palette.neutral,
                'fill-opacity': active ? 0.16 : 0.04,
                stroke: active ? palette.reference : palette.neutral,
                'stroke-width': 2,
              });
              label(svg, rx + gridW / 4, ry + gridW / 4, `(${cx},${cy})`, { align: 'middle', size: 12, bold: active });
            }
          }
          for (let i = 1; i < 16; i++) {
            if (i === 8) continue;
            line(svg, [ox + i * cell, oy], [ox + i * cell, oy + gridW], 'neutral', 0.5);
            line(svg, [ox, oy + i * cell], [ox + gridW, oy + i * cell], 'neutral', 0.5);
          }
          // Seam highlight
          if (step >= 1) {
            line(svg, [ox + gridW / 2, oy], [ox + gridW / 2, oy + gridW], 'warning', 3);
            line(svg, [ox, oy + gridW / 2], [ox + gridW, oy + gridW / 2], 'warning', 3);
          }
          // Click marker
          const px = ox + ((value + 1) / 2) * gridW;
          const py = oy + gridW / 2;
          dot(svg, [px, py], 6, 'heap');
          if (step === 2 && xStart < xEnd) {
            arrow(svg, ox + gridW * 0.72, oy + 22, ox + gridW * 0.28, oy + 22, 'value');
          }
          const lines = step === 0
            ? [`centerX = Floor((${value.toFixed(1)} + 1) / 0.125) = ${clickVoxelX}`, '既定8×8格子（radius=1）へ変換']
            : step === 1
              ? [`更新チャンク X = [${xStart}..${xEnd}]`, '左端の変化は左隣の継ぎ目へ伝播']
              : ['逆順ループ: yEnd→yStart, xEnd→xStart', '隣の更新後にギャップセルを三角化'];
          box(svg, 12, 300, width - 24, 74, lines, step === 2 ? 'value' : 'reference');
          return;
        }

        if (kind === 'cell-cases') {
          const k = Math.round(value);
          const { a, b, c, d, bits } = formatCaseBits(k);
          const size = Math.min(width - 110, 170);
          const ox = mid - size / 2;
          const oy = 56;
          const toSvg = ([nx, ny]: Point): Point => [ox + nx * size, oy + (1 - ny) * size];

          label(svg, mid, 22, `ケース ${k}（2進 ${bits}₂） / 三角形 ${CASE_TRIANGLES[k]} 枚`, { align: 'middle', bold: true, size: 13 });

          // Cell frame
          svgEl(svg, 'rect', {
            x: ox, y: oy, width: size, height: size,
            fill: 'none', stroke: palette.neutral, 'stroke-width': 1.5, 'stroke-dasharray': '5 3',
          });

          // Triangulated polygons
          const polys = cellPolygons(k);
          if (step >= 1) {
            for (const poly of polys) {
              const sp = poly.map(toSvg);
              polygon(svg, sp, 'reference', step === 2 ? 0.28 : 0.16);
              if (step === 2 && sp.length > 3) {
                for (let t = 2; t < sp.length - 1; t++) {
                  line(svg, sp[0]!, sp[t]!, 'value', 1.5, '4 3');
                }
              }
            }
          }

          // Edge midpoints when state differs
          const midEdges: [boolean, Point][] = [
            [a !== b, [0.5, 0]],
            [a !== c, [0, 0.5]],
            [b !== d, [1, 0.5]],
            [c !== d, [0.5, 1]],
          ];
          if (step >= 1) {
            for (const [crossed, pt] of midEdges) {
              if (crossed) dot(svg, toSvg(pt), 5, 'heap');
            }
          }

          // 4 corners
          const corners: [string, Point, number, number, number][] = [
            ['a(1)', [0, 0], a, -12, 16],
            ['b(2)', [1, 0], b, 12, 16],
            ['c(4)', [0, 1], c, -12, -16],
            ['d(8)', [1, 1], d, 12, -16],
          ];
          for (const [name, pt, on, dx, dy] of corners) {
            const p = toSvg(pt);
            dot(svg, p, 7, on ? 'value' : 'neutral', !on);
            label(svg, p[0] + dx, p[1] + dy, name, {
              align: dx < 0 ? 'end' : 'start',
              size: 12,
              bold: Boolean(on),
              tone: on ? 'value' : 'neutral',
            });
          }

          const detail = step === 0
            ? [`cellType = ${a}*1 | ${b}*2 | ${c}*4 | ${d}*8 = ${k}`, `オンの角: ${a + b + c + d} 個`]
            : step === 1
              ? [`辺の中点: ${midEdges.filter(([x]) => x).length} 個が交差`, `図形: ${polys.length} 個の凸多角形`]
              : [`三角形 ${CASE_TRIANGLES[k]} 枚（${CASE_TRIANGLES[k]! * 3} 添字）`, '−Z から時計回り・法線 (0,0,−1)'];
          box(svg, 12, 286, width - 24, 84, detail, step === 2 ? 'value' : 'reference');
          return;
        }

        if (kind === 'stencil-brush') {
          const r = Math.round(value);
          const n = 7;
          const center = 3;
          const panelW = compact ? width - 24 : (width - 36) / 2;
          const cell = Math.min(Math.floor((panelW - 24) / n), compact ? 20 : 26);
          const gridPx = cell * n;

          for (let mode = 0; mode < 2; mode++) {
            const isCircle = mode === 1;
            const cx = compact ? mid : (mode === 0 ? 12 + panelW / 2 : width - 12 - panelW / 2);
            const ox = cx - gridPx / 2;
            const oy = compact ? (mode === 0 ? 42 : 228) : 58;
            let count = 0;
            for (let y = 0; y < n; y++) {
              for (let x = 0; x < n; x++) {
                const dx = x - center, dy = y - center;
                const inside = isCircle ? (dx * dx + dy * dy <= r * r) : (Math.abs(dx) <= r && Math.abs(dy) <= r);
                const erased = step === 2 && dx * dx + dy * dy <= 1;
                const filled = inside && !erased;
                if (filled) count++;
                svgEl(svg, 'rect', {
                  x: ox + x * cell, y: oy + (n - 1 - y) * cell, width: cell - 1, height: cell - 1,
                  fill: filled ? palette[isCircle ? 'value' : 'reference'] : 'none',
                  'fill-opacity': filled ? 0.35 : 0,
                  stroke: palette.neutral, 'stroke-width': 0.8,
                });
                dot(svg, [ox + (x + 0.5) * cell, oy + (n - 1 - y + 0.5) * cell], 2.4, filled ? (isCircle ? 'value' : 'reference') : 'neutral', !filled);
              }
            }
            label(svg, cx, oy - 16, `${isCircle ? '円形' : '四角形'} (${count} 個)`, {
              align: 'middle', bold: true, size: 12, tone: isCircle ? 'value' : 'reference',
            });
          }

          const boxY = compact ? 388 : 286;
          const info = step === 0
            ? [`半径 r=${r}、走査幅 ${2 * r + 1}×${2 * r + 1}`, 'XStart..XEnd と YStart..YEnd']
            : step === 1
              ? [`円形判定: x² + y² <= ${r * r}`, '角のボクセルが丸く削れる']
              : ['中央を fillType=false で消去', '塗りと消しを同じ型で処理'];
          box(svg, 12, boxY, width - 24, 72, info, 'reference');
          return;
        }

        if (kind === 'vertex-cache') {
          const col = Math.round(value);
          const cells = 4;
          const gridW = Math.min(width - 72, 270);
          const cellPx = gridW / cells;
          const ox = mid - gridW / 2;
          const oy = 96;

          label(svg, mid, 22, `列 x = ${col}（キャッシュ添字 i = ${col * 2}）`, { align: 'middle', bold: true, size: 13 });
          // Row cache bands
          line(svg, [ox - 8, oy + cellPx], [ox + gridW + 8, oy + cellPx], 'value', 4);
          line(svg, [ox - 8, oy], [ox + gridW + 8, oy], 'reference', 4);
          label(svg, ox, oy - 22, 'rowCacheMax（上段）', { size: 12, tone: 'reference', bold: true });
          label(svg, ox, oy + cellPx + 24, 'rowCacheMin（下段）', { size: 12, tone: 'value', bold: true });

          // Cells
          for (let x = 0; x < cells; x++) {
            const active = x === col;
            svgEl(svg, 'rect', {
              x: ox + x * cellPx, y: oy, width: cellPx, height: cellPx,
              fill: active ? palette.reference : 'none',
              'fill-opacity': active ? 0.16 : 0,
              stroke: active ? palette.reference : palette.neutral,
              'stroke-width': active ? 2.2 : 1,
            });
          }

          // Vertical edge caches for current cell
          const leftX = ox + col * cellPx;
          const rightX = leftX + cellPx;
          dot(svg, [leftX, oy + cellPx / 2], 5.5, 'heap');
          dot(svg, [rightX, oy + cellPx / 2], 5.5, 'warning');
          label(svg, leftX, oy + cellPx / 2 - 16, 'eMin', { align: 'middle', size: 12, tone: 'heap' });
          label(svg, rightX, oy + cellPx / 2 + 16, 'eMax', { align: 'middle', size: 12, tone: 'warning' });

          // Row cache dots
          for (let s = 0; s <= cells * 2; s++) {
            const px = ox + (s / 2) * cellPx;
            const reused = s >= col * 2 && s <= col * 2 + 2;
            dot(svg, [px, oy], reused ? 5 : 3, reused ? 'reference' : 'neutral');
            dot(svg, [px, oy + cellPx], reused ? 5 : 3, reused ? 'value' : 'neutral');
          }

          const lines = step === 0
            ? ['SwapRowCaches() で参照交換', '下段の頂点番号を再利用']
            : step === 1
              ? [`rowCacheMax[${col * 2 + 1}, ${col * 2 + 2}] を登録`, 'edgeCacheMin ← edgeCacheMax']
              : ['頂点番号だけ三角形へ追加', '重複頂点を 0 個へ削減'];
          box(svg, 12, 276, width - 24, 92, lines, step === 2 ? 'value' : 'reference');
          return;
        }

        // kind === 'edge-crossing'
        const r = f(value);
        const { res, voxelSize, pos, sqrRadius, state, dxSample, xExactSample, xMidSample } = analyzeEdgeCrossing(r);
        const horizFrac = (x: number, y: number, exact: boolean) => {
          const s0 = state[y]![x]!, s1 = state[y]![x + 1]!;
          if (!exact || s0 === s1) return 0.5;
          const dy = f(pos(y) - 0.5);
          const dx = f(Math.sqrt(Math.max(0, f(sqrRadius - f(dy * dy)))));
          const hit = s0 ? f(0.5 + dx) : f(0.5 - dx);
          return Math.max(0, Math.min(1, (hit - pos(x)) / voxelSize));
        };
        const vertFrac = (x: number, y: number, exact: boolean) => {
          const s0 = state[y]![x]!, s1 = state[y + 1]![x]!;
          if (!exact || s0 === s1) return 0.5;
          const dx = f(pos(x) - 0.5);
          const dy = f(Math.sqrt(Math.max(0, f(sqrRadius - f(dx * dx)))));
          const hit = s0 ? f(0.5 + dy) : f(0.5 - dy);
          return Math.max(0, Math.min(1, (hit - pos(y)) / voxelSize));
        };
        const panelW = compact ? width - 24 : (width - 36) / 2;
        const size = Math.min(panelW - 36, compact ? 132 : 165);

        for (let mode = 0; mode < 2; mode++) {
          const isExact = mode === 1;
          const cx = compact ? mid : (mode === 0 ? 12 + panelW / 2 : width - 12 - panelW / 2);
          const ox = cx - size / 2;
          const oy = compact ? (mode === 0 ? 40 : 215) : 58;
          const mapPt = (nx: number, ny: number): Point => [ox + nx * size, oy + (1 - ny) * size];

          label(svg, cx, oy - 16, isExact ? '第2回: 厳密交点' : '第1回: 中点固定', {
            align: 'middle', bold: true, size: 12, tone: isExact ? 'value' : 'reference',
          });

          // 8x8 voxel grid lines and sample row y=0.6875 highlight
          for (let g = 0; g < res; g++) {
            const cPos = pos(g);
            line(svg, mapPt(pos(0), cPos), mapPt(pos(res - 1), cPos), g === 5 ? 'warning' : 'neutral', g === 5 ? 1.0 : 0.45);
            line(svg, mapPt(cPos, pos(0)), mapPt(cPos, pos(res - 1)), 'neutral', 0.45);
          }

          // Triangulate every 7x7 cell using true midpoints or exact crossings
          for (let y = 0; y < res - 1; y++) {
            for (let x = 0; x < res - 1; x++) {
              const ct = (state[y]![x]! ? 1 : 0)
                | (state[y]![x + 1]! ? 2 : 0)
                | (state[y + 1]![x]! ? 4 : 0)
                | (state[y + 1]![x + 1]! ? 8 : 0);
              if (ct === 0) continue;
              const ax = horizFrac(x, y, isExact);
              const ay = vertFrac(x, y, isExact);
              const by = vertFrac(x + 1, y, isExact);
              const cxFrac = horizFrac(x, y + 1, isExact);
              const polys = cellPolygons(ct, ax, ay, by, cxFrac);
              for (const poly of polys) {
                const worldPoly = poly.map(([lx, ly]) => mapPt(pos(x) + lx * voxelSize, pos(y) + ly * voxelSize));
                polygon(svg, worldPoly, isExact ? 'value' : 'reference', 0.24);
              }
            }
          }

          // Reference circle and highlighted crossing on horizontal edge y=0.6875
          svgEl(svg, 'circle', {
            cx: ox + 0.5 * size, cy: oy + 0.5 * size, r: r * size,
            fill: 'none', stroke: palette.neutral, 'stroke-width': 1.3, 'stroke-dasharray': '4 3',
          });
          if (step >= 1) {
            dot(svg, mapPt(isExact ? xExactSample : xMidSample, pos(5)), 5, 'heap');
          }
        }

        const boxY = compact ? 378 : 274;
        const textLines = step === 0
          ? [`半径 r = ${r.toFixed(2)}、中心 (0.5, 0.5)`, `第1回は y=0.6875 の中点 x = ${xMidSample.toFixed(4)}`]
          : step === 1
            ? [`dx = √(r² − dy²) = ${dxSample.toFixed(4)}`, `厳密交点 xEdge = ${xExactSample.toFixed(4)}`]
            : ['同状態なら float.MinValue', '未交差を番兵値で判別'];
        box(svg, 12, boxY, width - 24, 82, textLines, step === 2 ? 'value' : 'reference');
      },
    });
  },
} satisfies VizModule;
