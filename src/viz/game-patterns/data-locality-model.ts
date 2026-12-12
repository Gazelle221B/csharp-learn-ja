// 第15回(データの局所性)の図と、ページの C# の例(code/game-patterns/15-data-locality)で同じ計算をします。
// tools/game-patterns-model-13to17.test.mjs が、ここから作った文字を .out と比べます。
// 置き場の模型: 値の置き場は 0, 1, 2… と番号の付いた枠で、8 枠で 1 枚のプリント。
// 1 枠を読むときは、そのプリントを 1 枚まるごと机に取ってくる。机には 4 枚まで置け、あふれたら一番前に使った 1 枚を戻す。

export const pageSize = 8;
export const deskSize = 4;

export interface ReadResult { place: number; page: number; trip: boolean; desk: number[] }

export class Memory {
  readonly desk: number[] = [];
  readonly marks: string[] = [];
  trips = 0;
  next = 0;

  /** 空いている置き場の先頭から size 枠を取り、その先頭の番号を返します。 */
  allocate(size: number, mark: string) {
    const place = this.next;
    this.next += size;
    for (let i = 0; i < size; i++) this.marks.push(mark);
    return place;
  }

  read(place: number): ReadResult {
    const page = Math.floor(place / pageSize);
    const at = this.desk.indexOf(page);
    if (at >= 0) {
      this.desk.splice(at, 1);
      this.desk.push(page);
      return { place, page, trip: false, desk: [...this.desk] };
    }
    this.trips++;
    if (this.desk.length === deskSize) this.desk.shift();
    this.desk.push(page);
    return { place, page, trip: true, desk: [...this.desk] };
  }

  /** はじめの count 枠を、プリント(8 枠)ごとに | で区切って描きます。 */
  layout(count: number) {
    let line = '';
    for (let i = 0; i < count; i++) {
      if (i > 0 && i % pageSize === 0) line += '|';
      line += this.marks[i];
    }
    return line;
  }
}

/** pages.cs: 並んだ 32 枠を順に読む(step 1)のと、8 枠おきに 32 枠を読む(step 8)のを比べます。 */
export function readPlaces(step: number, count = 32) {
  const memory = new Memory();
  const reads = Array.from({ length: count }, (_, i) => memory.read(i * step));
  return { reads, trips: memory.trips };
}

export const dropCount = 20;
export const speedOf = (i: number) => 1 + (i % 3);

export interface RainResult {
  ys: number[];
  trips: number;
  layout: string;
  /** フレームごとの、取りに行った回数。 */
  perFrame: number[];
  /** 1 フレーム目に読んだ置き場の順(図で使う)。 */
  firstFrame: ReadResult[];
  /** 置き場の枠ごとの印(図で使う)。 */
  marks: string[];
}

/**
 * rain.cs: 雨粒 count 個を frames フレーム落とします。
 * layout が 'class' なら、矢印の配列を作ってから、雨粒(2 枠)としぶき(6 枠)を交互に作ります。
 * 'struct' なら、雨粒の値をまとめて 1 つの配列(1 個 2 枠)に作ります。
 */
export function rain(layout: 'class' | 'struct', frames = 3, count = dropCount): RainResult {
  const memory = new Memory();
  const ys = Array<number>(count).fill(0);
  const perFrame: number[] = [];
  let firstFrame: ReadResult[] = [];
  let read: (i: number) => ReadResult[];
  if (layout === 'class') {
    const arrows = memory.allocate(count, 'A');
    const places: number[] = [];
    for (let i = 0; i < count; i++) {
      places.push(memory.allocate(2, 'd'));
      memory.allocate(6, 's');
    }
    read = (i) => [memory.read(arrows + i), memory.read(places[i]!), memory.read(places[i]! + 1)];
  } else {
    const start = memory.allocate(count * 2, 'd');
    read = (i) => [memory.read(start + i * 2), memory.read(start + i * 2 + 1)];
  }
  for (let frame = 1; frame <= frames; frame++) {
    const before = memory.trips;
    const reads: ReadResult[] = [];
    for (let i = 0; i < count; i++) {
      reads.push(...read(i));
      ys[i]! += speedOf(i);
    }
    if (frame === 1) firstFrame = reads;
    perFrame.push(memory.trips - before);
  }
  return { ys, trips: memory.trips, layout: memory.layout(40), perFrame, firstFrame, marks: memory.marks };
}

/** columns.cs: 8 つの値の struct の配列(wide)と、Y と Speed を別々にした配列(narrow)。 */
export function columns(shape: 'wide' | 'narrow', frames = 3, count = dropCount) {
  const memory = new Memory();
  const ys = Array<number>(count).fill(0);
  const wideStart = shape === 'wide' ? memory.allocate(count * 8, 'w') : 0;
  const yStart = shape === 'narrow' ? memory.allocate(count, 'y') : 0;
  const speedStart = shape === 'narrow' ? memory.allocate(count, 'v') : 0;
  const perFrame: number[] = [];
  let firstFrame: ReadResult[] = [];
  for (let frame = 1; frame <= frames; frame++) {
    const before = memory.trips;
    const reads: ReadResult[] = [];
    for (let i = 0; i < count; i++) {
      if (shape === 'wide') {
        reads.push(memory.read(wideStart + i * 8), memory.read(wideStart + i * 8 + 1));
      } else {
        reads.push(memory.read(yStart + i), memory.read(speedStart + i));
      }
      ys[i]! += speedOf(i);
    }
    if (frame === 1) firstFrame = reads;
    perFrame.push(memory.trips - before);
  }
  return { ys, trips: memory.trips, perFrame, places: memory.next, firstFrame, marks: memory.marks };
}

/** ex1.cs: 雨粒 5 個、Speed は 1〜5。 */
export function exerciseFall(frames = 3) {
  const ys = [0, 0, 0, 0, 0];
  return Array.from({ length: frames }, () => {
    for (let i = 0; i < ys.length; i++) ys[i]! += i + 1;
    return [...ys];
  });
}

/** ex2.cs: Y と Speed のリストから、地面(6 以上)に着いた雨粒を両方から取り除く。 */
export function exerciseRemove(bothLists = true, frames = 3) {
  const ys = [0, 2, 4, 1];
  const speeds = [1, 2, 3, 1];
  return Array.from({ length: frames }, () => {
    for (let i = 0; i < ys.length; i++) ys[i]! += speeds[i]!;
    for (let i = ys.length - 1; i >= 0; i--) {
      if (ys[i]! >= 6) {
        ys.splice(i, 1);
        if (bothLists) speeds.splice(i, 1);
      }
    }
    return { ys: [...ys], speeds: [...speeds] };
  });
}
