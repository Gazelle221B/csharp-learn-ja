import { Pen } from '../draw.ts';
import { scene } from '../lab.ts';

/** 矢印 1 本ごとに、元の状態、合図、行き先、線の両端、文字の場所。 */
const arrows: {
  from: string; sign: string; to: string;
  line: [x1: number, y1: number, x2: number, y2: number]; label: [x: number, y: number];
}[] = [
  { from: '待機', sign: '歩く', to: '移動', line: [118, 62, 58, 150], label: [66, 102] },
  { from: '待機', sign: '呼ぶ', to: '手を振る', line: [210, 62, 256, 150], label: [262, 102] },
  { from: '移動', sign: '止まる', to: '待機', line: [92, 150, 148, 64], label: [152, 116] },
];
export const nextState = (now: string, sign: string) =>
  arrows.find((arrow) => arrow.from === now && arrow.sign === sign)?.to;

/** 1 周 1000 ms の動きから抜ける時刻。exit は周の中の位置、null なら待たない。 */
export function leaveAt(signAt: number, exit: number | null) {
  if (exit === null) return signAt;
  const door = Math.round(exit * 1000);
  // Exit Time above 1 is evaluated once. A late signal misses that exit.
  if (exit > 1 && signAt > door) return Infinity;
  return door + Math.max(0, Math.ceil((signAt - door) / 1000)) * 1000;
}
/** 1 周の中での右腕の角度。上げて、止めて、800 ms までに下ろす。 */
export function armAt(ms: number) {
  const phase = ms % 1000 / 1000;
  if (phase < .3) return phase / .3 * 150;
  return phase < .5 ? 150 : Math.max(0, (.8 - phase) / .3 * 150);
}
/** 手を振り始めた時刻。1 回は 800 ms。 */
export function waves(presses: number[], reset: boolean) {
  const starts: number[] = [];
  let trigger = false;
  let endsAt = -1;
  for (let ms = 0; ms <= 2000; ms += 100) {
    if (presses.includes(ms)) trigger = true;
    if (ms === endsAt) {
      endsAt = -1;
      if (reset) trigger = false;
    }
    if (endsAt < 0 && trigger) {
      starts.push(ms);
      endsAt = ms + 800;
      trigger = false;
    }
  }
  return starts;
}
export const reactAt = (signAt: number, length: number, interrupt: boolean) =>
  interrupt ? signAt : Math.max(signAt, length);
/** Interruption Source の名前から、途中で調べる矢印の順を作る。 */
export function checkOrder(source: string, any: string[], current: string[], next: string[]) {
  if (source === 'None') return [];
  const groups = source.split(' then ').map((name) => name.startsWith('Current') ? current : next);
  return [any, ...groups].flat();
}

const graph = scene({
  title: '合図を一つ渡して、矢印をたどる',
  alt: '待機、移動、手を振るの三つの状態と、間をつなぐ三本の矢印',
  controls: [
    { type: 'pick', name: 'now', label: '今の状態', options: [['待機', '待機'], ['移動', '移動'], ['手を振る', '手を振る']], value: '移動' },
    { type: 'pick', name: 'sign', label: '届いた合図', options: [['歩く', '歩く'], ['呼ぶ', '呼ぶ'], ['止まる', '止まる']], value: '呼ぶ' },
  ],
  draw({ now, sign }) {
    const next = nextState(now, sign);
    const out = arrows.filter((arrow) => arrow.from === now);
    const pen = new Pen(298).window(6, 214, 308, `「${now}」の Transitions`, out.length
      ? out.map((arrow): [string, string, boolean] => [`${arrow.from} → ${arrow.to}`, arrow.sign, arrow.sign === sign]) : [['（何もない）', '']]);
    for (const { from, sign: when, line, label } of arrows) {
      const on = from === now && when === sign;
      pen.arrow(...line, { tone: on ? 'accent' : 'muted', weight: on ? 5 : 2 })
        .text(...label, when, { tone: on ? 'accent' : 'ink', bold: on });
    }
    for (const [name, x, y] of [['待機', 160, 36], ['移動', 62, 178], ['手を振る', 258, 178]] as const) {
      const mark = name === now ? '今' : name === next ? '次' : '';
      const tone = name === now ? 'blue' : mark ? 'accent' : 'line';
      pen.box(x - 52, y - 25, 104, 50, { tone, fill: mark ? tone : 'panel', soft: !!mark, weight: mark ? 4 : 2 }, 10)
        .text(x, mark ? y - 9 : y, name, { bold: true });
      if (mark) pen.text(x, y + 12, mark, { tone, bold: true });
    }
    return {
      pen,
      head: next ? `${now} → ${next}` : `「${now}」のまま（出る矢印がない）`,
      note: next ? `「${now}」から「${sign}」で出る矢印が 1 本あります。`
        : now === '手を振る' ? 'どの合図を選んでも動けません。「手を振る」から出る矢印を、まだ 1 本も引いていないからです。'
          : `「${sign}」の合図は届いています。「${now}」から出る矢印の中に、それを待つ物がありません。`,
    };
  },
});

