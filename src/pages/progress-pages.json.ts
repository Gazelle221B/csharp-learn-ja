import { getProgressColumns } from '../lib/progress-pages';

export async function GET() {
  return Response.json(await getProgressColumns());
}
