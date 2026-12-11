import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';

const kinds = ['lightmap-uv', 'probe-blend', 'directional', 'mixed-modes', 'subtractive', 'realtime-gi', 'lod-crossfade'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'lightmap-uv': 'ライトマップのどこを読むか',
  'probe-blend': '動く物は近くのプローブの光を混ぜる',
  'directional': '方向つきのライトマップとでこぼこ',
  'mixed-modes': '影の距離の外で、影はどこから来るか',
  'subtractive': 'Subtractive で、動く物の影を焼いた光に描く',
  'realtime-gi': '光の強さを変えたとき、跳ね返った光はどうなるか',
  'lod-crossfade': 'LOD の切り替えと、点の間引きで混ぜる方法',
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
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: Tone, percent: number) => `color-mix(in srgb, ${palette[a]} ${Math.round(percent)}%, ${surface})`;
const gray = (value: number) => {
  const c = Math.round(clamp01(value) * 255);
  return `rgb(${c}, ${c}, ${c})`;
};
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

// 値の大きさを横の棒で見せます。棒の右に数を書きます。
function bar(svg: SVGSVGElement, x: number, y: number, width: number, value: number, max: number,
  name: string, tone: Tone, nameWidth: number, active = true) {
  label(svg, x, y + 9, name, { size: 12, bold: active });
  const left = x + nameWidth;
  const room = width - nameWidth - 44;
  rect(svg, left, y, room, 18, mix('neutral', 6), palette.neutral, { 'stroke-opacity': 0.3 });
  rect(svg, left, y, room * clamp01(value / max), 18, mix(tone, active ? 70 : 30));
  label(svg, left + room + 6, y + 9, fixed(value), { size: 12, bold: active });
}

// ---- lightmap-uv -------------------------------------------------------------------------------------
// 物の2つ目の UV（0〜1）を unity_LightmapST で、ライトマップ1枚の中の場所に直します。
// 大きさとずらす量は、この図のための例です（Unity が焼くときに物ごとに決めます）。

interface UvState { object: number; u: number; v: number }
const atlas = [
  { name: '床', scale: [0.6, 0.6], offset: [0.02, 0.02], tone: 'reference' as Tone },
  { name: '箱', scale: [0.34, 0.34], offset: [0.64, 0.02], tone: 'heap' as Tone },
  { name: '壁', scale: [0.34, 0.2], offset: [0.64, 0.4], tone: 'warning' as Tone },
];

function uvNotes(s: UvState): string[] {
  const item = atlas[s.object]!;
  const su = snap(s.u * item.scale[0]!);
  const sv = snap(s.v * item.scale[1]!);
  const fu = snap(su + item.offset[0]!);
  const fv = snap(sv + item.offset[1]!);
  return [
    `${item.name}の2つ目の UV（ライトマップ用の UV）は、${item.name}だけで 0〜1 に広がっています。選んだ点は (${fixed(s.u)}, ${fixed(s.v)}) です。左の四角が${item.name}の UV です。`,
    `unity_LightmapST の xy は大きさです。${item.name}は (${fixed(item.scale[0]!)}, ${fixed(item.scale[1]!)}) なので、掛けると (${fixed(s.u)} × ${fixed(item.scale[0]!)}, ${fixed(s.v)} × ${fixed(item.scale[1]!)}) ＝ (${fixed(su)}, ${fixed(sv)}) です。右の点線の四角が、小さくした${item.name}です。`,
    `zw はずらす量です。(${fixed(item.offset[0]!)}, ${fixed(item.offset[1]!)}) を足すと (${fixed(fu)}, ${fixed(fv)})。これが、3つの物が並んだライトマップ1枚の中の、${item.name}の点の場所です。`,
    `シェーダーは、その場所の明るさを読んで、面の色に掛けます。焼いた後は光源を消してもこの画像は変わらないので、明るさも変わりません。`,
  ];
}

