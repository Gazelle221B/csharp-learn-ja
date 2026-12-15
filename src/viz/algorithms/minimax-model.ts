export const initial = [7, 5, 3, 11] as const;

// 盤面は A の2枚、B の2枚。途中の段階では、未計算の点を表示しない。
export function fold(cards: readonly number[], step: number) {
  const a = step >= 1 ? Math.min(cards[0]!, cards[1]!) : undefined;
  const b = step >= 2 ? Math.min(cards[2]!, cards[3]!) : undefined;
  const best = step === 3 ? Math.max(a!, b!) : undefined;
  const move = best === undefined ? '' : a === b ? 'A・B' : a === best ? 'A' : 'B';
  return { a, b, best, move };
}

// A を先に調べ、同点なら A。打ち切ったときの上限と確定した値を区別する。
export function prune(cards: readonly number[]) {
  const alpha = Math.min(cards[0]!, cards[1]!);
  const beta = cards[2]!;
  const cut = beta <= alpha;
  const b = cut ? undefined : Math.min(beta, cards[3]!);
  const move = b !== undefined && b > alpha ? 'B' : 'A';
  return { alpha, beta, cut, b, move, best: Math.max(alpha, b ?? alpha), seen: cut ? 3 : 4 };
}
