// 「データの扱い方とアルゴリズム」第 1〜5 回の図が使う計算です。
// code/algorithms の C# の例と同じ手順で求め、first-model.test.mjs が .out と突き合わせます。

// ---------------------------------------------------------------- 第 1 回 手数

export interface TaskCounts { constant: number; linear: number; pairs: number; rounds: number }

export function tournament(n: number): number[] {
  const remaining = [n];
  while (remaining.at(-1)! > 1) remaining.push(Math.floor((remaining.at(-1)! + 1) / 2));
  return remaining;
}

export function taskCounts(n: number): TaskCounts {
  return { constant: 1, linear: n, pairs: n * (n - 1) / 2, rounds: tournament(n).length - 1 };
}

/** 新しく来た i 番の人が、先にいた j 番の人と握手する順番 */
export function handshakes(n: number): [newcomer: number, earlier: number][] {
  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) pairs.push([i, j]);
  return pairs;
}

export const umbrellas = ['赤', '青', '黒', '黄', '緑', '白'];

export function scan<T>(items: T[], target: T): { index: number; looked: number } {
  let looked = 0;
  for (let i = 0; i < items.length; i++) {
    looked++;
    if (items[i] === target) return { index: i, looked };
  }
  return { index: -1, looked };
}

export const birthdayGroups = {
  a: [45, 201, 310, 88, 201, 12],
  b: Array.from({ length: 30 }, (_, i) => i * 37 % 366 + 1),
};
export const calendarBoxes = 367;

export interface Arrival {
  person: number;
  day: number;
  /** この人が来たときに比べた相手 */
  compared: number[];
  compares: number;
  pairMatch: number | null;
  /** 暦のやり方がここまでに見た回数。先に見つけて止まっていれば null */
  looks: number | null;
  boxMatch: boolean;
}

/** 1 人来るごとに、全員と比べるやり方と暦に印を付けるやり方を 1 段ずつ進める */
export function birthdayArrivals(days: number[]): Arrival[] {
  const arrivals: Arrival[] = [];
  const seen = new Set<number>();
  let compares = 0;
  let looks = 0;
  let pairDone = false;
  let boxDone = false;
  for (let i = 0; i < days.length && !(pairDone && boxDone); i++) {
    const day = days[i]!;
    const compared: number[] = [];
    let pairMatch: number | null = null;
    for (let j = 0; j < i && !pairDone; j++) {
      compares++;
      compared.push(j);
      if (days[j] === day) { pairMatch = j; pairDone = true; }
    }
    let boxMatch = false;
    if (!boxDone) {
      looks++;
      if (seen.has(day)) { boxMatch = true; boxDone = true; }
      seen.add(day);
    }
    arrivals.push({ person: i, day, compared, compares, pairMatch, looks: boxDone && !boxMatch ? null : looks, boxMatch });
  }
  return arrivals;
}

// ---------------------------------------------------------------- 第 2 回 探す

export const unsortedTickets = [52, 17, 88, 31, 64, 9, 75, 40];
export const sortedTickets = [3, 8, 12, 17, 21, 26, 30, 34, 39, 43, 47, 52, 58, 61, 66, 70];
export const heights = [138, 142, 145, 150, 150, 150, 153, 160];

export interface Look {
  /** まだ調べていない範囲。lo 以上 hi 未満 */
  lo: number;
  hi: number;
  mid: number;
  value: number;
  result: 'found' | 'left' | 'right';
}

export function linearLooks(a: number[], target: number): { looks: Look[]; found: number } {
  const looks: Look[] = [];
  for (let i = 0; i < a.length; i++) {
    const hit = a[i] === target;
    looks.push({ lo: i, hi: a.length, mid: i, value: a[i]!, result: hit ? 'found' : 'left' });
    if (hit) return { looks, found: i };
  }
  return { looks, found: -1 };
}

