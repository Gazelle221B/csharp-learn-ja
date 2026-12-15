// 幅 320 の絵を文字列で組み立てる。スマホで等倍になり、文字は 13px 以上を保つ。
export type Tone = 'ink' | 'muted' | 'line' | 'accent' | 'good' | 'warn' | 'blue' | 'violet' | 'earth' | 'shade' | 'paper' | 'panel';
interface Look { tone?: Tone; fill?: Tone; soft?: boolean; weight?: number; dash?: boolean }

const color = (tone: Tone) => `var(--lab-${tone})`;
const n = (value: number) => String(+value.toFixed(2));
const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (value: string | number) => String(value).replace(/[&<>"]/g, (c) => entities[c]!);

export class Pen {
  body = '';
  readonly height: number;
  constructor(height = 200) { this.height = height; }

  private look({ tone = 'ink', fill, soft, weight = 2, dash }: Look) {
    return `stroke="${color(tone)}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"`
      + (dash ? ' stroke-dasharray="5 5"' : '')
      + ` fill="${fill ? color(fill) : 'none'}"` + (soft ? ' fill-opacity=".16"' : '');
  }
  line(x1: number, y1: number, x2: number, y2: number, look: Look = {}) {
    this.body += `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${this.look(look)}/>`;
    return this;
  }
  arrow(x1: number, y1: number, x2: number, y2: number, look: Look = {}) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    if (length < 2) return this;
    const turn = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const head = Math.min(9, length * .6);
    this.line(x1, y1, x2, y2, look);
    this.body += `<path d="M0 0L${n(-head)} ${n(-head * .6)}V${n(head * .6)}Z" transform="translate(${n(x2)} ${n(y2)}) rotate(${n(turn)})" fill="${color(look.tone ?? 'ink')}"/>`;
    return this;
  }
  box(x: number, y: number, w: number, h: number, look: Look = {}, round = 4) {
    this.body += `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" rx="${round}" ${this.look(look)}/>`;
    return this;
  }
  dot(x: number, y: number, r: number, look: Look = {}) {
    this.body += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${this.look(look)}/>`;
    return this;
  }
  path(d: string, look: Look = {}, transform = '') {
    this.body += `<path d="${d}" ${transform ? `transform="${transform}" ` : ''}${this.look(look)}/>`;
    return this;
  }
  points(list: [number, number][], look: Look = {}) {
    this.body += `<polyline points="${list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" ${this.look(look)}/>`;
    return this;
  }
  text(x: number, y: number, value: string | number, { tone = 'ink', size = 14, at = 'middle', bold = false }:
    { tone?: Tone; size?: number; at?: 'start' | 'middle' | 'end'; bold?: boolean } = {}) {
    this.body += `<text x="${n(x)}" y="${n(y)}" text-anchor="${at}" dominant-baseline="central" font-size="${size}"`
      + ` font-weight="${bold ? 700 : 500}" fill="${color(tone)}" stroke="${color('paper')}" stroke-width="3" paint-order="stroke">${esc(value)}</text>`;
    return this;
  }
  /** 床と、その下の土。床より下へ沈んだ部分が分かるように斜線を引く。 */
  floor(y: number, x1 = 8, x2 = 312) {
    for (let x = x1; x < x2; x += 14) this.line(x + 8, y + 2, x, y + 12, { tone: 'muted', weight: 1 });
    return this.line(x1, y, x2, y, { weight: 2.5 });
  }
  /** 花瓶。x は中心、y は底、h は高さ。 */
  vase(x: number, y: number, h: number, look: Look = {}) {
    const s = h / 100;
    return this.path('M-13 -100H13C10 -82 9 -76 17 -62C34 -36 27 -12 15 0H-15C-27 -12 -34 -36 -17 -62C-9 -76 -10 -82 -13 -100Z',
      { tone: 'blue', fill: 'blue', soft: true, weight: 2.2 / Math.max(s, .1), ...look }, `translate(${n(x)} ${n(y)}) scale(${n(s)})`);
  }
  /** 案内ロボット。arm は右腕の角度(0 で下げる、150 で上げる)。 */
  robot(x: number, y: number, arm: number, look: Look = {}) {
    const a = (90 - arm) * Math.PI / 180;
    this.box(x - 17, y - 58, 34, 34, { tone: 'ink', fill: 'panel', ...look }, 7);
    this.box(x - 13, y - 84, 26, 22, { tone: 'ink', fill: 'panel', ...look }, 7);
    this.dot(x - 5, y - 73, 2, { fill: 'ink' }).dot(x + 5, y - 73, 2, { fill: 'ink' });
    this.line(x - 17, y - 50, x - 25, y - 30, { weight: 4, ...look });
    this.line(x + 17, y - 50, x + 17 + Math.cos(a) * 24, y - 50 + Math.sin(a) * 24, { weight: 5, tone: 'accent' });
    return this.line(x - 8, y - 24, x - 8, y, { weight: 4 }).line(x + 8, y - 24, x + 8, y, { weight: 4 });
  }
  /** 呼び鈴。 */
  bell(x: number, y: number, tone: Tone = 'good') {
    return this.path('M-8 5C-5 2 -6 -7 0 -8C6 -7 5 2 8 5Z', { tone, fill: tone, weight: 1.5 }, `translate(${n(x)} ${n(y)})`)
      .dot(x, y + 8, 1.6, { tone, fill: tone, weight: 1 });
  }
  /** Unity の欄の略図。行は [名前, 値, 目立たせるか]。高さは 30 + 行の数 × 24。 */
  window(x: number, y: number, w: number, title: string, rows: readonly (readonly [label: string, value: string | number, mark?: boolean])[]) {
    this.box(x, y, w, 30 + rows.length * 24, { tone: 'muted', fill: 'paper', weight: 1.5 }).box(x, y, w, 25, { tone: 'muted', fill: 'panel', weight: 1.5 })
      .text(x + 9, y + 13, title, { at: 'start', size: 13, bold: true });
    rows.forEach(([label, value, mark], i) => {
      const row = y + 40 + i * 24;
      if (mark) this.box(x + 2, row - 11, w - 4, 22, { tone: 'accent', fill: 'accent', soft: true, weight: 0 }, 1).line(x + 4, row - 9, x + 4, row + 9, { tone: 'accent', weight: 4 });
      this.text(x + 13, row, label, { at: 'start', size: 13, bold: mark }).text(x + w - 9, row, value, { at: 'end', size: 13, bold: true });
    });
    return this;
  }
  svg(alt: string) {
    return `<svg viewBox="0 0 320 ${this.height}" role="img" aria-label="${esc(alt)}">${this.body}</svg>`;
  }
}
