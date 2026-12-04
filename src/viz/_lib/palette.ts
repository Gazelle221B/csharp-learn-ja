export type Tone = 'neutral' | 'accent' | 'value' | 'reference' | 'stack' | 'heap' | 'success' | 'warning';

// Shared semantics: copied data, references, stack slots, heap objects,
// completed steps, and branches that require attention.
export const palette = {
  neutral: 'var(--viz-neutral, #536074)',
  accent: 'var(--viz-accent, #512bd4)',
  value: 'var(--viz-value, #076651)',
  reference: 'var(--viz-reference, #2056a0)',
  stack: 'var(--viz-stack, #674197)',
  heap: 'var(--viz-heap, #96451c)',
  success: 'var(--viz-success, #226331)',
  warning: 'var(--viz-warning, #a02e3a)',
  text: 'var(--viz-text, #202333)',
} as const;