export function binaryLooks(a: number[], target: number): { looks: Look[]; found: number } {
  const looks: Look[] = [];
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = a[mid]!;
    if (value === target) {
      looks.push({ lo, hi, mid, value, result: 'found' });
      return { looks, found: mid };
    }
    if (value < target) {
      looks.push({ lo, hi, mid, value, result: 'left' });
      lo = mid + 1;
    } else {
      looks.push({ lo, hi, mid, value, result: 'right' });
      hi = mid;
    }
  }
  return { looks, found: -1 };
}

export interface BoundaryLook { lo: number; hi: number; mid: number; value: number; smaller: boolean }

/** a[i] >= x になる最初の位置を探す(FirstAtLeast) */
export function boundaryLooks(a: number[], x: number): { looks: BoundaryLook[]; start: number } {
  const looks: BoundaryLook[] = [];
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = a[mid]!;
    const smaller = value < x;
    looks.push({ lo, hi, mid, value, smaller });
    if (smaller) lo = mid + 1;
    else hi = mid;
  }
  return { looks, start: lo };
}

// ---------------------------------------------------------------- 第 3 回 並べ替え

export type SortMethod = 'selection' | 'insertion' | 'bubble';

export interface SortStep {
  array: number[];
  /** いま比べている 2 つの位置 */
  compare: [number, number] | null;
  /** 動かした位置 */
  moved: number[];
  /** もう決まった(選ぶ・隣)か、並んでいる(入れる)範囲。start 以上 end 未満 */
  settled: [start: number, end: number];
  compares: number;
  moves: number;
  /** 1 周(1 つ入れる)が終わった段階か */
  passEnd: boolean;
  note: string;
}

export const sortInputs: Record<'scattered' | 'sorted' | 'reversed', number[]> = {
  scattered: [5, 2, 4, 6, 1, 3],
  sorted: [1, 2, 3, 4, 5, 6],
  reversed: [6, 5, 4, 3, 2, 1],
};

export function sortSteps(method: SortMethod, input: number[]): SortStep[] {
  const a = [...input];
  const n = a.length;
  const steps: SortStep[] = [];
  let compares = 0;
  let moves = 0;
  let settled: [number, number] = method === 'bubble' ? [n, n] : [0, method === 'insertion' ? 1 : 0];
  const add = (note: string, compare: [number, number] | null, moved: number[] = [], passEnd = false) => {
    steps.push({ array: [...a], compare, moved, settled: [...settled], compares, moves, passEnd, note });
  };
  add(method === 'insertion' ? '左端の 1 つだけなら、もう並んでいます。' : '始める前の並びです。', null);

  if (method === 'selection') {
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) {
        compares++;
        const smaller = a[j]! < a[min]!;
        add(`${a[j]} と、ここまでの最小 ${a[min]} を比べます。${smaller ? `${a[j]} が新しい最小です。` : '最小は変わりません。'}`, [j, min]);
        if (smaller) min = j;
      }
      const value = a[min];
      if (min !== i) {
        [a[i], a[min]] = [a[min]!, a[i]!];
        moves++;
      }
      settled = [0, i + 1];
      add(min === i ? `一番小さい ${value} はもう ${i} 番にあります。入れ替えは要りません。`
        : `一番小さい ${value} を ${i} 番と入れ替えます。左から ${i + 1} 個が決まりました。`, null, min === i ? [] : [i, min], true);
    }
  } else if (method === 'insertion') {
    for (let i = 1; i < n; i++) {
      const key = a[i]!;
      let j = i - 1;
      const shifted: number[] = [];
      while (j >= 0) {
        compares++;
        const stop = a[j]! <= key;
        add(`入れる ${key} と、左の ${a[j]} を比べます。${stop ? `${a[j]} は ${key} 以下なので、ここで止まります。` : `${a[j]} のほうが大きいので、右へずらします。`}`, [j, j + 1]);
        if (stop) break;
        a[j + 1] = a[j]!;
        a[j] = key; // 図では空いた席に、入れる値を持ったまま置いて見せる
        shifted.push(j + 1);
        moves++;
        j--;
      }
      settled = [0, i + 1];
      add(`${key} が入り、左の ${i + 1} 個が並びました。ずらしたのは ${shifted.length} 回です。`, null, [j + 1, ...shifted], true);
    }
  } else {
    for (let pass = 0; pass < n - 1; pass++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - pass; j++) {
        compares++;
        const swap = a[j]! > a[j + 1]!;
        add(`隣どうしの ${a[j]} と ${a[j + 1]} を比べます。${swap ? '左が大きいので入れ替えます。' : '順番どおりなので、そのままです。'}`, [j, j + 1]);
        if (swap) {
          [a[j], a[j + 1]] = [a[j + 1]!, a[j]!];
          moves++;
          swapped = true;
          add(`入れ替えて、大きいほうの ${a[j + 1]} が 1 つ右へ進みました。`, null, [j, j + 1]);
        }
      }
      settled = swapped ? [n - 1 - pass, n] : [0, n];
      add(swapped ? `${pass + 1} 周目が終わり、右端の ${a[n - 1 - pass]} が決まりました。`
        : `${pass + 1} 周目は 1 回も入れ替えませんでした。全部並んでいるので、ここで終わります。`, null, [], true);
      if (!swapped) break;
    }
  }
  settled = [0, n];
  add(`並べ終えました。比べた ${compares} 回、${method === 'insertion' ? 'ずらした' : '入れ替えた'} ${moves} 回です。`, null);
  return steps;
}

