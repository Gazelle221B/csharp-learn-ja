import type { VizModule } from '../index';
import type { Tone } from '../_lib/palette';
import { palette } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { canvas, label } from '../_lib/svg';
import './course-viz.css';

export interface CourseExample {
  label: string;
  inputNote?: string;
  inputFileName?: string;
  inputEmpty?: boolean;
  inputMissing?: boolean;
  inputLines: string[];
  outputLabel?: string;
  outputLines: string[];
  outputFileName?: string;
  outputFileEmpty?: boolean;
  outputFileLines?: string[];
}

interface RangeZone {
  label: string;
  from?: number;
  to?: number;
  fromInclusive?: boolean;
  toInclusive?: boolean;
  tone: Tone;
}

interface RangeSpec {
  unit?: string;
  ticks: number[];
  zones: RangeZone[];
  valueLine?: number;
  continuingRight?: boolean;
}

interface TableSpec {
  title?: string;
  headers: string[];
  rows: string[][];
  activeRowsByExample?: number[][];
}

interface PartSlot {
  text: string;
  label: string;
  status: 'ok' | 'warn' | 'muted' | 'accent';
}

type PartsSpec =
  | { kind: 'delimiter'; delimiter: string; labels: [string, string, string] }
  | { kind: 'json-object' };

type TurnsSpec =
  | { kind: 'prompt'; promptLine: string }
  | { kind: 'count-pairs'; pairLabels?: [string, string] };

interface TurnItem {
  who: 'out' | 'in' | 'sys';
  text: string;
  badge?: string;
}

interface StepNotePair {
  in: string;
  out: string;
}

interface IoExampleProps {
  title?: string;
  summary?: string;
  mode?: 'lines' | 'spaces' | 'range' | 'table' | 'turns' | 'file' | 'parts';
  examples?: CourseExample[];
  inputTitle?: string;
  outputTitle?: string;
  inputRoles?: string[];
  outputRoles?: string[];
  boxLabel?: string;
  highlightChars?: string[];
  showSpaces?: boolean;
  showEmptyLines?: boolean;
  orderBadge?: string;
  range?: RangeSpec;
  table?: TableSpec;
  partsSpec?: PartsSpec;
  turnsSpec?: TurnsSpec;
  focusIn?: string;
  focusOut?: string;
  stepNotes?: StepNotePair[];
  focusBadges?: string[];
}

const defaultTitle = '問題の入力と出力の流れ';
const defaultSummary = '問題の実行例を使い、入力がプログラム（中身は伏せた箱）を通ってどの出力になるかを段階ごとに確認します。';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function appendHighlightedText(
  container: HTMLElement,
  text: string,
  showSpaces: boolean,
  highlightChars: Set<string>,
) {
  if (!showSpaces && highlightChars.size === 0) {
    container.textContent = text;
    return;
  }
  let buffer = '';
  const flush = () => {
    if (!buffer) return;
    container.append(document.createTextNode(buffer));
    buffer = '';
  };
  for (const ch of text) {
    if (showSpaces && ch === ' ') {
      flush();
      const span = el('span', 'viz-io-space', ' ');
      span.title = '半角空白';
      container.append(span);
    } else if (highlightChars.has(ch)) {
      flush();
      const span = el('span', 'viz-io-hl', ch);
      container.append(span);
    } else {
      buffer += ch;
    }
  }
  flush();
}

