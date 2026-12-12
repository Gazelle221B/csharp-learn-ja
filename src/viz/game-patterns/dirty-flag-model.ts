// 第16回(ダーティフラグ)の図と、ページの C# の例(code/game-patterns/16-dirty-flag)で同じ計算をします。
// tools/game-patterns-model-13to17.test.mjs が、ここから作った文字を .out と比べます。

export interface Gain { frame: number; name: string; points: number }
export interface Scored { name: string; score: number }

export const names = ['あお', 'あか', 'きいろ', 'みどり', 'しろ'];
export const gains: Gain[] = [
  { frame: 1, name: 'あお', points: 3 }, { frame: 1, name: 'あか', points: 5 },
  { frame: 4, name: 'きいろ', points: 4 }, { frame: 4, name: 'あお', points: 3 }, { frame: 4, name: 'みどり', points: 1 },
  { frame: 7, name: 'あか', points: 2 },
];
export const frameCount = 8;

/** 点数の大きい順に並べます。同じ点数なら、はじめの並びの順(C# の OrderByDescending と同じ)。 */
export const sortPlayers = (players: Scored[]) => [...players].sort((a, b) => b.score - a.score);

export const boardText = (players: Scored[]) => players.map((player) => `${player.name} ${player.score}`).join('・');

export interface RankingFrame {
  frame: number;
  changes: Gain[];
  top: Scored[];
  /** このフレームで、それぞれの形が並べ直した回数。 */
  everyFrame: number;
  everyChange: number;
  dirty: number;
  /** 描く前に印が付いていたか。 */
  wasDirty: boolean;
}

/** naive.cs・dirty.cs: 3 つの並べ直し方を、同じ点数の変わり方で数えます。 */
export function rankingTrace(list: string[] = names, events: Gain[] = gains, frames = frameCount, top = 3) {
  const players: Scored[] = list.map((name) => ({ name, score: 0 }));
  let dirty = true;
  const result: RankingFrame[] = [];
  for (let frame = 1; frame <= frames; frame++) {
    const changes = events.filter((gain) => gain.frame === frame);
    for (const gain of changes) {
      players.find((player) => player.name === gain.name)!.score += gain.points;
      dirty = true;
    }
    const wasDirty = dirty;
    dirty = false;
    result.push({
      frame, changes, top: sortPlayers(players).slice(0, top).map((player) => ({ ...player })),
      everyFrame: 1, everyChange: changes.length, dirty: wasDirty ? 1 : 0, wasDirty,
    });
  }
  return result;
}

/** forgot.cs: GiveBonus は印を付け忘れたので、2 行目は古い並び(点数だけは新しい)を描きます。 */
export function forgotTrace() {
  const players: Scored[] = [{ name: 'あお', score: 0 }, { name: 'あか', score: 0 }, { name: 'きいろ', score: 0 }];
  const find = (name: string) => players.find((player) => player.name === name)!;
  let sorted: Scored[] = [];
  let dirty = true;
  const draw = () => {
    if (dirty) {
      sorted = sortPlayers(players);
      dirty = false;
    }
    return boardText(sorted);
  };
  find('あお').score += 3;
  find('あか').score += 5;
  dirty = true;
  const first = draw();
  find('きいろ').score += 10; // 印を付けない
  const second = draw();
  find('あお').score += 1;
  dirty = true;
  const third = draw();
  return [first, second, third];
}

// ---- 列車(parent.cs・spread.cs) ---------------------------------------------------------------------

export interface TrainNode { name: string; localX: number; parent: number | null }

export const train: TrainNode[] = [
  { name: '機関車', localX: 2, parent: null },
  { name: '客車', localX: -3, parent: 0 },
  { name: '旗', localX: 1, parent: 1 },
];