const exit = scene({
  title: '手を振っている途中で、歩き出してよいか',
  alt: '手を振る動きを三周分並べ、合図の時刻と抜ける時刻、そのときのロボットの腕を示した図',
  controls: [
    { type: 'range', name: 'sign', label: '「歩く」の合図', min: 0, max: 1900, step: 100, value: 900, unit: ' ms' },
    { type: 'pick', name: 'exit', label: 'Has Exit Time', options: [['off', 'オフ'], ['0.5', 'オン 0.5'], ['0.8', 'オン 0.8']], value: '0.8' },
  ],
  draw({ sign, exit: choice }) {
    const ratio = choice === 'off' ? null : +choice;
    const leave = leaveAt(sign, ratio);
    const x = (ms: number) => 16 + ms * .096;
    const pen = new Pen(368).window(6, 284, 308, 'この矢印の Inspector', [
      ['Has Exit Time', ratio === null ? '□' : '✓', ratio !== null], ['Exit Time', ratio === null ? '使わない' : ratio],
    ]);
    for (let lap = 0; lap < 3; lap++) {
      pen.box(x(lap * 1000), 40, 96, 40, { tone: 'muted', fill: 'panel', weight: 1.5 }, 2)
        .points([0, 300, 500, 800, 1000].map((ms) => [x(lap * 1000 + ms), 76 - armAt(ms % 1000) * .2]), { tone: 'muted' });
      if (ratio !== null) pen.line(x((lap + ratio) * 1000), 32, x((lap + ratio) * 1000), 88, { tone: 'earth', weight: 3, dash: true });
    }
    pen.text(x(0), 24, '腕の高さ', { at: 'start', size: 13, tone: 'muted' });
    if (ratio !== null) pen.text(x((1 + ratio) * 1000), 18, '出口', { tone: 'earth', bold: true });
    pen.arrow(x(sign), 126, x(sign), 84, { tone: 'blue', weight: 3 })
      .text(Math.max(30, x(sign)), 142, '合図', { tone: 'blue', bold: true });
    if (leave > sign) pen.box(x(sign), 92, x(leave) - x(sign), 12, { tone: 'warn', fill: 'warn', soft: true }, 1);
    pen.line(x(leave), 70, x(leave), 158, { tone: 'accent', dash: true })
      .dot(x(leave), 60, 9, { tone: 'accent', fill: 'accent' })
      .text(Math.min(290, Math.max(34, x(leave))), 172, '抜ける', { tone: 'accent', bold: true });
    const arm = armAt(leave);
    pen.robot(160, 276, arm).text(196, 238, arm > 0 ? '腕が上がったまま' : '腕を下ろしている', { at: 'start', tone: arm > 0 ? 'warn' : 'good', bold: true, size: 13 });
    return {
      pen,
      head: `${sign} ms に合図、${leave} ms に抜ける（待ち ${leave - sign} ms）`,
      note: ratio === null ? arm > 0 ? '合図だけで抜けるので、反応は速くなります。ただし、腕を上げた姿のまま歩き出します。' : '合図だけで抜けます。この時刻なら、たまたま腕を下ろしています。'
        : leave % 1000 < sign % 1000 ? 'この周の出口を過ぎていたので、次の周の出口まで待ちました。押した人には反応が遅く見えます。'
          : ratio === .5 ? 'この周の出口に間に合いました。でも 0.5 では、まだ腕が上がっています。出口は動きを見て決めます。' : 'この周の出口に間に合い、腕を下ろしてから歩き出します。待ち時間は、合図の時刻で変わります。',
    };
  },
});