function renderCodeBlock(
  lines: string[],
  roleAttr: 'input' | 'output' | 'output-file',
  options: {
    showSpaces: boolean;
    showEmptyLines: boolean;
    highlightChars: Set<string>;
    roles?: string[];
    emptyText?: string;
    missingText?: string;
  },
) {
  const pre = el('div', 'viz-io-pre');
  pre.dataset.vizIoRole = roleAttr;
  pre.dataset.vizRaw = options.missingText ? '' : lines.join('\n');

  if (options.missingText) {
    pre.append(el('span', 'viz-io-empty-tag', options.missingText));
    return pre;
  }
  if (options.emptyText && lines.length === 0) {
    pre.append(el('span', 'viz-io-empty-tag', options.emptyText));
    return pre;
  }

  const showNums = lines.length > 1;
  lines.forEach((line, idx) => {
    const row = el('div', 'viz-io-line');
    if (showNums) row.append(el('span', 'viz-io-line-num', `${idx + 1}|`));
    const code = el('span', 'viz-io-line-code');
    code.dataset.vizLine = 'true';
    appendHighlightedText(code, line, options.showSpaces, options.highlightChars);
    row.append(code);
    if (line === '' && options.showEmptyLines) {
      const tag = el('span', 'viz-io-empty-tag', '空行');
      tag.setAttribute('aria-hidden', 'true');
      row.append(tag);
    }
    const roleLabel = options.roles?.[idx];
    if (roleLabel) {
      row.append(el('span', 'viz-io-line-role', roleLabel));
    }
    pre.append(row);
  });
  return pre;
}

function matchesZone(value: number, zone: RangeZone): boolean {
  const aboveMin = zone.from === undefined
    ? true
    : zone.fromInclusive === false
      ? value > zone.from
      : value >= zone.from;
  const belowMax = zone.to === undefined
    ? true
    : zone.toInclusive === false
      ? value < zone.to
      : value <= zone.to;
  return aboveMin && belowMax;
}