export interface Parcel { name: string; area: number }
export const parcels: Parcel[] = [
  { name: 'A', area: 2 }, { name: 'B', area: 1 }, { name: 'C', area: 2 },
  { name: 'D', area: 1 }, { name: 'E', area: 3 },
];

/** 地区順に並べ替える途中を、1 周ごとに返す */
export function parcelPasses(method: 'selection' | 'insertion'): { list: Parcel[]; moved: [number, number] | null }[] {
  const a = [...parcels];
  const states: { list: Parcel[]; moved: [number, number] | null }[] = [{ list: [...a], moved: null }];
  if (method === 'selection') {
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) if (a[j]!.area < a[min]!.area) min = j;
      [a[i], a[min]] = [a[min]!, a[i]!];
      states.push({ list: [...a], moved: min === i ? null : [i, min] });
    }
  } else {
    for (let i = 1; i < a.length; i++) {
      const key = a[i]!;
      let j = i - 1;
      while (j >= 0 && a[j]!.area > key.area) { a[j + 1] = a[j]!; j--; }
      a[j + 1] = key;
      states.push({ list: [...a], moved: j + 1 === i ? null : [j + 1, i] });
    }
  }
  return states;
}

// ---------------------------------------------------------------- 第 4 回 分けて解く

export interface MergePick { left: number | null; right: number | null; from: 'left' | 'right'; value: number; compared: boolean }

export function mergePicks(left: number[], right: number[]): { picks: MergePick[]; merged: number[]; compares: number } {
  const picks: MergePick[] = [];
  const merged: number[] = [];
  let i = 0;
  let j = 0;
  let compares = 0;
  while (i < left.length || j < right.length) {
    const l = left[i] ?? null;
    const r = right[j] ?? null;
    const compared = l !== null && r !== null;
    if (compared) compares++;
    const from = r === null || (l !== null && l <= r) ? 'left' : 'right';
    const value = from === 'left' ? left[i++]! : right[j++]!;
    picks.push({ left: l, right: r, from, value, compared });
    merged.push(value);
  }
  return { picks, merged, compares };
}

export const divideInput = [6, 3, 8, 1, 7, 2, 5, 4];

export interface DivideEvent {
  kind: 'split' | 'merge' | 'partition';
  lo: number;
  hi: number;            // 含まない
  depth: number;
  values: number[];      // その範囲の値(partition は分けた後)
  pivot?: number;        // partition のとき、基準が入った位置
  same?: number;         // partition のとき、基準と同じ値として真ん中に集めた個数
  compares: number;      // ここまでの合計
}

