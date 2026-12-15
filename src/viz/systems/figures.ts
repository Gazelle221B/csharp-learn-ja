import type { Tone } from '../_lib/palette';
import type { ConceptDiagram, DiagramNode } from '../reference/concept-diagram';

type BoxTone = Tone | 'danger';

/** 箱は [見出し, 中身, 色の意味] か、つなぐ元まで指定できるオブジェクトで書く。 */
export type Box =
  | readonly [label: string, detail?: string, tone?: BoxTone]
  | { label: string; detail?: string; tone?: BoxTone; code?: boolean; from?: readonly number[] };

const id = (row: number, column: number) => `r${row}c${column}`;

function toNodes(rows: readonly (readonly Box[])[]) {
  const nodes: DiagramNode[][] = [];
  const edges: [string, string][] = [];
  rows.forEach((row, rowIndex) => {
    const above = rows[rowIndex - 1];
    nodes.push(row.map((box, column): DiagramNode => {
      const { label, detail, tone, code, from } = Array.isArray(box)
        ? { label: box[0], detail: box[1], tone: box[2], code: undefined, from: undefined }
        : box as Exclude<Box, readonly unknown[]>;
      if (above) {
        // 指定がなければ、同じ数の列は縦に、数が違えば広げるか集める。
        const sources = from ?? (above.length === row.length
          ? [column] : above.map((_, index) => index));
        for (const source of sources) edges.push([id(rowIndex - 1, source), id(rowIndex, column)]);
      }
      return {
        id: id(rowIndex, column), label,
        ...(detail === undefined ? {} : { detail }),
        ...(tone === undefined ? {} : { tone }),
        ...(code === undefined ? {} : { code }),
      };
    }));
  });
  return { rows: nodes, edges };
}

/** 上から下へ読む静止図。 */
export function flow(summary: string, ...rows: (readonly Box[])[]): ConceptDiagram {
  return { summary, ...toNodes(rows) };
}

export interface Frame {
  note: string;
  /** 注目する箱を [行, 列] で指定する。 */
  on: readonly (readonly [row: number, column: number])[];
  /** この段階で中身が変わる箱。書かない箱は最初の中身のまま。 */
  values?: Readonly<Record<string, string>>;
}

/** 1 段ずつ進める図(step-diagram)に渡す props。 */
export function steps(title: string, summary: string, rows: readonly (readonly Box[])[], frames: readonly Frame[]) {
  const { rows: nodes, edges } = toNodes(rows);
  const known = new Set(nodes.flat().map((node) => node.id));
  return {
    title, summary, edges,
    rows: nodes.map((row) => row.map((node) => ({
      ...node, ...(node.tone === 'danger' ? { tone: 'warning' as const } : {}),
    }))),
    steps: frames.map(({ note, on, values = {} }) => {
      const changed = Object.fromEntries(Object.entries(values).map(([cell, value]) => {
        const [row, column] = cell.split('-').map(Number);
        return [id(row!, column!), value];
      }));
      for (const key of Object.keys(changed)) {
        if (!known.has(key)) throw new Error(`${title}: 図にない箱 ${key} を変えています`);
      }
      return { note, active: on.map(([row, column]) => id(row, column)), values: changed };
    }),
  };
}