function renderRangeLens(
  container: HTMLElement,
  spec: RangeSpec,
  ex: CourseExample,
  width: number,
  showOutput: boolean,
) {
  const lens = el('div', 'viz-lens');
  const head = el('p', 'viz-lens-title');
  head.append(document.createTextNode('範囲と境目の位置（数直線）'));
  if (spec.unit) head.append(el('span', 'viz-course-badge', `単位: ${spec.unit}`));
  lens.append(head);

  const rawLine = (ex.inputLines[spec.valueLine ?? 0] ?? '').trim();
  const isStrictInt = /^[+-]?\d+$/.test(rawLine);
  const parsed = isStrictInt ? Number(rawLine) : Number.NaN;
  const hasNumeric = isStrictInt && parsed >= -2147483648 && parsed <= 2147483647;

  const activeZoneIndex = hasNumeric
    ? spec.zones.findIndex((z) => matchesZone(parsed, z))
    : -1;

  const innerW = Math.max(240, Math.floor(width - 26));
  const padX = 14;
  const trackW = innerW - padX * 2;
  const ticks = spec.ticks;
  const minT = ticks[0]!;
  const maxT = ticks[ticks.length - 1]!;
  const span = Math.max(1, maxT - minT);

  const hasLeftWing = spec.zones[0]?.from === undefined;
  const hasRightWing = spec.zones[spec.zones.length - 1]?.to === undefined || Boolean(spec.continuingRight);
  const wingW = Math.max(30, Math.min(54, Math.round(trackW * 0.15)));
  const leftWingW = hasLeftWing ? wingW : 0;
  const rightWingW = hasRightWing ? wingW : 0;
  const finiteLeft = padX + leftWingW;
  const finiteRight = innerW - padX - rightWingW;
  const finiteW = Math.max(60, finiteRight - finiteLeft);

  const xOf = (v: number) => finiteLeft + ((v - minT) / span) * finiteW;

  // Pre-calculate tick label positions with automatic collision-free staggering on 2 rows below bar
  const lineY = 58;
  const rowRight = [-Infinity, -Infinity];
  const tickPlacements = ticks.map((t) => {
    const tx = xOf(t);
    const text = String(t);
    const estW = Math.max(20, text.length * 8.5 + 14);
    const lx = Math.min(innerW - padX - estW / 2, Math.max(padX + estW / 2, tx));
    const leftEdge = lx - estW / 2;
    const row = leftEdge < rowRight[0]! + 4 ? 1 : 0;
    rowRight[row] = Math.max(rowRight[row]!, lx + estW / 2);
    return { t, tx, lx, text, row };
  });
  const usesSecondRow = tickPlacements.some((p) => p.row === 1);
  const svgH = usesSecondRow ? 124 : 102;

  const svg = canvas(
    lens,
    innerW,
    svgH,
    `範囲の境目と入力値 ${rawLine || '（空）'} の位置を示す数直線`,
  );
  svg.dataset.vizRangeSvg = 'true';

  // Draw proportional zone bands
  spec.zones.forEach((zone, i) => {
    const isActive = i === activeZoneIndex;
    const color = palette[zone.tone];
    const isLeftInf = zone.from === undefined;
    const isRightInf = zone.to === undefined || (i === spec.zones.length - 1 && Boolean(spec.continuingRight));

    let x1: number;
    let x2: number;
    if (isLeftInf) {
      x1 = padX;
      x2 = xOf(zone.to ?? minT);
    } else if (isRightInf) {
      x1 = xOf(zone.from ?? maxT);
      x2 = innerW - padX;
    } else if (zone.from === zone.to) {
      // Single-point zone (e.g. 0): highlight right at the tick
      x1 = xOf(zone.from!) - 4;
      x2 = xOf(zone.from!) + 4;
    } else {
      const startVal = Math.max(minT, Math.min(maxT, zone.from!));
      const endVal = Math.max(minT, Math.min(maxT, zone.to!));
      x1 = xOf(startVal);
      x2 = xOf(endVal);
      if (x2 - x1 < 4) x2 = x1 + 4;
    }

    const barX = x1 + 1;
    const barW = Math.max(4, x2 - x1 - 2);
    svg.append(svgEl('rect', {
      x: barX,
      y: lineY - 14,
      width: barW,
      height: 28,
      rx: 5,
      fill: `color-mix(in srgb, ${color} ${isActive ? 26 : 10}%, var(--viz-surface, #fff))`,
      stroke: color,
      'stroke-width': isActive ? 2.5 : 1.2,
      'stroke-dasharray': zone.tone === 'warning' ? '4 3' : 'none',
    }));

    // Left / right continuation arrows for infinite/continuing wings
    if (isLeftInf && barW >= 18) {
      const ay = lineY;
      const ax = barX + 6;
      svg.append(svgEl('path', {
        d: `M ${ax + 10} ${ay} L ${ax} ${ay} M ${ax + 4} ${ay - 4} L ${ax} ${ay} L ${ax + 4} ${ay + 4}`,
        fill: 'none',
        stroke: color,
        'stroke-width': 2,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }));
    }
    if (isRightInf && barW >= 18) {
      const ay = lineY;
      const ax = barX + barW - 6;
      svg.append(svgEl('path', {
        d: `M ${ax - 10} ${ay} L ${ax} ${ay} M ${ax - 4} ${ay - 4} L ${ax} ${ay} L ${ax - 4} ${ay + 4}`,
        fill: 'none',
        stroke: color,
        'stroke-width': 2,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }));
    }
  });

  // Draw boundary ticks, inclusive/exclusive dots, and collision-free staggered numbers
  tickPlacements.forEach(({ t, tx, lx, text, row }) => {
    const hasInclusive = spec.zones.some((z) =>
      (z.from === t && z.fromInclusive !== false) || (z.to === t && z.toInclusive !== false));

    svg.append(svgEl('line', {
      x1: tx,
      y1: lineY - 18,
      x2: tx,
      y2: row === 1 ? lineY + 41 : lineY + 20,
      stroke: palette.text,
      'stroke-width': 1.5,
    }));

    svg.append(svgEl('circle', {
      cx: tx,
      cy: lineY,
      r: 4.5,
      fill: hasInclusive ? palette.text : 'var(--viz-surface, #fff)',
      stroke: palette.text,
      'stroke-width': 2,
    }));

    const ty = row === 1 ? lineY + 52 : lineY + 32;
    label(svg, lx, ty, text, { size: 12, align: 'middle', bold: true });
  });

  // Plot current example's value marker pin in dedicated top lane
  if (hasNumeric && activeZoneIndex >= 0) {
    let markerX: number;
    if (parsed < minT && hasLeftWing) {
      markerX = padX + leftWingW * 0.55;
    } else if (parsed > maxT && hasRightWing) {
      markerX = innerW - padX - rightWingW * 0.55;
    } else {
      markerX = xOf(Math.max(minT, Math.min(maxT, parsed)));
    }
    const pinText = `入力 ${parsed}`;
    const pinHalfW = Math.max(36, pinText.length * 7 + 10);
    const pinLabelX = Math.min(innerW - padX - pinHalfW, Math.max(padX + pinHalfW, markerX));
    const markerTone = showOutput ? spec.zones[activeZoneIndex]!.tone : 'accent';
    const markerColor = palette[markerTone];

    svg.append(svgEl('path', {
      d: `M ${markerX} ${lineY - 17} L ${markerX - 6} ${lineY - 27} L ${markerX + 6} ${lineY - 27} Z`,
      fill: markerColor,
    }));
    label(svg, pinLabelX, 16, pinText, { size: 13, align: 'middle', tone: markerTone, bold: true });
  } else {
    const msg = `入力「${rawLine || '空'}」は数直線に載らない値`;
    label(svg, innerW / 2, 16, msg, { size: 12, align: 'middle', tone: 'warning', bold: true });
  }

  // Zone legend chips below the number line (never overlaps even at 320px)
  const zoneList = el('ul', 'viz-range-legend');
  spec.zones.forEach((zone, i) => {
    const isActive = i === activeZoneIndex;
    const li = el('li', 'viz-range-chip');
    if (isActive) {
      li.dataset.active = 'true';
      li.style.borderColor = palette[zone.tone];
      li.style.background = `color-mix(in srgb, ${palette[zone.tone]} 14%, var(--viz-surface))`;
    }
    const swatch = el('span', 'viz-range-swatch');
    swatch.style.color = palette[zone.tone];
    swatch.style.background = `color-mix(in srgb, ${palette[zone.tone]} 22%, var(--viz-surface))`;
    if (zone.tone === 'warning') swatch.dataset.dashed = 'true';
    li.append(swatch, el('span', undefined, (isActive ? '▶ ' : '') + zone.label));
    zoneList.append(li);
  });
  lens.append(zoneList);

  const legend = el('div', 'viz-legend');
  legend.append(
    el('span', undefined, '● = 境目の数を含む'),
    el('span', undefined, '← / → = 端が続く区間'),
    el('span', undefined, '破線 = 範囲外・エラー'),
  );
  lens.append(legend);
  container.append(lens);
}

