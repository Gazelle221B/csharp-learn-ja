// 第6回(観察者)の図と、ページの C# の例(code/game-patterns/06-observer)で同じ計算をします。
// tools/game-patterns-model-4to7.test.mjs が、ここから作った文字を .out と比べます。

export interface Fish { name: string; size: number }

export const bigSize = 50;
export const twoFish: Fish[] = [{ name: 'フナ', size: 20 }, { name: 'コイ', size: 55 }];

export function caughtLine(fish: Fish) {
  return `${fish.name} ${fish.size}cm が釣れた`;
}

export interface Call {
  /** 呼ばれた相手の名前。 */
  listener: string;
  /** 表示した行(何も表示しなければ null)。 */
  line: string | null;
}

export interface CatchStep { fish: Fish; calls: Call[] }

/** observer.cs(と direct.cs)の 1 匹ずつ: 一覧の順に OnCaught を呼びます。 */
export function notifyTrace(withContest = true, fishes: Fish[] = twoFish) {
  const names: string[] = [];
  let contest = 0;
  const steps: CatchStep[] = fishes.map((fish) => {
    const calls: Call[] = [];
    const known = names.includes(fish.name);
    if (!known) names.push(fish.name);
    calls.push({ listener: '図鑑', line: known ? null : `  図鑑: ${fish.name} を登録(${names.length} 種類目)` });
    calls.push({ listener: '音', line: '  音: ♪ピロン' });
    calls.push({ listener: '画面', line: fish.size >= bigSize ? `  画面: 大物! ${fish.size}cm` : null });
    if (withContest) {
      contest++;
      calls.push({ listener: '大会', line: null });
    }
    return { fish, calls };
  });
  return { steps, contest };
}

// ---- lapsed.cs ---------------------------------------------------------------------------------------

export interface LapsedEvent {
  kind: 'catch' | 'subscribe' | 'unsubscribe' | 'finish';
  /** 竿の一覧にいる相手(この出来事の後)。 */
  listeners: string[];
  fish?: Fish;
  contest?: string;
  lines: string[];
}

/** lapsed.cs: 春の大会は解除を忘れ、夏の大会は解除します。 */
export function lapsedTrace(): LapsedEvent[] {
  const listeners: string[] = [];
  const counts = new Map<string, number>();
  const finished = new Set<string>();
  const events: LapsedEvent[] = [];
  const snapshot = () => [...listeners];
  const subscribe = (name: string) => {
    listeners.push(name);
    counts.set(name, 0);
    events.push({ kind: 'subscribe', listeners: snapshot(), contest: name, lines: [] });
  };
  const catchFish = (fish: Fish) => {
    const lines = [caughtLine(fish)];
    for (const name of listeners) {
      const count = counts.get(name)! + 1;
      counts.set(name, count);
      lines.push(`  ${name}: ${count} 匹目${finished.has(name) ? '(もう終わったのに)' : ''}`);
    }
    events.push({ kind: 'catch', listeners: snapshot(), fish, lines });
  };
  const finish = (name: string) => {
    finished.add(name);
    events.push({ kind: 'finish', listeners: snapshot(), contest: name, lines: [`-- ${name}が終わった(${counts.get(name)} 匹)`] });
  };
  subscribe('春の大会');
  catchFish({ name: 'フナ', size: 20 });
  catchFish({ name: 'コイ', size: 55 });
  finish('春の大会');
  subscribe('夏の大会');
  catchFish({ name: 'アユ', size: 25 });
  catchFish({ name: 'フナ', size: 18 });
  finish('夏の大会');
  listeners.splice(listeners.indexOf('夏の大会'), 1);
  events.push({ kind: 'unsubscribe', listeners: snapshot(), contest: '夏の大会', lines: [] });
  catchFish({ name: 'コイ', size: 60 });
  return events;
}

// ---- during.cs ---------------------------------------------------------------------------------------

export interface DuringStep {
  rod: 'list' | 'event';
  fish: Fish;
  /** 呼んでいる途中の一覧(event では、呼び始めに写した一覧)。 */
  calling: string[];
  /** 竿が持っている一覧(呼び終えた後)。 */
  after: string[];
  lines: string[];
  crashed: boolean;
}

/** during.cs: 通知の中で自分を解除する記念品。List と foreach では止まり、event では次の回から外れる。 */
export function duringTrace(): DuringStep[] {
  const steps: DuringStep[] = [];
  // List と foreach: 記念品が Remove した後、foreach が次へ進もうとして止まる。
  steps.push({
    rod: 'list', fish: { name: 'フナ', size: 20 }, calling: ['記念品', '音'], after: ['音'],
    lines: ['フナ 20cm が釣れた', '  記念品: 最初の 1 匹は フナ', '  止まった: InvalidOperationException'], crashed: true,
  });
  // event: Invoke は呼び始めの一覧を最後まで回す。-= は次の回から効く。
  let listeners = ['記念品', '音'];
  for (const fish of twoFish) {
    const calling = [...listeners];
    const lines = [caughtLine(fish)];
    for (const name of calling) {
      if (name === '記念品') {
        lines.push(`  記念品: 最初の 1 匹は ${fish.name}`);
        listeners = listeners.filter((item) => item !== '記念品');
      } else {
        lines.push('  音: ♪ピロン');
      }
    }
    steps.push({ rod: 'event', fish, calling, after: [...listeners], lines, crashed: false });
  }
  return steps;
}
