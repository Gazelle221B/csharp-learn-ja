// ゲームプログラミングのパターンの図と、ページの C# の例(code/game-patterns)で同じ計算をします。
// 図の数は、ここで C# の例と同じ手順をたどって求めます。tools/game-patterns-model.test.mjs が、
// 同じ値から作った文字を C# の .out と比べ、本文・例・図が食い違わないことを確かめます。

// ---- 第1回 ゲームループ --------------------------------------------------------------------------

/** loop.cs の押されたキーと、線路のマスの数です。 */
export const loopKeys = ['右', '右', 'なし', '左', '右'] as const;
export const trackCells = 8;
export const loopStart = 1;

export interface LoopFrame { frame: number; key: string; before: number; position: number }

/** loop.cs の 5 周: 入力を見る → 状態を進める → 描く。 */
export function loopFrames(keys: readonly string[] = loopKeys, start = loopStart): LoopFrame[] {
  let position = start;
  return keys.map((key, index) => {
    const before = position;
    if (key === '右') position++;
    if (key === '左') position--;
    return { frame: index + 1, key, before, position };
  });
}

/** 線路を文字で描きます(loop.cs の Draw と同じ)。 */
export function drawTrack(position: number, cells = trackCells) {
  let line = '';
  for (let i = 0; i < cells; i++) line += i === position ? 'R' : '.';
  return line;
}

/** machines.cs と fixed-step.cs の長さと刻みです。 */
export const runMs = 2000;
export const fastFrameMs = 125;
export const slowFrameMs = 500;
export const fixedStepMs = 250;

export interface MachineFrame {
  /** この周が終わった時刻(ミリ秒)。 */
  time: number;
  /** この周で進めた回数。 */
  updates: number;
  /** この周の後に残った、まだ進めていない時間。 */
  lag: number;
  /** この周の後の位置。 */
  position: number;
}

export interface MachineRun { frames: MachineFrame[]; draws: number; updates: number; position: number }

/** machines.cs: 1 周で 1 マス進める(機械の速さで進み方が変わる)。 */
export function naiveRun(frameMs: number, total = runMs): MachineRun {
  const frames: MachineFrame[] = [];
  let time = 0;
  let position = 0;
  while (time < total) {
    position++;
    time += frameMs;
    frames.push({ time, updates: 1, lag: 0, position });
  }
  return { frames, draws: frames.length, updates: frames.length, position };
}

/** fixed-step.cs: 1 周の時間を貯め、刻み 1 つ分ごとに 1 回進める。 */
export function fixedRun(frameMs: number, step = fixedStepMs, total = runMs): MachineRun {
  const frames: MachineFrame[] = [];
  let time = 0;
  let lag = 0;
  let position = 0;
  let updates = 0;
  while (time < total) {
    time += frameMs;
    lag += frameMs;
    let now = 0;
    while (lag >= step) {
      position++;
      updates++;
      now++;
      lag -= step;
    }
    frames.push({ time, updates: now, lag, position });
  }
  return { frames, draws: frames.length, updates, position };
}

/** hiccup.cs の 1 周ごとの時間、刻み、1 周で進める回数の上限です。 */
export const hiccupFrames = [100, 100, 900, 100, 100];
export const hiccupStep = 100;
export const hiccupMax = 5;

export interface CatchUpFrame { frame: number; ms: number; lagBefore: number; updates: number; dropped: number; lag: number; position: number }

/** hiccup.cs: 遅れをまとめて取り戻し、上限を超えた分は捨てる。max を 0 にすると上限なし。 */
export function catchUp(frames: readonly number[] = hiccupFrames, step = hiccupStep, max = hiccupMax): CatchUpFrame[] {
  let lag = 0;
  let position = 0;
  return frames.map((ms, index) => {
    lag += ms;
    const lagBefore = lag;
    let updates = 0;
    while (lag >= step && (max <= 0 || updates < max)) {
      position++;
      updates++;
      lag -= step;
    }
    let dropped = 0;
    if (lag >= step) {
      dropped = lag;
      lag = 0;
    }
    return { frame: index + 1, ms, lagBefore, updates, dropped, lag, position };
  });
}

// ---- 第2回 毎フレームの更新 ------------------------------------------------------------------------

export interface ThingState { name: string; height: number }

/** update-method.cs: ロケットは 1 フレームに 1、風船は 2 フレームに 1 上がる。順に Update を呼ぶ。 */
export function updateCalls(frames = 4) {
  const calls: { frame: number; name: string; heights: ThingState[] }[] = [];
  let rocket = 0;
  let balloon = 0;
  let balloonFrames = 0;
  for (let frame = 1; frame <= frames; frame++) {
    rocket++;
    calls.push({ frame, name: 'ロケット', heights: [{ name: 'ロケット', height: rocket }, { name: '風船', height: balloon }] });
    balloonFrames++;
    if (balloonFrames % 2 === 0) balloon++;
    calls.push({ frame, name: '風船', heights: [{ name: 'ロケット', height: rocket }, { name: '風船', height: balloon }] });
  }
  return calls;
}