const trigger = scene({
  title: 'もう一度押した合図は、どこに残るか',
  alt: '2 秒間の時間軸に、押した時刻と手を振った区間、合図が残っている区間を示した図',
  controls: [
    { type: 'range', name: 'again', label: '2 回目に押す時刻', min: 100, max: 1200, step: 100, value: 300, unit: ' ms' },
    { type: 'pick', name: 'reset', label: '待機へ戻るとき', options: [['no', '何もしない'], ['yes', '合図を消す']], value: 'no' },
  ],
  draw({ again, reset }) {
    const starts = waves([0, again], reset === 'yes');
    const x = (ms: number) => 22 + ms * .14;
    const pen = new Pen(258).window(6, 198, 308, 'Parameters（700 ms の時点）', [['Call', again <= 700 ? '●' : '○', again <= 700]]).text(4, 12, '押した', { at: 'start', size: 13, tone: 'muted' });
    for (const ms of [0, again]) pen.path('M-7 -8H7L0 8Z', { tone: 'blue', fill: 'blue' }, `translate(${x(ms).toFixed(1)} 34)`);
    pen.text(4, 62, '残っている合図', { at: 'start', size: 13, tone: 'muted' }).line(x(0), 88, x(2000), 88, { tone: 'line' });
    if (again < 800) pen.box(x(again), 76, x(800) - x(again), 22, { tone: 'earth', fill: 'earth', soft: true }, 2);
    pen.text(4, 116, 'ロボット', { at: 'start', size: 13, tone: 'muted' }).line(x(0), 150, x(2000), 150, { tone: 'line' });
    for (const [i, ms] of starts.entries()) {
      pen.box(x(ms), 132, 112, 34, { tone: 'accent', fill: 'accent', soft: true }, 3)
        .text(x(ms) + 56, 149, `手を振る ${i + 1}`, { bold: true, size: 13 });
    }
    for (let ms = 0; ms <= 2000; ms += 500) pen.text(x(ms), 184, ms, { size: 13, tone: 'muted' });
    return {
      pen,
      head: `${starts.length} 回手を振る（${starts.join('、')} ms から）`,
      note: again >= 800 ? '1 回目が終わってから押したので、ふつうの 2 回目です。合図を消す設定でも動きます。'
        : reset === 'yes' ? '振っている間の合図は捨てました。連打しても 1 回で終わります。続けて振ってほしい場面には向きません。'
          : '振っている間は合図を使う矢印がなく、合図が残りました。待機に戻ったとたん、それが使われます。',
    };
  },
});

