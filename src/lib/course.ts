/** The Problem component's literal id is the key used by saved progress. */
export function problemId(entry: { id: string; body?: string }): string {
  const match = entry.body?.match(/<Problem\b[^>]*\bid\s*=\s*(?:"([^"]+)"|'([^']+)'|\{\s*"([^"]+)"\s*\}|\{\s*'([^']+)'\s*\})/);
  return match?.slice(1).find((value) => value !== undefined) ?? entry.id;
}
