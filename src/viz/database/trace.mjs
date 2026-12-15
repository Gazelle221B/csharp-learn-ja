// 各段は「説明、左の札、右の札（任意）」。二列の間では左右の流れを保つ。
export function trace(title, summary, bands) {
  const rows = bands.map(([, ...cards], i) =>
    cards.map(([label, detail], j) => ({
      id: `r${i}-${j}`, label, detail, tone: j ? 'reference' : 'value',
    })));
  const edges = [];
  const steps = bands.map(([note], i) => {
    const before = rows[i - 1] ?? [];
    const row = rows[i];
    for (const [a, from] of before.entries()) {
      for (const [b, to] of row.entries()) {
        if (before.length === 1 || row.length === 1 || a === b)
          edges.push([from.id, to.id]);
      }
    }
    return { note, active: [...before, ...row].map(node => node.id) };
  });
  return { title, summary, rows, edges, steps };
}
