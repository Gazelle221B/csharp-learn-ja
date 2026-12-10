import type { VizModule } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { canvas, label } from '../_lib/svg';

type Point = [number, number];

const kinds = ['alpha-cutout', 'fade-vs-transparent', 'sort-zwrite', 'dither-pattern', 'shadow-filter'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'alpha-cutout': 'α が _Cutoff より小さい画素を捨てる',
  'fade-vs-transparent': 'Fade と Transparent で α を掛ける相手',
  'sort-zwrite': '半透明の物を描く順番と深さ',
  'dither-pattern': '4 × 4 のしきい値で影を間引く',
  'shadow-filter': '影の画像の細かさとぼかし',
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

const fixed = (value: number, digits = 2) => {
  const text = value.toFixed(digits);
  return /^-0(\.0+)?$/.test(text) ? text.slice(1) : text.replace('-', '−');
};
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const gray = (value: number) => {
  const v = Math.round(clamp01(value) * 255);
  return `rgb(${v}, ${v}, ${v})`;
};
const mix = (a: Tone, percent: number) => `color-mix(in srgb, ${palette[a]} ${Math.round(percent)}%, ${surface})`;
// 小数の誤差（0.30000000000000004 など）を、スライダーの刻みに丸めます。
const snap = (value: number) => Math.round(value * 10000) / 10000;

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

// 縦に並べる棒の 1 本です。parts を左から積み、合計を右に書きます。
function stackedBar(svg: SVGSVGElement, x: number, y: number, width: number, max: number,
  parts: { value: number; tone: Tone }[], text: string) {
  rect(svg, x, y, width, 22, mix('neutral', 6), palette.neutral, { 'stroke-opacity': 0.35 });
  let at = x;
  for (const part of parts) {
    const size = (Math.max(0, part.value) / max) * width;
    rect(svg, at, y, Math.min(size, x + width - at), 22, mix(part.tone, 62));
    at += size;
  }
  label(svg, x + width + 6, y + 11, text, { size: 12, bold: true });
}

// ---- alpha-cutout ----------------------------------------------------------------------------------
// まだら模様の画像の横 6 画素ぶんの A です（例の値）。

interface CutoutState { cutoff: number; tint: number }

const spotAlphas = [0.1, 0.35, 0.55, 0.8, 1, 0.25];

const cutoutAlpha = (s: CutoutState, a: number) => snap(a * s.tint);
const kept = (s: CutoutState, a: number) => cutoutAlpha(s, a) - s.cutoff >= 0;

function cutoutNotes(s: CutoutState): string[] {
  const alphas = spotAlphas.map((a) => cutoutAlpha(s, a));
  const keptCount = spotAlphas.filter((a) => kept(s, a)).length;
  const tintText = s.tint === 1
    ? '_Tint の A は 1 なので、画像の A がそのまま α です。'
    : `_Tint の A が ${fixed(s.tint)} なので、どの画素も α = 画像の A × ${fixed(s.tint)} です。`;
  return [
    `α は「色の画像の A × _Tint の A」です。${tintText}6 つの画素の α は ${alphas.map((a) => fixed(a)).join('、')} です。α の行の赤い線は _Cutoff ${fixed(s.cutoff)} の高さで、次の段階でこの線と比べます。`,
    `clip(α − _Cutoff) は、引き算の答えが 0 より小さい画素を捨てます。_Cutoff ${fixed(s.cutoff)} では、α が ${fixed(s.cutoff)} 以上の画素だけが残ります。6 つのうち ${keptCount} つが残り、${6 - keptCount} つを捨てます。`,
    `捨てた画素には何も描かれないので、後ろの物がそのまま見えます。影を作るときも同じ clip をするので、捨てた画素は影も落としません。残った ${keptCount} つの画素は、ふつうの不透明な面として描かれ、影も落とします。`,
  ];
}

function renderCutout(stage: HTMLElement, step: number, width: number, s: CutoutState, description: string) {
  const w = Math.min(width, 480);
  const left = 52;
  const cell = Math.min(56, (w - left - 6) / spotAlphas.length);
  const svg = canvas(stage, w, 262, description);
  label(svg, w / 2, 12, ['α を求める', 'α と _Cutoff を比べる', '描いた結果と影'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const rows = { image: 34, alpha: 84, judge: 134, result: 184 };
  label(svg, 4, rows.image + 18, '画像 A', { size: 12 });
  label(svg, 4, rows.alpha + 18, 'α', { size: 12 });
  label(svg, 4, rows.judge + 18, '判定', { size: 12 });
  label(svg, 4, rows.result + 18, '結果', { size: 12 });
  spotAlphas.forEach((a, index) => {
    const x = left + index * cell;
    const alpha = cutoutAlpha(s, a);
    const keep = kept(s, a);
    rect(svg, x + 2, rows.image, cell - 4, 36, gray(a), palette.neutral, { 'stroke-opacity': 0.5 });
    rect(svg, x + 2, rows.alpha, cell - 4, 36, mix('reference', 6 + alpha * 50), palette.reference, { 'stroke-opacity': 0.6 });
    label(svg, x + cell / 2, rows.alpha + 18, fixed(alpha), { align: 'middle', size: 12 });
    if (step >= 1) {
      rect(svg, x + 2, rows.judge, cell - 4, 36, keep ? mix('success', 18) : mix('warning', 14), palette[keep ? 'success' : 'warning'], { 'stroke-width': 1.5 });
      label(svg, x + cell / 2, rows.judge + 18, keep ? '○' : '×', { align: 'middle', size: 14, bold: true, tone: keep ? 'success' : 'warning' });
    } else {
      rect(svg, x + 2, rows.judge, cell - 4, 36, 'none', palette.neutral, { 'stroke-opacity': 0.4, 'stroke-dasharray': '3 3' });
    }
    if (step === 2) {
      // 捨てた画素は後ろの縞模様が見え、残った画素は面の色で塗ります。
      if (keep) rect(svg, x + 2, rows.result, cell - 4, 36, mix('reference', 70));
      else {
        rect(svg, x + 2, rows.result, (cell - 4) / 2, 36, mix('warning', 40));
        rect(svg, x + 2 + (cell - 4) / 2, rows.result, (cell - 4) / 2, 36, mix('value', 40));
      }
      label(svg, x + cell / 2, rows.result + 48, keep ? '影' : '光', { align: 'middle', size: 12, tone: keep ? 'neutral' : 'warning' });
    } else {
      rect(svg, x + 2, rows.result, cell - 4, 36, 'none', palette.neutral, { 'stroke-opacity': 0.4, 'stroke-dasharray': '3 3' });
    }
  });
  // α の行に、_Cutoff の高さを示す線を引きます（セルの下端が 0、上端が 1）。
  const cutY = rows.alpha + 36 - s.cutoff * 36;
  line(svg, [left, cutY], [left + cell * spotAlphas.length, cutY], 'warning', 2, '5 3');
  label(svg, w / 2, 254, step === 0 ? `_Tint の A ${fixed(s.tint)}　赤い線：_Cutoff ${fixed(s.cutoff)}` : step === 1 ? `赤い線：_Cutoff ${fixed(s.cutoff)}　○ 残す　× 捨てる` : '青：面の色　縞：後ろの物', { align: 'middle', size: 12 });
}

// ---- fade-vs-transparent ---------------------------------------------------------------------------
// 1 つの画素で考えます。面の拡散の明るさ 0.5、映り込みとハイライト 0.3、後ろの壁 0.9 とします（例の値）。

interface BlendState { alpha: number; metallic: number }

const diffuse = 0.5;
const specular = 0.3;
const behind = 0.9;

function blendValues(s: BlendState) {
  const reflectivity = snap(0.04 + 0.96 * s.metallic);
  const adjusted = snap(reflectivity + s.alpha * (1 - reflectivity));
  const fadeSurface = snap((diffuse + specular) * s.alpha);
  const fadeBehind = snap(behind * (1 - s.alpha));
  const transparentSurface = snap(diffuse * s.alpha + specular);
  const transparentBehind = snap(behind * (1 - adjusted));
  return {
    reflectivity, adjusted, fadeSurface, fadeBehind, fade: snap(fadeSurface + fadeBehind),
    transparentSurface, transparentBehind, transparent: snap(transparentSurface + transparentBehind),
  };
}

function blendNotes(s: BlendState): string[] {
  const v = blendValues(s);
  return [
    `不透明なら、画素の明るさは拡散 ${fixed(diffuse)} ＋ 映り込みとハイライト ${fixed(specular)} = ${fixed(diffuse + specular)} です。後ろの壁（${fixed(behind)}）は見えません。α ${fixed(s.alpha)} は次の段階で使います。`,
    `Fade は Blend SrcAlpha OneMinusSrcAlpha です。面の色を丸ごと α 倍し、後ろを 1 − α 倍して足します。(${fixed(diffuse)} ＋ ${fixed(specular)}) × ${fixed(s.alpha)} ＋ ${fixed(behind)} × ${fixed(1 - s.alpha)} = ${fixed(v.fadeSurface)} ＋ ${fixed(v.fadeBehind)} = ${fixed(v.fade)}。映り込みとハイライトも ${fixed(s.alpha)} 倍に薄くなります。`,
    `Transparent は拡散だけを α 倍し、映り込みとハイライトはそのまま残します（Blend One OneMinusSrcAlpha）。後ろを隠す割合 α' は、反射の割合 ${fixed(v.reflectivity)} を足して α' = ${fixed(v.reflectivity)} ＋ ${fixed(s.alpha)} × ${fixed(1 - v.reflectivity)} = ${fixed(v.adjusted)} です。${fixed(diffuse)} × ${fixed(s.alpha)} ＋ ${fixed(specular)} ＋ ${fixed(behind)} × ${fixed(1 - v.adjusted)} = ${fixed(v.transparent)}${v.transparent > 1 ? '（画面では 1 で頭打ち）' : ''}。`,
  ];
}

function renderBlend(stage: HTMLElement, step: number, width: number, s: BlendState, description: string) {
  const w = Math.min(width, 480);
  const v = blendValues(s);
  const svg = canvas(stage, w, 248, description);
  label(svg, w / 2, 12, ['不透明なとき', 'Fade：全部を α 倍', 'Transparent：拡散だけ α 倍'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 8;
  const barWidth = w - left - 56;
  const max = 1.6;
  const rows: { title: string; parts: { value: number; tone: Tone }[]; total: number; show: boolean }[] = [
    { title: '不透明', parts: [{ value: diffuse, tone: 'reference' }, { value: specular, tone: 'warning' }], total: diffuse + specular, show: true },
    { title: `Fade（α ${fixed(s.alpha)}）`, parts: [{ value: v.fadeSurface, tone: 'reference' }, { value: v.fadeBehind, tone: 'value' }], total: v.fade, show: step >= 1 },
    { title: `Transparent（α' ${fixed(v.adjusted)}）`, parts: [{ value: diffuse * s.alpha, tone: 'reference' }, { value: specular, tone: 'warning' }, { value: v.transparentBehind, tone: 'value' }], total: v.transparent, show: step >= 2 },
  ];
  rows.forEach((row, index) => {
    const y = 36 + index * 56;
    label(svg, left, y + 6, row.title, { size: 12, bold: true });
    if (row.show) stackedBar(svg, left, y + 18, barWidth, max, row.parts, fixed(row.total));
    else rect(svg, left, y + 18, barWidth, 22, 'none', palette.neutral, { 'stroke-opacity': 0.4, 'stroke-dasharray': '3 3' });
  });
  const oneX = left + barWidth / max;
  line(svg, [oneX, 50], [oneX, 206], 'neutral', 1, '4 3');
  label(svg, oneX, 216, '1', { align: 'middle', size: 12 });
  label(svg, left, 238, '青：拡散　赤：映り込み　緑：後ろの壁', { size: 12 });
}

// ---- sort-zwrite -----------------------------------------------------------------------------------
// 手前の赤い板と奥の緑の板が重なっています。色は発光だけで、背景は黒です（第11回のテストと同じ場面）。

interface SortState { alpha: number; order: number; zwrite: number }

function sortValues(s: SortState) {
  const a = s.alpha;
  // order 0：奥（緑）→ 手前（赤）。order 1：手前（赤）→ 奥（緑）。
  const first = s.order === 0 ? 'green' : 'red';
  const afterFirst = first === 'green' ? { r: 0, g: a } : { r: a, g: 0 };
  let final: { r: number; g: number };
  let blocked = false;
  if (s.order === 0) final = { r: a, g: snap(a * (1 - a)) };
  else if (s.zwrite === 1) { final = { r: a, g: 0 }; blocked = true; } else final = { r: snap(a * (1 - a)), g: a };
  return { first, afterFirst, final, blocked };
}

function sortNotes(s: SortState): string[] {
  const v = sortValues(s);
  const a = fixed(s.alpha);
  const firstText = s.order === 0
    ? `奥の緑の板から描きます。背景は黒（0）なので、緑 = 1 × ${a} ＋ 0 × ${fixed(1 - s.alpha)} = ${a} です。`
    : `手前の赤い板から描きます。背景は黒（0）なので、赤 = 1 × ${a} = ${a} です。${s.zwrite ? '手前の板は深さも書きます。' : '深さは書きません。'}`;
  const secondText = s.order === 0
    ? `次に手前の赤い板を重ねます。赤 = ${a}、すでにあった緑は 1 − α 倍の ${fixed(v.final.g)} に薄くなります。手前の物が上に見えるので正しい見た目です。`
    : s.zwrite
      ? '次に奥の緑の板を描こうとしますが、手前の板が書いた深さより奥にあるので、重なった所は描かれません。緑は 0 のままです。'
      : `次に奥の緑の板を重ねます。緑 = ${a}、すでにあった赤は ${fixed(v.final.r)} に薄くなります。奥にある緑が、手前の赤の上に見えてしまいます。`;
  const resultText = s.order === 0
    ? `重なった所は 赤 ${fixed(v.final.r)}、緑 ${fixed(v.final.g)} です。URP は透明な物を遠い順に並べ替えて描くので、ふつうはこの順番になります。`
    : s.zwrite
      ? `重なった所は 赤 ${fixed(v.final.r)}、緑 0 です。透ける板が深さを書くと、後から描く奥の物が消えます。だから Fade と Transparent は深さを書きません（ZWrite Off）。`
      : `重なった所は 赤 ${fixed(v.final.r)}、緑 ${fixed(v.final.g)} です。順番が逆だと前後が入れ替わって見えます。`;
  return [firstText, secondText, resultText];
}

function renderSort(stage: HTMLElement, step: number, width: number, s: SortState, description: string) {
  const w = Math.min(width, 480);
  const v = sortValues(s);
  const svg = canvas(stage, w, 272, description);
  label(svg, w / 2, 12, ['1 枚目を描く', '2 枚目を重ねる', '重なった所の色'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  // 正面から見た 2 枚の板。左が奥の緑、右が手前の赤で、真ん中が重なります。
  const boardW = Math.min(150, w * 0.42);
  const top = 36;
  const height = 120;
  const gx = w / 2 - boardW * 0.75;
  const rx = w / 2 - boardW * 0.25;
  rect(svg, 0, top - 6, w, height + 12, 'rgb(0, 0, 0)');
  const drawn = step === 0 ? [v.first] : ['green', 'red'];
  const greenColor = (g: number, r = 0) => `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, 0)`;
  if (drawn.includes('green')) rect(svg, gx, top, boardW, height, greenColor(s.alpha));
  if (drawn.includes('red')) rect(svg, rx, top, boardW, height, greenColor(0, s.alpha));
  if (step >= 1) {
    // 重なった所。
    const fill = greenColor(v.final.g, v.final.r);
    rect(svg, rx, top, gx + boardW - rx, height, fill, step === 2 ? palette.accent : 'none', { 'stroke-width': 2 });
  } else {
    const first = v.afterFirst;
    rect(svg, rx, top, gx + boardW - rx, height, greenColor(first.g, first.r));
  }
  label(svg, gx + 4, top + height + 20, '奥：緑', { size: 12 });
  label(svg, rx + boardW - 4, top + height + 20, '手前：赤', { align: 'end', size: 12 });
  const order = s.order === 0 ? '奥 → 手前' : '手前 → 奥';
  const depth = s.zwrite ? '手前が深さを書く' : '深さを書かない';
  label(svg, w / 2, top + height + 46, `描く順：${order}、${depth}`, { align: 'middle', size: 12 });
  const values = step === 0
    ? `重なった所：赤 ${fixed(v.afterFirst.r)}、緑 ${fixed(v.afterFirst.g)}`
    : `重なった所：赤 ${fixed(v.final.r)}、緑 ${fixed(v.final.g)}`;
  label(svg, w / 2, top + height + 70, values, { align: 'middle', size: 12, bold: step === 2, tone: step === 2 ? 'accent' : undefined });
  if (step >= 1 && v.blocked) label(svg, w / 2, top + height + 94, '奥の緑は深さで隠されて描かれない', { align: 'middle', size: 12 });
}

// ---- dither-pattern --------------------------------------------------------------------------------
// 第12回の MyShadows.hlsl と同じ 4 × 4 の表です。しきい値は (表の数 + 0.5) / 16 です。

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

interface DitherState { sixteenths: number }

const blocksLight = (alpha: number, index: number) => alpha - (index + 0.5) / 16 >= 0;

function ditherNotes(s: DitherState): string[] {
  const alpha = s.sixteenths / 16;
  const count = bayer.filter((b) => blocksLight(alpha, b)).length;
  return [
    `影の画像の画素は 4 × 4 ごとに、0〜15 の数を 1 つずつ受け持ちます。しきい値はその数に 0.5 を足して 16 で割った値で、0 の画素は 0.03、15 の画素は 0.97 です。α ${fixed(alpha, 4)}（${s.sixteenths}/16）は次の段階で比べます。`,
    `clip(α − しきい値) で、しきい値が α 以下の画素だけを残して影にします。α ${fixed(alpha, 4)} では、数が ${s.sixteenths} より小さい ${count} 画素が残ります（16 画素中 ${count}）。`,
    `同じ表を縦横にくり返して並べるので、影は細かい点の模様になります。4 × 4 のうち ${count} 画素が光を止めるので、遠くから見た暗さは ${count}/16 = ${fixed(count / 16)} で、α と同じです。`,
  ];
}

function renderDither(stage: HTMLElement, step: number, width: number, s: DitherState, description: string) {
  const w = Math.min(width, 480);
  const alpha = s.sixteenths / 16;
  const svg = canvas(stage, w, 262, description);
  label(svg, w / 2, 12, ['4 × 4 の数の表', 'α と比べて残す画素', 'くり返して並べる'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const top = 32;
  let legendY = 250;
  if (step < 2) {
    const cell = Math.min(46, (w - 24) / 4);
    const x0 = (w - cell * 4) / 2;
    bayer.forEach((b, index) => {
      const x = x0 + (index % 4) * cell;
      const y = top + Math.floor(index / 4) * cell;
      const blocked = step === 1 && blocksLight(alpha, b);
      rect(svg, x + 1, y + 1, cell - 2, cell - 2, blocked ? mix('neutral', 85) : mix('neutral', 6), palette.neutral, { 'stroke-opacity': 0.5 });
      label(svg, x + cell / 2, y + cell / 2, String(b), { align: 'middle', size: 13, bold: blocked, tone: blocked ? undefined : 'neutral' });
      if (blocked) {
        // 暗いマスの上の文字は明るい色にします。
        const text = svg.lastElementChild as SVGTextElement;
        text.setAttribute('fill', surface);
      }
    });
    legendY = top + cell * 4 + 48;
    label(svg, w / 2, top + cell * 4 + 18, step === 0 ? `しきい値 = (数 + 0.5) / 16、α ${s.sixteenths}/16` : `α ${fixed(alpha, 4)}：数 < ${s.sixteenths} の画素が影になる`, { align: 'middle', size: 12 });
  } else {
    const cell = Math.min(22, (w - 24) / 8);
    const x0 = (w - cell * 8) / 2;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const blocked = blocksLight(alpha, bayer[(y % 4) * 4 + (x % 4)]!);
        rect(svg, x0 + x * cell, top + y * cell, cell, cell, blocked ? mix('neutral', 85) : mix('neutral', 6));
      }
    }
    rect(svg, x0, top, cell * 8, cell * 8, 'none', palette.neutral, { 'stroke-opacity': 0.5 });
    const count = bayer.filter((b) => blocksLight(alpha, b)).length;
    label(svg, w / 2, top + cell * 8 + 18, `暗さ ${count}/16 = ${fixed(count / 16)}`, { align: 'middle', size: 12, bold: true, tone: 'accent' });
    legendY = top + cell * 8 + 48;
  }
  label(svg, w / 2, legendY, '黒：光を止める（影）　白：光を通す', { align: 'middle', size: 12 });
  svg.setAttribute('height', String(legendY + 14));
  svg.setAttribute('viewBox', `0 0 ${w} ${legendY + 14}`);
}

// ---- shadow-filter ---------------------------------------------------------------------------------
// 左から右へ α が 0 から 1 に増える板の影です。横の画素数は影の画像の細かさで変わります。

interface FilterState { columns: number }
const rows = 4;

function filterGrid(s: FilterState) {
  const grid: number[][] = [];
  for (let y = 0; y < rows; y++) {
    const row: number[] = [];
    for (let x = 0; x < s.columns; x++) {
      const alpha = (x + 0.5) / s.columns;
      row.push(blocksLight(alpha, bayer[(y % 4) * 4 + (x % 4)]!) ? 1 : 0);
    }
    grid.push(row);
  }
  return grid;
}

// 周り 3 × 3 の平均です。板の外は影がない（0）とします。
function softGrid(grid: number[][]) {
  return grid.map((row, y) => row.map((_, x) => {
    let sum = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) sum += grid[y + dy]?.[x + dx] ?? 0;
    }
    return sum / 9;
  }));
}

function filterNotes(s: FilterState): string[] {
  const grid = filterGrid(s);
  const blocked = grid.flat().filter((v) => v === 1).length;
  const total = rows * s.columns;
  return [
    `板の影が、影の画像の横 ${s.columns} 画素 × 縦 ${rows} 画素にかかるとします。左端の画素の α は ${fixed(0.5 / s.columns)}、右端は ${fixed(1 - 0.5 / s.columns)} で、画素ごとに少しずつ増えます。`,
    `Hard Shadows では、画素ごとに「影か光か」の 2 つだけです。4 × 4 の表で間引くと ${total} 画素のうち ${blocked} 画素が影になり、点の模様がそのまま床に写ります。影の画像の画素が${s.columns >= 32 ? '細かいほど点は小さく目立ちにくくなります' : '粗いので点が大きく見えます'}。`,
    `Soft Shadows では、近くの画素の結果を混ぜてから使います（ここでは周り 3 × 3 の平均で表します）。点の模様がぼけて、α に合わせた灰色に近づきます。ただし点は影の画像に貼り付いているので、物が動くと模様が揺れて見えます。`,
  ];
}

function renderFilter(stage: HTMLElement, step: number, width: number, s: FilterState, description: string) {
  const w = Math.min(width, 480);
  const svg = canvas(stage, w, 232, description);
  label(svg, w / 2, 12, ['板の α', 'Hard：影か光か', 'Soft：近くを混ぜる'][step]!, { align: 'middle', size: 12, bold: true, tone: 'accent' });
  const left = 8;
  const cell = (w - left * 2) / s.columns;
  const top = 40;
  const cellH = Math.min(26, cell * 2);
  const grid = filterGrid(s);
  const soft = softGrid(grid);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < s.columns; x++) {
      const alpha = (x + 0.5) / s.columns;
      const value = step === 0 ? alpha : step === 1 ? grid[y]![x]! : soft[y]![x]!;
      rect(svg, left + x * cell, top + y * cellH, cell + 0.2, cellH + 0.2, mix('neutral', 4 + value * 82));
    }
  }
  rect(svg, left, top, cell * s.columns, cellH * rows, 'none', palette.neutral, { 'stroke-opacity': 0.5 });
  const below = top + cellH * rows;
  label(svg, left, below + 16, 'α 0', { size: 12 });
  label(svg, w - left, below + 16, 'α 1', { align: 'end', size: 12 });
  // 平均の暗さを列ごとに折れ線で描きます（1 行あたりの平均）。
  const chartTop = below + 50;
  const chartH = 70;
  line(svg, [left, chartTop + chartH], [w - left, chartTop + chartH], 'neutral', 1);
  label(svg, left, chartTop - 6, '列ごとの暗さ', { size: 12 });
  const points: string[] = [];
  for (let x = 0; x < s.columns; x++) {
    let sum = 0;
    for (let y = 0; y < rows; y++) sum += step === 0 ? (x + 0.5) / s.columns : step === 1 ? grid[y]![x]! : soft[y]![x]!;
    const avg = sum / rows;
    points.push(`${left + (x + 0.5) * cell},${chartTop + chartH - avg * chartH}`);
  }
  svgEl(svg, 'polyline', { points: points.join(' '), fill: 'none', stroke: palette.accent, 'stroke-width': 2 });
  // α そのもの（理想の暗さ）を点線で重ねます。
  line(svg, [left, chartTop + chartH], [w - left, chartTop], 'neutral', 1, '4 3');
  svg.setAttribute('height', String(chartTop + chartH + 8));
  svg.setAttribute('viewBox', `0 0 ${w} ${chartTop + chartH + 8}`);
}

// ---- module ----------------------------------------------------------------------------------------

export default {
  title: 'Rendering の透明と半透明の影',
  summary: 'α で画素を捨てる切り抜き、Fade と Transparent の混ぜ方の違い、透明な物を描く順番と深さ、4 × 4 のしきい値で影を間引く方法、影の画像の細かさとぼかしを、段階とスライダーで確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'alpha-cutout';
    const cutoutState: CutoutState = { cutoff: 0.5, tint: 1 };
    const blendState: BlendState = { alpha: 0.25, metallic: 0 };
    const sortState: SortState = { alpha: 0.5, order: 0, zwrite: 0 };
    const ditherState: DitherState = { sixteenths: 4 };
    const filterState: FilterState = { columns: 16 };
    const notes = (): string[] => {
      switch (kind) {
        case 'alpha-cutout': return cutoutNotes(cutoutState);
        case 'fade-vs-transparent': return blendNotes(blendState);
        case 'sort-zwrite': return sortNotes(sortState);
        case 'dither-pattern': return ditherNotes(ditherState);
        case 'shadow-filter': return filterNotes(filterState);
      }
    };
    const columnChoices = [8, 16, 32];

    return mountPlayer(el, ctx, {
      title: titles[kind],
      summary: notes().join(' '),
      steps: notes,
      setup(controls, reset) {
        const bind = (apply: (value: number) => void) => (value: number) => {
          apply(value);
          reset();
        };
        if (kind === 'alpha-cutout') {
          slider(controls, '_Cutoff', 0, 1, 0.05, cutoutState.cutoff, (v) => v.toFixed(2), bind((v) => { cutoutState.cutoff = snap(v); }));
          slider(controls, '_Tint の A', 0, 1, 0.1, cutoutState.tint, (v) => v.toFixed(1), bind((v) => { cutoutState.tint = snap(v); }));
        } else if (kind === 'fade-vs-transparent') {
          slider(controls, 'α', 0, 1, 0.05, blendState.alpha, (v) => v.toFixed(2), bind((v) => { blendState.alpha = snap(v); }));
          slider(controls, '_Metallic', 0, 1, 0.25, blendState.metallic, (v) => v.toFixed(2), bind((v) => { blendState.metallic = snap(v); }));
        } else if (kind === 'sort-zwrite') {
          slider(controls, '板の α', 0.25, 1, 0.25, sortState.alpha, (v) => v.toFixed(2), bind((v) => { sortState.alpha = snap(v); }));
          slider(controls, '描く順', 0, 1, 1, sortState.order, (v) => (v === 0 ? '奥 → 手前' : '手前 → 奥'), bind((v) => { sortState.order = v; }));
          slider(controls, '手前の板の ZWrite', 0, 1, 1, sortState.zwrite, (v) => (v === 0 ? 'Off' : 'On'), bind((v) => { sortState.zwrite = v; }));
        } else if (kind === 'dither-pattern') {
          slider(controls, 'α', 0, 16, 1, ditherState.sixteenths, (v) => `${v}/16`, bind((v) => { ditherState.sixteenths = v; }));
        } else {
          slider(controls, '影の画像の横の画素', 0, 2, 1, 1, (v) => `${columnChoices[v]}`, bind((v) => { filterState.columns = columnChoices[v]!; }));
        }
      },
      render(stage, step, width) {
        const description = notes()[step]!;
        if (kind === 'alpha-cutout') renderCutout(stage, step, width, cutoutState, description);
        else if (kind === 'fade-vs-transparent') renderBlend(stage, step, width, blendState, description);
        else if (kind === 'sort-zwrite') renderSort(stage, step, width, sortState, description);
        else if (kind === 'dither-pattern') renderDither(stage, step, width, ditherState, description);
        else renderFilter(stage, step, width, filterState, description);
      },
    });
  },
} satisfies VizModule;