/** フレームごとの動き(どの物を、いくつ動かすか)。2 フレーム目は何も動かない。 */
export const trainMoves: { frame: number; node: number; delta: number; note: string }[] = [
  { frame: 1, node: 0, delta: 2, note: '機関車が進む' },
  { frame: 1, node: 2, delta: 1, note: '旗がはためく' },
  { frame: 1, node: 0, delta: 1, note: '機関車が進む' },
  { frame: 3, node: 0, delta: 2, note: '機関車が進む' },
  { frame: 4, node: 1, delta: -1, note: '連結が伸びる' },
  { frame: 4, node: 0, delta: 1, note: '機関車が進む' },
];
export const trainFrames = 4;

export type TrainMode = 'eager' | 'self' | 'spread';

export interface TrainFrame {
  frame: number;
  moves: typeof trainMoves;
  world: number[];
  /** このフレームで計算した物の番号(計算した順)。 */
  computed: number[];
  /** 描く前に印が付いていた物(eager では空)。 */
  dirty: boolean[];
}

/**
 * parent.cs(eager: 変えるたびに、その物と子をすぐ計算し直す)と、
 * spread.cs(self: 印を自分にだけ付ける、spread: 子にも広げる)を、フレームごとに動かします。
 */
export function trainTrace(mode: TrainMode, nodes: TrainNode[] = train, moves = trainMoves, frames = trainFrames) {
  const local = nodes.map((node) => node.localX);
  const world = Array<number>(nodes.length).fill(0);
  const dirty = Array<boolean>(nodes.length).fill(true);
  const children = (index: number) => nodes.flatMap((node, i) => (node.parent === index ? [i] : []));
  let computed: number[] = [];
  const compute = (index: number) => {
    const parent = nodes[index]!.parent;
    world[index] = (parent === null ? 0 : world[parent]!) + local[index]!;
    computed.push(index);
    for (const child of children(index)) compute(child);
  };
  const read = (index: number): number => {
    if (mode !== 'eager' && dirty[index]) {
      const parent = nodes[index]!.parent;
      world[index] = (parent === null ? 0 : read(parent)) + local[index]!;
      computed.push(index);
      dirty[index] = false;
    }
    return world[index]!;
  };
  const mark = (index: number) => {
    dirty[index] = true;
    for (const child of children(index)) mark(child);
  };
  if (mode === 'eager') {
    nodes.forEach((node, i) => { if (node.parent === null) compute(i); });
    computed = [];
  }
  const result: TrainFrame[] = [];
  for (let frame = 1; frame <= frames; frame++) {
    computed = [];
    const now = moves.filter((move) => move.frame === frame);
    for (const move of now) {
      local[move.node]! += move.delta;
      if (mode === 'eager') compute(move.node);
      else if (mode === 'spread') mark(move.node);
      else dirty[move.node] = true;
    }
    const before = [...dirty];
    const shown = nodes.map((_, i) => read(i));
    result.push({ frame, moves: now, world: shown, computed, dirty: mode === 'eager' ? nodes.map(() => false) : before });
  }
  return result;
}

export const trainText = (world: number[], nodes: TrainNode[] = train) => nodes.map((node, i) => `${node.name} ${world[i]}`).join('・');

/** ex1.cs: 3 人、1 フレーム目と 3 フレーム目に点数が変わる。 */
export const exerciseNames = ['そら', 'うみ', 'もり'];
export const exerciseGains: Gain[] = [
  { frame: 1, name: 'うみ', points: 2 },
  { frame: 3, name: 'もり', points: 4 }, { frame: 3, name: 'そら', points: 1 },
];

/** ex2.cs: 気球・かご・人。 */
export const balloon: TrainNode[] = [
  { name: '気球', localX: 10, parent: null },
  { name: 'かご', localX: -3, parent: 0 },
  { name: '人', localX: 1, parent: 1 },
];
export const balloonMoves = [
  { frame: 2, node: 0, delta: 4, note: '気球が上がる' },
  { frame: 3, node: 1, delta: -1, note: 'かごのひもが伸びる' },
];
