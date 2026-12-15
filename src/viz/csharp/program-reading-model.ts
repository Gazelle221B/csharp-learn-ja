// 古い書き方を読む追補(名前空間・ジェネリック・null の回)の、操作できる図が使う計算。
// C# の例と同じ結果になることを program-reading.test.mjs で確かめています。

// ---- 入口からたどる ------------------------------------------------------------

export const counts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** メソッドの様子。待っている間も、その変数は残っている */
export type FrameState = 'yet' | 'running' | 'waiting' | 'done';

export interface Frame {
  state: FrameState;
  vars: [name: string, value: number | null][];
}

export interface TraceStep {
  /** 1 から数えた行番号 */
  line: number;
  note: string;
  main: Frame;
  fee: Frame;
  /** メソッドの間を移る値 */
  move?: { to: 'fee' | 'main'; value: number };
  output?: string;
}

/** C# の Fee と同じ計算 */
export function fee(sheets: number) {
  const paper = sheets * 30;
  return { paper, total: paper + 20 };
}

/** 選んだ枚数を、例の `int count = 4;` に当てはめたコード */
export function withCount(code: string, count: number) {
  return code.replace(/int count = \d+;/, `int count = ${count};`);
}

/** 行は番号ではなく中身で探すので、Main を書く形でも短い形でも同じ手順でたどれる */
export function traceProgram(source: string, count: number): TraceStep[] {
  const lines = withCount(source, count).replace(/\r\n?/g, '\n').split('\n');
  const find = (text: string) => lines.findIndex((line) => line.includes(text)) + 1;
  const lineOf = (text: string) => {
    const line = find(text);
    if (!line) throw new Error(`たどる行が見つかりません: ${text}`);
    return line;
  };
  const main = find('static void Main(');
  const at = {
    start: main || lineOf('int count ='),
    count: lineOf('int count ='),
    call: lineOf('int total = Fee(count);'),
    fee: lineOf('int Fee(int sheets)'),
    paper: lineOf('int paper ='),
    back: lineOf('return paper'),
    print: lineOf('Console.WriteLine('),
  };
  const { paper, total } = fee(count);
  const caller = main ? 'Main' : '直接書いた文';
  const callerVars = (state: FrameState, c: number | null, t: number | null): Frame =>
    ({ state, vars: [['count', c], ['total', t]] });
  const feeVars = (state: FrameState, s: number | null, p: number | null): Frame =>
    ({ state, vars: [['sheets', s], ['paper', p]] });

  return [
    {
      line: at.start,
      note: main
        ? `${at.start} 行目の Main から始まります。上に書いてある Fee は、まだ動きません。`
        : `${at.start} 行目の、直接書いた文から始まります。入口になる Main は C# が用意します。`,
      main: callerVars('running', null, null), fee: feeVars('yet', null, null),
    },
    {
      line: at.count,
      note: `変数 count に ${count} を入れます。`,
      main: callerVars('running', count, null), fee: feeVars('yet', null, null),
    },
    {
      line: at.call,
      note: `total に入れる値を知るために、先に Fee を呼びます。count の値 ${count} を渡し、${caller}はこの行で待ちます。`,
      main: callerVars('waiting', count, null), fee: feeVars('yet', null, null),
      move: { to: 'fee', value: count },
    },
    {
      line: at.fee,
      note: `Fee へ移りました。受け取った ${count} は、Fee の変数 sheets に入ります。`,
      main: callerVars('waiting', count, null), fee: feeVars('running', count, null),
    },
    {
      line: at.paper,
      note: `${count} × 30 を計算して、paper に ${paper} を入れます。`,
      main: callerVars('waiting', count, null), fee: feeVars('running', count, paper),
    },
    {
      line: at.back,
      note: `${paper} + 20 を計算し、${total} を呼び出した所へ返します。Fee の仕事はここで終わりです。`,
      main: callerVars('waiting', count, null), fee: feeVars('running', count, paper),
      move: { to: 'main', value: total },
    },
    {
      line: at.call,
      note: `待っていた ${at.call} 行目に戻りました。Fee(count) の所が ${total} になり、total に入ります。`,
      main: callerVars('running', count, total), fee: feeVars('done', null, null),
    },
    {
      line: at.print,
      note: `total の値を使って「${total} 円」と表示します。この後に文はないので、プログラムは終わりです。`,
      main: callerVars('running', count, total), fee: feeVars('done', null, null),
      output: `${total} 円`,
    },
  ];
}

// ---- object に入れて、取り出す ---------------------------------------------------

