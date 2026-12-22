/**
 * 長い検査を何台かに分けて動かすための部品。`--shard 2/6` は「6 つに分けた 2 つ目」。
 * 指定が無ければ全部を動かす。
 */
export function parseShard(args) {
  const at = args.indexOf('--shard');
  if (at < 0) return { index: 1, total: 1 };
  const match = /^([1-9]\d*)\/([1-9]\d*)$/.exec(args[at + 1] ?? '');
  const [index, total] = match ? [Number(match[1]), Number(match[2])] : [];
  if (!match || index > total) throw new Error('--shard は 2/6 のように「何番目/いくつ」で指定してください。');
  return { index, total };
}

/** 順番に 1 つずつ配る。同じ重さの検査が 1 台に固まりにくく、どの検査も必ずちょうど 1 台に入る。 */
export function takeShard(tasks, { index, total }) {
  if (total > tasks.length) throw new Error(`検査 ${tasks.length} 組を ${total} 台には分けられません。`);
  return tasks.filter((_, position) => position % total === index - 1);
}

/**
 * 手元で、変えた所の検査だけを選ぶ。`--only tiers` や `--only "tiers 375"` のように名前の一部で指定する。
 * 1 つも当てはまらないときは、何も確かめずに合格したように見えるのでエラーにする。
 */
export function selectTasks(tasks, args) {
  const at = args.indexOf('--only');
  if (at < 0) return tasks;
  const word = args[at + 1]?.trim();
  const selected = word ? tasks.filter(({ name }) => name.includes(word)) : [];
  if (!selected.length) {
    const names = [...new Set(tasks.map(({ name }) => name.split(' ')[0]))];
    throw new Error(`--only に当てはまる検査がありません。選べる名前: ${names.join(', ')}`);
  }
  return selected;
}
