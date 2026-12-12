// 第4回(コマンド)の図と、ページの C# の例(code/game-patterns/04-command)で同じ計算をします。
// tools/game-patterns-model-4to7.test.mjs が、ここから作った文字を .out と比べます。

export const plotCount = 6;

export interface Garden { plots: string[]; position: number }

export function newGarden(): Garden {
  return { plots: Array<string>(plotCount).fill('.'), position: 0 };
}

export function cloneGarden(garden: Garden): Garden {
  return { plots: [...garden.plots], position: garden.position };
}

/** 花壇を文字で描きます(Garden.Draw と同じ)。[ ] が庭師のいる区画です。 */
export function drawGarden(garden: Garden) {
  return garden.plots.map((plot, i) => (i === garden.position ? `[${plot}]` : plot)).join('');
}

function move(garden: Garden, step: number) {
  garden.position = Math.min(Math.max(garden.position + step, 0), plotCount - 1);
}

/** 命令です。label は図に出す名前です。 */
export type Command = { kind: 'move'; step: number } | { kind: 'plant'; flower: string };

export function commandLabel(command: Command) {
  return command.kind === 'move' ? (command.step < 0 ? '左へ 1 つ' : '右へ 1 つ') : `${command.flower} を植える`;
}

export function className(command: Command) {
  return command.kind === 'move' ? `MoveCommand(${command.step})` : `PlantCommand('${command.flower}')`;
}

export function execute(command: Command, garden: Garden) {
  if (command.kind === 'move') move(garden, command.step);
  else garden.plots[garden.position] = command.flower;
}

/** command.cs の最初の割り当てです。 */
export const firstKeys: [string, Command][] = [
  ['a', { kind: 'move', step: -1 }],
  ['d', { kind: 'move', step: 1 }],
  ['r', { kind: 'plant', flower: 'r' }],
  ['y', { kind: 'plant', flower: 'y' }],
];

/** command.cs で付け替える組です(a → j など)。 */
export const rebinds: [string, string][] = [['a', 'j'], ['d', 'l'], ['r', 'u'], ['y', 'i']];

export const firstInput = 'drdy';
export const secondInput = 'lu';

export interface BindingStep {
  player: 1 | 2;
  key: string;
  /** 割り当てがあれば命令、なければ null。 */
  command: Command | null;
  line: string | null;
  keys: [string, Command][];
}

/** hardwired.cs(hardwired: true)と command.cs の 1 押しずつ。 */
export function bindingTrace(hardwired = false): BindingStep[] {
  const garden = newGarden();
  const steps: BindingStep[] = [];
  let keys = firstKeys.map(([key, command]) => [key, command] as [string, Command]);
  const press = (player: 1 | 2, input: string) => {
    for (const key of input) {
      const command = keys.find(([k]) => k === key)?.[1] ?? null;
      if (command) execute(command, garden);
      steps.push({ player, key, command, line: command ? drawGarden(garden) : null, keys: keys.map((pair) => [...pair] as [string, Command]) });
    }
  };
  press(1, firstInput);
  if (!hardwired) {
    for (const [from, to] of rebinds) {
      keys = keys.map(([key, command]) => [key === from ? to : key, command] as [string, Command]);
    }
  }
  press(2, secondInput);
  return steps;
}

// ---- robot.cs ----------------------------------------------------------------------------------------

export const robotInput = 'ddrar';

export interface RobotStep { frame: number; key: string; mine: string; robot: string; fromKey: Command; fromRobot: Command }

/** robot.cs: 人はキーから、ロボットは自分で考えて、同じ種類の命令を出します。 */
export function robotTrace(): RobotStep[] {
  const mine = newGarden();
  const robots = newGarden();
  const keys = new Map<string, Command>([['a', { kind: 'move', step: -1 }], ['d', { kind: 'move', step: 1 }], ['r', { kind: 'plant', flower: 'r' }]]);
  return [...robotInput].map((key, index) => {
    const fromKey = keys.get(key)!;
    const fromRobot: Command = robots.plots[robots.position] === '.' ? { kind: 'plant', flower: 'y' } : { kind: 'move', step: 1 };
    execute(fromKey, mine);
    execute(fromRobot, robots);
    return { frame: index + 1, key, mine: drawGarden(mine), robot: drawGarden(robots), fromKey, fromRobot };
  });
}