export interface Stored {
  /** 元の変数の宣言 */
  declare: string;
  name: string;
  /** object に入った後で残る型。値なしなら null */
  type: 'int' | 'long' | 'string' | null;
  value: string;
  /** 入れた後で、元の変数に入れる別の値 */
  changed?: string;
}

export type Take = '(int)' | '(long)' | '(int?)' | 'is int';

export const boxCases = {
  object: {
    title: '整数を object に入れて、取り出す',
    summary: '入れる値と取り出し方を選び、object の変数が何を指し、取り出せるかどうかを 1 段階ずつ確かめます。',
    item: 'object item',
    stored: [
      { declare: 'int ticket = 7;', name: 'int ticket', type: 'int', value: '7', changed: '8' },
      { declare: 'long ticket = 7;', name: 'long ticket', type: 'long', value: '7', changed: '8' },
      { declare: 'string ticket = "7";', name: 'string ticket', type: 'string', value: '"7"', changed: '"8"' },
    ] as Stored[],
    takes: ['is int', '(int)', '(long)'] as Take[],
  },
  nullable: {
    title: 'int? を object? に入れて、取り出す',
    summary: '値ありと値なしを選び、object? の変数に何が入り、どの書き方なら取り出せるかを 1 段階ずつ確かめます。',
    item: 'object? item',
    stored: [
      { declare: 'int? seat = 12;', name: 'int? seat', type: 'int', value: '12' },
      { declare: 'int? seat = null;', name: 'int? seat', type: null, value: '値なし' },
    ] as Stored[],
    takes: ['(int?)', '(int)', 'is int'] as Take[],
  },
} as const;

export type BoxKind = keyof typeof boxCases;

export function takeCode(take: Take) {
  return take === 'is int' ? 'if (item is int number)' : `${take.slice(1, -1)} number = ${take}item;`;
}

/** C# で取り出したときの結果 */
export function takeOut({ type, value }: Stored, take: Take): { ok: boolean; result: string; note: string } {
  if (take === 'is int') {
    return type === 'int'
      ? { ok: true, result: `number は ${value}`, note: `中が int だと確かめられたので、number に ${value} を写して if の中へ進みます。` }
      : { ok: true, result: 'if の中に入らない', note: `${type === null ? '何も入っていない' : `中は ${type} で、int ではない`}ので、if の中に入りません。例外も起きません。` };
  }
  if (type === null) {
    return take === '(int?)'
      ? { ok: true, result: 'number は値なし', note: 'int? は値なしも表せるので、null をそのまま受け取れます。' }
      : { ok: false, result: 'NullReferenceException', note: '取り出す数がないので、int では受け取れません。例外になります。' };
  }
  const wanted = take === '(int?)' ? 'int' : take.slice(1, -1);
  return type === wanted
    ? { ok: true, result: `number は ${value}`, note: `入れたときと同じ ${type} なので、${value} を取り出せます。` }
    : { ok: false, result: 'InvalidCastException', note: `中は ${type} なので、${wanted} としては取り出せません。例外になります。` };
}

export interface BoxStep {
  code: string;
  note: string;
  source: string;
  /** item が指している物。まだなければ undefined、値なしなら null */
  inside?: { boxed: boolean; type: string; value: string } | null;
  copying?: boolean;
  take?: ReturnType<typeof takeOut>;
}

export function boxSteps(stored: Stored, item: string, take: Take): BoxStep[] {
  const variable = stored.name.split(' ').at(-1)!;
  const inside = stored.type === null ? null
    : { boxed: stored.type !== 'string', type: stored.type, value: stored.value };
  const putNote = inside === null ? '入れる数がないので、入れ物は作られません。item は null になります。'
    : inside.boxed ? `C# が入れ物を作り、${stored.value} を写します。item はその入れ物を指します。`
      : '文字列はもともと物なので、入れ物は要りません。item は同じ文字列を指します。';
  const later = stored.changed ?? stored.value;
  return [
    { code: stored.declare, note: `${variable} は${stored.type === null ? '値なしです' : `${stored.value} です`}。item はまだありません。`, source: stored.value },
    { code: `${item} = ${variable};`, note: putNote, source: stored.value, inside, copying: true },
    ...(stored.changed === undefined ? [] : [{
      code: `${variable} = ${stored.changed};`,
      note: `${variable} を ${stored.changed} に変えても、item から見える値は ${stored.value} のままです。`,
      source: stored.changed, inside,
    }]),
    { code: takeCode(take), note: takeOut(stored, take).note, source: later, inside, take: takeOut(stored, take) },
  ];
}
