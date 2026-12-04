import { getCollection } from 'astro:content';
import { problemId } from './course';
import { buildProgressColumns } from './reading-order.mjs';
import type { ProgressColumns } from './reading-order.mjs';

async function loadColumns() {
  const entries = await getCollection('docs', ({ data }) => !data.draft || import.meta.env.DEV);
  return buildProgressColumns(entries, problemId);
}

let builtColumns: Promise<ProgressColumns> | undefined;

export function getProgressColumns() {
  return import.meta.env.DEV ? loadColumns() : (builtColumns ??= loadColumns());
}