const blend = scene({
  title: '姿を混ぜている途中で「止まる」と言われたら',
  alt: '待機から手を振る姿へ混ぜて移る時間と、途中の合図に反応する時刻',
  controls: [
    { type: 'range', name: 'length', label: '混ぜる長さ', min: 0, max: 600, step: 50, value: 400, unit: ' ms' },
    { type: 'range', name: 'sign', label: '「止まる」の合図', min: 0, max: 600, step: 50, value: 100, unit: ' ms' },
    { type: 'pick', name: 'source', label: 'Interruption Source', options: [['none', 'None'], ['next', 'Next State']], value: 'none' },
  ],
  draw({ length, sign, source }) {
    const react = reactAt(sign, length, source === 'next');
    const x = (ms: number) => 24 + ms * .45;
    const end = x(length);
    const pen = new Pen(276).window(6, 192, 308, 'この矢印の Inspector', [
      ['Transition Duration (s)', (length / 1000).toFixed(2)], ['Interruption Source', source === 'next' ? 'Next State' : 'None', source === 'next'],
    ]).points([[x(0), 30], [x(0), 94], [end, 94], [x(0), 30]], { tone: 'blue', fill: 'blue', soft: true })
      .points([[x(0), 94], [end, 30], [x(620), 30], [x(620), 94], [x(0), 94]], { tone: 'good', fill: 'good', soft: true })
      .text(44, 14, '待機の姿', { tone: 'blue', bold: true, size: 13 }).text(262, 14, '手を振る姿', { tone: 'good', bold: true, size: 13 });
    if (react > sign) pen.box(x(sign), 102, x(react) - x(sign), 14, { tone: 'warn', fill: 'warn', soft: true }, 1);
    pen.arrow(x(sign), 138, x(sign), 98, { tone: 'earth', weight: 3 })
      .text(Math.max(30, x(sign)), 150, '合図', { tone: 'earth', bold: true });
    pen.line(x(react), 24, x(react), 160, { tone: 'accent', weight: 3, dash: true })
      .text(Math.min(284, Math.max(36, x(react))), 174, '動き出す', { tone: 'accent', bold: true });
    return {
      pen,
      head: `合図から ${react - sign} ms 後に動き出す`,
      note: source === 'next' ? '行き先の「手を振る」から出る矢印も、混ぜている途中に調べます。待たずに次へ移れます。'
        : react > sign ? '混ぜ終わるまで「止まる」の矢印を調べません。混ぜる長さを縮めても、待ちは短くなります。'
          : 'もう混ぜ終わっているので、すぐ調べられます。割り込みの設定を変えても、ここでは同じです。',
    };
  },
});

export const passes = (call: boolean, near: boolean, one: boolean) => one ? call && near : call || near;

const both = scene({
  title: '「両方そろったら」と「どちらかなら」',
  alt: '呼ぶと近いの二つの条件と、待機から手を振るへ向かう矢印',
  controls: [
    { type: 'pick', name: 'style', label: '矢印の引き方', options: [['one', '1 本に条件を二つ'], ['two', '条件一つの矢印を 2 本']], value: 'one' },
    { type: 'pick', name: 'signs', label: '届いた合図', options: [['call', '呼ぶ だけ'], ['near', '近い だけ'], ['both', '両方']], value: 'call' },
  ],
  draw({ style, signs }) {
    const call = signs !== 'near';
    const near = signs !== 'call';
    const go = passes(call, near, style === 'one');
    const pen = new Pen(256).window(6, 172, 308, '矢印ごとの Conditions', [['1 本目', style === 'one' ? '呼ぶ、近い' : '呼ぶ'], ['2 本目', style === 'one' ? 'なし' : '近い']]);
    const gate = (x: number, y: number, name: string, open: boolean) => pen.box(x - 30, y - 18, 60, 36, { tone: open ? 'good' : 'warn', fill: 'paper', weight: 3, dash: !open }, 5)
      .text(x, y, `${open ? '○' : '×'} ${name}`, { bold: true, size: 13, tone: open ? 'good' : 'warn' });
    const line = (y: number, on: boolean) => pen.arrow(78, y, 234, y, { tone: on ? 'accent' : 'muted', weight: on ? 5 : 2 });
    if (style === 'one') {
      line(94, go);
      gate(116, 94, '呼ぶ', call);
      gate(186, 94, '近い', near);
    } else {
      line(58, call);
      line(130, near);
      gate(152, 58, '呼ぶ', call);
      gate(152, 130, '近い', near);
    }
    pen.box(6, 34, 70, 120, { tone: 'blue', fill: 'blue', soft: true }, 8).text(41, 94, '待機', { bold: true });
    pen.box(236, 34, 78, 120, { tone: go ? 'accent' : 'line', fill: go ? 'accent' : 'panel', soft: go, weight: go ? 4 : 2 }, 8).text(275, 94, '手を振る', { bold: true });
    return {
      pen,
      head: go ? '手を振る' : '待機のまま',
      note: style === 'one' ? (go ? '二つの門が両方開いたので通れました。' : '一つでも閉じていると通れません。届いた合図だけを見て「合っている」と思いやすい所です。')
        : '門が一つずつの道が 2 本あります。どちらかが開けば通れます。',
    };
  },
});

