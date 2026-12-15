/** code/systems/05-pages/translate.cs と同じ表。1 ページは 16 番地、番地は 6 ビット。 */
export const pageSize = 16;
export const tables = {
  A: new Map([[0, 3], [1, 0], [3, 1]]),
  B: new Map([[0, 2]]),
} as const;
export type Owner = keyof typeof tables;

export interface AddressState { owner: Owner; address: number }
export const initialAddress: AddressState = { owner: 'A', address: 5 };

export function translate({ owner, address }: AddressState) {
  const page = Math.floor(address / pageSize);
  const offset = address % pageSize;
  const frame = tables[owner].get(page);
  return { page, offset, frame, real: frame === undefined ? undefined : frame * pageSize + offset };
}

const bits = (value: number, width: number) => value.toString(2).padStart(width, '0');

export function renderAddress(state: AddressState): string {
  const { page, offset, frame, real } = translate(state);
  const cell = (bit: string, tone: string) => `<div class="sys-cell ${tone}"><b class="sys-mono">${bit}</b></div>`;
  const upper = [...bits(page, 2)].map((bit) => cell(bit, 'is-reference')).join('');
  const lower = [...bits(offset, 4)].map((bit) => cell(bit, 'is-value')).join('');
  const rows = [0, 1, 2, 3].map((number) => {
    const target = tables[state.owner].get(number);
    const now = number === page ? ' is-now' : '';
    return `<div class="sys-cell ${target === undefined ? 'is-off' : 'is-reference'}${now}"><small>ページ ${number}</small>`
      + `<b>${target === undefined ? 'なし' : `枠 ${target}`}</b></div>`;
  }).join('');
  const holders = new Map<number, string>();
  for (const [owner, table] of Object.entries(tables)) {
    for (const [number, place] of table) holders.set(place, `${owner} のページ ${number}`);
  }
  const frames = [0, 1, 2, 3].map((number) => {
    const now = number === frame;
    return `<div class="sys-cell ${now ? 'is-success is-now' : 'is-off'}"><small>枠 ${number}(${number * pageSize}〜${number * pageSize + 15})</small>`
      + `<b>${holders.get(number) ?? '空き'}</b>${now ? `<span class="sys-mono">→ ${real} 番地</span>` : ''}</div>`;
  }).join('');
  return `<div class="pages-bits"><div class="pages-part" style="--n:2"><div class="pages-cells">${upper}</div><small>ページ番号 ${page}</small></div>`
    + `<div class="pages-part" style="--n:4"><div class="pages-cells">${lower}</div><small>ページの中の位置 ${offset}</small></div></div>`
    + `<div class="pages-label">${state.owner} のページ表</div><div class="pages-table">${rows}</div>`
    + `<div class="pages-label">主記憶の 4 つの枠</div><div class="pages-frames">${frames}</div>`
    + `<div class="sys-cell pages-answer ${real === undefined ? 'is-warning' : 'is-success'}"><b>${real === undefined ? 'ページ<wbr>フォールト' : `実際の ${real} 番地`}</b></div>`;
}

export function describeAddress(state: AddressState): string {
  const { page, offset, frame, real } = translate(state);
  const head = `${state.owner} の ${state.address} 番地は ${bits(page, 2)} ${bits(offset, 4)}。ページ ${page} の ${offset} 番目です。`;
  return real === undefined
    ? `${head}表にページ ${page} の行がないので、ここで止まり、OS が用意します。`
    : `${head}枠 ${frame} の先頭 ${frame! * pageSize} に ${offset} を足して、実際の ${real} 番地を読みます。`;
}

/** code/systems/05-pages/replace.cs と同じ順番。 */
export const references = [0, 1, 2, 0, 3, 0, 1, 4, 0, 1, 2];
export interface PageStep { page: number; hit: boolean; evicted: number | null; slots: (number | null)[] }
export interface FramesState { frames: number; lru: boolean; at: number }
export const initialFrames: FramesState = { frames: 3, lru: false, at: 5 };

/** 枠の場所は固定し、どのページがどの枠にいるかを 1 回ごとに記録する。 */
export function replacePages(pages: readonly number[], frames: number, lru: boolean): PageStep[] {
  const slots: (number | null)[] = Array.from({ length: frames }, () => null);
  const order: number[] = [];
  return pages.map((page) => {
    const hit = order.includes(page);
    let evicted: number | null = null;
    if (hit && lru) order.splice(order.indexOf(page), 1);
    if (!hit) {
      if (order.length === frames) {
        evicted = order.shift()!;
        slots[slots.indexOf(evicted)] = page;
      } else {
        slots[slots.indexOf(null)] = page;
      }
    }
    if (!hit || lru) order.push(page);
    return { page, hit, evicted, slots: [...slots] };
  });
}

export const faults = (steps: readonly PageStep[]) => steps.filter((step) => !step.hit).length;

export function renderFrames(state: FramesState): string {
  const all = replacePages(references, state.frames, state.lru);
  const shown = all.slice(0, state.at);
  const columns = references.length;
  const cell = (index: number, content: string, extra = '') => {
    const now = index === state.at - 1 ? ' is-col' : '';
    return `<span class="frames-cell${now}${extra}">${content}</span>`;
  };
  const header = references.map((page, index) => cell(index, `<b>${page}</b>`, index >= state.at ? ' is-later' : '')).join('');
  const rows = Array.from({ length: state.frames }, (_, frame) =>
    `<div class="frames-row"><span class="frames-name">枠 ${frame}</span>`
    + all.map((step, index) => {
      if (index >= state.at) return cell(index, '');
      const value = step.slots[frame];
      const fresh = !step.hit && value === step.page ? ' is-fresh' : '';
      return cell(index, value === null || value === undefined ? '' : String(value), fresh);
    }).join('') + '</div>').join('');
  const marks = all.map((step, index) => index >= state.at ? cell(index, '')
    : cell(index, step.hit ? '○' : '×', step.hit ? ' is-hit' : ' is-miss')).join('');
  return `<div class="frames-board" style="--columns:${columns}">`
    + `<div class="frames-row"><span class="frames-name">必要</span>${header}</div>${rows}`
    + `<div class="frames-row"><span class="frames-name">結果</span>${marks}</div></div>`
    + `<div class="frames-summary"><div class="sys-cell is-warning"><small>× ここまでの回数</small><b>${faults(shown)} 回</b></div>`
    + `<div class="sys-cell is-neutral"><small>× 最後まで読むと</small><b>${faults(all)} 回</b></div></div>`;
}

export function describeFrames(state: FramesState): string {
  const step = replacePages(references, state.frames, state.lru)[state.at - 1]!;
  const head = `${state.at} 番目に必要なのはページ ${step.page}。`;
  if (step.hit) return `${head}枠にあるので、そのまま使えます(○)。`;
  if (step.evicted === null) return `${head}枠にないので、空いている枠に入れます(×)。`;
  const reason = state.lru ? '一番長く使っていない' : '一番先に入った';
  return `${head}枠がいっぱいなので、${reason}ページ ${step.evicted} を追い出して入れます(×)。`;
}
