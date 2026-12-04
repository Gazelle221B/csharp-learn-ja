import { UnexpectedResponseError } from './errors';

export async function readModelNames(response: Response): Promise<string[]> {
  let body;
  try {
    body = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) throw new UnexpectedResponseError();
    throw error;
  }
  if (!body || !Array.isArray(body.data)
    || body.data.some((model: unknown) => !model || typeof model !== 'object' || !('id' in model) || typeof model.id !== 'string')) {
    throw new UnexpectedResponseError();
  }
  return body.data.map((model: { id: string }) => model.id);
}