const laps = scene({
  title: '何周したら、手を下ろすか',
  alt: '手を振る動きを四周並べ、Exit Time の位置で抜ける様子',
  controls: [{ type: 'range', name: 'exit', label: 'Exit Time（条件なし）', min: .2, max: 3.8, step: .2, value: 1.8 }],
  draw({ exit }) {
    const x = (lap: number) => 14 + lap * 73;
    const arm = armAt(exit * 1000);
    const pen = new Pen(292).window(6, 208, 308, 'この矢印の Inspector', [['Has Exit Time', '✓'], ['Exit Time', exit.toFixed(1), true]]);
    for (let lap = 0; lap < 4; lap++) {
      const points = [0, .3, .5, .8, 1].map((part): [number, number] => [x(lap + part), 78 - armAt(part * 1000 % 1000) * .3]);
      pen.box(x(lap), 24, Math.min(1, Math.max(0, exit - lap)) * 73, 60, { tone: 'line', fill: 'accent', soft: true, weight: 0 }, 0)
        .box(x(lap), 24, 73, 60, { tone: 'line', weight: 1.5 }, 1).points(points, { tone: 'muted', weight: 2.5, dash: lap >= exit }).text(x(lap + .5), 98, `${lap + 1} 周目`, { size: 13 });
    }
    pen.line(x(exit), 16, x(exit), 110, { tone: 'earth', weight: 4 });
    pen.robot(160, 200, arm).text(200, 160, arm > 0 ? '腕が上がったまま' : '腕を下ろしている', { at: 'start', size: 13, bold: true, tone: arm > 0 ? 'warn' : 'good' });
    return {
      pen,
      head: `${exit.toFixed(1)} 周で抜ける`,
      note: arm > 0 ? '整数の部分が回数、小数の部分がその周の中の位置です。この位置では、まだ腕が下りていません。' : '整数の部分が回数、小数の部分がその周の中の位置です。腕が下りた所で抜けています。',
    };
  },
});

type Kind = 'trigger' | 'back' | 'left';
export const startsFor = (kind: Kind) => kind === 'left' ? [0, 800, 1600] : [0];

const kinds = scene({
  title: '一度きりの合図と、入れっぱなしの合図',
  alt: '合図の値が変わる線と、手を振った区間',
  controls: [{ type: 'pick', name: 'kind', label: '合図の種類', options: [['trigger', 'Trigger'], ['back', 'Bool（戻した）'], ['left', 'Bool（戻し忘れ）']], value: 'left' }],
  draw({ kind }) {
    const x = (ms: number) => 24 + ms * .118;
    const off = { trigger: 60, back: 400, left: 2400 }[kind];
    const pen = new Pen(186).text(6, 14, '合図の値', { at: 'start', size: 13, tone: 'muted' });
    pen.points([[x(-100), 62], [x(0), 62], [x(0), 32], [x(off), 32], ...(off < 2400 ? [[x(off), 62], [x(2400), 62]] as [number, number][] : [])], { tone: 'blue', weight: 4 });
    pen.text(x(0) + (off < 300 ? 18 : 8), 47, kind === 'trigger' ? '使うと自動で戻る' : kind === 'back' ? '自分で false' : 'true のまま', { at: 'start', size: 13, tone: 'blue', bold: true });
    pen.text(6, 94, 'ロボット', { at: 'start', size: 13, tone: 'muted' }).line(x(0), 132, x(2400), 132, { tone: 'line' });
    startsFor(kind).forEach((ms, i) => pen.box(x(ms), 112, 800 * .118, 40, { tone: i ? 'warn' : 'accent', fill: i ? 'warn' : 'accent', soft: true }, 3).text(x(ms + 400), 132, `手を振る ${i + 1}`, { size: 13, bold: true }));
    for (let ms = 0; ms <= 2400; ms += 800) pen.text(Math.min(300, x(ms)), 172, ms, { size: 13, tone: 'muted' });
    return {
      pen,
      head: kind === 'left' ? '呼んだのは 1 回、振るのは何度も' : '呼んだ 1 回だけ振る',
      note: { trigger: '一度きりの合図に向いています。矢印が使ったときに戻ります。', back: '「歩いている間」のように、続いている様子を伝えるのに向いています。始まりと終わりの両方で値を決めます。', left: '待機に戻るたびに、まだ true の合図が見つかります。止まらない動きを見たら、false に戻す場所を探します。' }[kind],
    };
  },
});

