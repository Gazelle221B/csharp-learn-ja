import { esc } from './html.ts';

/** 1 命令を終えた直後の様子。ran は今実行した命令の番地。 */
export interface Snapshot {
  pc: number;
  a: number;
  memory: number[];
  screen: number[];
  steps: number;
  ran: number | null;
  wrote: number | null;
  halted: boolean;
  note: string;
}

// code/systems/03-machine/loop.cs と同じ並び。14 番地だけを数え始めの数に替える。
const program = (count: number) => [1, 14, 5, 12, 7, 0, 3, 15, 4, 14, 6, 2, 0, 0, count, 1];
export const codeEnd = 14;

const meanings: Record<number, (address: number) => string> = {
  0: () => '止まる',
  1: (address) => `${address} 番地を読む`,
  3: (address) => `${address} 番地を引く`,
  4: (address) => `${address} 番地に書く`,
  5: (address) => `A が 0 なら ${address} 番地へ跳ぶ`,
  6: (address) => `${address} 番地へ跳ぶ`,
  7: () => '画面に出す',
};
const meaning = (op: number, address: number) => meanings[op]?.(address) ?? '?';

/** 止まるまでの様子を、最初の状態から 1 命令ずつ並べる。 */
export function trace(count: number): Snapshot[] {
  let state: Snapshot = {
    pc: 0, a: 0, memory: program(count), screen: [], steps: 0, ran: null, wrote: null, halted: false,
    note: `14 番地に ${count} を置きました。0 番地の命令から始めます。`,
  };
  const snapshots = [state];
  while (!state.halted) {
    const at = state.pc;
    const op = state.memory[at]!;
    const address = state.memory[at + 1]!;
    const next: Snapshot = {
      ...state, memory: [...state.memory], screen: [...state.screen],
      pc: at + 2, steps: state.steps + 1, ran: at, wrote: null,
    };
    const name = `${at} 番地「${meaning(op, address)}」。`;
    switch (op) {
      case 0:
        next.halted = true;
        next.note = `${name}ここで終わりです。全部で ${next.steps} 命令でした。`;
        break;
      case 1:
        next.a = next.memory[address]!;
        next.note = `${name}A は ${next.a} になりました。`;
        break;
      case 3:
        next.a -= next.memory[address]!;
        next.note = `${name}${state.a} から ${next.memory[address]} を引き、A は ${next.a} です。`;
        break;
      case 4:
        next.memory[address] = next.a;
        next.wrote = address;
        next.note = `${name}${address} 番地の中身が ${next.a} に変わりました。`;
        break;
      case 5:
        if (next.a === 0) {
          next.pc = address;
          next.note = `${name}A が 0 なので、次に読む番地を ${address} に変えました。`;
        } else {
          next.note = `${name}A は ${next.a} なので跳ばず、次の ${next.pc} 番地へ進みます。`;
        }
        break;
      case 6:
        next.pc = address;
        next.note = `${name}次に読む番地が ${address} に戻りました。ここがくり返しになります。`;
        break;
      case 7:
        next.screen.push(next.a);
        next.note = `${name}OS に頼んで、画面に ${next.a} を出しました。`;
        break;
    }
    state = next;
    snapshots.push(state);
  }
  return snapshots;
}

export function renderMachine(snapshot: Snapshot): string {
  const { memory, pc, a, screen, steps, ran, wrote, halted } = snapshot;
  const rows: string[] = [];
  for (let at = 0; at < codeEnd; at += 2) {
    const next = at === pc && !halted;
    const state = next ? ' is-next' : ran === at ? ' is-ran' : '';
    const mark = next ? '▶' : ran === at ? '✓' : '';
    rows.push(`<li class="machine-row${state}"><span class="machine-mark">${mark}</span>`
      + `<span class="machine-address">${at}</span><span class="sys-mono">${memory[at]}, ${memory[at + 1]}</span>`
      + `<span>${esc(meaning(memory[at]!, memory[at + 1]!))}</span></li>`);
  }
  const data = [codeEnd, codeEnd + 1].map((at) =>
    `<div class="sys-cell is-value${wrote === at ? ' is-now' : ''}"><small>${at} 番地</small>`
    + `<b class="sys-mono">${memory[at]}</b></div>`).join('');
  const output = screen.length === 0 ? '<small>まだ何も出ていません</small>'
    : screen.map((value) => `<div>${value}</div>`).join('');
  return `<div class="machine-board"><div class="machine-memory"><div class="machine-label">主記憶にある命令</div>`
    + `<ol class="machine-program">${rows.join('')}</ol>`
    + `<div class="machine-label">主記憶にあるデータ</div><div class="machine-data">${data}</div></div>`
    + `<div class="machine-side"><div class="machine-cpu"><div class="machine-label">CPU の中</div>`
    + `<div class="sys-cell is-reference"><small>次に読む番地</small><b class="sys-mono">${halted ? '停止' : pc}</b></div>`
    + `<div class="sys-cell is-stack"><small>計算中の値 A</small><b class="sys-mono">${a}</b></div></div>`
    + `<div class="machine-screen"><div class="machine-label">画面</div><div class="machine-output sys-mono">${output}</div></div>`
    + `<div class="machine-count">実行した命令 <b>${steps}</b></div></div></div>`;
}
