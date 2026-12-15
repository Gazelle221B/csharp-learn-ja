// 古い書き方を読む追補の、操作できる図。program-reading-figure.astro から使います。
import type { VizContext } from '../index';
import { palette, type Tone } from '../_lib/palette';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import {
  boxCases, boxSteps, counts, traceProgram, withCount, type BoxKind, type BoxStep, type Frame, type TraceStep,
} from './program-reading-model';

export interface ProgramSource {
  label: string;
  caller: string;
  code: string;
}

function node<K extends keyof HTMLElementTagNameMap>(name: K, className: string, text = '') {
  const element = document.createElement(name);
  element.className = className;
  element.textContent = text;
  return element;
}

function shape(svg: SVGElement, name: string, attributes: Record<string, string | number>) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  svg.append(element);
}

function choice(text: string, options: string[], selected: number, onChange: (index: number) => void) {
  const field = node('label', 'viz-field', `${text} `);
  const select = document.createElement('select');
  options.forEach((option, index) => select.add(new Option(option, String(index), index === selected, index === selected)));
  select.addEventListener('change', () => onChange(Number(select.value)));
  field.append(select);
  return field;
}

function codePanel(lines: string[], current: number) {
  const list = node('ol', 'pr-code');
  lines.forEach((text, index) => {
    const row = node('li', 'pr-line');
    if (index === current) row.setAttribute('aria-current', 'step');
    const content = node('code', 'pr-text', text.trimStart());
    // 狭い画面でも囲みの深さが分かるように、字下げを狭い幅で表します。
    content.style.setProperty('--depth', String((text.length - text.trimStart().length) / 4));
    row.append(node('span', 'pr-mark', index === current ? '▶' : ''), node('span', 'pr-number', String(index + 1)), content);
    list.append(row);
  });
  return list;
}

// ---- 入口からたどる ------------------------------------------------------------

const stateText = { yet: 'まだ呼ばれていない', running: '▶ 動いている', waiting: '戻りを待っている', done: '終わった' } as const;

function framePanel(name: string, frame: Frame) {
  const card = node('div', 'pr-frame');
  card.dataset.state = frame.state;
  card.append(node('strong', '', name), node('span', 'pr-state', stateText[frame.state]));
  for (const [key, value] of frame.vars) {
    const slot = node('div', 'pr-slot');
    slot.append(node('code', '', key), node('b', '', value === null ? '—' : String(value)));
    card.append(slot);
  }
  return card;
}

function movePanel(move: TraceStep['move']) {
  const lane = node('div', 'pr-move');
  if (!move) return lane;
  lane.append(node('span', '', move.to === 'fee' ? '渡す' : '返す'), node('b', '', String(move.value)),
    node('span', 'pr-arrow', move.to === 'fee' ? '→' : '←'));
  return lane;
}

/** 全体の道のり。上の段が呼び出す側、下の段が Fee */
function routePanel(steps: TraceStep[], current: number, caller: string) {
  const route = node('div', 'pr-route');
  const names = node('div', 'pr-lanes');
  names.append(node('span', '', caller), node('span', '', 'Fee'));
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 184 72');
  svg.setAttribute('aria-hidden', 'true');
  const points = steps.map(({ fee }, index) => ({ x: 14 + index * 22, y: fee.state === 'running' ? 56 : 16 }));
  points.slice(1).forEach((point, index) => {
    const from = points[index]!;
    const passed = index < current;
    shape(svg, 'path', {
      d: `M ${from.x} ${from.y} L ${point.x} ${point.y}`, fill: 'none', 'stroke-width': passed ? 3 : 1.5,
      stroke: passed ? palette.accent : palette.neutral, ...(passed ? {} : { 'stroke-dasharray': '3 3' }),
    });
  });
  points.forEach(({ x, y }, index) => shape(svg, 'circle', {
    cx: x, cy: y, r: index === current ? 8 : 4.5, stroke: index <= current ? palette.accent : palette.neutral, 'stroke-width': 2,
    fill: index <= current ? palette.accent : 'var(--viz-surface)',
  }));
  route.append(names, svg);
  return route;
}