const sources = ['None', 'Current State', 'Next State', 'Current State then Next State', 'Next State then Current State'] as const;
const interrupt = scene({
  title: '途中で届いた合図のうち、どれが選ばれるか',
  alt: '三つの矢印と、設定ごとの調べる順番、選ばれた矢印',
  controls: [
    { type: 'pick', name: 'source', label: 'Interruption Source', options: [[sources[0], 'None'], [sources[1], 'Current'], [sources[2], 'Next'], [sources[3], 'Current → Next'], [sources[4], 'Next → Current']], value: sources[3] },
    { type: 'pick', name: 'signs', label: '届いた合図', options: [['止まる,会釈', '会釈と止まる'], ['会釈', '会釈だけ'], ['非常停止,止まる,会釈', '三つとも']], value: '止まる,会釈' },
  ],
  draw({ source, signs }) {
    const order = checkOrder(source, ['非常停止'], ['会釈'], ['止まる']);
    const arrived = signs.split(',');
    const chosen = order.find((sign) => arrived.includes(sign));
    const pen = new Pen(200);
    [['非常停止', 'Any State から'], ['会釈', '元の状態から'], ['止まる', '行き先の状態から']].forEach(([sign, from], i) => {
      const y = 34 + i * 62;
      const turn = order.indexOf(sign!) + 1;
      const on = sign === chosen;
      pen.dot(26, y, 17, { tone: turn ? 'accent' : 'line', fill: turn ? 'accent' : 'paper', soft: true }).text(26, y, turn || '-', { bold: true, size: 16 });
      pen.box(54, y - 24, 190, 48, { tone: on ? 'accent' : 'line', fill: on ? 'accent' : 'panel', soft: on, weight: on ? 4 : 1.5 }, 6).text(66, y - 8, sign!, { at: 'start', bold: true }).text(66, y + 11, from!, { at: 'start', size: 13, tone: 'muted' });
      pen.text(254, y, arrived.includes(sign!) ? '届いた' : 'なし', { at: 'start', size: 13, bold: arrived.includes(sign!), tone: arrived.includes(sign!) ? 'blue' : 'muted' });
    });
    return {
      pen,
      head: chosen ? `「${chosen}」へ移る` : 'どれも選ばれず、混ぜ終わるまで続ける',
      note: chosen ? '左の丸が調べる順番です。番号の小さい順に見て、最初に合図が届いていた矢印を通ります。' : '番号の付いていない矢印は、混ぜ終わるまで調べません。合図が届いていても、待つことになります。',
    };
  },
});

const observe = scene({
  title: 'Animator ウィンドウの、どこが止まっているか',
  alt: 'Parameters の一覧と状態の箱を描いた、Animator ウィンドウの略図',
  controls: [{ type: 'pick', name: 'case', label: '呼んだときの見え方', options: [['sign', '値が変わらない'], ['arrow', '値だけ変わる'], ['clip', '箱は変わる']], value: 'arrow' }],
  draw({ case: seen }) {
    const call = seen !== 'sign';
    const wave = seen === 'clip';
    const pen = new Pen(206).window(6, 10, 112, 'Parameters', [['Walk', '□'], ['Call', call ? '●' : '○', seen === 'sign']]);
    pen.box(128, 10, 186, 186, { tone: 'muted', fill: 'panel', weight: 1.5 }, 4);
    pen.arrow(220, 82, 220, 122, { tone: seen === 'arrow' ? 'warn' : 'muted', weight: seen === 'arrow' ? 4 : 2, dash: seen === 'arrow' });
    for (const [y, name, on] of [[56, '移動', !wave], [148, '手を振る', wave]] as const) {
      pen.box(162, y - 26, 116, 50, { tone: on ? 'blue' : 'line', fill: on ? 'blue' : 'paper', soft: on, weight: on ? 3 : 1.5 }, 6).text(220, y - 8, name, { bold: true });
      if (on) pen.line(174, y + 12, 266, y + 12, { tone: 'line', weight: 6 }).line(174, y + 12, 230, y + 12, { tone: 'blue', weight: 6 });
    }
    if (seen === 'arrow') pen.text(232, 102, 'この矢印は？', { at: 'start', size: 13, tone: 'warn', bold: true });
    if (wave) pen.text(220, 184, '姿が変わらない', { size: 13, tone: 'warn', bold: true });
    return {
      pen,
      head: { sign: '合図を送る側を調べる', arrow: '「移動」から出る矢印を調べる', clip: '箱に入れた動きを調べる' }[seen],
      note: { sign: 'Call が付きません。名前のつづりと、選んでいるロボットが同じ物かを確かめます。矢印はまだ疑いません。', arrow: 'Call は付いたのに、進み具合の線は「移動」のままです。矢印がないか、残りの条件がそろっていません。', clip: '「手を振る」の線が進んでいます。切り替えはできているので、箱の中の動きが空でないかを見ます。' }[seen],
    };
  },
});

