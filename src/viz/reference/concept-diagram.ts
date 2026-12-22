import type { Tone } from '../_lib/palette';

export interface DiagramNode {
  id: string;
  label: string;
  detail?: string;
  code?: boolean;
  tone?: Tone | 'danger';
  /** An empty cell that keeps the other nodes of its row in their columns. It draws nothing. */
  spacer?: boolean;
}

export interface ConceptDiagram {
  summary: string;
  rows: DiagramNode[][];
  edges?: [from: string, to: string][];
}

// Short rows of digits can share the screen even when there are four columns.
// Consider all steps up front so the width stays the same when reading a diagram.
export function hasCompactColumns(
  rows: DiagramNode[][],
  steps: { values?: Record<string, string> }[] = [],
): boolean {
  const wideRows = rows.filter((row) => row.length >= 4);
  return wideRows.length > 0 && wideRows.every((row) => row.every(({ id, label, detail = '' }) =>
    label.length <= 3 && detail.length <= 3 && steps.every(({ values }) => (values?.[id]?.length ?? 0) <= 3)));
}