function renderTableLens(container: HTMLElement, spec: TableSpec, exIndex: number) {
  const lens = el('div', 'viz-lens');
  lens.append(el('p', 'viz-lens-title', spec.title ?? '問題の決まり（一覧表）'));
  const wrap = el('div', 'viz-table-wrap');
  const table = el('table', 'viz-course-table');
  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  for (const h of spec.headers) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = h;
    hr.append(th);
  }
  const hasHighlight = Array.isArray(spec.activeRowsByExample);
  const activeSet = new Set(spec.activeRowsByExample?.[exIndex] ?? []);
  if (hasHighlight) {
    const statusTh = document.createElement('th');
    statusTh.scope = 'col';
    statusTh.textContent = 'この例';
    hr.append(statusTh);
  }
  thead.append(hr);

  const tbody = document.createElement('tbody');
  spec.rows.forEach((cells, rIdx) => {
    const tr = document.createElement('tr');
    const isActive = hasHighlight && activeSet.has(rIdx);
    if (isActive) tr.dataset.active = 'true';
    for (const c of cells) {
      const td = document.createElement('td');
      td.textContent = c;
      tr.append(td);
    }
    if (hasHighlight) {
      const statusTd = document.createElement('td');
      statusTd.textContent = isActive ? '▶ 該当' : '—';
      tr.append(statusTd);
    }
    tbody.append(tr);
  });

  table.append(thead, tbody);
  wrap.append(table);
  lens.append(wrap);
  container.append(lens);
}