const order = { walk: [['歩く', '移動'], ['呼ぶ', '手を振る']], wave: [['呼ぶ', '手を振る'], ['歩く', '移動']] } as const;
/** 上から順に見て、合図がそろった最初の矢印の行き先。 */
export const firstArrow = (top: keyof typeof order, signs: readonly string[]) => order[top].find(([sign]) => signs.includes(sign))?.[1];

const first = scene({
  title: '二つともそろったら、上の矢印が通る',
  alt: '待機から出る二本の矢印を上から並べ、合図がそろった最初の一本を示した図',
  controls: [
    { type: 'pick', name: 'top', label: '上に置く矢印', options: [['walk', '歩く'], ['wave', '呼ぶ']], value: 'walk' },
    { type: 'pick', name: 'signs', label: '届いた合図', options: [['歩く', '歩く だけ'], ['呼ぶ', '呼ぶ だけ'], ['歩く,呼ぶ', '両方'], ['', 'なし']], value: '歩く,呼ぶ' },
  ],
  draw({ top, signs }) {
    const arrived = signs.split(',');
    const to = firstArrow(top, arrived);
    const pen = new Pen(222).text(8, 14, '「待機」から出る矢印を、上から調べる', { at: 'start', size: 13, tone: 'muted' });
    order[top].forEach(([sign, next], i) => {
      const y = 32 + i * 66;
      const ready = arrived.includes(sign);
      const on = next === to;
      pen.dot(24, y + 26, 15, { tone: on ? 'accent' : 'muted', fill: 'paper' }).text(24, y + 26, i + 1, { bold: true });
      pen.box(50, y, 264, 52, { tone: on ? 'accent' : 'line', fill: on ? 'accent' : 'panel', soft: on, weight: on ? 4 : 1.5 }, 6)
        .text(62, y + 17, `${sign} → ${next}`, { at: 'start', bold: true })
        .text(62, y + 37, !ready ? '合図が来ていない' : on ? 'そろった。ここを通る' : 'そろったが、もう決まった後', { at: 'start', size: 13, tone: ready ? 'ink' : 'muted' });
    });
    pen.arrow(160, 152, 160, 172, { tone: 'accent', weight: 4 }).box(90, 176, 140, 38, { tone: to ? 'accent' : 'blue', fill: to ? 'accent' : 'blue', soft: true, weight: 3 }, 8).text(160, 196, to ?? '待機のまま', { bold: true });
    return {
      pen,
      head: to ? `「${to}」へ移る` : '「待機」のまま',
      note: arrived.length === 2 ? '合図は二つとも届いています。結果を決めたのは並び順です。Unity でも、状態を選ぶと出る Transitions の一覧で並べ替えられます。'
        : to ? '一つしかそろわなければ、どちらを上に置いても行き先は同じです。並び順の不具合は、両方そろったときにだけ現れます。' : 'そろった矢印がないので、最後まで調べても動きません。',
    };
  },
});

export const scenes = { graph, exit, trigger, blend, both, laps, kinds, interrupt, observe, first };