// ---- undo-redo.cs ------------------------------------------------------------------------------------

export const undoInput = 'rdyazzxrz';

interface Done { command: Command; before: number | string; plot: number }

export interface UndoStep {
  key: string;
  action: 'do' | 'undo' | 'redo' | 'none';
  line: string;
  garden: Garden;
  /** 下から上へ積んだ順の名前。 */
  done: string[];
  undone: string[];
  /** この押しで動かした命令の名前。 */
  moved?: string;
}

function doneLabel(item: Done) {
  return item.command.kind === 'move'
    ? `${commandLabel(item.command)}(前は ${item.before})`
    : `${commandLabel(item.command)}(区画 ${item.plot}、前は ${item.before})`;
}

function make(key: string): Command | null {
  switch (key) {
    case 'a': return { kind: 'move', step: -1 };
    case 'd': return { kind: 'move', step: 1 };
    case 'r': return { kind: 'plant', flower: 'r' };
    case 'y': return { kind: 'plant', flower: 'y' };
    default: return null;
  }
}

function doCommand(command: Command, garden: Garden): Done {
  if (command.kind === 'move') {
    const before = garden.position;
    move(garden, command.step);
    return { command, before, plot: before };
  }
  const plot = garden.position;
  const before = garden.plots[plot]!;
  garden.plots[plot] = command.flower;
  return { command, before, plot };
}

function undoCommand(item: Done, garden: Garden) {
  if (item.command.kind === 'move') garden.position = item.before as number;
  else garden.plots[item.plot] = item.before as string;
}

/** undo-redo.cs の 1 押しずつ。z で取り消し、x でやり直し。 */
export function undoTrace(input = undoInput): UndoStep[] {
  const garden = newGarden();
  const done: Done[] = [];
  const undone: Done[] = [];
  const steps: UndoStep[] = [];
  for (const key of input) {
    let action: UndoStep['action'] = 'none';
    let moved: string | undefined;
    if (key === 'z' && done.length > 0) {
      const item = done.pop()!;
      undoCommand(item, garden);
      undone.push(item);
      action = 'undo';
      moved = doneLabel(item);
    } else if (key === 'x' && undone.length > 0) {
      const item = undone.pop()!;
      const again = doCommand(item.command, garden);
      done.push(again);
      action = 'redo';
      moved = doneLabel(again);
    } else {
      const command = make(key);
      if (command) {
        const item = doCommand(command, garden);
        done.push(item);
        undone.length = 0;
        action = 'do';
        moved = doneLabel(item);
      }
    }
    steps.push({ key, action, line: drawGarden(garden), garden: cloneGarden(garden), done: done.map(doneLabel), undone: undone.map(doneLabel), moved });
  }
  return steps;
}

// ---- replay.cs ---------------------------------------------------------------------------------------

export const replayInput = 'r.d.y..dr';

export interface ReplayFrame { frame: number; key: string; command: Command | null; played: string; replayed: string }

/** replay.cs: 遊んだときに記録した命令を、新しい花壇で同じフレームに出し直します。 */
export function replayTrace() {
  const played = newGarden();
  const record: { frame: number; command: Command }[] = [];
  const keys = new Map(firstKeys);
  const frames: ReplayFrame[] = [];
  [...replayInput].forEach((key, index) => {
    const command = keys.get(key) ?? null;
    if (command) {
      execute(command, played);
      record.push({ frame: index + 1, command });
    }
    frames.push({ frame: index + 1, key, command, played: drawGarden(played), replayed: '' });
  });
  const replayed = newGarden();
  for (const frame of frames) {
    for (const item of record.filter((entry) => entry.frame === frame.frame)) execute(item.command, replayed);
    frame.replayed = drawGarden(replayed);
  }
  return { frames, record, played: drawGarden(played), replayed: drawGarden(replayed) };
}
