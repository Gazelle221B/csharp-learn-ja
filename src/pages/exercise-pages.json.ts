import { getCollection } from 'astro:content';
import { exercisePages } from '../lib/retry-model.mjs';

export async function GET() {
  return Response.json(exercisePages(await getCollection('docs', ({ data }) => !data.draft || import.meta.env.DEV)));
}
