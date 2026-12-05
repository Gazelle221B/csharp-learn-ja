import type { Tone } from '../_lib/palette';

export interface DiagramNode {
  id: string;
  label: string;
  detail?: string;
  code?: boolean;
  tone?: Tone | 'danger';
}

export interface ConceptDiagram {
  summary: string;
  rows: DiagramNode[][];
  edges?: [from: string, to: string][];
}