function mountTrace(host: HTMLElement, ctx: VizContext, sources: ProgramSource[]) {
  let count = 4;
  let source = sources[0]!;
  return mountPlayer(host, ctx, {
    title: '入口から、行って戻る所をたどる',
    summary: '枚数を選び、プログラムの入口から、Fee を呼ぶ行、Fee の中、戻ってくる行、表示までを 1 段階ずつ進めます。',
    steps: () => traceProgram(source.code, count).map(({ note }) => note),
    setup(controls, reset) {
      controls.append(
        choice('count に入れる枚数', counts.map(String), counts.indexOf(4), (index) => { count = counts[index]!; reset(); }),
        choice('書き方', sources.map((item) => item.label), 0, (index) => { source = sources[index]!; reset(); }),
      );
    },
    render(stage, index) {
      const steps = traceProgram(source.code, count);
      const step = steps[index]!;
      const view = node('div', 'pr-trace');
      const desks = node('div', 'pr-desks');
      const screen = node('div', 'pr-screen');
      screen.append(node('span', '', '画面'), node('samp', '', step.output ?? '（まだ何も出ていない）'));
      desks.append(framePanel(source.caller, step.main), movePanel(step.move), framePanel('Fee', step.fee),
        routePanel(steps, index, source.caller), screen);
      view.append(codePanel(withCount(source.code, count).trimEnd().split('\n'), step.line - 1), desks);
      stage.append(view);
    },
  });
}

// ---- object に入れて、取り出す ---------------------------------------------------

function drawBox(stage: HTMLElement, width: number, step: BoxStep, names: { source: string; item: string }) {
  const { inside, take } = step;
  const svg = canvas(stage, width, take ? 336 : 238, step.note);
  const gap = 20;
  const column = (width - gap) / 2;
  const right = column + gap;
  const pointing = inside === undefined ? 'まだない' : inside === null ? 'null' : '●';
  box(svg, 1, 2, column - 2, 66, [names.source, step.source], 'value');
  box(svg, right, 2, column - 2, 66, [names.item, pointing], 'reference');
  const center = right + column / 2;

  if (inside) {
    const tone: Tone = inside.boxed ? 'heap' : 'neutral';
    const left = Math.max(1, right - 40);
    arrow(svg, center, 68, center, inside.boxed ? 120 : 134, 'reference');
    label(svg, center + 8, 94, '指す');
    if (inside.boxed) {
      // ふた。文字列には付けず、入れ物を作らないことを形でも見分けられるようにします。
      shape(svg, 'rect', { x: left - 1, y: 122, width: width - left + 1, height: 16, rx: 4, fill: palette[tone] });
    }
    box(svg, left, 136, width - left - 2, 92, [
      inside.boxed ? 'C# が作った入れ物' : '文字列そのもの', `${inside.type} の ${inside.value}`,
    ], tone);
    if (step.copying && inside.boxed) {
      arrow(svg, column * .4, 70, left - 2, 172, 'value');
      label(svg, (column * .4 + left) / 2 - 14, 134, `${inside.value} を写す`, { align: 'end', tone: 'value', bold: true });
    }
  } else if (inside === null) {
    label(svg, width / 2, 150, '入れ物は作られない', { align: 'middle', bold: true });
    label(svg, width / 2, 176, '指す物がないので、item は null', { align: 'middle' });
  }
  if (take) {
    const tone: Tone = take.ok ? 'success' : 'warning';
    arrow(svg, center, 230, center, 258, tone);
    box(svg, 1, 260, width - 2, 72, [step.code, `${take.ok ? '○' : '✕'} ${take.result}`], tone);
  }
}

function mountBox(host: HTMLElement, ctx: VizContext, kind: BoxKind) {
  const cases = boxCases[kind];
  let stored = cases.stored[0]!;
  let take = cases.takes[0]!;
  const steps = () => boxSteps(stored, cases.item, take);
  return mountPlayer(host, ctx, {
    title: cases.title,
    summary: cases.summary,
    steps: () => steps().map(({ note }) => note),
    setup(controls, reset) {
      controls.append(
        choice('入れる値', cases.stored.map(({ declare }) => declare.replace(';', '')), 0, (index) => { stored = cases.stored[index]!; reset(); }),
        choice('取り出し方', cases.takes.map((item) => item === 'is int' ? 'is int で確認' : `${item}item`), 0,
          (index) => { take = cases.takes[index]!; reset(); }),
      );
    },
    render(stage, index, width) {
      const all = steps();
      stage.append(codePanel(all.map(({ code }) => code), index));
      drawBox(stage, width, all[index]!, { source: stored.name, item: cases.item });
    },
  });
}

export function mountFigure(host: HTMLElement, ctx: VizContext, kind: string, sources: ProgramSource[]) {
  return kind === 'trace' ? mountTrace(host, ctx, sources) : mountBox(host, ctx, kind === 'nullable' ? 'nullable' : 'object');
}
