import { flow } from '../simulation/flow.ts';

// 左右は別々の読み手。行を進めるまで下の結果は伏せる。
type Cell = [string, string];
type Line = [note: string, first: Cell, second?: Cell];

export function trace(title: string, summary: string, lines: Line[]) {
  const { rows, edges } = flow(summary, lines.map(([, a, b]) => b ? [a, b] : [a]));
  const steps = lines.map(([note], i) => ({
    note,
    active: rows.slice(Math.max(i - 1, 0), i + 1).flat().map(node => node.id),
    values: Object.fromEntries(rows.slice(i + 1).flat().map(node => [node.id, '…'])),
  }));
  return { title, summary, rows, edges, steps };
}