export function mergeSortEvents(input: number[]): { events: DivideEvent[]; sorted: number[]; compares: number; depth: number } {
  const a = [...input];
  const events: DivideEvent[] = [];
  let compares = 0;
  let deepest = 0;
  const sort = (lo: number, hi: number, depth: number) => {
    if (hi - lo <= 1) { deepest = Math.max(deepest, depth); return; }
    const mid = Math.floor((lo + hi) / 2);
    events.push({ kind: 'split', lo, hi, depth, values: a.slice(lo, hi), compares });
    sort(lo, mid, depth + 1);
    sort(mid, hi, depth + 1);
    const { merged, compares: used } = mergePicks(a.slice(lo, mid), a.slice(mid, hi));
    compares += used;
    merged.forEach((value, k) => { a[lo + k] = value; });
    events.push({ kind: 'merge', lo, hi, depth, values: merged, compares });
  };
  sort(0, a.length, 0);
  return { events, sorted: a, compares, depth: deepest };
}

export type PivotRule = 'right' | 'middle' | 'three';

/** クイックソートを、基準の決め方ごとに動かす。depth は 1 から数える */
export function quickSortEvents(input: number[], rule: PivotRule): { events: DivideEvent[]; sorted: number[]; compares: number; depth: number } {
  const a = [...input];
  const events: DivideEvent[] = [];
  let compares = 0;
  let deepest = 0;
  const swap = (x: number, y: number) => { [a[x], a[y]] = [a[y]!, a[x]!]; };
  const sort = (lo: number, hi: number, depth: number) => {
    if (lo >= hi) return;
    deepest = Math.max(deepest, depth);
    if (rule === 'three') {
      const pivot = a[Math.floor((lo + hi) / 2)]!;
      let lt = lo;
      let i = lo;
      let gt = hi;
      while (i <= gt) {
        compares++;
        if (a[i]! < pivot) { swap(lt, i); lt++; i++; }
        else if (a[i]! > pivot) { swap(i, gt); gt--; }
        else i++;
      }
      events.push({ kind: 'partition', lo, hi: hi + 1, depth, values: a.slice(lo, hi + 1), pivot: lt, same: gt - lt + 1, compares });
      sort(lo, lt - 1, depth + 1);
      sort(gt + 1, hi, depth + 1);
      return;
    }
    if (rule === 'middle') swap(Math.floor((lo + hi) / 2), hi);
    const pivot = a[hi]!;
    let store = lo;
    for (let j = lo; j < hi; j++) {
      compares++;
      if (a[j]! < pivot) { swap(store, j); store++; }
    }
    swap(store, hi);
    events.push({ kind: 'partition', lo, hi: hi + 1, depth, values: a.slice(lo, hi + 1), pivot: store, same: 1, compares });
    sort(lo, store - 1, depth + 1);
    sort(store + 1, hi, depth + 1);
  };
  sort(0, a.length - 1, 1);
  return { events, sorted: a, compares, depth: deepest };
}

export const biasInputs: Record<'scattered' | 'sorted' | 'same', number[]> = {
  scattered: [1, 7, 13, 2, 8, 14, 3, 9, 15, 4, 10, 16, 5, 11, 17, 6],
  sorted: Array.from({ length: 16 }, (_, i) => i + 1),
  same: Array.from({ length: 16 }, () => 5),
};

// ---------------------------------------------------------------- 第 5 回 使い回す

export function fibCalls(n: number, watch = 3): { value: number; calls: number; watched: number } {
  let calls = 0;
  let watched = 0;
  const fib = (k: number): number => {
    calls++;
    if (k === watch) watched++;
    return k < 2 ? k : fib(k - 1) + fib(k - 2);
  };
  return { value: fib(n), calls, watched };
}

export interface FibNode {
  id: number;
  n: number;
  parent: number | null;
  depth: number;
  /** 木の中の横位置。葉を左から 0, 1, 2 … と置いたときの真ん中 */
  x: number;
  value: number;
  /** 前に同じ n を計算した後で、また計算した(または記録から読んだ) */
  repeated: boolean;
  fromMemo: boolean;
}

