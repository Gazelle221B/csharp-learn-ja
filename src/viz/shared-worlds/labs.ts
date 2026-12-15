type Value = string | number;
type Band = { label: string; cells: Value[]; marked: number[]; length?: number };
const row = (label: string, cells: Value[], marked: number[] = []): Band =>
  ({ label, cells, marked });
const bar = (label: string, length: number): Band =>
  ({ label, length, cells: [length + ' バイト'], marked: [] });
const indices = (n: number) => Array.from({ length: n }, (_, i) => i);

function frame(rows: Band[], reading: string) {
  const alt = rows.map(r => r.label + '、' + r.cells.map((v, i) =>
    (r.marked.includes(i) ? '選択 ' : '') + v).join('、')).join('。');
  return { rows, reading, alt };
}

const seats = ['東', '西', '北'];
const bytes = [6, 1, 4, 2, 233, 157, 146, 4, 2, 6, 1, 65];
const byteCount = (s: string) => new TextEncoder().encode(s).length;

export const labs = {
  header(i: number) {
    const text = ['A', '青', '青A'][i];
    const body = Array.from(new TextEncoder().encode(text));
    const n = 3 + body.length;
    return frame([
      row('文字列の Length', [text, text.length]),
      row('本文を UTF-8 にする', body, indices(body.length)),
      row('長さ・種類・版・席', [n, 1, 4, 2], [0]),
      row('通知の内訳（バイト）', ['長さ 1', '固定 3', '本文 ' + body.length]),
    ], '長さ欄は ' + n + '。先頭も含めると ' + (n + 1) + ' バイト。');
  },
  cut(i: number) {
    let pos = 0;
    const result: string[] = [];
    while (pos < i && pos + 1 + bytes[pos] <= i) {
      const end = pos + 1 + bytes[pos];
      result.push(new TextDecoder().decode(new Uint8Array(bytes.slice(pos + 4, end))));
      pos = end;
    }
    return frame([
      row('照明の 7 バイト', bytes.slice(0, 7), indices(Math.min(7, i))),
      row('解説の 5 バイト', bytes.slice(7), indices(Math.max(0, i - 7))),
      row('読み終えた本文', result.length ? result : ['まだなし']),
      row('手元の内訳', ['消費 ' + pos, '保留 ' + (i - pos), '未着 ' + (12 - i)]),
    ], '最初の ' + i + ' バイトで ' + result.length + ' 件完成。残りを足すと 青 / A。');
  },
  target(i: number) {
    const to = ['全員', '西', 'ほか', '南'][i];
    const selected = seats.flatMap((s, k) =>
      to === '全員' || to === s || (to === 'ほか' && s !== '東') ? [k] : []);
    return frame([
      row('送り手と宛先', ['東から', to + 'へ']),
      row('いま部屋にいる席', seats, selected),
      row('今回の配布', seats.map((s, j) => s + (selected.includes(j) ? ' ○' : ' ×')), selected),
      row('後から入る南', ['この便は届かない']),
    ], '配る相手は ' + (selected.map(k => seats[k]).join('・') || 'なし') + '。');
  },
  mail(i: number) {
    const dest = ['西', '西', '北', '西', '北', '北'];
    const nums = [1, 3, 1, 2, 2, 2];
    const lights = ['未着', '白', '赤', '青'];
    const seen = [0, 0];
    const accepted = dest.slice(0, i).map((s, k) => {
      const d = s === '西' ? 0 : 1;
      if (nums[k] <= seen[d]) return '×';
      seen[d] = nums[k];
      return '○';
    });
    return frame([
      row('届いた順', dest.map((s, j) => s + nums[j]), [i - 1]),
      row('採用 ○ ／ 見送り ×', dest.map((_, j) => accepted[j] ?? '…'), [i - 1]),
      row('最後に使った番号', ['西 ' + seen[0], '北 ' + seen[1]]),
      row('照明の表示', seen.map(k => lights[k])),
    ], '西は' + lights[seen[0]] + '、北は' + lights[seen[1]] + '。');
  },
  join(i: number) {
    const events = ['赤', '音', '青', '音', '音'];
    const counts = events.slice(i).filter(s => s === '音').length;
    const color = (n: number) => events.slice(0, n).filter(s => s !== '音').at(-1) ?? '白';
    return frame([
      row('起きた順（枠内が参加後）', events, indices(5).slice(i)),
      row('入室した瞬間', ['照明 ' + color(i), '音 0回']),
      row('入室後に聞いた音', events.map((e, k) => k >= i && e === '音' ? '♪' : '－')),
      row('最後の画面', ['照明 ' + color(5), '音 ' + counts + '回']),
    ], '最初の ' + i + ' 件を見逃しても、最後は青。音は ' + counts + ' 回。');
  },
  repeat(i: number) {
    const steps = indices(i + 1);
    const last = i % 2 ? '開' : '閉';
    return frame([
      row('受け取った回数', steps, [i]),
      row('毎回ひっくり返す', steps.map(k => k % 2 ? '開' : '閉'), [i]),
      row('「開」にそろえる', steps.map(k => k ? '開' : '閉'), [i]),
      row('二通りの表示', [last, i ? '開' : '閉']),
    ], i && i % 2 === 0 ? '同じ指定が偶数回届くと反転だけ閉じます。' : '今回は表示が一致します。');
  },
  race(i: number) {
    const queue = i ? ['東 青', '西 赤'] : ['西 赤', '東 青'];
    return frame([
      row('操作時に見ていた版', ['東 4', '西 4']),
      row('担当に届く順', queue, [0]),
      row('担当の照合', ['4 ＝ 4', '4 ≠ 5']),
      row('確定した版 5', seats.slice(0, 2).map(s => s + ' ' + queue[0].slice(-1))),
    ], queue[0] + ' を採用。' + queue[1] + ' は版 5 を見て選び直せます。');
  },
  leave(i: number) {
    const gone = ['西', '東', '北'].slice(0, i);
    const here = seats.filter(s => !gone.includes(s));
    const owner = here[0] ?? 'なし';
    return frame([
      row('最初の席順', seats),
      row('退室した順', gone.length ? gone : ['まだなし']),
      row('残っている席', here.length ? here : ['空室'], here.length ? [0] : []),
      row('担当からの書き込み', seats.map(s => s + (s === owner ? ' ○' : ' ×'))),
    ], '現在の担当は ' + owner + '。');
  },
  base(i: number) {
    const v = 6 + i;
    const correct = v === 7;
    return frame([
      row('手元の版・照明・解説', [v, v === 6 ? '白' : '青', v === 8 ? 3 : 2]),
      row('基準 → 次の版 ／ 新しい解説', ['7 → 8', 3]),
      row('版の照合', [v + (correct ? ' ＝ 7' : ' ≠ 7'), correct ? '差分' : '全体']),
      row('反映した画面', ['版 8', '青', '解説 3']),
    ], correct ? '照明は手元の青を引き継ぎます。' : 'この模型では版 8 の全体を読み直します。');
  },
  cost(i: number) {
    const a = byteCount('8|青|3|水の音');
    const b = byteCount('7|8|3');
    const full = i * a, mixed = a + (i - 1) * b;
    return frame([
      row('渡した順', indices(i).map(k => k ? '差' : '全'), [0]),
      bar('毎回全体', full), bar('初回だけ全体', mixed), bar('減った量', full - mixed),
    ], full + ' − ' + mixed + ' ＝ ' + (full - mixed) + ' バイト節約。');
  },
  room(i: number) {
    const east = ['0 白 1', '1 青 1', '2 赤 1', '2 赤 1', '3 赤 2', '3 赤 2'][i];
    const west = i === 0 || i === 5 ? east : '1 青 1';
    const north = i < 3 ? '未参加' : east;
    return frame([
      row('順に、版・色・解説', ['東', '西', '北']),
      row('各席の画面', [east, west, north], east !== west ? [1] : []),
      row('東と照合', ['基準', west === east ? '一致' : '違う', i < 3 ? '－' : '一致']),
      row('西が次に必要なもの', [i === 4 ? '版 3 の全体' : east === west ? 'なし' : '赤の情報']),
    ], ['開室', '東が青を選択', '西が赤を希望、確定の便が欠落', '北が途中参加', '解説の差分を西は保留', '西が全体を読み直す'][i]);
  },
  match(i: number) {
    const expected = [3, '赤', 2];
    const actual = [[3, '赤', 2], [3, '青', 2], [2, '赤', 2], [3, '赤', 1]][i];
    const diff = indices(3).filter(k => expected[k] !== actual[k]);
    return frame([
      row('比較する項目', ['版', '照明', '解説']),
      row('確定した値', expected),
      row('手元の値', actual, diff),
      row('項目ごとの結果', indices(3).map(k => diff.includes(k) ? '違う' : '一致'), diff),
    ], diff.length ? ['版', '照明', '解説'][diff[0]] + ' を確認しましょう。' : '三つとも一致しました。');
  },
};
