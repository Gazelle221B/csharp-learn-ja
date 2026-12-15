// 第 1〜5 回の静止図のデータの形と、短い書き方を読み取る関数です。表示は first-still.astro が受け持ちます。

/** マスの状態。色だけにせず、記号と枠の形でも区別します。 */
export const marks = {
  x: { name: 'out', symbol: '×' },
  '?': { name: 'look', symbol: '▲' },
  '!': { name: 'hit', symbol: '◎' },
  '=': { name: 'done', symbol: '●' },
  '>': { name: 'move', symbol: '◆' },
} as const;

export type MarkKey = keyof typeof marks;

/**
 * マスの列。例: ['1 回目', '3x 39? | 58', '真ん中は 39']
 * 空白でマスを区切り、末尾の記号で状態、`|` で束の切れ目、`_` で空のマス、`/` でマスの中の改行を表します。
 */
export type CellRow = [label: string, cells: string, note?: string];

export interface CellFigure {
  kind: 'cells';
  summary: string;
  rows: CellRow[];
  /** 使った記号が、この図で何を表すか */
  legend?: Partial<Record<MarkKey, string>>;
  /** 見出しをマスの左に置く(表の形の図) */
  side?: boolean;
  /** 1 段目の上に添字を付ける */
  index?: boolean;
}

export type Bar = [label: string, value: number, text?: string];

export interface BarFigure {
  kind: 'bars';
  summary: string;
  groups: [title: string, bars: Bar[]][];
  /** each は組ごと、all は図全体で目盛りをそろえる */
  scale?: 'each' | 'all';
  /** 同じものを順に並べただけの棒は、1 色にそろえる */
  plain?: boolean;
}

/** 碁盤の目の道順。R は右へ 1 つ、D は下へ 1 つ進むことを表します。 */
export interface PathFigure {
  kind: 'paths';
  summary: string;
  /** 交差点の縦と横の数 */
  size: number;
  routes: string[];
}

export type StillFigure = CellFigure | BarFigure | PathFigure;

export interface Cell {
  text: string;
  mark?: MarkKey;
  gap?: boolean;
}

export function parseCells(source: string): Cell[] {
  return source.split(' ').filter(Boolean).map((token) => {
    if (token === '|') return { text: '', gap: true };
    if (token === '_') return { text: '' };
    const last = token.at(-1) ?? '';
    if (token.length > 1 && last in marks) {
      const text = token.slice(0, -1);
      return { text: text === '_' ? '' : text, mark: last as MarkKey };
    }
    return { text: token };
  });
}

export const columns = (cells: Cell[]) =>
  cells.map((cell) => (cell.gap ? '.6rem' : 'minmax(0, 1fr)')).join(' ');

/** 道順を、家(0, 0) から通る交差点の並びにする */
export function routePoints(route: string) {
  const points = [{ x: 0, y: 0 }];
  for (const step of route) {
    const { x, y } = points.at(-1)!;
    points.push(step === 'R' ? { x: x + 1, y } : { x, y: y + 1 });
  }
  return points;
}

/** 0 から始まる棒の長さ(%)。0 でない値は見える長さを残します。 */
export function barWidth(value: number, max: number) {
  if (value <= 0 || max <= 0) return 0;
  return Math.max(1, Math.round(value / max * 1000) / 10);
}