function deriveParts(ex: CourseExample, spec: PartsSpec): PartSlot[] {
  const raw = ex.inputLines[0] ?? '';
  if (spec.kind === 'delimiter') {
    const idx = raw.indexOf(spec.delimiter);
    if (idx === -1) {
      return [{ text: raw || '（空）', label: `区切り「${spec.delimiter}」なし`, status: 'warn' }];
    }
    const left = raw.slice(0, idx);
    const right = raw.slice(idx + spec.delimiter.length);
    return [
      { text: left, label: spec.labels[0], status: 'accent' },
      { text: spec.delimiter, label: spec.labels[1], status: 'muted' },
      { text: right, label: spec.labels[2], status: 'accent' },
    ];
  }
  // json-object: inspect top-level properties directly from ex.inputLines[0]
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return Object.entries(parsed as Record<string, unknown>).map(([k, v]) => {
        const isNum = typeof v === 'number';
        const displayVal = JSON.stringify(v);
        return {
          text: `"${k}": ${displayVal}`,
          label: isNum ? '数値の項目' : '文字列など数値以外',
          status: isNum ? 'accent' : 'warn',
        };
      });
    }
    return [{ text: raw, label: '波かっこのまとまり以外', status: 'warn' }];
  } catch {
    return [{ text: raw || '（空）', label: 'JSON として読めない形', status: 'warn' }];
  }
}

function renderPartsLens(container: HTMLElement, slots: PartSlot[]) {
  if (slots.length === 0) return;
  const lens = el('div', 'viz-lens');
  lens.append(el('p', 'viz-lens-title', '入力のパーツごとの見え方'));
  const row = el('div', 'viz-parts-row');
  for (const slot of slots) {
    const box = el('div', 'viz-part-slot');
    box.dataset.status = slot.status;
    box.append(el('span', 'viz-part-text', slot.text || '（空）'));
    const statusMark = slot.status === 'warn' ? '注意: ' : slot.status === 'accent' ? '▶ ' : '';
    box.append(el('span', 'viz-part-label', statusMark + slot.label));
    row.append(box);
  }
  lens.append(row);
  container.append(lens);
}

function deriveTurns(ex: CourseExample, spec: TurnsSpec): TurnItem[] {
  if (spec.kind === 'prompt') {
    const items: TurnItem[] = [];
    let inIdx = 0;
    for (const line of ex.outputLines) {
      items.push({ who: 'out', text: line });
      if (line === spec.promptLine) {
        if (inIdx < ex.inputLines.length) {
          items.push({ who: 'in', text: ex.inputLines[inIdx]! });
          inIdx += 1;
        } else {
          items.push({ who: 'sys', text: '入力の終わり（null）', badge: '空行とは別' });
        }
      }
    }
    return items;
  }
  // count-pairs: line 0 is count N, followed by N pairs of (a, b) matched to outputLines[0..N-1] and final outputLines[N]
  const items: TurnItem[] = [];
  const labels = spec.pairLabels ?? ['入力A', '入力B'];
  const countLine = ex.inputLines[0] ?? '0';
  const count = Number.parseInt(countLine, 10);
  items.push({ who: 'in', text: countLine, badge: '1行目: 件数' });
  if (Number.isInteger(count) && count > 0) {
    for (let k = 0; k < count; k += 1) {
      const a = ex.inputLines[1 + k * 2] ?? '';
      const b = ex.inputLines[2 + k * 2] ?? '';
      items.push({ who: 'in', text: `${labels[0]}: ${a} / ${labels[1]}: ${b}`, badge: `${k + 1}件目の入力` });
      if (ex.outputLines[k] !== undefined) {
        items.push({ who: 'out', text: ex.outputLines[k]!, badge: `${k + 1}件目の出力` });
      }
    }
    if (ex.outputLines[count] !== undefined) {
      items.push({ who: 'out', text: ex.outputLines[count]!, badge: '最後の集計行' });
    }
  } else if (ex.outputLines[0] !== undefined) {
    items.push({ who: 'out', text: ex.outputLines[0]!, badge: '0件の集計行' });
  }
  return items;
}

