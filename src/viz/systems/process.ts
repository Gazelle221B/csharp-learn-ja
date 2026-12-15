/** code/systems/04-process/round-robin.cs と同じ 3 つの仕事。 */
export const jobs = [
  { name: '動画変換', mark: '動', need: 5, tone: 'is-value' },
  { name: 'メール', mark: 'メ', need: 2, tone: 'is-reference' },
  { name: '表計算', mark: '表', need: 3, tone: 'is-heap' },
] as const;

/** job が -1 の区間は、別の仕事へ切り替えるための手間。 */
export interface Segment { job: number; start: number; end: number }
export interface Schedule { segments: Segment[]; first: number[]; done: number[]; total: number }

export interface ProcessState { slice: number; cost: number }
export const initialProcess: ProcessState = { slice: 2, cost: 0 };

/** 列の先頭から slice ずつ動かし、残りがあれば列の最後に並び直す。 */
export function schedule(slice: number, cost: number): Schedule {
  const left = jobs.map((job) => job.need);
  const first = jobs.map(() => -1);
  const done = jobs.map(() => 0);
  const segments: Segment[] = [];
  const ready = jobs.map((_, index) => index);
  let time = 0;
  let last = -1;
  while (ready.length > 0) {
    const job = ready.shift()!;
    if (last >= 0 && last !== job && cost > 0) {
      segments.push({ job: -1, start: time, end: time + cost });
      time += cost;
    }
    if (first[job]! < 0) first[job] = time;
    const run = Math.min(slice, left[job]!);
    segments.push({ job, start: time, end: time + run });
    time += run;
    left[job]! -= run;
    if (left[job]! > 0) ready.push(job);
    else done[job] = time;
    last = job;
  }
  return { segments, first, done, total: time };
}

/** 比べる相手。1 つずつ最後まで動かす。 */
export const oneByOne = (cost: number) => schedule(Number.POSITIVE_INFINITY, cost);

const span = (start: number, end: number) => `grid-column:${start + 2}/${end + 2}`;

function chart(title: string, plan: Schedule, total: number): string {
  const rows = jobs.map((job, index) => {
    const pieces = plan.segments.filter((segment) => segment.job === index)
      .map((segment) => `<span class="gantt-run ${job.tone}" style="${span(segment.start, segment.end)}">${job.mark}</span>`);
    return `<div class="gantt-row" style="--ticks:${total}"><span class="gantt-name">${job.name}</span>${pieces.join('')}</div>`;
  });
  const switches = plan.segments.filter((segment) => segment.job < 0);
  if (switches.length > 0) {
    rows.push(`<div class="gantt-row" style="--ticks:${total}"><span class="gantt-name">交代</span>`
      + switches.map((segment) => `<span class="gantt-run is-switch" style="${span(segment.start, segment.end)}"></span>`).join('')
      + '</div>');
  }
  const every = total > 9 ? 2 : 1;
  const axis = Array.from({ length: total + 1 }, (_, tick) => tick).filter((tick) => tick % every === 0)
    .map((tick) => `<span style="grid-column:${Math.min(tick + 2, total + 1)}">${tick}</span>`).join('');
  return `<div class="gantt"><div class="gantt-title">${title}</div>${rows.join('')}`
    + `<div class="gantt-row gantt-axis" style="--ticks:${total}"><span class="gantt-name">時刻</span>${axis}</div></div>`;
}

export function renderProcess({ slice, cost }: ProcessState): string {
  const shared = schedule(slice, cost);
  const alone = oneByOne(cost);
  const total = Math.max(shared.total, alone.total);
  const results = jobs.map((job, index) =>
    `<div class="sys-cell ${job.tone}"><b>${job.name}</b><small>始まり ${shared.first[index]} / 終わり ${shared.done[index]}</small>`
    + `<small>比べる相手の始まり ${alone.first[index]}</small></div>`).join('');
  return chart(`${slice} ずつ交代する`, shared, total) + chart('1 つずつ最後まで動かす', alone, total)
    + `<div class="gantt-results">${results}</div>`;
}

export function describeProcess({ slice, cost }: ProcessState): string {
  const shared = schedule(slice, cost);
  const alone = oneByOne(cost);
  const base = `${slice} ずつ交代すると、メールは時刻 ${shared.first[1]} に動き始めます。`
    + `1 つずつ最後まで動かすと、始まりは ${alone.first[1]} です。`;
  if (cost === 0) return `${base}全部終わる時刻は、どちらも ${shared.total} です。`;
  const switches = shared.segments.filter((segment) => segment.job < 0).length;
  return `${base}交代の手間が ${switches} 回分かかり、全部終わるのは ${shared.total} になりました(比べる相手は ${alone.total})。`;
}
