// 第12回(バイトコード)の図と、ページの C# の例(code/game-patterns/12-bytecode)で同じ計算をします。
// tools/game-patterns-model-8to12.test.mjs が、ここから作った文字を .out と比べます。

/** 命令の名前と番号の表(assemble.cs の codes と同じ)。跳ぶ は guard.cs だけで使います。 */
export const codes: Record<string, number> = {
  積む: 0, コイン: 1, 足す: 2, 引く: 3, かける: 4, コインにする: 5, 進む: 6, 跳ぶ: 7,
};
export const names = Object.keys(codes);

/** すぐ後ろに数を 1 つ置く命令。 */
export const takesNumber = (op: number) => op === 0 || op === 7;

export interface Player { position: number; coins: number }

export interface AssembleResult { code: number[]; error: string }

/** 文字の命令を、1 行ずつ数の並びに直します。 */
export function assemble(text: string, allowJump = false): AssembleResult {
  const code: number[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (line === '') continue;
    const words = line.split(' ');
    const op = codes[words[0]!];
    if (op === undefined || (op === 7 && !allowJump)) return { code: [], error: `${i + 1} 行目: 知らない命令「${words[0]}」` };
    code.push(op);
    if (takesNumber(op)) {
      const number = words.length < 2 ? NaN : Number(words[1]);
      if (!Number.isInteger(number)) return { code: [], error: `${i + 1} 行目: ${words[0]} の後ろに数がない` };
      code.push(number);
    }
  }
  return { code, error: '' };
}

export interface VmStep {
  /** この命令が始まる、数の並びの場所(0 から)。 */
  at: number;
  name: string;
  stack: number[];
  player: Player;
}

export const stackLimit = 8;
export const stepLimit = 100;

export interface RunResult { steps: VmStep[]; player: Player; result: string }

/**
 * 数の並びを前から読んで動かします。guard を true にすると guard.cs と同じく、
 * スタックの上限・手数の上限・取り出す数の不足を見張り、止まった理由を返します。
 */
export function run(code: number[], start: Player, guard = false): RunResult {
  const stack: number[] = [];
  const player = { ...start };
  const steps: VmStep[] = [];
  let at = 0;
  let count = 0;
  const pop = () => stack.pop()!;
  while (at < code.length) {
    count++;
    if (guard && count > stepLimit) return { steps, player, result: `${stepLimit} 手で打ち切り` };
    const begin = at;
    const op = code[at]!;
    at++;
    const need = op >= 2 && op <= 4 ? 2 : op === 5 || op === 6 ? 1 : 0;
    if (guard && stack.length < need) return { steps, player, result: '取り出す数が足りない' };
    if (guard && (op === 0 || op === 1) && stack.length === stackLimit) return { steps, player, result: `スタックがいっぱい(${stackLimit} 個まで)` };
    let name = names[op]!;
    switch (op) {
      case 0:
        name = `積む ${code[at]}`;
        stack.push(code[at]!);
        at++;
        break;
      case 1:
        stack.push(player.coins);
        break;
      case 2: case 3: case 4: {
        const b = pop();
        const a = pop();
        stack.push(op === 2 ? a + b : op === 3 ? a - b : a * b);
        break;
      }
      case 5:
        player.coins = pop();
        break;
      case 6:
        player.position += pop();
        break;
      case 7:
        name = `跳ぶ ${code[at]}`;
        at = code[at]!;
        break;
    }
    steps.push({ at: begin, name, stack: [...stack], player: { ...player } });
  }
  return { steps, player, result: 'ふつうに終わった' };
}

export const stackText = (stack: number[]) => `[${stack.join(', ')}]`;

// ---- 例の命令 -------------------------------------------------------------------------------------------

export const doubleCoinsCode = [1, 0, 2, 4, 5];
export const forwardCode = [0, 5, 0, 2, 3, 6];
export const doubleCoinsText = 'コイン\n積む 2\nかける\nコインにする';
export const typoText = 'コイン\n積む\nかけろ';
export const backText = '積む 0\n積む 3\n引く\n進む';
export const tripleText = 'コイン\n積む 3\nかける\nコインにする';

/** hardcoded.cs: switch に書いた効果だけが動く。 */
export function hardcodedTrace() {
  const player = { position: 0, coins: 3 };
  return ['コイン+2', '2 マス進む', 'コイン2倍'].map((square) => {
    if (square === 'コイン+2') player.coins += 2;
    else if (square === '2 マス進む') player.position += 2;
    return { square, ...player, missing: square === 'コイン2倍' };
  });
}

// ---- board.cs -------------------------------------------------------------------------------------------

export const goal = 9;
export const squares: Record<number, { label: string; text: string }> = {
  2: { label: 'コイン+3', text: 'コイン\n積む 3\n足す\nコインにする' },
  4: { label: '2 マス進む', text: '積む 2\n進む' },
  7: { label: 'コイン2倍', text: doubleCoinsText },
};
export const dice = [2, 2, 1, 3];

export interface Turn { roll: number; landed: number; ran: boolean; player: Player; goal: boolean }

export function boardTrace(table = squares): Turn[] {
  let player: Player = { position: 0, coins: 1 };
  const turns: Turn[] = [];
  for (const roll of dice) {
    player = { ...player, position: Math.min(goal, player.position + roll) };
    const landed = player.position;
    const square = table[landed];
    if (square) player = run(assemble(square.text).code, player).player;
    turns.push({ roll, landed, ran: !!square, player: { ...player }, goal: player.position === goal });
    if (player.position === goal) break;
  }
  return turns;
}

// ---- guard.cs -------------------------------------------------------------------------------------------

export const guardPrograms = [
  { name: 'ふつう', text: '積む 2\n進む' },
  { name: 'ずっと積む', text: '積む 1\n跳ぶ 0' },
  { name: 'ずっと跳ぶ', text: '跳ぶ 0' },
  { name: '空で足す', text: '足す' },
];

export function guardTrace() {
  return guardPrograms.map(({ name, text }) => ({ name, ...run(assemble(text, true).code, { position: 0, coins: 0 }, true) }));
}
