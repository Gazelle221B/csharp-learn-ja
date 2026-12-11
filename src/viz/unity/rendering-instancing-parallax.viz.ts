import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

const kinds = ['draw-paths', 'instance-table', 'parallax-offset', 'raymarch'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'draw-paths': 'Unity がどの描き方を選ぶか',
  'instance-table': 'インスタンスごとの値の表',
  'parallax-offset': '1回だけ読んで UV をずらす',
  'raymarch': '光線を少しずつ進めて交わる所を探す',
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

const line = (svg: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, tone: Tone, width = 1.4, dash = '') =>
  svgEl(svg, 'line', {
    x1, y1, x2, y2, stroke: palette[tone], 'stroke-width': width,
    ...(dash && { 'stroke-dasharray': dash }),
  });

const circle = (svg: SVGSVGElement, x: number, y: number, r: number, fill: string, stroke = 'none', extra: Record<string, string | number> = {}) =>
  svgEl(svg, 'circle', { cx: x, cy: y, r, fill, stroke, ...extra });

const fixed = (value: number, digits = 2) => {
  const text = value.toFixed(digits);
  return /^-0(\.0+)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
};
const mix = (a: Tone, percent: number) => `color-mix(in srgb, ${palette[a]} ${Math.round(percent)}%, ${surface})`;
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

// ---- draw-paths ------------------------------------------------------------------------------------
// 同じ形・同じマテリアルの物を N 個描くとき、Unity がどの描き方を選ぶかです（第19回のテストで確かめた順番）。
// ・SRP Batcher がオンで、物ごとの値（MaterialPropertyBlock）がない物 → SRP Batcher（インスタンシングはオンでも使わない）
// ・物ごとの値がある物は SRP Batcher から外れる → インスタンシングがオンならインスタンシング、オフなら1つずつ準備し直して描く
// ・SRP Batcher がオフ → インスタンシングがオンならインスタンシング、オフなら1つずつ
// インスタンシングの1回に入る数は、1つ分の値の大きさで決まります。この図では 250 とします（例）。

interface PathState { srp: number; instancing: number; colors: number; count: number }
const PerBatch = 250;
type Path = 'srp' | 'instancing' | 'single' | 'single-reprep';
const onOff = ['オフ', 'オン'];
const colorNames = ['なし', 'あり'];

function choosePath(s: PathState): Path {
  if (s.srp && !s.colors) return 'srp';
  if (s.instancing) return 'instancing';
  return s.srp ? 'single-reprep' : 'single';
}

function pathDraws(s: PathState) {
  return choosePath(s) === 'instancing' ? Math.ceil(s.count / PerBatch) : s.count;
}

const pathNames: Record<Path, string> = {
  srp: 'SRP Batcher',
  instancing: 'GPU インスタンシング',
  single: '1つずつ',
  'single-reprep': '1つずつ（準備し直す）',
};

function pathNotes(s: PathState): string[] {
  const path = choosePath(s);
  const draws = pathDraws(s);
  const why = path === 'srp'
    ? (s.instancing ? 'SRP Batcher がオンで、物ごとの色もないので、SRP Batcher を使います。インスタンシングもオンですが、SRP Batcher が先です。' : 'SRP Batcher がオンで、物ごとの色もないので、SRP Batcher を使います。')
    : path === 'instancing'
      ? (s.srp ? '物ごとの色（MaterialPropertyBlock）を入れた物は、SRP Batcher から外れます。インスタンシングがオンなので、外れた物をまとめて描きます。' : 'SRP Batcher がオフで、インスタンシングがオンなので、まとめて描きます。')
      : path === 'single-reprep'
        ? '物ごとの色を入れた物は SRP Batcher から外れます。インスタンシングもオフなので、1つずつ描き、そのたびに描く前の準備をやり直します。'
        : 'SRP Batcher もインスタンシングもオフなので、1つずつ描きます。';
  const drawText = path === 'instancing'
    ? `1回の表に ${PerBatch} 個入るとすると、${s.count} 個は ⌈${s.count} ÷ ${PerBatch}⌉ ＝ ${draws} 回で描けます。`
    : `1つの物に1回なので、${s.count} 個なら ${draws} 回描きます。`;
  const merit = path === 'srp'
    ? '描く回数は減りませんが、マテリアルの値を GPU に置いたままにするので、描く前の準備がとても軽くなります（テストでは 1000 個で準備 6 回）。'
    : path === 'instancing'
      ? '同じ形を、インスタンスの番号を変えながら何個も描く命令にまとめます。物ごとの位置と色は、番号ごとの表から読みます。'
      : path === 'single-reprep'
        ? 'テストでは、1000 個の球で描く準備も 1003 回になりました。色を変えたいだけなら、インスタンシングをオンにすると、まとめて描けます。'
        : '同じマテリアルなので準備は少ないですが、描く命令は物の数だけ出します。';
  return [
    `SRP Batcher ${onOff[s.srp]}・インスタンシング ${onOff[s.instancing]}・物ごとの色 ${colorNames[s.colors]} です。${why}`,
    `描く回数：${drawText}`,
    `${pathNames[path]}：${merit}`,
  ];
}

function renderPaths(stage: HTMLElement, step: number, width: number, s: PathState, description: string) {
  const w = Math.min(width, 480);
  const h = 280;
  const svg = canvas(stage, w, h, description);
  const path = choosePath(s);
  const chosen = path === 'single-reprep' ? 'single' : path;
  // 上：3つの描き方の箱を縦に並べます。選ばれた箱を太く塗ります。
  const boxes: { id: 'srp' | 'instancing' | 'single'; name: string; tone: Tone }[] = [
    { id: 'srp', name: 'SRP Batcher', tone: 'value' },
    { id: 'instancing', name: 'GPU インスタンシング', tone: 'reference' },
    { id: 'single', name: '1つずつ', tone: 'warning' },
  ];
  // 箱の右には、その仕組みのスイッチ（オンかオフか）を書きます。
  const switches: Partial<Record<'srp' | 'instancing' | 'single', string>> = {
    srp: onOff[s.srp], instancing: onOff[s.instancing],
  };
  boxes.forEach((box, index) => {
    const y = 8 + index * 32;
    const active = box.id === chosen;
    rect(svg, 10, y, w - 20, 26, mix(box.tone, active ? 32 : 6), palette[box.tone],
      { rx: 6, 'stroke-width': active ? 3 : 1, 'stroke-opacity': active ? 1 : 0.4 });
    label(svg, 22, y + 13, `${active ? '▶ ' : ''}${box.name}`, { size: 12, bold: active });
    const state = switches[box.id];
    if (state) label(svg, w - 22, y + 13, state, { size: 12, align: 'end', bold: state === 'オン' });
  });
  // 真ん中：物の数と、描く回数の棒。
  const left = 84;
  const room = w - left - 52;
  const rows = [
    { name: '物の数', value: s.count, tone: 'neutral' as Tone },
    { name: '描く回数', value: pathDraws(s), tone: (chosen === 'srp' ? 'value' : chosen === 'instancing' ? 'reference' : 'warning') as Tone },
  ];
  rows.forEach((row, index) => {
    const y = 112 + index * 32;
    const active = index === 0 || step >= 1;
    label(svg, 10, y + 10, row.name, { size: 12, bold: active });
    rect(svg, left, y, room, 20, mix('neutral', 6), palette.neutral, { 'stroke-opacity': 0.3 });
    const filled = Math.max(2, room * (row.value / 1000));
    if (active && index === 0 && s.colors) {
      // 物ごとの色があるときは、物の数の棒を色とりどりに塗ります。
      const segments = 12;
      for (let k = 0; k < segments; k++) {
        rect(svg, left + (filled * k) / segments, y, filled / segments + 0.5, 20, instanceColors[k % instanceColors.length]!);
      }
    } else if (active) {
      rect(svg, left, y, filled, 20, mix(row.tone, 70));
    }
    label(svg, left + room + 6, y + 10, active ? String(row.value) : '?', { size: 12, bold: active });
  });
  // 一番下：描く前の準備がどうなるか。
  const prep = path === 'srp' ? '準備：値は GPU に置いたまま（軽い）'
    : path === 'single-reprep' ? '準備：1つごとにやり直す（重い）'
      : path === 'instancing' ? '準備：まとめた1回ごとに表を送る' : '準備：同じマテリアルなら少ない';
  if (step >= 2) {
    rect(svg, 10, 186, w - 20, 34, mix('accent', 8), palette.accent, { rx: 8, 'stroke-opacity': 0.5 });
    label(svg, w / 2, 203, prep, { align: 'middle', size: 12, bold: true });
  }
  label(svg, w / 2, 254, step === 0 ? `${pathNames[path]}を選ぶ` : step === 1 ? `${s.count} 個 → ${pathDraws(s)} 回` : pathNames[path],
    { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- instance-table -------------------------------------------------------------------------------
// 6 個の物を、同じ形・同じマテリアルで描きます。色（_Tint）は物ごとに MaterialPropertyBlock で入れます。

interface TableState { index: number; instancing: number }
const instanceColors = ['#d9483b', '#e39a2d', '#4f9a3c', '#2f86c8', '#7a55c9', '#c74f9b'];
const instanceNames = ['赤', 'だいだい', '緑', '青', '紫', '桃'];
const InstanceCount = 6;

function tableNotes(s: TableState): string[] {
  const i = s.index;
  const color = instanceNames[i]!;
  if (!s.instancing) {
    return [
      `インスタンシングがオフです。UnityPerMaterial は、値が1組だけ入る入れ物（CBUFFER）です。${InstanceCount} 個の物は、1つずつ ${InstanceCount} 回描きます。`,
      `${i} 番目の物を描く前に、Unity がその物の色（${color}）を入れ物に入れます。表はないので、インスタンスの番号もありません。`,
      `シェーダーは UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Tint) で読みますが、インスタンシングがオフのこの版では、ただの _Tint になります。入れ物の今の値（${color}）を読みます。`,
      `全部で ${InstanceCount} 回描きます。同じシェーダーのまま、描くたびに入れ物の中身を入れ替えています。`,
    ];
  }
  return [
    `インスタンシングがオンです（INSTANCING_ON の版）。UnityPerMaterial は、${InstanceCount} 行の表になります。行ごとに、その物の位置（行列）と色が入ります。`,
    `Unity は ${InstanceCount} 個をまとめて、1回の命令で描きます。GPU は、何個目を描いているかの番号を、頂点ごとに渡します。`,
    `UNITY_SETUP_INSTANCE_ID で、その番号（今は ${i}）を決めます。この後、物の行列も、表の ${i} 行目の行列に置き換わります。`,
    `UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Tint) は、表の ${i} 行目の色（${color}）を読みます。番号を変えると、同じシェーダーが別の行を読みます。`,
  ];
}

function renderTable(stage: HTMLElement, step: number, width: number, s: TableState, description: string) {
  const w = Math.min(width, 480);
  const h = 270;
  const svg = canvas(stage, w, h, description);
  const top = 30;
  const tableX = 10;
  const tableW = Math.min(190, w * 0.48);
  label(svg, tableX, 14, s.instancing ? 'UnityPerMaterial の表' : 'UnityPerMaterial', { size: 12, bold: true });
  if (!s.instancing) {
    // 値が1組だけの入れ物。今描いている物の色が入っています。
    rect(svg, tableX, top, tableW, 52, mix('neutral', 6), palette.neutral, { rx: 6 });
    rect(svg, tableX + 8, top + 16, 20, 20, step >= 1 ? instanceColors[s.index]! : surface, palette.neutral);
    label(svg, tableX + 36, top + 16, '_Tint', { size: 12 });
    label(svg, tableX + 36, top + 36, step >= 1 ? instanceNames[s.index]! : '（空）', { size: 12, bold: step >= 1 });
  } else {
    for (let row = 0; row < InstanceCount; row++) {
      const y = top + row * 30;
      const active = step >= 2 && row === s.index;
      rect(svg, tableX, y, tableW, 26, active ? mix('accent', 18) : mix('neutral', 5), active ? palette.accent : palette.neutral,
        { 'stroke-width': active ? 2.5 : 1, 'stroke-opacity': active ? 1 : 0.35 });
      label(svg, tableX + 8, y + 13, String(row), { size: 12, bold: active });
      rect(svg, tableX + 28, y + 5, 16, 16, instanceColors[row]!, palette.neutral);
      label(svg, tableX + 52, y + 13, `行列 ${row}`, { size: 12 });
    }
  }
  // 右：描かれる物の並び。
  const sceneX = tableX + tableW + 16;
  const sceneW = w - sceneX - 10;
  label(svg, sceneX, 14, '画面', { size: 12, bold: true });
  const cols = 3;
  const cell = Math.min(52, sceneW / cols);
  for (let k = 0; k < InstanceCount; k++) {
    const cx = sceneX + (k % cols) * cell + cell / 2;
    const cy = top + 24 + Math.floor(k / cols) * (cell + 8);
    const drawnSoFar = s.instancing ? step >= 1 : step >= 3 || k === s.index && step >= 1;
    const active = k === s.index;
    circle(svg, cx, cy, cell * 0.34, drawnSoFar ? instanceColors[k]! : mix('neutral', 8), active ? palette.accent : palette.neutral,
      { 'stroke-width': active ? 3 : 1 });
    label(svg, cx, cy + cell * 0.34 + 10, String(k), { align: 'middle', size: 12, bold: active });
  }
  if (s.instancing && step >= 2) {
    const rowY = top + s.index * 30 + 13;
    const cx = sceneX + (s.index % cols) * cell + cell / 2 - cell * 0.34;
    const cy = top + 24 + Math.floor(s.index / cols) * (cell + 8);
    arrow(svg, tableX + tableW + 2, rowY, Math.max(tableX + tableW + 8, cx - 4), cy, 'accent');
  }
  const caption = s.instancing
    ? ['表：6 行', '1回の命令で 6 個', `番号 ${s.index} → ${s.index} 行目`, `_Tint ＝ ${instanceNames[s.index]}`][step]!
    : ['入れ物：1組', `${s.index} 番目の色を入れる`, `_Tint ＝ ${instanceNames[s.index]}`, `${InstanceCount} 回描く`][step]!;
  label(svg, w / 2, h - 16, caption, { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- parallax-offset ------------------------------------------------------------------------------
// 横から見た断面です。横が面に沿った向き（U）、縦が高さです。強さは 0.1 とします。
// 見る向きは接線空間で (cos θ, sin θ)。θ は面から測った見上げる角度です（90° なら真上から）。

interface OffsetState { angle: number; height: number; method: number; bias: number }
const OffsetStrength = 0.1;
const biasValues = [0, 0.42, 1];
const methodNames = ['Offset', 'Limited'];

function offsetValues(s: OffsetState) {
  const vx = snap(Math.cos(radians(s.angle)));
  const vz = snap(Math.sin(radians(s.angle)));
  const bias = biasValues[s.bias]!;
  const heightPart = snap((s.height - 0.5) * OffsetStrength);
  const factor = s.method === 0 ? snap(vx / (vz + bias)) : vx;
  const shift = snap(factor * heightPart);
  return { vx, vz, bias, heightPart, factor, shift };
}

function offsetNotes(s: OffsetState): string[] {
  const v = offsetValues(s);
  const divide = s.method === 0
    ? `Offset は、横の成分を「縦の成分 ＋ Bias」で割ります：${fixed(v.vx)} ÷ (${fixed(v.vz)} ＋ ${fixed(v.bias)}) ＝ ${fixed(v.factor)}。斜めから見るほど縦が小さくなり、ずれが大きくなります。`
    : `Limited は割りません。横の成分 ${fixed(v.vx)} をそのまま使うので、真横から見ても、ずれは「高さの分」より大きくなりません。`;
  const direction = v.shift > 0 ? '見ている人の方へ' : v.shift < 0 ? '見ている人と反対へ' : 'どちらへも';
  return [
    `面から ${s.angle}° の角度で見ています。面に沿った向きで表すと、見る向きは (横 ${fixed(v.vx)}, 縦 ${fixed(v.vz)}) です（cos と sin）。`,
    `高さの画像は ${fixed(s.height)} です。0.5 を面そのものとして、(${fixed(s.height)} − 0.5) × 強さ ${fixed(OffsetStrength)} ＝ ${fixed(v.heightPart, 3)}。高い所はプラス、低い所はマイナスです。`,
    divide,
    `ずれ ＝ ${fixed(v.factor)} × ${fixed(v.heightPart, 3)} ＝ ${fixed(v.shift, 3)}。画素は、UV を ${direction} ${fixed(Math.abs(v.shift), 3)} だけ動かした場所の色を読みます。`,
  ];
}

function renderOffset(stage: HTMLElement, step: number, width: number, s: OffsetState, description: string) {
  const w = Math.min(width, 480);
  const h = 288;
  const svg = canvas(stage, w, h, description);
  const v = offsetValues(s);
  const groundY = 196;
  const left = 20;
  const right = w - 20;
  const px = (left + right) / 2;
  // 1 UV を何画素で描くか。一番大きなずれ（15°・Bias 0 の 0.19）でも枠に収まる大きさにします。
  const scale = (px - left - 8) / 0.19;
  // 一番上の行に、今の方法を書きます（Limited は割らないので Bias を使いません）。
  label(svg, right, 12, s.method === 0 ? `Offset・Bias ${fixed(v.bias)}` : 'Limited（割らない）',
    { size: 12, align: 'end', bold: true });
  // 面（高さ 0.5 の線）と、高さ 0〜1 の帯。目は左にいるので、高さの名前は右に書きます。
  const unit = 90;
  const base = groundY - unit * 0.5;
  rect(svg, left, groundY - unit, right - left, unit, mix('neutral', 5));
  line(svg, left, base, right, base, 'neutral', 2);
  label(svg, right - 4, base - 10, '面（高さ 0.5）', { size: 12, align: 'end' });
  label(svg, right - 4, groundY + 12, '高さ 0', { size: 12, align: 'end' });
  label(svg, right - 4, groundY - unit - 10, '高さ 1', { size: 12, align: 'end' });
  // 画素の点の、高さの画像の値。
  const hy = groundY - unit * s.height;
  line(svg, px, base, px, hy, 'heap', 3);
  circle(svg, px, hy, 5, palette.heap);
  // 見る向き（カメラへ）。左上へ向かう線で描き、線の先の少し上に「目」と書きます。
  const len = 100;
  const ex = px - Math.cos(radians(s.angle)) * len;
  const ey = base - Math.sin(radians(s.angle)) * len;
  line(svg, px, base, ex, ey, 'reference', 1.6, '5 4');
  label(svg, Math.max(left + 30, ex), ey - 10, `目（${s.angle}°）`, { size: 12, align: 'middle', tone: 'reference' });
  circle(svg, px, base, 5, palette.neutral);
  label(svg, px - 8, base + 14, '画素', { size: 12, align: 'end' });
  if (step >= 3) {
    // ずれ：見る人の方（左）がプラスです。
    const tx = px - v.shift * scale;
    const y = groundY + 34;
    line(svg, px, base, px, y, 'neutral', 1, '2 3');
    if (Math.abs(tx - px) > 2) arrow(svg, px, y, tx, y, 'accent');
    circle(svg, tx, y, 5, palette.accent);
    label(svg, Math.min(right - 26, Math.max(left + 26, tx)), y + 18, '読む UV', { size: 12, align: 'middle', bold: true, tone: 'accent' });
  }
  const formula = [
    `見る向き (${fixed(v.vx)}, ${fixed(v.vz)})`,
    `(h − 0.5) × 強さ ＝ ${fixed(v.heightPart, 3)}`,
    s.method === 0 ? `${fixed(v.vx)} ÷ (${fixed(v.vz)} ＋ ${fixed(v.bias)}) ＝ ${fixed(v.factor)}` : `${methodNames[1]}：割らずに ${fixed(v.vx)}`,
    `ずれ ＝ ${fixed(v.shift, 3)}`,
  ][step]!;
  label(svg, w / 2, h - 12, formula, { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- raymarch -------------------------------------------------------------------------------------
// 断面の上で、光線を一番上（高さ 1）から進めます。横は面に沿って進んだ UV、縦は高さです。
// 1歩で高さを 1 ÷ 回数 下げ、横に 強さ ÷ tan θ ÷ 回数 進みます（Bias 0 のとき。第20回のシェーダーと同じ）。
// 高さの画像は、溝（0.1）からタイルの壁（0.9）へ上がる形です。

interface MarchState { steps: number; method: number; angle: number }
const MarchStrength = 0.1;
const marchMethods = ['Raymarch', 'Interpolate', 'Search'];
const SearchSteps = 3;

function wall(u: number) {
  const t = Math.min(1, Math.max(0, (u - 0.07) / 0.05));
  return 0.1 + 0.8 * t * t * (3 - 2 * t);
}

function march(s: MarchState) {
  const stepSize = 1 / s.steps;
  const reach = MarchStrength / Math.tan(radians(s.angle));
  let uvDelta = reach * stepSize;
  let size = stepSize;
  let offset = 0;
  let stepHeight = 1;
  let surfaceHeight = wall(0);
  let prev = { offset, stepHeight, surfaceHeight };
  const samples = [{ offset, stepHeight }];
  let taken = 0;
  for (let n = 1; n < s.steps && stepHeight > surfaceHeight; n++) {
    prev = { offset, stepHeight, surfaceHeight };
    offset += uvDelta;
    stepHeight -= stepSize;
    surfaceHeight = wall(offset);
    samples.push({ offset, stepHeight });
    taken = n;
  }
  const stopped = { offset, stepHeight, surfaceHeight };
  let final = offset;
  let finalHeight = stepHeight;
  let t = 0;
  if (s.method === 2) {
    for (let k = 0; k < SearchSteps; k++) {
      uvDelta *= 0.5;
      size *= 0.5;
      if (finalHeight < surfaceHeight) {
        final -= uvDelta;
        finalHeight += size;
      } else {
        final += uvDelta;
        finalHeight -= size;
      }
      surfaceHeight = wall(final);
    }
  } else if (s.method === 1) {
    const prevDifference = prev.stepHeight - prev.surfaceHeight;
    const difference = stopped.surfaceHeight - stopped.stepHeight;
    t = Math.min(1, Math.max(0, prevDifference / Math.max(prevDifference + difference, 1e-5)));
    final = prev.offset + uvDelta * t;
    finalHeight = prev.stepHeight - stepSize * t;
  }
  // 本当に交わる所：光線の高さ 1 − x ÷ reach と、壁の高さが等しくなる所を、細かく半分ずつ探します。
  let lo = 0;
  let hi = reach;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (1 - mid / reach > wall(mid)) lo = mid; else hi = mid;
  }
  return {
    reach, samples, taken, prev, stopped, t,
    final: snap(final), finalHeight: snap(finalHeight), truth: snap((lo + hi) / 2),
  };
}

function marchNotes(s: MarchState): string[] {
  const m = march(s);
  const missed = m.stopped.stepHeight > m.stopped.surfaceHeight;
  const refine = missed && s.method !== 0
    ? `光線がまだ下に入っていないので、${marchMethods[s.method]} は行き過ぎた点を挟めません。シェーダーは同じ計算をしますが、ずれ ${fixed(m.final, 3)} は本当に交わる所に届きません。`
    : s.method === 0
    ? `Raymarch は、止まった点をそのまま使います。ずれは ${fixed(m.stopped.offset, 3)} です。`
    : s.method === 1
      ? `Interpolate は、1つ前（光線が上）と止まった点（光線が下）を直線でつなぎます。差の比で t ＝ ${fixed(m.t)}、ずれは ${fixed(m.prev.offset, 3)} ＋ 1歩 × ${fixed(m.t)} ＝ ${fixed(m.final, 3)} です。`
      : `Search は、1歩の半分・4分の1・8分の1と、${SearchSteps} 回戻ったり進んだりして探します。ずれは ${fixed(m.final, 3)} です。`;
  return [
    `面から ${s.angle}° で見ています。光線は高さ 1 から始まり、1歩で高さを 1 ÷ ${s.steps} ＝ ${fixed(1 / s.steps, 3)} 下げ、横に ${fixed(m.reach / s.steps, 3)} 進みます（Bias 0。見る人と反対へ）。`,
    missed
      ? `${s.steps} 回のうちに、光線は高さの画像の下に入りませんでした（${m.taken} 歩目、光線 ${fixed(m.stopped.stepHeight)}・画像 ${fixed(m.stopped.surfaceHeight)}）。回数を増やすか、角度を上げます。`
      : `${m.taken} 歩目で、光線（${fixed(m.stopped.stepHeight)}）が高さの画像（${fixed(m.stopped.surfaceHeight)}）より下に入ったので止まります。`,
    refine,
    `本当に交わる所は ${fixed(m.truth, 3)} です。${marchMethods[s.method]} との差は ${fixed(Math.abs(m.final - m.truth), 3)}。回数を増やすか、Interpolate か Search にすると、差は小さくなります。`,
  ];
}

function renderMarch(stage: HTMLElement, step: number, width: number, s: MarchState, description: string) {
  const w = Math.min(width, 480);
  const h = 270;
  const svg = canvas(stage, w, h, description);
  const m = march(s);
  const left = 30;
  const right = w - 14;
  const top = 26;
  const bottom = 210;
  const range = Math.max(0.2, m.reach * 1.05);
  const xOf = (u: number) => left + ((right - left) * u) / range;
  const yOf = (height: number) => bottom - (bottom - top) * height;
  rect(svg, left, top, right - left, bottom - top, mix('neutral', 4), palette.neutral, { 'stroke-opacity': 0.3 });
  label(svg, left - 6, yOf(1), '1', { size: 12, align: 'end' });
  label(svg, left - 6, yOf(0), '0', { size: 12, align: 'end' });
  label(svg, left + 4, 12, '高さ', { size: 12, bold: true });
  // 高さの画像の断面。
  let d = '';
  for (let i = 0; i <= 60; i++) {
    const u = (range * i) / 60;
    d += `${i === 0 ? 'M' : 'L'}${xOf(u).toFixed(1)},${yOf(wall(u)).toFixed(1)}`;
  }
  svgEl(svg, 'path', { d: `${d}L${xOf(range).toFixed(1)},${bottom}L${left},${bottom}Z`, fill: mix('heap', 22), stroke: palette.heap, 'stroke-width': 2 });
  // 光線。
  line(svg, xOf(0), yOf(1), xOf(m.reach), yOf(0), 'reference', 1.4, '5 4');
  // 歩いた点。
  m.samples.forEach((p, index) => {
    const last = index === m.samples.length - 1;
    circle(svg, xOf(p.offset), yOf(p.stepHeight), last && step >= 1 ? 6 : 4,
      last && step >= 1 ? palette.warning : palette.reference);
  });
  if (step >= 2 && s.method > 0) {
    circle(svg, xOf(m.final), yOf(m.finalHeight), 6, palette.accent);
  }
  if (step >= 3) {
    line(svg, xOf(m.truth), top, xOf(m.truth), bottom, 'success', 2, '3 3');
    label(svg, xOf(m.truth), bottom + 14, '本当', { size: 12, align: 'middle', tone: 'success', bold: true });
  }
  label(svg, right, 12, '進んだ UV →', { size: 12, align: 'end' });
  label(svg, (left + right) / 2, 12, marchMethods[s.method]!, { size: 12, align: 'middle', bold: true });
  const caption = [
    `${s.steps} 回、1歩 ${fixed(1 / s.steps, 3)}`,
    `${m.taken} 歩目で止まる`,
    `${marchMethods[s.method]}：ずれ ${fixed(s.method === 0 ? m.stopped.offset : m.final, 3)}`,
    `本当 ${fixed(m.truth, 3)}・差 ${fixed(Math.abs(m.final - m.truth), 3)}`,
  ][step]!;
  label(svg, w / 2, h - 14, caption, { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering の GPU インスタンシングと視差',
  summary: 'SRP Batcher・GPU インスタンシング・物ごとの色の組み合わせで Unity が選ぶ描き方と描く回数、インスタンスの番号で表の行を読む仕組み、高さと見る角度から UV のずれを求める Offset と Limited、光線を少しずつ進める Raymarch・Interpolate・Search の止まる点と本当に交わる所を、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'draw-paths';
    const pathState: PathState = { srp: 1, instancing: 1, colors: 1, count: 1000 };
    const tableState: TableState = { index: 2, instancing: 1 };
    const offsetState: OffsetState = { angle: 30, height: 1, method: 0, bias: 1 };
    const marchState: MarchState = { steps: 6, method: 0, angle: 30 };
    const notes = (): string[] => {
      switch (kind) {
        case 'draw-paths': return pathNotes(pathState);
        case 'instance-table': return tableNotes(tableState);
        case 'parallax-offset': return offsetNotes(offsetState);
        case 'raymarch': return marchNotes(marchState);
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
        if (kind === 'draw-paths') {
          slider(controls, 'SRP Batcher', 0, 1, 1, pathState.srp, (v) => onOff[v]!, bind((v) => { pathState.srp = v; }));
          slider(controls, 'インスタンシング', 0, 1, 1, pathState.instancing, (v) => onOff[v]!, bind((v) => { pathState.instancing = v; }));
          slider(controls, '物ごとの色', 0, 1, 1, pathState.colors, (v) => colorNames[v]!, bind((v) => { pathState.colors = v; }));
          slider(controls, '物の数', 100, 1000, 100, pathState.count, (v) => `${v}`, bind((v) => { pathState.count = v; }));
        } else if (kind === 'instance-table') {
          slider(controls, 'インスタンシング', 0, 1, 1, tableState.instancing, (v) => onOff[v]!, bind((v) => { tableState.instancing = v; }));
          slider(controls, '番号', 0, InstanceCount - 1, 1, tableState.index, (v) => `${v}`, bind((v) => { tableState.index = v; }));
        } else if (kind === 'parallax-offset') {
          slider(controls, '見る角度', 15, 90, 15, offsetState.angle, (v) => `${v}°`, bind((v) => { offsetState.angle = v; }));
          slider(controls, '高さ', 0, 1, 0.25, offsetState.height, (v) => v.toFixed(2), bind((v) => { offsetState.height = snap(v); }));
          slider(controls, '方法', 0, 1, 1, offsetState.method, (v) => methodNames[v]!, bind((v) => { offsetState.method = v; }));
          slider(controls, 'Bias', 0, 2, 1, offsetState.bias, (v) => fixed(biasValues[v]!), bind((v) => { offsetState.bias = v; }));
        } else {
          slider(controls, '回数', 2, 12, 1, marchState.steps, (v) => `${v}`, bind((v) => { marchState.steps = v; }));
          slider(controls, '方法', 0, 2, 1, marchState.method, (v) => marchMethods[v]!, bind((v) => { marchState.method = v; }));
          slider(controls, '見る角度', 20, 60, 10, marchState.angle, (v) => `${v}°`, bind((v) => { marchState.angle = v; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'draw-paths') renderPaths(stage, step, width, pathState, description);
        else if (kind === 'instance-table') renderTable(stage, step, width, tableState, description);
        else if (kind === 'parallax-offset') renderOffset(stage, step, width, offsetState, description);
        else renderMarch(stage, step, width, marchState, description);
      },
    });
  },
} satisfies VizModule;
