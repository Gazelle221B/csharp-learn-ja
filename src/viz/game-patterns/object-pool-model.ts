// 第14回(オブジェクトプール)の図と、ページの C# の例(code/game-patterns/14-object-pool)で同じ計算をします。
// tools/game-patterns-model-13to17.test.mjs が、ここから作った文字を .out と比べます。

export type WhenFull = 'skip' | 'oldest' | 'grow';

export interface MachineOptions {
  /** フレームごとの、吹くかどうか(x で吹く)。 */
  blows: string;
  /** 棚の玉の数。省くと new-each.cs と同じく、吹くたびに new で作ります。 */
  poolSize?: number;
  life: number;
  width: number;
  /** 空きがないときの決め方(full.cs)。 */
  rule?: WhenFull;
  /** 風で一番前の玉が割れるフレーム。割れた玉は棚へ返し忘れます(forget.cs)。 */
  wind?: number[];
}

interface Bubble { slot: number; x: number; age: number }

export interface MachineFrame {
  frame: number;
  /** 飛んでいる玉の位置(機械の一覧の順)。 */
  xs: number[];
  /** 飛んでいる玉が入っている棚の場所(0 から)。new-each のときは作った順の番号。 */
  slots: number[];
  made: number;
  /** 棚の空きの数(棚がないときは 0)。 */
  free: number;
  /** 貸している印が付いた場所(棚がないときは空)。 */
  inUse: boolean[];
  blew: boolean;
  /** このフレームに空きがなかったか。 */
  full: boolean;
  /** このフレームに割れた玉の場所(棚があれば、棚へ返した場所)。 */
  popped: number[];
  /** このフレームに使い直した(早めに割った)場所。 */
  reused?: number;
  /** このフレームに増やした場所。 */
  grew?: number;
  /** 風で割れて、返し忘れた場所。 */
  leaked?: number;
}

/** new-each.cs・pool.cs・full.cs・forget.cs・ex1.cs・ex2.cs の機械を、フレームごとに動かします。 */
export function runMachine(options: MachineOptions) {
  const { blows, poolSize, life, rule = 'skip', wind = [] } = options;
  const inUse: boolean[] = poolSize === undefined ? [] : Array<boolean>(poolSize).fill(false);
  let made = poolSize ?? 0;
  let fullCount = 0;
  let most = 0;
  const flying: Bubble[] = [];
  const frames: MachineFrame[] = [];
  for (let frame = 1; frame <= blows.length; frame++) {
    const popped: number[] = [];
    for (const bubble of flying) {
      bubble.x++;
      bubble.age++;
      if (bubble.age === life) {
        popped.push(bubble.slot);
        if (poolSize !== undefined) inUse[bubble.slot] = false; // 割れたら棚へ返す
      }
    }
    for (let i = flying.length - 1; i >= 0; i--) if (flying[i]!.age === life) flying.splice(i, 1);
    let leaked: number | undefined;
    if (wind.includes(frame) && flying.length > 0) leaked = flying.shift()!.slot; // 返し忘れ
    let full = false;
    let reused: number | undefined;
    let grew: number | undefined;
    const blew = blows[frame - 1] === 'x';
    if (blew) {
      if (poolSize === undefined) {
        flying.push({ slot: made, x: 0, age: 0 });
        made++;
      } else {
        let slot = inUse.indexOf(false);
        if (slot < 0) {
          full = true;
          fullCount++;
          if (rule === 'oldest' && flying.length > 0) {
            slot = flying.shift()!.slot;
            reused = slot;
          } else if (rule === 'grow') {
            inUse.push(true);
            slot = inUse.length - 1;
            made++;
            grew = slot;
          }
        }
        if (slot >= 0) {
          inUse[slot] = true;
          flying.push({ slot, x: 0, age: 0 });
        }
      }
    }
    most = Math.max(most, flying.length);
    frames.push({
      frame, xs: flying.map((bubble) => bubble.x), slots: flying.map((bubble) => bubble.slot), made,
      free: inUse.filter((used) => !used).length, inUse: [...inUse], blew, full, popped, reused, grew, leaked,
    });
  }
  return { frames, made, most, fullCount, slotCount: inUse.length };
}

export function drawLine(xs: number[], width: number) {
  const line: string[] = Array(width).fill('.');
  for (const x of xs) line[x] = 'o';
  return line.join('');
}

/** new-each.cs・pool.cs・forget.cs の吹き方(12 フレーム)。 */
export const blows = 'xx.xxx.xx.xx';
export const life = 4;
export const width = 5;

export const ruleNames: Record<WhenFull, string> = { skip: '作らない', oldest: '一番古い玉を使う', grow: '棚を増やす' };
export const rules: WhenFull[] = ['skip', 'oldest', 'grow'];

/** full.cs: 棚は 3 つ、毎フレーム吹く 6 フレーム。 */
export const fullRun = (rule: WhenFull, poolSize = 3) => runMachine({ blows: 'xxxxxx', poolSize, life, width, rule });

/** stale.cs: 毎フレーム 1 つ吹き、1 つ目と 7 つ目だけ にじ。棚は 4 つ、玉は 4 フレームで割れる。 */
export const wanted = ['にじ', 'ふつう', 'ふつう', 'ふつう', 'ふつう', 'ふつう', 'にじ', 'ふつう'];

export function staleTrace(resetColor: boolean) {
  const slots = Array.from({ length: 4 }, () => ({ inUse: false, age: 0, color: 'ふつう' }));
  const flying: number[] = [];
  return wanted.map((want, i) => {
    for (const slot of flying) slots[slot]!.age++;
    for (let j = flying.length - 1; j >= 0; j--) {
      if (slots[flying[j]!]!.age === life) {
        slots[flying[j]!]!.inUse = false;
        flying.splice(j, 1);
      }
    }
    const slot = slots.findIndex((item) => !item.inUse);
    const bubble = slots[slot]!;
    bubble.inUse = true;
    bubble.age = 0;
    if (resetColor) bubble.color = 'ふつう';
    if (want === 'にじ') bubble.color = 'にじ';
    flying.push(slot);
    return { frame: i + 1, slot, color: bubble.color, want, colors: slots.map((item) => item.color) };
  });
}