function renderTurnsLens(container: HTMLElement, items: TurnItem[], showOutput: boolean) {
  if (items.length === 0) return;
  const lens = el('div', 'viz-lens');
  lens.append(el('p', 'viz-lens-title', '入力と出力の並び方（上から順）'));
  const list = el('ol', 'viz-turns-list');
  const visible = showOutput ? items : items.slice(0, Math.max(1, Math.ceil(items.length / 2)));
  for (const item of visible) {
    const li = el('li', 'viz-turn-item');
    li.dataset.who = item.who;
    const badge = el(
      'span',
      'viz-course-badge',
      item.who === 'in' ? '入力' : item.who === 'out' ? '出力' : '終了',
    );
    badge.dataset.tone = item.who === 'in' ? 'reference' : item.who === 'out' ? 'success' : 'warning';
    li.append(badge, el('span', 'viz-turn-code', item.text));
    if (item.badge) {
      const note = el('span', 'viz-course-badge', item.badge);
      note.dataset.tone = 'neutral';
      li.append(note);
    }
    list.append(li);
  }
  lens.append(list);
  container.append(lens);
}

function interpolateNote(template: string, ex: CourseExample): string {
  const inputSummary = ex.inputMissing
    ? '（入力ファイルなし）'
    : ex.inputEmpty
      ? '（空ファイル）'
      : ex.inputLines.join(' / ');
  const outputSummary = ex.outputLines.join(' / ');
  return template
    .replaceAll('{label}', ex.label)
    .replaceAll('{input}', inputSummary)
    .replaceAll('{output}', outputSummary)
    .replaceAll('{inputFile}', ex.inputFileName ?? '')
    .replaceAll('{outputFile}', ex.outputFileName ?? '');
}

function defaultStepNote(ex: CourseExample, phase: 'in' | 'out', props: IoExampleProps): string {
  if (phase === 'in') {
    const lead = ex.inputMissing
      ? `${ex.label}の場面です。入力ファイルがない状態でプログラムを動かします。`
      : ex.inputEmpty
        ? `${ex.label}の場面です。入力ファイル「${ex.inputFileName ?? ''}」の中身が空の状態で動かします。`
        : ex.inputFileName
          ? `${ex.label}の入力ファイル「${ex.inputFileName}」（${ex.inputLines.length}行）を読み込みます。`
          : `${ex.label}の入力を受け取ります${ex.inputNote ? `（${ex.inputNote}）` : ''}。`;
    const tail = props.focusIn
      ? interpolateNote(props.focusIn, ex)
      : 'プログラムの中身は伏せた箱として、入力の形と決まりを確認しましょう。';
    return `${lead}${tail}`;
  }
  if (ex.outputFileName) {
    const fileDesc = ex.outputFileEmpty
      ? `「${ex.outputFileName}」は空のファイルとして保存されます。`
      : `「${ex.outputFileName}」に ${ex.outputFileLines?.length ?? 0} 行が保存されます。`;
    const tail = props.focusOut ? ` ${interpolateNote(props.focusOut, ex)}` : '';
    return `${ex.label}の出力です。標準出力とあわせて、${fileDesc}${tail}`;
  }
  if (props.mode === 'file' && ex.inputMissing) {
    return `${ex.label}の出力です。入力ファイルがないため案内だけを出し、出力ファイルは作成・変更しません。`;
  }
  const tail = props.focusOut
    ? interpolateNote(props.focusOut, ex)
    : '文字・空白・行の並びが問題の決まりと合っているかを確かめましょう。';
  return `${ex.label}の出力です。${tail}`;
}

