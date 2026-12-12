// ゲームプログラミングのパターン 第12回(バイトコード)の図です。
// 数はすべて bytecode-model.ts で、ページの C# の例(code/game-patterns/12-bytecode)と同じ手順で求めます。
//   vm     vm.cs・assemble.cs・ex1.cs の、数の並びを 1 命令ずつ動かす様子(mode: double・forward・back・triple。triple は ex2.cs)
//   board  board.cs の、マスの命令を文字で書いた盤。スライダーで位置 7 のマスの「積む」の数を変える
//   guard  guard.cs の、まちがった命令を見張る様子
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row, slider } from './gp-lib';
import {
  assemble, backText, boardTrace, dice, doubleCoinsCode, forwardCode, goal, guardTrace, run, squares, stackLimit, stackText,
  stepLimit, takesNumber, tripleText, type Player,
} from './bytecode-model';

const kinds = ['vm', 'board', 'guard'] as const;
type Kind = (typeof kinds)[number];
type VmMode = 'double' | 'forward' | 'back' | 'triple';

const programs: Record<VmMode, { title: string; code: number[]; start: Player }> = {
  double: { title: 'コイン2倍', code: doubleCoinsCode, start: { position: 0, coins: 3 } },
  forward: { title: '5-2 マス進む', code: forwardCode, start: { position: 0, coins: 6 } },
  back: { title: '3 マス戻る', code: assemble(backText).code, start: { position: 6, coins: 0 } },
  triple: { title: 'コイン3倍', code: assemble(tripleText).code, start: { position: 0, coins: 4 } },
};

function stackBox(stack: number[], active: boolean) {
  const node = box('スタック(上が最後に積んだ数)', { active, sub: `${stack.length} 個` });
  node.append(stack.length ? list([...stack].reverse().map((value, i) => ({ text: String(value), active: i === 0 && active })), 'スタック') : el('div', 'gpv-sub', '(空)'));
  return node;
}

// ---- vm ----------------------------------------------------------------------------------------------

function vmNotes(mode: VmMode) {
  const { title, code, start } = programs[mode];
  const { steps } = run(code, start);
  return [
    `${title} の命令は、数の並び ${code.join(' ')} です。機械は前から 1 つずつ読み、番号の表のとおりに動きます。はじめは 位置 ${start.position}・コイン ${start.coins} です。`,
    ...steps.map(({ at, name, stack, player }) => {
      const op = code[at]!;
      const what = op === 0 ? `すぐ後ろの数 ${code[at + 1]} をスタックに積みました`
        : op === 1 ? `今のコイン ${stack.at(-1)} を積みました`
          : op >= 2 && op <= 4 ? `上の 2 つを取り出して計算し、答え ${stack.at(-1)} を積みました`
            : op === 5 ? `1 つ取り出して、コインを ${player.coins} にしました`
              : `1 つ取り出して、その数だけ進みました。位置 ${player.position} です`;
      return `${at} 番目の数 ${op}(${name}): ${what}。スタック ${stackText(stack)}。`;
    }),
  ];
}

function renderVm(stage: HTMLElement, index: number, mode: VmMode) {
  const view = root(stage);
  const { code, start } = programs[mode];
  const { steps } = run(code, start);
  const step = index > 0 ? steps[index - 1] : undefined;
  const width = step && takesNumber(code[step.at]!) ? 2 : 1;
  view.append(cells(code.length, (i) => ({
    text: String(code[i]),
    on: !!step && i >= step.at && i < step.at + width,
    tone: !step || i >= step.at + width ? undefined : 'value',
    focus: !!step && i === step.at,
  }), '数の並び'));
  const machine = box('機械(switch)', { active: !!step, sub: step ? `${step.at} 番目を読んだ` : '先頭から読む' });
  machine.append(list(steps.map((item, i) => ({ text: item.name, active: i === index - 1, tone: i < index - 1 ? 'muted' as const : undefined })), '命令'));
  view.append(row(machine, stackBox(step?.stack ?? [], !!step)));
  const player = step?.player ?? start;
  view.append(chips(badge(`位置 ${player.position}`, 'accent'), badge(`コイン ${player.coins}`, 'value'), badge(`${index} / ${steps.length}`, 'neutral')));
}

// ---- board -------------------------------------------------------------------------------------------

function boardTable(multiplier: number): Record<number, { label: string; text: string }> {
  return { ...squares, 7: { label: `コイン${multiplier}倍`, text: squares[7]!.text.replace('積む 2', `積む ${multiplier}`) } };
}

function boardNotes(multiplier: number) {
  const turns = boardTrace(boardTable(multiplier));
  return [
    `すごろくの盤は位置 0〜${goal} の 10 マスで、位置 ${goal} がゴールです。位置 2・4・7 のマスには、効果が文字の命令で書いてあります。位置 7 は「積む ${multiplier}」で、コイン${multiplier}倍のマスです。さいころの目は ${dice.join('・')} に決めておきます。`,
    ...turns.map(({ roll, landed, ran, player, goal: reached }) =>
      `さいころ ${roll}: 位置 ${landed} に止まりました。${ran ? `位置 ${landed} のマスの命令を読んで動かしました。` : '効果のないマスです。'}位置 ${player.position}・コイン ${player.coins}。${reached ? 'ゴールです。' : ''}`),
  ];
}

