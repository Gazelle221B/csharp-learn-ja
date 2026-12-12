// 第17回(空間分割)の図と、ページの C# の例(code/game-patterns/17-spatial-partition)で同じ計算をします。
// tools/game-patterns-model-13to17.test.mjs が、ここから作った文字を .out と比べます。

/** all.cs などの公園(16 × 16 マス)。h がハトです。 */
export const park = [
  '.h......h.....h.',
  '....h.......h...',
  '..h.....h.......',
  'h.....h....h..h.',
  '...h.......h....',
  '.....h..h.....h.',
  '..h.......h.h...',
  '......h......h..',
  '.h.........h....',
  '....h...h.h.....',
  '..........h...h.',
  '..h....h........',
  '.....h......h..h',
  'h.........h.....',
  '...h....h....h..',
  '.......h......h.',
];
export const parkSize = 16;
export const radius = 2;

/** ex1.cs・ex2.cs の広場(8 × 8 マス)。 */
export const square = ['h......h', '..h.....', '.....h..', '........', '.h......', '....h.h.', '........', '..h....h'];

export interface Point { x: number; y: number }

export const pigeonsOf = (map: string[]): Point[] =>
  map.flatMap((line, y) => [...line].flatMap((cell, x) => (cell === 'h' ? [{ x, y }] : [])));

export const pigeons = pigeonsOf(park);

/** 子どもの位置(1 フレームに 1 つ)。 */
export const steps: Point[] = [{ x: 2, y: 3 }, { x: 6, y: 5 }, { x: 9, y: 9 }, { x: 13, y: 12 }];

export const isNear = (pigeon: Point, x: number, y: number, r = radius) => (pigeon.x - x) ** 2 + (pigeon.y - y) ** 2 <= r * r;
export const pointText = (point: Point) => `(${point.x}, ${point.y})`;
export const byRow = (a: Point, b: Point) => a.y - b.y || a.x - b.x;

/** all.cs: 全部と比べる。 */
export function findAll(x: number, y: number, list: Point[] = pigeons) {
  return { near: list.filter((pigeon) => isNear(pigeon, x, y)), compared: list.length };
}

export interface GridQuery {
  near: Point[];
  /** 調べた区画(cx, cy)。 */
  cells: Point[];
  compared: number;
  /** 範囲の四角(マス)。 */
  box: { left: number; right: number; top: number; bottom: number };
}

/** grid.cs・size.cs・ex2.cs: 子どもの周りの四角に重なる区画だけを調べる。 */
export function findInGrid(x: number, y: number, size: number, list: Point[] = pigeons, edge = parkSize - 1, r = radius): GridQuery {
  const cellOf = (position: number) => Math.floor(position / size);
  const box = { left: Math.max(0, x - r), right: Math.min(edge, x + r), top: Math.max(0, y - r), bottom: Math.min(edge, y + r) };
  const cells: Point[] = [];
  const near: Point[] = [];
  let compared = 0;
  for (let cy = cellOf(box.top); cy <= cellOf(box.bottom); cy++) {
    for (let cx = cellOf(box.left); cx <= cellOf(box.right); cx++) {
      cells.push({ x: cx, y: cy });
      for (const pigeon of list) {
        if (cellOf(pigeon.x) !== cx || cellOf(pigeon.y) !== cy) continue;
        compared++;
        if (isNear(pigeon, x, y, r)) near.push(pigeon);
      }
    }
  }
  return { near: near.sort(byRow), cells, compared, box };
}

/** edge.cs: 子どものいる区画 1 つだけを調べる。 */
export function findInOwnCell(x: number, y: number, size: number, list: Point[] = pigeons) {
  const cellOf = (position: number) => Math.floor(position / size);
  return list.filter((pigeon) => cellOf(pigeon.x) === cellOf(x) && cellOf(pigeon.y) === cellOf(y) && isNear(pigeon, x, y)).sort(byRow);
}

/** size.cs: 区画の大きさごとに、4 フレームで調べた区画・比べたハト・見つけたハトを数える。 */
export function sizeTotals(size: number) {
  let cells = 0;
  let compared = 0;
  let found = 0;
  for (const { x, y } of steps) {
    const query = findInGrid(x, y, size);
    cells += query.cells.length;
    compared += query.compared;
    found += query.near.length;
  }
  return { cells, compared, found };
}

export const sizes = [2, 4, 8, 16];

/** move.cs: 子どもは (4, 2) に立ったまま、ハトが (15, 1) から 3 マスずつ左へ歩く。 */
export const walkChild: Point = { x: 4, y: 2 };
export function walkTrace(update: boolean, frames = 4) {
  const cellOf = (position: number) => Math.floor(position / 4);
  let listCell = { x: cellOf(15), y: cellOf(1) };
  const walker = { x: 15, y: 1 };
  return Array.from({ length: frames }, (_, i) => {
    walker.x -= 3;
    const cell = { x: cellOf(walker.x), y: cellOf(walker.y) };
    if (update) listCell = cell;
    // 調べる区画のどれかに、ハトの入っている一覧があれば比べる
    const query = findInGrid(walkChild.x, walkChild.y, 4, []);
    const visited = query.cells.some((visit) => visit.x === listCell.x && visit.y === listCell.y);
    const near = visited && isNear(walker, walkChild.x, walkChild.y) ? [{ ...walker }] : [];
    return { frame: i + 1, walker: { ...walker }, cell, listCell: { ...listCell }, near, cells: query.cells };
  });
}

export const cellText = (cell: Point) => `(${cell.x}, ${cell.y})`;