function renderUv(stage: HTMLElement, step: number, width: number, s: UvState, description: string) {
  const w = Math.min(width, 480);
  const small = Math.min(120, Math.floor(w * 0.3));
  const big = Math.min(210, Math.floor(w * 0.52));
  const h = big + 82;
  const svg = canvas(stage, w, h, description);
  const item = atlas[s.object]!;
  const top = 40;
  // 左：物の UV
  const lx = 10;
  label(svg, lx, 22, `${item.name}の UV`, { size: 12, bold: true });
  rect(svg, lx, top, small, small, mix(item.tone, 14), palette[item.tone]);
  const px = lx + s.u * small;
  const py = top + (1 - s.v) * small;
  circle(svg, px, py, 5, palette.accent);
  label(svg, lx, top + small + 14, '0', { size: 12 });
  label(svg, lx + small, top + small + 14, '1', { size: 12, align: 'end' });
  // 右：ライトマップ1枚
  const rx = w - big - 10;
  label(svg, rx, 22, 'ライトマップ1枚', { size: 12, bold: true });
  rect(svg, rx, top, big, big, mix('neutral', 6), palette.neutral);
  atlas.forEach((entry, index) => {
    const active = index === s.object;
    const x = rx + entry.offset[0]! * big;
    const y = top + (1 - entry.offset[1]! - entry.scale[1]!) * big;
    rect(svg, x, y, entry.scale[0]! * big, entry.scale[1]! * big, mix(entry.tone, active ? 24 : 10), palette[entry.tone],
      { 'stroke-opacity': active ? 1 : 0.4, 'stroke-width': active && step >= 2 ? 2 : 1 });
    label(svg, x + 6, y + 10, entry.name, { size: 12, bold: active });
  });
  if (step === 1) {
    // 大きさだけ掛けた四角を、左下の角に点線で置きます。
    const sw = item.scale[0]! * big;
    const sh = item.scale[1]! * big;
    rect(svg, rx, top + big - sh, sw, sh, 'none', palette.accent, { 'stroke-dasharray': '4 3', 'stroke-width': 2 });
    circle(svg, rx + s.u * sw, top + big - s.v * sh, 5, palette.accent);
  }
  if (step >= 2) {
    const fx = rx + (s.u * item.scale[0]! + item.offset[0]!) * big;
    const fy = top + big - (s.v * item.scale[1]! + item.offset[1]!) * big;
    circle(svg, fx, fy, 5, palette.accent);
    if (step === 2) arrow(svg, rx + s.u * item.scale[0]! * big, top + big - s.v * item.scale[1]! * big, fx, fy, 'accent');
  }
  const formula = ['uv1 ＝ (u, v)', 'uv1 × ST.xy', 'uv1 × ST.xy ＋ ST.zw', 'その場所の明るさを読む'][step]!;
  label(svg, w / 2, h - 14, formula, { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- probe-blend -------------------------------------------------------------------------------------
// 2つのプローブの間を、近さの割合で混ぜます。両端の値は、テストで測った影のプローブ（0.04）と日なたのプローブ（0.73）に近い値です。

interface ProbeState { position: number }
const ShadowProbe = 0.04;
const LitProbe = 0.73;

function probeNotes(s: ProbeState): string[] {
  const t = snap(s.position / 2);
  const value = snap(ShadowProbe * (1 - t) + LitProbe * t);
  return [
    `動く球は、ライトマップを持ちません。まず、球の位置 ${fixed(s.position)} をはさむプローブを探します。左は影の中のプローブ（位置 0、明るさ ${fixed(ShadowProbe)}）、右は日なたのプローブ（位置 2、明るさ ${fixed(LitProbe)}）です。`,
    `近い方を多く使います。左までの遠さは ${fixed(s.position)}、右までは ${fixed(2 - s.position)} なので、割合は 左 ${fixed(1 - t)}・右 ${fixed(t)} です（2つ足すと 1）。`,
    `明るさ ＝ ${fixed(ShadowProbe)} × ${fixed(1 - t)} ＋ ${fixed(LitProbe)} × ${fixed(t)} ＝ ${fixed(value)}。球を動かすと、毎フレームこの混ぜ方をやり直すので、影に入ると暗く、出ると明るくなります。空間の中では、周りの4つのプローブで同じことをします。`,
  ];
}

function renderProbe(stage: HTMLElement, step: number, width: number, s: ProbeState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 230, description);
  const left = 40;
  const right = w - 40;
  const y = 110;
  const xOf = (p: number) => left + ((right - left) * p) / 2;
  const t = s.position / 2;
  const value = ShadowProbe * (1 - t) + LitProbe * t;
  rect(svg, left - 30, y - 70, (xOf(1) - left) + 30, 140, mix('neutral', 12));
  // 球のラベル（y − 60）と重ならないように、灰色の帯の上に置きます。
  label(svg, left - 24, y - 84, '影', { size: 12 });
  label(svg, right + 24, y - 84, '日なた', { size: 12, align: 'end' });
  line(svg, left, y, right, y, 'neutral', 1.4);
  [[0, ShadowProbe], [2, LitProbe]].forEach(([p, v]) => {
    circle(svg, xOf(p!), y, 14, gray(v!), palette.value, { 'stroke-width': 2 });
    label(svg, xOf(p!), y + 30, fixed(v!), { align: 'middle', size: 12, bold: true });
  });
  const sx = xOf(s.position);
  circle(svg, sx, y - 36, 12, step === 2 ? gray(value) : surface, palette.accent, { 'stroke-width': 2 });
  label(svg, sx, y - 60, '球', { align: 'middle', size: 12, bold: true, tone: 'accent' });
  line(svg, sx, y - 24, sx, y, 'accent', 1.2, '3 3');
  if (step >= 1) {
    label(svg, (left + sx) / 2, y + 54, `左 ${fixed(1 - t)}`, { align: 'middle', size: 12 });
    label(svg, (sx + right) / 2, y + 54, `右 ${fixed(t)}`, { align: 'middle', size: 12 });
    line(svg, left, y + 42, sx, y + 42, 'reference', 3);
    line(svg, sx, y + 42, right, y + 42, 'heap', 3);
  }
  label(svg, w / 2, 214, step === 2 ? `球の明るさ ${fixed(value)}` : step === 1 ? '近い方ほど大きい割合' : 'はさむ2つを探す',
    { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- directional -------------------------------------------------------------------------------------
// URP の SampleDirectionalLightmap：halfLambert ＝ dot(法線, 向き) × 0.5 ＋ 0.5（向きの長さはそろい具合）、
// 明るさ × halfLambert ÷ w。w は、平らな面で元の明るさに近くなるように焼くときに決まる数です。この図では平らな面の halfLambert にします。

interface DirState { tilt: number; light: number; directionality: number }
const Brightness = 0.8;

const dirOf = (s: DirState): [number, number] => [Math.sin(radians(s.light)) * s.directionality, Math.cos(radians(s.light)) * s.directionality];
const halfLambert = (s: DirState, tilt: number) => {
  const d = dirOf(s);
  return 0.5 * (Math.sin(radians(tilt)) * d[0] + Math.cos(radians(tilt)) * d[1]) + 0.5;
};
const directional = (s: DirState, tilt: number) => (Brightness * halfLambert(s, tilt)) / Math.max(1e-4, halfLambert(s, 0));
const bumpTilts = [-45, -30, -15, 0, 15, 30, 45, 30, 15, 0, -15, -30];

function dirNotes(s: DirState): string[] {
  const d = dirOf(s);
  const hl = halfLambert(s, s.tilt);
  const flat = halfLambert(s, 0);
  return [
    `ライトマップ（明るさ）を読むと ${fixed(Brightness)}。向きの画像からは、光がよく来た向き (${fixed(d[0])}, ${fixed(d[1])}) を読みます。向きの長さは、光の来る向きのそろい具合 ${fixed(s.directionality)} です。`,
    `法線マップで ${s.tilt}° 傾いた所の法線と、光の向きの内積を半分にして 0.5 を足します（half Lambert）。${fixed(hl)} です。`,
    `平らな面の値 ${fixed(flat)} で割り、明るさを掛けます：${fixed(Brightness)} × ${fixed(hl)} ÷ ${fixed(flat)} ＝ ${fixed(directional(s, s.tilt))}。光の方を向いた所は明るく、反対を向いた所は暗くなり、でこぼこが見えます。`,
    `向きの画像がない（Non-Directional）と、どの法線でも ${fixed(Brightness)} のままです。下の列が同じ明るさになり、でこぼこが消えます。`,
  ];
}

function renderDir(stage: HTMLElement, step: number, width: number, s: DirState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 270, description);
  const cx = w / 2;
  const groundY = 130;
  // 光の向き
  const d = dirOf(s);
  const len = 80 * Math.max(0.15, s.directionality);
  if (step < 3) {
    arrow(svg, cx + d[0] / Math.max(1e-4, s.directionality) * 90, groundY - d[1] / Math.max(1e-4, s.directionality) * 90,
      cx + d[0] / Math.max(1e-4, s.directionality) * (90 - len), groundY - d[1] / Math.max(1e-4, s.directionality) * (90 - len), 'warning');
    // ラベルの幅（12px の文字 6 つ ≒ 76px）が図の外に出ないように、端に寄せます。
    // 高さは一番上に固定し、法線のラベル（どの傾きでも 60 より下）と重ならないようにします。
    const room = 80;
    const lx = cx + Math.sin(radians(s.light)) * 104;
    const x = s.light >= 0 ? Math.min(lx, w - 6 - room) : Math.max(lx, 6 + room);
    label(svg, x, 18, '光の来る向き',
      { align: s.light >= 0 ? 'start' : 'end', size: 12, tone: 'warning' });
  }
  line(svg, 20, groundY, w - 20, groundY, 'neutral', 2);
  // 傾いた所の法線
  const n: [number, number] = [Math.sin(radians(s.tilt)), Math.cos(radians(s.tilt))];
  line(svg, cx - n[1] * 40, groundY + n[0] * 40 - 0, cx + n[1] * 40, groundY - n[0] * 40, 'reference', 3);
  arrow(svg, cx, groundY, cx + n[0] * 60, groundY - n[1] * 60, 'reference');
  label(svg, cx + n[0] * 60 + (s.tilt >= 0 ? 8 : -8), groundY - n[1] * 60 - 10, `法線 ${s.tilt}°`,
    { align: s.tilt >= 0 ? 'start' : 'end', size: 12, tone: 'reference' });
  // でこぼこの列
  const cell = Math.min(34, (w - 20) / bumpTilts.length);
  const rowX = (w - cell * bumpTilts.length) / 2;
  const rowY = 172;
  label(svg, rowX, rowY - 10, step === 3 ? 'Non-Directional' : 'でこぼこの列（Directional）', { size: 12, bold: true });
  bumpTilts.forEach((tilt, i) => {
    const value = step === 3 ? Brightness : step === 2 ? directional(s, tilt) : Brightness;
    rect(svg, rowX + i * cell, rowY, cell - 2, 30, gray(value), palette.neutral, { 'stroke-opacity': 0.3 });
  });
  const result = step === 3 ? Brightness : step >= 2 ? directional(s, s.tilt) : step === 1 ? halfLambert(s, s.tilt) : Brightness;
  label(svg, w / 2, 236, ['明るさ 0.80 と向きを読む', `half Lambert ＝ ${fixed(result)}`, `この所の明るさ ${fixed(result)}`, `どこでも ${fixed(result)}`][step]!,
    { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- mixed-modes -------------------------------------------------------------------------------------
// Lighting Mode ごとに、影を落とす物と点の遠さで、影をどこから取るかを表にします。Shadow Distance は 12。

interface ModeState { mode: number; distance: number; caster: number }
const ShadowDistance = 12;
const modeNames = ['Baked Indirect', 'Shadowmask', 'Distance Shadowmask', 'Subtractive'];
const casterNames = ['動かない柱', '動く球'];

function shadowSource(mode: number, caster: number, inside: boolean): string {
  if (caster === 1) return inside ? '影の画像' : 'なし';
  switch (mode) {
    case 0: return inside ? '影の画像' : 'なし';
    case 1: return '影マスク';
    case 2: return inside ? '影の画像' : '影マスク';
    default: return 'ライトマップ';
  }
}

function modeNotes(s: ModeState): string[] {
  const inside = s.distance <= ShadowDistance;
  const source = shadowSource(s.mode, s.caster, inside);
  const where = inside ? `${ShadowDistance} より近いので、影の距離（Shadow Distance）の中` : `${ShadowDistance} より遠いので、影の距離の外`;
  const sourceText = source === 'なし' ? '影はありません' : source === '影の画像' ? '毎フレーム作る影の画像（第7回）から影を取ります'
    : source === '影マスク' ? '焼いておいた影マスクから影を取ります' : '光と影はライトマップに焼き込んであります';
  return [
    `カメラから ${s.distance} の所の点です。${where}です。影の画像は、影の距離の中しか作りません。`,
    `${modeNames[s.mode]} で、${casterNames[s.caster]}が落とす影は：${sourceText}。表の太い枠の所です。`,
    s.mode === 3
      ? 'Subtractive では、動かない物の光は影も含めて全部焼きます。動く物の影だけを、焼いた光から引いて描きます。'
      : `${modeNames[s.mode]} では、光源から直接来る光は毎フレーム計算し、跳ね返った光だけを焼きます。`,
  ];
}

function renderModes(stage: HTMLElement, step: number, width: number, s: ModeState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 306, description);
  // 上：遠さの線
  const left = 20;
  const right = w - 20;
  const xOf = (d: number) => left + ((right - left) * d) / 30;
  const axisY = 40;
  rect(svg, left, axisY - 12, xOf(ShadowDistance) - left, 24, mix('value', 16));
  line(svg, left, axisY, right, axisY, 'neutral', 1.4);
  line(svg, xOf(ShadowDistance), axisY - 16, xOf(ShadowDistance), axisY + 16, 'value', 2);
  label(svg, xOf(ShadowDistance), axisY - 26, `影の距離 ${ShadowDistance}`, { align: 'middle', size: 12, tone: 'value' });
  label(svg, left, axisY + 26, 'カメラ 0', { size: 12 });
  label(svg, right, axisY + 26, '30', { size: 12, align: 'end' });
  circle(svg, xOf(s.distance), axisY, 7, palette.accent);
  // 下：表
  const nameWidth = Math.min(150, Math.floor(w * 0.4));
  const col = (w - 10 - nameWidth) / 2;
  const tableY = 102;
  const rowH = 40;
  // 幅が狭いときは、長い名前を2行に分けて、右の表に食い込まないようにします。
  const narrow = nameWidth < 140;
  label(svg, 10 + nameWidth + col / 2, tableY - 12, '中', { align: 'middle', size: 12, bold: true });
  label(svg, 10 + nameWidth + col * 1.5, tableY - 12, '外', { align: 'middle', size: 12, bold: true });
  const inside = s.distance <= ShadowDistance;
  modeNames.forEach((name, row) => {
    const y = tableY + row * rowH;
    const activeRow = row === s.mode;
    const nameStyle = { size: 12, bold: activeRow, tone: activeRow ? 'accent' as const : undefined };
    const words = name.split(' ');
    if (narrow && words.length > 1 && name.length > 15) {
      label(svg, 10, y + rowH / 2 - 7, words[0]!, nameStyle);
      label(svg, 10, y + rowH / 2 + 8, words.slice(1).join(' '), nameStyle);
    } else label(svg, 10, y + rowH / 2, name, nameStyle);
    [true, false].forEach((cellInside, c) => {
      const x = 10 + nameWidth + c * col;
      const active = activeRow && cellInside === inside && step >= 1;
      const text = shadowSource(row, s.caster, cellInside);
      rect(svg, x + 2, y + 3, col - 4, rowH - 6, text === 'なし' ? mix('neutral', 4) : mix(text === '影の画像' ? 'value' : 'heap', 14),
        palette[active ? 'accent' : 'neutral'], { 'stroke-width': active ? 3 : 1, 'stroke-opacity': active ? 1 : 0.3 });
      label(svg, x + col / 2, y + rowH / 2, text, { align: 'middle', size: 12, bold: active });
    });
  });
  label(svg, 10, tableY + rowH * 4 + 16, `影を落とす物：${casterNames[s.caster]}`, { size: 12, bold: true });
}

// ---- subtractive -------------------------------------------------------------------------------------
// URP の SubtractDirectMainLightFromLightmap と同じ順です（影の強さ Strength は 1、色は1つの値にしています）。

interface SubState { baked: number; light: number; shadow: number; color: number }

function subValues(s: SubState) {
  const estimate = snap(s.light * (1 - s.shadow));
  const subtracted = snap(s.baked - estimate);
  const clamped = snap(Math.max(subtracted, s.color));
  const result = snap(Math.min(s.baked, clamped));
  return { estimate, subtracted, clamped, result };
}

function subNotes(s: SubState): string[] {
  const v = subValues(s);
  return [
    `動く物の影の画像を読みます。影の値 ${fixed(s.shadow)}（0 は影の中、1 は日なた）。焼いた光の中の主光源の分は、光の色 × 内積 ＝ ${fixed(s.light)} と見積もり、影の分だけ取り出します：${fixed(s.light)} × (1 − ${fixed(s.shadow)}) ＝ ${fixed(v.estimate)}。`,
    `ライトマップの明るさ ${fixed(s.baked)} から引きます：${fixed(s.baked)} − ${fixed(v.estimate)} ＝ ${fixed(v.subtracted)}。跳ね返った光や環境光は引かないので残ります。`,
    `暗くなりすぎないように、影の色（Realtime Shadow Color）${fixed(s.color)} より下げません：max(${fixed(v.subtracted)}, ${fixed(s.color)}) ＝ ${fixed(v.clamped)}。`,
    `最後に、元のライトマップより明るくならないように小さい方を取ります：min(${fixed(s.baked)}, ${fixed(v.clamped)}) ＝ ${fixed(v.result)}。これが、この画素の焼いた光です。`,
  ];
}

function renderSub(stage: HTMLElement, step: number, width: number, s: SubState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 230, description);
  const v = subValues(s);
  const nameWidth = Math.min(140, Math.floor(w * 0.36));
  const rows: { name: string; value: number; tone: Tone; from: number }[] = [
    { name: 'ライトマップ', value: s.baked, tone: 'reference', from: 0 },
    { name: '影の分', value: v.estimate, tone: 'warning', from: 0 },
    { name: '引いた値', value: Math.max(0, v.subtracted), tone: 'heap', from: 1 },
    { name: '影の色で止める', value: v.clamped, tone: 'stack', from: 2 },
    { name: '結果', value: v.result, tone: 'accent', from: 3 },
  ];
  rows.forEach((row, i) => {
    bar(svg, 10, 16 + i * 36, w - 20, row.value, 1, row.name, row.tone, nameWidth, step >= row.from);
  });
  const formula = ['光 × (1 − 影)', 'ライトマップ − 影の分', 'max(引いた値, 影の色)', 'min(ライトマップ, 止めた値)'][step]!;
  label(svg, w / 2, 210, formula, { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- realtime-gi -------------------------------------------------------------------------------------
// 第18回のシーンで、箱の影の床の明るさを Linear で測った値：光の強さ 1 で 0.141、0.3 で 0.045、0 で約 0.004。
// 直接の光が来ない所なので、これは跳ね返った光です。強さにほぼ比例しています（0.004 ＋ 0.137 × 強さ）。

interface GiState { intensity: number }
const bounceAt = (intensity: number) => snap(0.004 + 0.137 * intensity);
const directAt = (intensity: number) => snap(0.6 * intensity);

function giNotes(s: GiState): string[] {
  return [
    `光の強さを ${fixed(s.intensity, 1)} にします。日なたの床の、光源から直接来る光は、どちらの方法でも毎フレーム計算するなら ${fixed(directAt(s.intensity))} です（この図の例：強さ 1 で 0.60）。`,
    `第16回のように焼いた場合：焼いたときの強さ 1 の結果が画像に残るので、影の床の跳ね返った光は ${fixed(bounceAt(1))} のままです。光を弱めても、影の中だけ明るいままになります。`,
    `Realtime GI の場合：前もって計算しておいた「どこからどこへ光が届くか」を使い、毎フレーム跳ね返りを計算し直します。影の床は ${fixed(bounceAt(s.intensity))} になり、強さについていきます。`,
  ];
}

function renderGi(stage: HTMLElement, step: number, width: number, s: GiState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 220, description);
  const nameWidth = Math.min(150, Math.floor(w * 0.4));
  label(svg, 10, 16, '日なたの床（直接の光）', { size: 12, bold: true });
  bar(svg, 10, 30, w - 20, directAt(s.intensity), 1.2, '毎フレーム', 'warning', nameWidth, true);
  label(svg, 10, 82, '影の床（跳ね返った光）', { size: 12, bold: true });
  bar(svg, 10, 96, w - 20, bounceAt(1), 0.3, '焼いた（第16回）', 'reference', nameWidth, step >= 1);
  bar(svg, 10, 130, w - 20, bounceAt(s.intensity), 0.3, 'Realtime GI', 'value', nameWidth, step >= 2);
  label(svg, w / 2, 192, ['直接の光は強さに比例', '焼いた光は変わらない', '跳ね返りも強さについてくる'][step]!,
    { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- lod-crossfade -----------------------------------------------------------------------------------
// LOD 0 は画面の高さの 50% まで、LOD 1 は 15% まで、それより小さいと描きません。
// LOD 0 の Fade Transition Width 0.4：LOD 0 の範囲（100%〜50%）の最後の 4 割、70%〜50% で混ぜます。
// しきい値は第12回と同じ 4 × 4 の表（(数 ＋ 0.5) ÷ 16）。LOD 0 は しきい値 < f、LOD 1 は しきい値 > f の点を描きます。

interface LodState { height: number }
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const FadeStart = 70;

function lodState(height: number): { lod: string; fade: number | null } {
  if (height >= FadeStart) return { lod: 'LOD 0', fade: null };
  if (height >= 50) return { lod: 'LOD 0 と LOD 1 を混ぜる', fade: snap((height - 50) / (FadeStart - 50)) };
  if (height >= 15) return { lod: 'LOD 1', fade: null };
  return { lod: '描かない', fade: null };
}

function lodNotes(s: LodState): string[] {
  const state = lodState(s.height);
  const f = state.fade;
  const count = f === null ? 0 : bayer.filter((k) => (k + 0.5) / 16 < f).length;
  return [
    `物が画面の高さの ${s.height}% に見えています。LOD 0（球）は 50% まで、LOD 1（立方体）は 15% までです。今は「${state.lod}」の範囲です。`,
    f === null
      ? `切り替えの幅は、LOD 0 の範囲（100%〜50%）の最後の 4 割、70%〜50% です。${s.height}% はその外なので、混ぜません。`
      : `切り替えの幅は 70%〜50% です。${s.height}% は、その中の f ＝ (${s.height} − 50) ÷ 20 ＝ ${fixed(f)} の所です。`,
    f === null
      ? `混ぜないので、4 × 4 の点はすべて「${state.lod}」です。`
      : `4 × 4 の点のしきい値と f を比べます。LOD 0 はしきい値が ${fixed(f)} より小さい ${count} 点、LOD 1 は残りの ${16 - count} 点を描きます。2つは互いの穴を埋めるので、すき間も重なりもありません。`,
  ];
}

function renderLod(stage: HTMLElement, step: number, width: number, s: LodState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 300, description);
  const state = lodState(s.height);
  // 上：画面の高さの帯（右が 100%）
  const left = 16;
  const right = w - 16;
  const xOf = (p: number) => left + ((right - left) * p) / 100;
  const bandY = 34;
  rect(svg, xOf(0), bandY, xOf(15) - xOf(0), 22, mix('neutral', 8));
  rect(svg, xOf(15), bandY, xOf(50) - xOf(15), 22, mix('reference', 30));
  rect(svg, xOf(50), bandY, xOf(FadeStart) - xOf(50), 22, mix('stack', 30));
  rect(svg, xOf(FadeStart), bandY, xOf(100) - xOf(FadeStart), 22, mix('warning', 30));
  label(svg, (xOf(15) + xOf(50)) / 2, bandY + 11, 'LOD 1', { align: 'middle', size: 12 });
  label(svg, (xOf(FadeStart) + xOf(100)) / 2, bandY + 11, 'LOD 0', { align: 'middle', size: 12 });
  [0, 15, 50, 70, 100].forEach((p) => label(svg, xOf(p), bandY + 36, `${p}`, { align: p === 0 ? 'start' : p === 100 ? 'end' : 'middle', size: 12 }));
  label(svg, left, 14, '画面の高さ（%）', { size: 12, bold: true });
  line(svg, xOf(s.height), bandY - 6, xOf(s.height), bandY + 28, 'accent', 3);
  // 下：4 × 4 の点
  const cell = 30;
  const gx = (w - cell * 4) / 2;
  const gy = 112;
  const f = state.fade;
  bayer.forEach((k, i) => {
    const x = gx + (i % 4) * cell;
    const y = gy + Math.floor(i / 4) * cell;
    const threshold = (k + 0.5) / 16;
    let fill = mix('neutral', 6);
    if (step >= 2 || state.fade === null) {
      if (state.lod === 'LOD 0') fill = mix('warning', 55);
      else if (state.lod === 'LOD 1') fill = mix('reference', 55);
      else if (f !== null) fill = threshold < f ? mix('warning', 55) : mix('reference', 55);
    }
    if (step < 2 && f !== null) fill = mix('neutral', 6);
    rect(svg, x, y, cell - 2, cell - 2, fill, palette.neutral, { 'stroke-opacity': 0.3 });
    label(svg, x + (cell - 2) / 2, y + (cell - 2) / 2, String(k), { align: 'middle', size: 12 });
  });
  label(svg, w / 2, gy - 14, '4 × 4 の点のしきい値の番号', { align: 'middle', size: 12 });
  const caption = step === 0 ? state.lod : step === 1 ? (f === null ? '混ぜない' : `f ＝ ${fixed(f)}`)
    : f === null ? state.lod : `赤 LOD 0 ${bayer.filter((k) => (k + 0.5) / 16 < f).length} 点・青 LOD 1 ${bayer.filter((k) => (k + 0.5) / 16 >= f).length} 点`;
  label(svg, w / 2, 260, caption, { align: 'middle', size: 13, bold: true, tone: 'accent' });
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering の焼いた光とリアルタイム GI',
  summary: 'ライトマップの UV、ライトプローブの混ぜ方、方向つきのライトマップ、Mixed の影の取り方、Subtractive の影、Realtime GI と光の強さ、LOD の切り替えと点の間引きを、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'lightmap-uv';
    const uvState: UvState = { object: 0, u: 0.75, v: 0.5 };
    const probeState: ProbeState = { position: 0.5 };
    const dirState: DirState = { tilt: 30, light: 40, directionality: 1 };
    const modeState: ModeState = { mode: 0, distance: 16, caster: 0 };
    const subState: SubState = { baked: 0.8, light: 0.6, shadow: 0, color: 0.3 };
    const giState: GiState = { intensity: 0.3 };
    const lodStateValue: LodState = { height: 60 };
    const notes = (): string[] => {
      switch (kind) {
        case 'lightmap-uv': return uvNotes(uvState);
        case 'probe-blend': return probeNotes(probeState);
        case 'directional': return dirNotes(dirState);
        case 'mixed-modes': return modeNotes(modeState);
        case 'subtractive': return subNotes(subState);
        case 'realtime-gi': return giNotes(giState);
        case 'lod-crossfade': return lodNotes(lodStateValue);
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
        if (kind === 'lightmap-uv') {
          slider(controls, '物', 0, 2, 1, uvState.object, (v) => atlas[v]!.name, bind((v) => { uvState.object = v; }));
          slider(controls, 'u', 0, 1, 0.25, uvState.u, (v) => v.toFixed(2), bind((v) => { uvState.u = snap(v); }));
          slider(controls, 'v', 0, 1, 0.25, uvState.v, (v) => v.toFixed(2), bind((v) => { uvState.v = snap(v); }));
        } else if (kind === 'probe-blend') {
          slider(controls, '球の位置', 0, 2, 0.25, probeState.position, (v) => v.toFixed(2), bind((v) => { probeState.position = snap(v); }));
        } else if (kind === 'directional') {
          slider(controls, '法線の傾き', -45, 45, 15, dirState.tilt, (v) => `${v}°`, bind((v) => { dirState.tilt = v; }));
          slider(controls, '光の来る向き', -60, 60, 10, dirState.light, (v) => `${v}°`, bind((v) => { dirState.light = v; }));
          slider(controls, 'そろい具合', 0, 1, 0.25, dirState.directionality, (v) => v.toFixed(2), bind((v) => { dirState.directionality = snap(v); }));
        } else if (kind === 'mixed-modes') {
          slider(controls, 'Lighting Mode', 0, 3, 1, modeState.mode, (v) => modeNames[v]!, bind((v) => { modeState.mode = v; }));
          slider(controls, '点の遠さ', 0, 30, 2, modeState.distance, (v) => `${v}`, bind((v) => { modeState.distance = v; }));
          slider(controls, '影を落とす物', 0, 1, 1, modeState.caster, (v) => casterNames[v]!, bind((v) => { modeState.caster = v; }));
        } else if (kind === 'subtractive') {
          slider(controls, 'ライトマップ', 0.2, 1, 0.1, subState.baked, (v) => v.toFixed(1), bind((v) => { subState.baked = snap(v); }));
          slider(controls, '光 × 内積', 0, 1, 0.1, subState.light, (v) => v.toFixed(1), bind((v) => { subState.light = snap(v); }));
          slider(controls, '影の値', 0, 1, 0.25, subState.shadow, (v) => v.toFixed(2), bind((v) => { subState.shadow = snap(v); }));
          slider(controls, '影の色', 0, 0.6, 0.1, subState.color, (v) => v.toFixed(1), bind((v) => { subState.color = snap(v); }));
        } else if (kind === 'realtime-gi') {
          slider(controls, '光の強さ', 0, 1, 0.1, giState.intensity, (v) => v.toFixed(1), bind((v) => { giState.intensity = snap(v); }));
        } else {
          slider(controls, '画面の高さ', 5, 100, 5, lodStateValue.height, (v) => `${v}%`, bind((v) => { lodStateValue.height = v; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'lightmap-uv') renderUv(stage, step, width, uvState, description);
        else if (kind === 'probe-blend') renderProbe(stage, step, width, probeState, description);
        else if (kind === 'directional') renderDir(stage, step, width, dirState, description);
        else if (kind === 'mixed-modes') renderModes(stage, step, width, modeState, description);
        else if (kind === 'subtractive') renderSub(stage, step, width, subState, description);
        else if (kind === 'realtime-gi') renderGi(stage, step, width, giState, description);
        else renderLod(stage, step, width, lodStateValue, description);
      },
    });
  },
} satisfies VizModule;