/** Fib の呼び出しの木。memo が true なら、記録にある値はそこで止まる */
export function fibTree(n: number, memo: boolean): { nodes: FibNode[]; leaves: number } {
  const nodes: FibNode[] = [];
  const known = new Map<number, number>();
  const started = new Set<number>();
  let leaves = 0;
  const visit = (k: number, parent: number | null, depth: number): FibNode => {
    const node: FibNode = {
      id: nodes.length, n: k, parent, depth, x: 0, value: 0, repeated: started.has(k), fromMemo: false,
    };
    nodes.push(node);
    started.add(k);
    if (memo && k >= 2 && known.has(k)) {
      node.fromMemo = true;
      node.value = known.get(k)!;
      node.x = leaves++;
      return node;
    }
    if (k < 2) {
      node.value = k;
      node.x = leaves++;
      return node;
    }
    const left = visit(k - 1, node.id, depth + 1);
    const right = visit(k - 2, node.id, depth + 1);
    node.value = left.value + right.value;
    node.x = (left.x + right.x) / 2;
    known.set(k, node.value);
    return node;
  };
  visit(n, null, 0);
  return { nodes, leaves };
}

export const routeMap = ['......', '..#...', '......', '.#..#.', '......', '...#..'];

export interface RouteCell { value: number; blocked: boolean; fromUp: number; fromLeft: number }

/** 左上から順に、上 + 左で道順の数を埋める */
export function routeTable(map: string[]): RouteCell[][] {
  const table: RouteCell[][] = [];
  map.forEach((line, r) => {
    const row: RouteCell[] = [];
    for (let c = 0; c < line.length; c++) {
      const blocked = line[c] === '#';
      const fromUp = r > 0 ? table[r - 1]![c]!.value : 0;
      const fromLeft = c > 0 ? row[c - 1]!.value : 0;
      const value = blocked ? 0 : r === 0 && c === 0 ? 1 : fromUp + fromLeft;
      row.push({ value, blocked, fromUp, fromLeft });
    }
    table.push(row);
  });
  return table;
}

/**
 * 操作できる地図のマスの一辺と間隔(px)。rem は、ブラウザの文字サイズの設定を映した 1rem の長さ。
 * 押せる 48px と、マスの中の「工事」が 1 行で入る幅は下回らせない。入りきらない幅では scrolls が true になる。
 */
export function mapCells(width: number, columns: number, rem: number): { size: number; gap: number; large: boolean; scrolls: boolean } {
  const unit = rem / 16;
  const smallest = Math.max(48, Math.ceil(31 * unit));
  const largest = Math.max(68, Math.ceil(46 * unit));
  const gap = Math.max(0, Math.min(3, Math.floor((width - smallest * columns) / (columns - 1))));
  const size = Math.max(smallest, Math.min(largest, Math.floor((width - gap * (columns - 1)) / columns)));
  return { size, gap, large: size >= 44 * unit, scrolls: size * columns + gap * (columns - 1) > width };
}

/** 道順を再帰で数える。memo が undefined なら記録なし、値なら未計算の印 */
export function routeCalls(rows: number, cols: number, map?: string[], empty?: number): { total: number; calls: number; asked: number; computed: number } {
  const table = empty === undefined ? undefined
    : Array.from({ length: rows }, () => new Array<number>(cols).fill(empty));
  let calls = 0;
  let asked = 0;
  let computed = 0;
  const routes = (r: number, c: number): number => {
    calls++;
    if (r === 2 && c === 2) asked++;
    if (map) {
      if (r < 0 || c < 0 || map[r]![c] === '#') return 0;
      if (r === 0 && c === 0) return 1;
    } else if (!table && (r === 0 || c === 0)) return 1;
    if (table && table[r]![c] !== empty) return table[r]![c]!;
    computed++;
    const answer = !map && (r === 0 || c === 0) ? 1 : routes(r - 1, c) + routes(r, c - 1);
    if (table) table[r]![c] = answer;
    return answer;
  };
  return { total: routes(rows - 1, cols - 1), calls, asked, computed };
}

export function coinTable(coins: number[], max: number): number[] {
  const best = [0];
  for (let x = 1; x <= max; x++) {
    let count = x;
    for (const coin of coins) if (coin <= x) count = Math.min(count, best[x - coin]! + 1);
    best.push(count);
  }
  return best;
}
