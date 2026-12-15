/** @param {number} count @param {number} delta */
export function basket(count, delta) {
  const next = Math.max(0, Math.min(3, count + delta));
  return { count: next, total: next * 180 };
}

/** @param {number[]} order */
export function arrivals(order) {
  const names = ['取得中', '土曜', '日曜'];
  return {
    unguarded: names[order.at(-1) ?? 0],
    latest: names[order.includes(2) ? 2 : 0],
  };
}