function renderBoard(stage: HTMLElement, index: number, multiplier: number) {
  const view = root(stage);
  const table = boardTable(multiplier);
  const turns = boardTrace(table);
  const turn = index > 0 ? turns[index - 1] : undefined;
  const position = turn?.player.position ?? 0;
  view.append(cells(goal + 1, (i) => ({
    text: i === position ? '●' : table[i] ? '★' : i === goal ? 'G' : '',
    on: i === position,
    tone: table[i] ? 'value' : undefined,
    focus: turn?.landed === i,
  }), '盤'));
  const square = turn?.ran ? table[turn.landed]! : undefined;
  const program = box(square ? `位置 ${turn!.landed} のマス「${square.label}」` : 'マスの命令', { active: !!square, sub: square ? `数の並び ${assemble(square.text).code.join(' ')}` : '文字で書いてある' });
  program.append(square ? list(square.text.split('\n').map((text) => ({ text })), 'マスの命令') : el('div', 'gpv-sub', turn ? '(効果のないマス)' : '(まだ止まっていない)'));
  const player = box('遊ぶ人', { tone: turn?.goal ? 'value' : undefined, sub: turn ? `さいころ ${turn.roll}` : 'はじめ' });
  player.append(el('div', 'gpv-big', `位置 ${position}・コイン ${turn?.player.coins ?? 1}`));
  view.append(row(program, player));
  view.append(chips(...turns.map((item, i) => badge(`${i + 1} 回目: ${item.roll}`, i === index - 1 ? 'accent' : 'neutral')), ...(turn?.goal ? [badge('ゴール', 'value')] : [])));
}

// ---- guard -------------------------------------------------------------------------------------------

function guardNotes() {
  const results = guardTrace();
  return [
    `命令はゲームの外から来るので、まちがった命令でもゲームが止まらないように見張ります。スタックに積めるのは ${stackLimit} 個まで、1 回に動かす命令は ${stepLimit} 手まで、取り出す前に足りる数があるかを確かめます。`,
    ...results.map(({ name, result, steps }) => `${name}: ${result}。${steps.length} 手動かしました。${result === 'ふつうに終わった' ? '' : 'ゲームは止まらず、次へ進めます。'}`),
  ];
}

function renderGuard(stage: HTMLElement, index: number) {
  const view = root(stage);
  const results = guardTrace();
  const current = index > 0 ? results[index - 1] : undefined;
  const ok = current?.result === 'ふつうに終わった';
  const programs = box('命令の文字', { active: !!current, sub: current ? current.name : '4 つ試す' });
  programs.append(list(results.map((item, i) => ({ text: item.name, active: i === index - 1 })), '試す命令'));
  const watch = box('見張りの結果', { active: !!current, tone: current ? (ok ? 'value' : 'warning') : undefined, sub: current ? `${current.steps.length} 手` : 'まだ動かしていない' });
  watch.append(el('div', 'gpv-big', current?.result ?? '—'));
  view.append(row(programs, watch));
  view.append(arrow(current ? (ok ? '最後まで読んだ' : '途中で止めて、理由を返した') : '↓'));
  const last = current?.steps.at(-1)?.stack ?? [];
  view.append(chips(badge(`スタック ${last.length} / ${stackLimit} 個`, last.length === stackLimit ? 'warning' : 'neutral'),
    badge(`手数 ${current?.steps.length ?? 0} / ${stepLimit}`, current?.steps.length === stepLimit ? 'warning' : 'neutral')));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  vm: '命令を 1 つずつ動かす',
  board: 'マスの命令を文字で書く',
  guard: 'まちがった命令を見張る',
};

export default {
  title: 'バイトコードの図',
  summary: 'マスの効果を数の並び(命令)で書き、小さな機械がスタックを使って 1 つずつ動かす様子と、文字で書いた命令を差し替えるすごろくの盤、まちがった命令を見張る様子を、ページの C# の例と同じ命令で 1 段ずつ確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'vm');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'vm': {
        const mode: VmMode = props.mode === 'forward' ? 'forward' : props.mode === 'back' ? 'back' : props.mode === 'triple' ? 'triple' : 'double';
        notes = () => vmNotes(mode);
        render = (stage, step) => renderVm(stage, step, mode);
        break;
      }
      case 'board': {
        const state = { multiplier: 2 };
        notes = () => boardNotes(state.multiplier);
        render = (stage, step) => renderBoard(stage, step, state.multiplier);
        setup = (controls, reset) => slider(controls, '位置 7 で積む数', 2, 4, 1, state.multiplier, (value) => `${value}`, (value) => {
          state.multiplier = value;
          reset();
        });
        break;
      }
      case 'guard':
        notes = guardNotes;
        render = renderGuard;
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;
