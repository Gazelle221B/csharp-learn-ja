// ゲームプログラミングのパターンの図で共有する部品です。
import './gp-viz.css';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function root(stage: HTMLElement) {
  const node = el('div', 'gpv');
  stage.append(node);
  return node;
}

export function box(head: string, options: { sub?: string; active?: boolean; tone?: 'value' | 'warning' | 'muted' } = {}) {
  const node = el('div', 'gpv-box');
  if (options.active) node.dataset.active = '';
  if (options.tone) node.dataset.tone = options.tone;
  node.append(el('div', 'gpv-head', head));
  if (options.sub) node.append(el('div', 'gpv-sub', options.sub));
  return node;
}

export function row(...children: HTMLElement[]) {
  const node = el('div', 'gpv-row');
  node.append(...children);
  return node;
}

export function badge(text: string, tone: 'accent' | 'value' | 'warning' | 'neutral' = 'accent') {
  const node = el('span', 'gpv-badge', text);
  node.dataset.tone = tone;
  return node;
}

export function chips(...children: HTMLElement[]) {
  const node = el('div', 'gpv-chips');
  node.append(...children);
  return node;
}

export function arrow(text = '↓') {
  return el('div', 'gpv-arrow', text);
}

/** マスを横に並べます。tone や文字はマスごとに決めます。 */
export function cells(count: number, cell: (index: number) => { text?: string; on?: boolean; tone?: 'value' | 'warning'; focus?: boolean }, label: string) {
  const node = el('div', 'gpv-cells');
  node.style.setProperty('--gpv-count', String(count));
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', label);
  for (let i = 0; i < count; i++) {
    const options = cell(i);
    const item = el('span', 'gpv-cell', options.text ?? '');
    if (options.on) item.dataset.on = '';
    if (options.tone) item.dataset.tone = options.tone;
    if (options.focus) item.dataset.focus = '';
    node.append(item);
  }
  return node;
}

/** 0 から total までの時間の帯に、印を置きます(left は 0〜1)。 */
export function lane(total: number, now: number, marks: { at: number; tone?: 'value' }[], label: string) {
  const node = el('div', 'gpv-lane');
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', label);
  const fill = el('div', 'gpv-lane-fill');
  const filled = Math.min(1, Math.max(0, now / total));
  // 印と同じ範囲で測ります。まだ始まっていないときは塗りません。
  fill.style.width = filled === 0 ? '0px' : `calc(4px + (100% - 8px) * ${filled})`;
  node.append(fill);
  for (const mark of marks) {
    const item = el('span', 'gpv-mark');
    // 端の印も帯の中に収まるよう、両端に 4px ずつ余白をとった範囲に置きます。
    item.style.setProperty('--gpv-at', String(Math.min(1, Math.max(0, mark.at / total))));
    if (mark.tone) item.dataset.tone = mark.tone;
    node.append(item);
  }
  return node;
}

export function legend(items: { text: string; tone?: 'value' }[]) {
  const node = el('div', 'gpv-legend');
  for (const item of items) {
    const entry = el('span');
    const key = el('span', 'gpv-key');
    if (item.tone) key.dataset.tone = item.tone;
    entry.append(key, document.createTextNode(item.text));
    node.append(entry);
  }
  return node;
}

/** 範囲の入力(スライダー)です。値が変わると change を呼びます。 */
export function slider(controls: HTMLElement, name: string, min: number, max: number, step: number,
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
  input.style.width = 'min(11rem, 100%)';
  const output = document.createElement('output');
  output.textContent = format(initial);
  input.addEventListener('input', () => {
    output.textContent = format(Number(input.value));
    change(Number(input.value));
  });
  field.append(text, input, output);
  controls.append(field);
}

export function list(items: { text: string; active?: boolean; tone?: 'warning' | 'value' | 'muted' }[], label: string) {
  const node = el('ul', 'gpv-list');
  node.setAttribute('aria-label', label);
  for (const item of items) {
    const entry = el('li', '', item.text);
    if (item.active) entry.dataset.active = '';
    if (item.tone) entry.dataset.tone = item.tone;
    node.append(entry);
  }
  return node;
}

export function kindOf<T extends string>(kinds: readonly T[], value: unknown, fallback: T): T {
  return kinds.find((kind) => kind === value) ?? fallback;
}
