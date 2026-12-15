export type DeliveryRule = 'ordered' | 'latest';
export interface Packet { seq: number; at: number }
export interface Handover { seq: number; at: number; x: number }
export interface DeliveryState { rule: DeliveryRule; lost: boolean; wait: number }
export const initialDelivery: DeliveryState = { rule: 'ordered', lost: true, wait: 6 };

/** code/systems/07-network/latest.cs と同じ 6 通。位置は番号の 10 倍。 */
const travel = [3, 7, 3, 4, 3, 3];
export const lostSeq = 4;
export const sent: readonly Packet[] = travel.map((_, index) => ({ seq: index + 1, at: (index + 1) * 2 }));
export const ticks = 24;

/** 届いた順に渡す相手へ届け、渡した時刻と、使わなかった番号を返す。 */
export function handOver(arrivals: readonly Packet[], rule: DeliveryRule, first = 1) {
  const handed: Packet[] = [];
  const unused: number[] = [];
  const held = new Set<number>();
  let next = first;
  let newest = -Infinity;
  for (const { seq, at } of arrivals) {
    if (rule === 'latest') {
      if (seq < newest) unused.push(seq);
      else { newest = seq; handed.push({ seq, at }); }
      continue;
    }
    if (seq < next) { unused.push(seq); continue; }
    held.add(seq);
    while (held.delete(next)) handed.push({ seq: next++, at });
  }
  return { handed, unused };
}

export interface Flight { seq: number; from: number; to: number; lost: boolean }
export function deliver(state: DeliveryState) {
  const flights: Flight[] = sent.map(({ seq, at }) => ({
    seq, from: at, to: at + travel[seq - 1]!, lost: state.lost && seq === lostSeq,
  }));
  // 順番を守る約束では、返事が来ない分を送り手が出し直す。
  if (state.lost && state.rule === 'ordered') {
    const from = sent[lostSeq - 1]!.at + state.wait;
    flights.push({ seq: lostSeq, from, to: from + travel[lostSeq - 1]!, lost: false });
  }
  const arrivals = flights.filter((flight) => !flight.lost)
    .map(({ seq, to }) => ({ seq, at: to })).sort((a, b) => a.at - b.at);
  const { handed, unused } = handOver(arrivals, state.rule);
  const updates = [...new Set(handed.map(({ at }) => at))];
  const stall = Math.max(...updates.slice(1).map((at, index) => at - updates[index]!));
  return { flights, arrivals, handed, unused, stall };
}

export function renderDelivery(state: DeliveryState): string {
  const { flights, handed, unused, stall } = deliver(state);
  const bar = (from: number, to: number, kind: string, text: string) =>
    `<span class="delivery-bar ${kind}" style="grid-column:${from + 2} / ${to + 2}">${text}</span>`;
  const rows = sent.map(({ seq }) => {
    const given = handed.find((item) => item.seq === seq);
    const mine = flights.filter((flight) => flight.seq === seq);
    const bars = mine.map((flight) => bar(flight.from, flight.to, flight.lost ? 'is-lost' : 'is-move',
      flight.lost ? '×' : flight.from === seq * 2 ? '→' : '再送')).join('');
    const arrived = mine.find((flight) => !flight.lost)?.to;
    const held = given && arrived !== undefined && given.at > arrived ? bar(arrived, given.at, 'is-held', ['', '', '待', '待'][given.at - arrived] ?? '待ち') : '';
    const result = given ? `<b>${given.at}</b>` : `<b>${unused.includes(seq) ? '古い' : '消えた'}</b>`;
    return `<div class="delivery-row"><span class="delivery-name">${seq} 番</span>${bars}${held}`
      + `<span class="delivery-result ${given ? 'is-success' : 'is-warning'}">${result}</span></div>`;
  }).join('');
  return `<div class="delivery-board" style="--ticks:${ticks}">`
    + `<div class="delivery-row delivery-head"><span class="delivery-name">番号</span><span class="delivery-axis">時刻 →</span><span class="delivery-result">渡す</span></div>`
    + `${rows}</div>`
    + '<div class="delivery-key"><span class="is-move">→ 網を移動中</span><span class="is-held">待ち: 前の番号が来ない</span><span class="is-lost">× 途中で消えた</span></div>'
    + `<div class="delivery-summary"><div class="sys-cell is-value"><small>アプリが使えた数</small><b>6 通中 ${handed.length} 通</b></div>`
    + `<div class="sys-cell ${stall > 4 ? 'is-warning' : 'is-success'}"><small>更新が止まった最長の時間</small><b>${stall}</b></div></div>`;
}

export function describeDelivery(state: DeliveryState): string {
  const { handed, stall } = deliver(state);
  if (state.rule === 'ordered') {
    return state.lost
      ? `4 番が消えたので、5 番と 6 番は届いても待ちます。出し直した 4 番が着いた時刻 ${handed.at(-1)!.at} に、まとめて渡ります。`
      : '3 番は先に着きますが、2 番が着くまで待ちます。6 通とも順番どおりに渡ります。';
  }
  return state.lost
    ? `消えた 4 番は待ちません。遅れて着いた 2 番も使いません。使うのは 6 通中 4 通ですが、更新の間隔は長くても ${stall} です。`
    : '遅れて着いた 2 番だけを使いません。新しい位置が着くたびに画面を進めます。';
}
