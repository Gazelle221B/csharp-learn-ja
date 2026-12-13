// 第18回(シングルトン)の図と、ページの C# の例(code/game-patterns/18-singleton)で同じ計算をします。
// tools/game-patterns-model-18to19.test.mjs が、ここから作った文字を .out と比べます。

// ---- 予約帳(two-books.cs・singleton.cs) -----------------------------------------------------------------

export interface Booking { who: '受付' | '売店'; site: number; guest: string }

export const bookings: Booking[] = [
  { who: '受付', site: 3, guest: '山田さん' },
  { who: '売店', site: 3, guest: '川村さん' },
  { who: '受付', site: 5, guest: '森さん' },
];

export type BookMode = 'two' | 'one';

export interface BookStep {
  booking: Booking;
  ok: boolean;
  /** この予約の後の、予約帳ごとの中身(区画 → 客)。two では受付と売店の 2 冊、one では 1 冊。 */
  books: { name: string; guests: [number, string][] }[];
}

/** two-books.cs(受付と売店が自分の予約帳を作る)と singleton.cs(1 冊を分け合う)の予約を 1 つずつ。 */
export function bookTrace(mode: BookMode) {
  const names = mode === 'two' ? ['受付の予約帳', '売店の予約帳'] : ['予約帳(Instance)'];
  const books = names.map(() => new Map<number, string>());
  const steps: BookStep[] = bookings.map((booking) => {
    const book = books[mode === 'two' && booking.who === '売店' ? 1 : 0]!;
    const ok = !book.has(booking.site);
    if (ok) book.set(booking.site, booking.guest);
    return { booking, ok, books: names.map((name, i) => ({ name, guests: [...books[i]!] })) };
  });
  return { steps, made: names.length };
}

export const bookLine = (step: BookStep) =>
  `${step.booking.who}: 区画 ${step.booking.site} に ${step.booking.guest} → ${step.ok ? '予約できた' : 'もう埋まっている'}`;

// ---- まき置き場(anywhere.cs) ----------------------------------------------------------------------------

export interface WoodChange { night: number; who: string; code: string; value: number }

export const startLogs = 10;
export const expectedLogs = [10, 6, 6];
export const woodClasses = ['Patrol', 'Campfire', 'Kitchen', 'KidsClub'];

/** 毎晩の、まきを書き換える仕事。KidsClub は -= 4 のつもりで = 4 と書いている。 */
function nightJobs(night: number) {
  const jobs: { who: string; code: string; change: (logs: number) => number }[] = [
    { who: '見回り', code: 'Logs += 3', change: (logs) => logs + 3 },
    { who: '焚き火', code: 'Logs -= 2', change: (logs) => logs - 2 },
    { who: '料理', code: 'Logs -= 1', change: (logs) => logs - 1 },
  ];
  if (night === 2) jobs.push({ who: '子ども会', code: 'Logs = 4', change: () => 4 });
  return jobs;
}

export function woodTrace(nights = 3) {
  let logs = startLogs;
  const changes: WoodChange[] = [];
  const ends: number[] = [];
  for (let night = 1; night <= nights; night++) {
    for (const job of nightJobs(night)) {
      logs = job.change(logs);
      changes.push({ night, who: job.who, code: job.code, value: logs });
    }
    ends.push(logs);
  }
  return { changes, ends };
}

// ---- さいころ(dice.cs) ----------------------------------------------------------------------------------

export const faces = [2, 5, 1, 6, 3, 6, 4];

export interface Roll { who: 'くじ' | '見回り'; name: string; face: number; result: string }

/**
 * dice.cs: くじを 2 回引いた後に見回りが patrolRolls 回振り、またくじを 2 回引く。
 * 1 つのさいころを順に振るので、見回りが振った回数だけ、くじの目がずれる。
 */
export function diceTrace(patrolRolls = 1, draws = 4, patrolAfter = 2) {
  let rolls = 0;
  const roll = () => faces[rolls++ % faces.length]!;
  const result: Roll[] = [];
  for (let draw = 1; draw <= draws; draw++) {
    if (draw === patrolAfter + 1) {
      for (let i = 0; i < patrolRolls; i++) {
        const face = roll();
        result.push({ who: '見回り', name: '見回り', face, result: face % 2 === 0 ? '川の道' : '森の道' });
      }
    }
    const face = roll();
    result.push({ who: 'くじ', name: `くじ ${draw} 回目`, face, result: face === 6 ? '当たり' : 'はずれ' });
  }
  return { rolls: result, total: rolls };
}

export const rollLine = (roll: Roll) => `${roll.name}: 目 ${roll.face} → ${roll.result}`;

/** pass-in.cs: くじは引数で受け取ったさいころを振る。テストは同じ目だけ出るさいころを渡す。 */
export function passInTrace() {
  const game = [0, 1, 2].map((i) => faces[i]!);
  const draw = (face: number) => `目 ${face} → ${face === 6 ? '当たり' : 'はずれ'}`;
  return {
    game: game.map(draw),
    tests: [
      { name: '目が 6 なら当たり', actual: draw(6), expected: '目 6 → 当たり' },
      { name: '目が 2 ならはずれ', actual: draw(2), expected: '目 2 → はずれ' },
    ],
  };
}

// ---- 作る順番(order.cs) ---------------------------------------------------------------------------------

/** order.cs: 予約帳は、はじめて使われたときの設定の区画の数を写す。 */
export function orderTrace(weatherFirst: boolean) {
  let sites = 4;
  let bookCount: number | null = null;
  const book = () => (bookCount ??= sites);
  if (weatherFirst) book();
  sites = 8;
  return { count: book(), settings: sites };
}