export default {
  title: defaultTitle,
  summary: defaultSummary,
  mount(elRoot, ctx, rawProps = {}) {
    const props = rawProps as IoExampleProps;
    const title = props.title ?? defaultTitle;
    const summary = props.summary ?? defaultSummary;
    const mode = props.mode ?? 'lines';
    if (!Array.isArray(props.examples) || props.examples.length === 0) {
      throw new Error('io-example の実行例データがありません。Viz に from を指定してください。');
    }
    const examples = props.examples;
    const showSpaces = props.showSpaces ?? mode === 'spaces';
    const showEmptyLines = props.showEmptyLines ?? true;
    const highlightChars = new Set(props.highlightChars ?? []);

    const steps: string[] = [];
    examples.forEach((ex, i) => {
      const custom = props.stepNotes?.[i];
      steps.push(custom?.in ? interpolateNote(custom.in, ex) : defaultStepNote(ex, 'in', props));
      steps.push(custom?.out ? interpolateNote(custom.out, ex) : defaultStepNote(ex, 'out', props));
    });

    return mountPlayer(elRoot, ctx, {
      title,
      summary,
      steps: () => steps,
      render(stage, stepIndex, width) {
        const exIndex = Math.floor(stepIndex / 2);
        const showOutput = stepIndex % 2 === 1;
        const ex = examples[exIndex] ?? examples[0]!;
        const isWide = width >= 560;

        const root = el('div', 'viz-course');
        root.dataset.vizExampleIndex = String(exIndex);
        root.dataset.vizExamplePhase = showOutput ? 'out' : 'in';

        // Example progress pills
        const pills = el('div', 'viz-course-pills');
        examples.forEach((item, idx) => {
          const pill = el('span', 'viz-course-pill', item.label);
          if (idx === exIndex) {
            pill.dataset.active = 'true';
            pill.textContent = `${item.label}（${showOutput ? '出力を確認' : '入力を確認'}）`;
          }
          pills.append(pill);
        });
        if (props.orderBadge) {
          const b = el('span', 'viz-course-badge', props.orderBadge);
          b.dataset.tone = 'accent';
          pills.append(b);
        }
        const focusBadge = showOutput ? props.focusBadges?.[exIndex] : undefined;
        if (focusBadge) {
          const b = el('span', 'viz-course-badge', focusBadge);
          b.dataset.tone = 'value';
          pills.append(b);
        }
        root.append(pills);

        // Visual lens above pipeline
        if (mode === 'range' && props.range) {
          renderRangeLens(root, props.range, ex, width, showOutput);
        }
        if (mode === 'table' && props.table) {
          renderTableLens(root, props.table, exIndex);
        }
        if (mode === 'parts' && props.partsSpec) {
          renderPartsLens(root, deriveParts(ex, props.partsSpec));
        }

        // Core black-box IO pipeline: Input -> [Program ?] -> Output
        const pipe = el('div', 'viz-io-pipeline');
        pipe.dataset.layout = isWide ? 'wide' : 'narrow';

        // 1. Input card
        const inCard = el('div', 'viz-io-card');
        inCard.dataset.state = showOutput ? 'done' : 'active-in';
        const inHead = el('div', 'viz-io-head');
        const inLabel = ex.inputFileName
          ? `入力ファイル: ${ex.inputFileName}`
          : props.inputTitle ?? (mode === 'file' ? '入力ファイル' : '入力');
        inHead.append(document.createTextNode(inLabel));
        const inBadge = el('span', 'viz-course-badge', '① 受け取る');
        inBadge.dataset.tone = 'reference';
        inHead.append(inBadge);
        inCard.append(inHead);
        if (ex.inputNote) {
          inCard.append(el('p', 'viz-io-sub', ex.inputNote));
        }
        inCard.append(renderCodeBlock(ex.inputLines, 'input', {
          showSpaces,
          showEmptyLines,
          highlightChars,
          roles: props.inputRoles,
          emptyText: ex.inputEmpty ? '（ファイルの中身は空）' : undefined,
          missingText: ex.inputMissing ? '（入力ファイルなし）' : undefined,
        }));

        // Arrow 1
        const arrow1 = el('div', 'viz-io-arrow', isWide ? '→' : '↓');
        arrow1.setAttribute('aria-hidden', 'true');
        arrow1.dataset.active = 'true';

        // 2. Program black-box card
        const boxCard = el('div', 'viz-io-card');
        boxCard.dataset.kind = 'blackbox';
        boxCard.dataset.state = showOutput ? 'active-box' : 'waiting';
        const boxTitle = el('div', 'viz-io-head', props.boxLabel ?? 'プログラム');
        const boxSub = el(
          'p',
          'viz-io-sub',
          showOutput ? '中身は伏せた箱（結果を返す）' : '中身は伏せた箱（処理待ち）',
        );
        boxCard.append(boxTitle, boxSub);

        // Arrow 2
        const arrow2 = el('div', 'viz-io-arrow', isWide ? '→' : '↓');
        arrow2.setAttribute('aria-hidden', 'true');
        arrow2.dataset.active = showOutput ? 'true' : 'false';

        // 3. Output card(s)
        const outWrap = el('div', 'viz-io-stack');
        const outCard = el('div', 'viz-io-card');
        const looksLikeError = ex.outputLines.some((l) => /エラー|確認|範囲外|ありません|読めません|中止|終了します|候補なし|記録なし|袋数なし|NG/.test(l));
        outCard.dataset.state = showOutput ? (looksLikeError ? 'active-warn' : 'active-out') : 'waiting';
        const outHead = el('div', 'viz-io-head');
        const outLabel = props.outputTitle ?? ex.outputLabel ?? '出力';
        outHead.append(document.createTextNode(outLabel));
        const outBadge = el('span', 'viz-course-badge', showOutput ? '② 返す結果' : '結果待ち');
        outBadge.dataset.tone = showOutput ? (looksLikeError ? 'warning' : 'success') : 'neutral';
        outHead.append(outBadge);
        outCard.append(outHead);

        if (showOutput) {
          outCard.append(renderCodeBlock(ex.outputLines, 'output', {
            showSpaces,
            showEmptyLines,
            highlightChars: new Set(),
            roles: props.outputRoles,
          }));
        } else {
          outCard.append(el('p', 'viz-io-sub', '「次へ」を押すと、この入力に対する出力を確認できます。'));
        }
        outWrap.append(outCard);

        // Optional output file card (Week 6)
        if (ex.outputFileName || (mode === 'file' && ex.inputMissing)) {
          const fileCard = el('div', 'viz-io-card');
          fileCard.dataset.state = showOutput
            ? (ex.inputMissing ? 'waiting' : 'active-out')
            : 'waiting';
          const fileHead = el('div', 'viz-io-head');
          fileHead.append(document.createTextNode(
            ex.outputFileName ? `保存後のファイル: ${ex.outputFileName}` : '出力ファイル',
          ));
          const fBadge = el('span', 'viz-course-badge', ex.inputMissing ? '触れない' : 'ファイル出力');
          fBadge.dataset.tone = ex.inputMissing ? 'neutral' : 'value';
          fileHead.append(fBadge);
          fileCard.append(fileHead);
          if (showOutput) {
            fileCard.append(renderCodeBlock(ex.outputFileLines ?? [], 'output-file', {
              showSpaces,
              showEmptyLines,
              highlightChars: new Set(),
              emptyText: ex.outputFileEmpty ? '（空のファイルを作成）' : undefined,
              missingText: ex.inputMissing ? '（入力ファイルがないため作成・変更しない）' : undefined,
            }));
          } else {
            fileCard.append(el('p', 'viz-io-sub', '保存される内容を確認します。'));
          }
          outWrap.append(fileCard);
        }

        pipe.append(inCard, arrow1, boxCard, arrow2, outWrap);
        root.append(pipe);

        // Turn-by-turn lens derived directly from examples
        if (mode === 'turns' && props.turnsSpec) {
          renderTurnsLens(root, deriveTurns(ex, props.turnsSpec), showOutput);
        }

        // Legend for space/char highlights when active
        if (showSpaces || highlightChars.size > 0) {
          const legend = el('div', 'viz-legend');
          if (showSpaces) legend.append(el('span', undefined, '下線つきの空き = 半角空白（1文字）'));
          if (highlightChars.size > 0) {
            legend.append(el('span', undefined, `強調文字 = 対象記号（${[...highlightChars].join(' と ')}）`));
          }
          root.append(legend);
        }

        stage.append(root);
      },
    });
  },
} satisfies VizModule;
