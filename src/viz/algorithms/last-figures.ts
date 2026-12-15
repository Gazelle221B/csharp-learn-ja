import type { ConceptDiagram, DiagramNode } from '../reference/concept-diagram';

type Cell = [label: string, detail: string, parents?: number[]];

// 親の番号は直前の行の左から 0, 1, …。並行する列は縦につなぐ。
export function diagram(summary: string, ...bands: Cell[][]): ConceptDiagram {
  const edges: [string, string][] = [];
  const rows: DiagramNode[][] = [];
  for (const band of bands) {
    const above = rows.at(-1);
    const row = band.map(([label, detail, parents], col): DiagramNode => {
      const id = `r${rows.length}c${col}`;
      if (above) {
        const sources = parents ?? (above.length === band.length
          ? [col] : above.map((_, index) => index));
        for (const index of sources) edges.push([above[index]!.id, id]);
      }
      const tone = !above ? 'value' : rows.length === bands.length - 1
        ? 'success' : band.length > 1 ? 'reference' : 'neutral';
      return { id, label, detail, tone };
    });
    rows.push(row);
  }
  return { summary, rows, edges };
}

type Frame = [note: string, active: number[], values: string[]];

// 各段階は全欄の値を持つ。途中から戻っても前の段階の値は残らない。
export function trace(title: string, summary: string, labels: (string | [string, number])[][], frames: Frame[]) {
  const base = diagram(summary, ...labels.map(row =>
    row.map((label): Cell => typeof label === 'string'
      ? [label, ''] : [label[0], '', [label[1]]])));
  const cells = base.rows.flat();
  const steps = frames.map(([note, active, values]) => {
    if (cells.length !== values.length) throw new Error(title + ' の欄数が合いません');
    return {
      note,
      active: active.map(index => cells[index]!.id),
      values: Object.fromEntries(cells.map((cell, index) => [cell.id, values[index]!])),
    };
  });
  return { ...base, title, steps };
}
