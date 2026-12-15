import type { ConceptDiagram } from '../reference/concept-diagram';

// 一列から二つに分け、二列が続く間は左右を交差させずに追う。
type Cell = [label: string, detail: string];
type Row = [Cell] | [Cell, Cell];

export function flow(summary: string, bands: Row[]): ConceptDiagram {
  const edges: [string, string][] = [];
  const rows = bands.map((band, i) =>
    band.map(([label, detail], j) => {
      const id = i + '-' + j;
      if (i > 0) {
        bands[i - 1].forEach((_, k) => {
          if (band.length === 1 || bands[i - 1].length === 1 || j === k)
            edges.push([i - 1 + '-' + k, id]);
        });
      }
      return {
        id,
        label,
        detail,
        tone: i === bands.length - 1 ? ('value' as const) : ('neutral' as const),
      };
    }),
  );
  return { summary, rows, edges };
}