/** one-loop.cs: 風船を動かす処理を書き忘れたループ。 */
export function forgottenLoop(frames = 4) {
  return Array.from({ length: frames }, (_, index) => ({ frame: index + 1, rocket: index + 1, balloon: 0 }));
}

export interface Spark { number: number; life: number }
export interface FireworksFrame {
  frame: number;
  /** Update を呼んだ後、足す前の物。 */
  updated: { name: string; done: boolean }[];
  born: string[];
  /** 足して取り除いた後の物(pending.cs が表示する名前)。 */
  after: string[];
}

/** pending.cs: 高さ 3 で火花 3 つに分かれ、火花は 2 フレームで燃え尽きる。 */
export function fireworks(frames = 5, burstHeight = 3, sparks = 3, life = 2): FireworksFrame[] {
  type Thing = { kind: 'rocket'; height: number; done: boolean } | { kind: 'spark'; number: number; life: number; done: boolean };
  const name = (thing: Thing) => thing.kind === 'rocket' ? `ロケット(${thing.height})` : `火花${thing.number}(${thing.life})`;
  let things: Thing[] = [{ kind: 'rocket', height: 0, done: false }];
  const result: FireworksFrame[] = [];
  for (let frame = 1; frame <= frames; frame++) {
    const born: Thing[] = [];
    for (const thing of things) {
      if (thing.kind === 'rocket') {
        thing.height++;
        if (thing.height === burstHeight) {
          for (let i = 1; i <= sparks; i++) born.push({ kind: 'spark', number: i, life, done: false });
          thing.done = true;
        }
      } else {
        thing.life--;
        thing.done = thing.life === 0;
      }
    }
    const updated = things.map((thing) => ({ name: name(thing), done: thing.done }));
    things = [...things, ...born].filter((thing) => !thing.done);
    result.push({ frame, updated, born: born.map(name), after: things.map(name) });
  }
  return result;
}

/** burst-crash.cs: 何フレーム目に例外が起きるか(高さ 3 で直接 Add する)。 */
export const crashFrame = 3;

/** order.cs: 煙は「ロケットの高さ - 1」。並べる順番で、読む高さが変わる。 */
export function orderRun(rocketFirst: boolean, frames = 3) {
  let rocket = 0;
  let smoke = 0;
  const calls: { frame: number; who: 'ロケット' | '煙'; rocket: number; smoke: number }[] = [];
  for (let frame = 1; frame <= frames; frame++) {
    for (const who of rocketFirst ? ['ロケット', '煙'] as const : ['煙', 'ロケット'] as const) {
      if (who === 'ロケット') rocket++;
      else smoke = rocket - 1;
      calls.push({ frame, who, rocket, smoke });
    }
  }
  return calls;
}

// ---- 第3回 二重バッファー ------------------------------------------------------------------------

/** torn.cs と two-buffers.cs の 2 枚の絵と、見る係が読むときに書き終えた行です。 */
export const arrowLeft = ['..#....', '.##....', '#######', '.##....', '..#....'];
export const arrowRight = ['....#..', '....##.', '#######', '....##.', '....#..'];
export const readAfterRow = 1;

/** 1 枚の画面に row 行目まで書いたときの中身です。 */
export function partlyDrawn(row: number, from = arrowLeft, to = arrowRight) {
  return from.map((line, index) => index <= row ? to[index]! : line);
}

/** lamps-one-array.cs と lamps-two-arrays.cs の最初の列です。 */
export const lampStart = [false, false, false, false, true, false, false, false, false];

export const drawLamps = (lamps: readonly boolean[]) => lamps.map((on) => on ? '*' : '.').join('');

/** 1 つ前の様子だけを読んで、次の様子を作ります(どちらか一方だけ点いていたら点く)。 */
export function lampStep(current: readonly boolean[]) {
  return current.map((_, i) => {
    const left = i > 0 && current[i - 1]!;
    const right = i < current.length - 1 && current[i + 1]!;
    return left !== right;
  });
}

/** 1 つの配列を左から書き換えたときの、1 つずつの途中の様子です。 */
export function lampsInPlace(start: readonly boolean[] = lampStart) {
  const lamps = [...start];
  const trace: { index: number; left: boolean; right: boolean; lamps: boolean[] }[] = [];
  for (let i = 0; i < lamps.length; i++) {
    const left = i > 0 && lamps[i - 1]!;
    const right = i < lamps.length - 1 && lamps[i + 1]!;
    lamps[i] = left !== right;
    trace.push({ index: i, left, right, lamps: [...lamps] });
  }
  return trace;
}

/** 二重バッファーで steps 歩進めた様子(はじめを含む)です。 */
export function lampHistory(steps = 4, start: readonly boolean[] = lampStart) {
  const history = [[...start]];
  for (let step = 0; step < steps; step++) history.push(lampStep(history.at(-1)!));
  return history;
}
