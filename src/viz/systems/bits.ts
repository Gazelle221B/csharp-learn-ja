/** 4 ビットか 8 ビットの、1 つの並び。符号ありで読むかどうかは見え方だけを変える。 */
export interface BitsState {
  width: 4 | 8;
  signed: boolean;
  pattern: number;
  /** 直前に足した数。範囲の端を越えたかを知らせるために使う。 */
  moved: -1 | 0 | 1;
}

export const initialBits: BitsState = { width: 4, signed: false, pattern: 13, moved: 0 };

export const count = (width: number) => 2 ** width;
export const bits = (pattern: number, width: number) => pattern.toString(2).padStart(width, '0');
export const signedValue = (pattern: number, width: number) =>
  pattern >= count(width) / 2 ? pattern - count(width) : pattern;
export const hex = (pattern: number, width: number) =>
  '0x' + pattern.toString(16).toUpperCase().padStart(width / 4, '0');
const minus = (value: number) => (value < 0 ? `−${-value}` : String(value));
export const read = (state: BitsState, pattern = state.pattern) =>
  state.signed ? signedValue(pattern, state.width) : pattern;

/** 端を越えたら、反対側の端へ戻る。 */
export function move(state: BitsState, delta: 1 | -1): BitsState {
  const size = count(state.width);
  return { ...state, pattern: (state.pattern + delta + size) % size, moved: delta };
}

/** 直前の一歩が、表せる範囲の端をまたいだか。 */
export function crossed(state: BitsState): boolean {
  if (state.moved === 0) return false;
  const size = count(state.width);
  const before = (state.pattern - state.moved + size) % size;
  return read(state, state.pattern) - read(state, before) !== state.moved;
}

const weight = (index: number, state: BitsState) => {
  const value = 2 ** (state.width - 1 - index);
  return state.signed && index === 0 ? -value : value;
};

function bitRow(state: BitsState) {
  return [...bits(state.pattern, state.width)].map((bit, index) => {
    const place = weight(index, state);
    const tone = bit === '0' ? 'is-off' : place < 0 ? 'is-warning' : 'is-value';
    return `<div class="sys-cell ${tone}${index % 4 === 3 ? ' is-nibble-end' : ''}">`
      + `<small>${minus(place)}</small><b class="sys-mono bits-digit">${bit}</b></div>`;
  }).join('');
}

/** 番号を円に並べる。0 から時計回りに 1 ずつ増える。 */
function ring(state: BitsState) {
  const size = count(state.width);
  const stride = state.width === 4 ? 1 : 16;
  const at = (pattern: number, radius: number) => {
    const angle = pattern / size * 2 * Math.PI - Math.PI / 2;
    return [150 + radius * Math.cos(angle), 150 + radius * Math.sin(angle)].map((n) => n.toFixed(1));
  };
  const marks: string[] = [];
  for (let pattern = 0; pattern < size; pattern += stride) {
    const [x1, y1] = at(pattern, 98);
    const [x2, y2] = at(pattern, 106);
    marks.push(`<path d="M${x1} ${y1}L${x2} ${y2}" class="ring-tick"/>`);
    if (state.width === 8 && pattern % 32 !== 0) continue;
    const [x, y] = at(pattern, 126);
    marks.push(`<text x="${x}" y="${y}" class="ring-label">${minus(read(state, pattern))}</text>`);
  }
  // 数が続かない境目。符号なしは最大値と 0 の間、符号ありは最大値と最小値の間。
  const seam = (state.signed ? size / 2 : 0) - stride / 2;
  const [sx1, sy1] = at(seam, 62);
  const [sx2, sy2] = at(seam, 112);
  // 中央の数字にかからないよう、針は途中から描く。
  const [hx, hy] = at(state.pattern, 56);
  const [px, py] = at(state.pattern, 80);
  return `<svg class="bits-ring" viewBox="0 0 300 300" aria-hidden="true">`
    + `<circle cx="150" cy="150" r="98" class="ring-base"/>${marks.join('')}`
    + `<path d="M${sx1} ${sy1}L${sx2} ${sy2}" class="ring-seam"/>`
    + `<path d="M${hx} ${hy}L${px} ${py}" class="ring-hand"/><circle cx="${px}" cy="${py}" r="9" class="ring-dot"/>`
    + `<text x="150" y="140" class="ring-now">${minus(read(state))}</text>`
    + `<text x="150" y="168" class="ring-caption">${state.signed ? '符号あり' : '符号なし'}</text></svg>`;
}

export function renderBits(state: BitsState): string {
  const unsigned = `<div class="sys-cell ${state.signed ? 'is-off' : 'is-value is-now'}"><small>符号なし</small><b>${state.pattern}</b></div>`;
  const signed = `<div class="sys-cell ${state.signed ? 'is-reference is-now' : 'is-off'}"><small>符号あり</small><b>${minus(signedValue(state.pattern, state.width))}</b></div>`;
  return `<div class="bits-board">${ring(state)}<div class="bits-panel">`
    + `<div class="bits-row" style="--bits:${state.width}">${bitRow(state)}</div>`
    + `<div class="bits-read">${unsigned}${signed}<div class="sys-cell is-stack"><small>16 進数</small><b class="sys-mono">${hex(state.pattern, state.width)}</b></div></div>`
    + `</div></div>`;
}

export function describeBits(state: BitsState): string {
  const now = `${bits(state.pattern, state.width)} は、符号なしで ${state.pattern}、符号ありで ${minus(signedValue(state.pattern, state.width))} です。`;
  if (!crossed(state)) return now;
  const before = (state.pattern - state.moved + count(state.width)) % count(state.width);
  const verb = state.moved > 0 ? '足す' : '引く';
  return `${minus(read(state, before))} に 1 を${verb}と、端を越えて ${minus(read(state))} になりました(あふれ)。${now}`;
}
