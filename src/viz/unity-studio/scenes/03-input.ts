import { Pen } from '../draw.ts';
import { scene } from '../lab.ts';

export type Edge = 'press' | 'hold' | 'release' | 'tap' | 'none';
/** length コマのあいだ指が乗る。0 は、1 コマの途中で押して離した場合。 */
export function edgeAt(frame: number, start: number, length: number): Edge {
  if (length === 0) return frame === start ? 'tap' : 'none';
  if (frame === start) return 'press';
  if (frame > start && frame < start + length) return 'hold';
  return frame === start + length ? 'release' : 'none';
}

/** 4 コマ目に 1 回押す。コマごとに、物理更新(FixedUpdate)で鳴ったかどうかを並べる。 */
export function ringsByFrame(frameMs: number, reserve: boolean): boolean[][] {
  let saved = 0;
  let sign = false;
  return Array.from({ length: 8 }, (_, index) => {
    saved += frameMs;
    const steps: boolean[] = [];
    while (saved >= 20) {
      saved -= 20;
      steps.push(sign);
      if (reserve) sign = false;
    }
    const pressed = index === 3;
    sign = reserve ? sign || pressed : pressed;
    return steps;
  });
}
export const ringCount = (frameMs: number, reserve: boolean) =>
  ringsByFrame(frameMs, reserve).flat().filter(Boolean).length;
export const waitFor = (pressedAt: number) => Math.max(0, 300 - pressedAt);
/** 20 ms ごとに 20 cm 進む物理の位置と、その間をつないだ位置。 */
export function shownAt(time: number) {
  const current = Math.floor(time / 20) * 20;
  return { current, previous: current - 20, shown: current - 20 + time % 20 };
}

const edges = scene({
  title: '指の動きを、8 コマの合図に分ける',
  alt: '8 コマを横に並べ、指が乗っているコマと、押した、離したの合図を示した図',
  controls: [
    { type: 'range', name: 'start', label: '指を乗せるコマ', min: 0, max: 6, value: 1 },
    { type: 'range', name: 'length', label: '乗せておくコマ数', min: 0, max: 6, value: 3 },
  ],
  draw({ start, length }) {
    const pen = new Pen(306);
    for (const [name, y] of [['指', 44], ['押した', 86], ['乗っている', 128], ['離した', 170]] as const) {
      pen.text(2, y, name, { at: 'start', size: 12 }).line(64, y + 20, 318, y + 20, { tone: 'line', weight: 1 });
    }
    let held = 0;
    for (let frame = 0; frame < 8; frame++) {
      const x = 64 + frame * 32;
      const edge = edgeAt(frame, start, length);
      const finger = edge === 'press' || edge === 'hold';
      if (finger) held++;
      pen.text(x + 16, 14, frame, { tone: 'muted', size: 13 });
      if (finger) pen.box(x, 32, 32, 24, { tone: 'blue', fill: 'blue', soft: true }, 0);
      if (edge === 'tap') pen.box(x + 10, 32, 12, 24, { tone: 'blue', fill: 'blue', soft: true }, 0);
      if (edge === 'press' || edge === 'tap') pen.path('M-8 -7H8L0 8Z', { tone: 'accent', fill: 'accent' }, `translate(${x + 16} 86)`);
      if (finger) pen.box(x + 8, 120, 16, 16, { tone: 'good', fill: 'good' }, 2);
      if (edge === 'release' || edge === 'tap') pen.path('M-8 7H8L0 -8Z', { tone: 'earth', fill: 'earth' }, `translate(${x + 16} 170)`);
    }
    pen.window(6, 200, 308, '8 コマの Update で true になった数', [
      ['WasPressedThisFrame()', 1], ['IsPressed()', held, held > 1], ['WasReleasedThisFrame()', start + length > 7 ? 0 : 1],
    ]);
    return {
      pen,
      head: `▼ 押した 1 コマ、■ 乗っている ${held} コマ`,
      note: length === 0 ? '1 コマの途中で押して離しました。コマの終わりに指だけを見ると、もう離れています。それでも ▼ と ▲ の合図は出ます。'
        : start + length > 7 ? '離したコマは、この図の右の外です。▼ は、どれだけ長く押しても最初の 1 コマだけです。'
          : '▼ は押した最初のコマ、■ は指が乗っているコマ、▲ は離したコマです。■ でチャイムを鳴らすと、毎コマ鳴ります。',
    };
  },
});

const missed = scene({
  title: '1 回押して、チャイムは何回鳴るか',
  alt: '8 コマそれぞれの物理更新と、押した合図が見えたときに鳴ったチャイム',
  controls: [
    { type: 'range', name: 'frame', label: '1 コマの長さ', min: 10, max: 60, step: 10, value: 10, unit: ' ms' },
    { type: 'pick', name: 'mode', label: '合図の渡し方', options: [['direct', '物理更新で直接見る'], ['reserve', '預かって、使ったら消す']], value: 'direct' },
  ],
  draw({ frame, mode }) {
    const steps = ringsByFrame(frame, mode === 'reserve');
    const rings = steps.flat().filter(Boolean).length;
    const pen = new Pen(296).window(6, 212, 308, 'Console に数を出すと', [['Update が見た数', 1], ['FixedUpdate が鳴らした数', rings, rings !== 1]])
      .text(2, 58, '物理', { at: 'start', size: 13 }).text(2, 76, '更新', { at: 'start', size: 13 })
      .text(2, 160, 'Update', { at: 'start', size: 12 });
    steps.forEach((list, index) => {
      const x = 52 + index * 33;
      const seen = index === 4 && mode === 'direct';
      pen.box(x, 26, 30, 106, { tone: 'line', fill: seen ? 'accent' : 'panel', soft: seen, weight: 1 }, 3)
        .text(x + 15, 13, index + 1, { tone: 'muted', size: 13 });
      list.forEach((rang, i) => {
        const y = 46 + i * 32;
        if (rang) pen.bell(x + 15, y, 'accent'); else pen.dot(x + 15, y, 6, { tone: 'muted' });
      });
      const pressed = index === 3;
      pen.box(x, 144, 30, 32, { tone: pressed ? 'accent' : 'line', fill: pressed ? 'accent' : 'paper', soft: pressed, weight: pressed ? 3 : 1 }, 3);
      if (pressed) pen.text(x + 15, 160, '押', { tone: 'accent', bold: true });
    });
    pen.dot(58, 196, 6, { tone: 'muted' }).text(70, 196, '物理更新', { at: 'start', size: 13 })
      .bell(160, 195, 'accent').text(174, 196, '鳴った物理更新', { at: 'start', size: 13 });
    return {
      pen,
      head: `1 回押して ${rings} 回鳴る`,
      note: mode === 'reserve' ? '預かった合図は、次の物理更新が来るまで待ちます。最初の 1 回が使って消すので、二度目は鳴りません。'
        : rings === 0 ? '5 コマ目には物理更新がありません。合図は誰にも見られないまま消えました。'
          : rings === 1 ? '5 コマ目に物理更新がちょうど 1 回ありました。手元でこの条件に当たると、「動いた」と思いやすい所です。'
            : `5 コマ目に物理更新が ${rings} 回続きました。同じ合図を、それぞれが「今押された」と受け取ります。`,
    };
  },
});

const expire = scene({
  title: '早く押した合図を、いつまで覚えておくか',
  alt: '0 から 400 ミリ秒の時間軸に、押した時刻、覚えておく長さ、受付が空く 300 ミリ秒を示した図',
  controls: [
    { type: 'range', name: 'pressed', label: '押した時刻', min: 0, max: 400, step: 20, value: 120, unit: ' ms' },
    { type: 'range', name: 'keep', label: '覚えておく長さ', min: 0, max: 300, step: 20, value: 100, unit: ' ms' },
  ],
  draw({ pressed, keep }) {
    const wait = waitFor(pressed);
    const rings = wait <= keep;
    const x = (ms: number) => 22 + ms * .68;
    const pen = new Pen(246).window(6, 188, 308, '受付のスクリプトの Inspector', [['Keep Seconds', (keep / 1000).toFixed(2), true]]);
    pen.box(x(0), 14, x(300) - x(0), 36, { tone: 'muted', fill: 'muted', soft: true }, 2).text(x(150), 32, '受付は対応中', { size: 13 });
    pen.box(x(300), 14, x(425) - x(300), 36, { tone: 'good', fill: 'good', soft: true }, 2).text(x(362), 32, '空いた', { size: 13, tone: 'good', bold: true });
    for (let ms = 0; ms <= 400; ms += 100) pen.line(x(ms), 52, x(ms), 58, { tone: 'muted' }).text(x(ms), 68, ms, { size: 13, tone: 'muted' });
    const tone = rings ? 'accent' : 'warn';
    const end = Math.min(x(425), x(pressed + keep));
    pen.box(x(pressed), 92, Math.max(3, end - x(pressed)), 26, { tone, fill: tone, soft: true }, 2);
    if (rings) pen.bell(x(pressed + wait), 105, 'good');
    pen.arrow(x(pressed), 156, x(pressed), 122, { tone: 'blue', weight: 3 })
      .text(Math.min(292, Math.max(28, x(pressed))), 172, '押した', { tone: 'blue', bold: true });
    return {
      pen,
      head: rings ? `${wait} ms 待って鳴る` : `期限切れ（あと ${wait - keep} ms 足りない）`,
      note: !rings ? '受付が空く前に忘れました。押した人には「反応しない」と見えます。'
        : wait > 100 ? '鳴りはしますが、押してからずいぶん遅れました。忘れたころに鳴るなら、覚える時間が長過ぎます。'
          : '受付が空いたときに、まだ合図を覚えていました。',
    };
  },
});

const hold = scene({
  title: '短押しと長押しを、どこで分けるか',
  alt: '指を乗せている時間の棒と、長押しになる境目を示した図',
  controls: [
    { type: 'range', name: 'held', label: '乗せていた時間', min: 100, max: 900, step: 100, value: 300, unit: ' ms' },
    { type: 'range', name: 'limit', label: '長押しの境目', min: 200, max: 800, step: 100, value: 500, unit: ' ms' },
  ],
  draw({ held, limit }) {
    const long = held >= limit;
    const x = (ms: number) => 24 + ms * .3;
    const pen = new Pen(244).window(6, 160, 308, 'Input Action に任せるときの欄', [['Interactions', 'Hold'], ['Hold Time', (limit / 1000).toFixed(1), true]]);
    for (let ms = 0; ms < 900; ms += 100) {
      const tone = ms + 100 > limit ? 'accent' : 'blue';
      pen.box(x(ms) + 1, 52, 28, 34, ms < held ? { tone, fill: tone, soft: true } : { tone: 'line', weight: 1 }, 2);
    }
    pen.line(x(limit), 30, x(limit), 100, { tone: 'earth', weight: 3, dash: true })
      .text(x(limit), 16, `境目 ${limit}`, { tone: 'earth', bold: true });
    if (long) pen.bell(x(limit), 120, 'accent').text(x(limit), 142, 'ここで 1 度', { tone: 'accent', bold: true });
    else pen.arrow(x(held), 124, x(held), 92, { tone: 'blue', weight: 3 }).text(Math.max(54, x(held)), 140, '離して決まる', { tone: 'blue', bold: true });
    return {
      pen,
      head: long ? `長押し（${limit} ms の時点で決まる）` : `短押し（${held} ms で離したとき決まる）`,
      note: long ? '境目のあとも押し続けられます。もう合図を出したことを覚えておかないと、その先も毎コマ長押しになります。'
        : '指を離すまで、短押しか長押しかは分かりません。押した瞬間に短押しと決めると、長押しの前に必ず短押しが出ます。',
    };
  },
});

const interp = scene({
  title: '物理の位置と、画面に描く位置',
  alt: '20 ミリ秒ごとに進む物理の台車と、その間をつないで描いた台車の位置',
  controls: [
    { type: 'range', name: 'time', label: '画面を描く時刻', min: 20, max: 95, step: 5, value: 30, unit: ' ms' },
    { type: 'pick', name: 'mode', label: '間をつなぐ', options: [['off', 'しない'], ['on', 'する']], value: 'off' },
  ],
  draw({ time, mode }) {
    const { current, previous, shown } = shownAt(time);
    const x = (cm: number) => 30 + cm * 3.2;
    const cart = mode === 'on' ? shown : current;
    const pen = new Pen(254).window(6, 194, 308, '台車の Rigidbody', [['Interpolate', mode === 'on' ? 'Interpolate' : 'None', true]])
      .text(4, 12, '物理の計算', { at: 'start', size: 13, tone: 'muted' })
      .line(x(0), 58, x(86), 58, { tone: 'line', weight: 3 }).line(x(0), 158, x(86), 158, { tone: 'line', weight: 3 });
    for (let cm = 0; cm <= 80; cm += 20) {
      const known = cm === current || cm === previous;
      pen.dot(x(cm), 58, known ? 9 : 4, { tone: known ? 'blue' : 'line', fill: known ? 'blue' : 'line', soft: cm === previous })
        .text(x(cm), 36, cm, { size: 13, tone: known ? 'blue' : 'muted', bold: known });
    }
    pen.text(4, 96, '画面', { at: 'start', size: 13, tone: 'muted' }).line(x(cart), 70, x(cart), 122, { tone: 'accent', dash: true, weight: 1.5 });
    pen.box(x(cart) - 18, 126, 36, 22, { tone: 'accent', fill: 'accent', soft: true })
      .dot(x(cart) - 10, 152, 5, { fill: 'ink' }).dot(x(cart) + 10, 152, 5, { fill: 'ink' })
      .text(x(cart), 178, `${cart} cm`, { tone: 'accent', bold: true });
    return {
      pen,
      head: `${time} ms の画面では ${cart} cm`,
      note: mode === 'on' ? `一つ前の ${previous} cm から今の ${current} cm へ、過ぎた時間の分だけ進めました。滑らかな代わりに、物理の今より少し後ろを描きます。`
        : `物理は ${current} cm のまま、次の更新を待っています。5 ms ずつ進めると、止まっては跳ぶ様子が見えます。`,
    };
  },
});

/** 20 ms ごとに指を見る自作の方法で、start から length ms の指に気付けるか。 */
export const samplesFinger = (start: number, length: number) => Math.ceil(start / 20) * 20 < start + length;

const tap = scene({
  title: 'コマとコマの間の、短いタップ',
  alt: '20 ミリ秒ごとのコマの境目と、指が触れていた区間、二つの調べ方の結果',
  controls: [
    { type: 'range', name: 'start', label: '触れた時刻', min: 0, max: 60, step: 5, value: 25, unit: ' ms' },
    { type: 'range', name: 'length', label: '触れていた長さ', min: 5, max: 40, step: 5, value: 10, unit: ' ms' },
  ],
  draw({ start, length }) {
    const own = samplesFinger(start, length);
    const x = (ms: number) => 70 + ms * 2.3;
    const next = Math.ceil(start / 20) * 20;
    const pen = new Pen(196);
    for (let ms = 0; ms <= 100; ms += 20) pen.line(x(ms), 18, x(ms), 160, { tone: 'line', dash: true }).text(x(ms), 178, ms, { size: 13, tone: 'muted' });
    pen.text(4, 38, '指', { at: 'start', size: 13 }).box(x(start), 24, length * 2.3, 28, { tone: 'blue', fill: 'blue', soft: true }, 2);
    pen.text(4, 88, '自作', { at: 'start', size: 13 }).text(4, 136, 'Unity', { at: 'start', size: 13 });
    for (let ms = 0; ms <= 100; ms += 20) pen.dot(x(ms), 88, 5, { tone: 'muted', fill: ms >= start && ms < start + length ? 'accent' : 'paper' });
    if (own) pen.path('M-8 -7H8L0 8Z', { tone: 'accent', fill: 'accent' }, `translate(${x(next)} 106)`);
    pen.path('M-8 -7H8L0 8Z', { tone: 'good', fill: 'good' }, `translate(${x(next)} 136)`);
    return {
      pen,
      head: own ? 'どちらも「押した」に気付く' : '自作だけが見落とす',
      note: own ? '丸の時刻に指が乗っていたので、自作でも気付けました。触れた時刻を少しずらすとどうなるでしょう。'
        : '自作は丸の時刻しか見ません。指は、二つの丸の間に来て帰りました。用意された合図は、間に起きたことも次のコマに伝えます。',
    };
  },
});

type Press = 'before' | 'during' | 'after';
export const jumpsOnResume = (press: Press, discard: boolean) => press === 'during' && !discard;

const pause = scene({
  title: '止めている間に押した合図は、どこへ行くか',
  alt: '動いている、停止中、再開後の三つの区間と、台車が動いた所',
  controls: [
    { type: 'pick', name: 'press', label: '押した時', options: [['before', '止める前'], ['during', '停止中'], ['after', '再開した後']], value: 'during' },
    { type: 'pick', name: 'resume', label: '再開するとき', options: [['keep', '何もしない'], ['drop', '合図を捨てる']], value: 'keep' },
  ],
  draw({ press, resume }) {
    const surprise = jumpsOnResume(press, resume === 'drop');
    const at = { before: 60, during: 160, after: 256 }[press];
    const moves = press === 'during' ? (surprise ? 216 : undefined) : at;
    const pen = new Pen(270).window(6, 188, 308, 'Console に出すと', [
      ['停止中の Time.timeScale', 0], ['再開した直後の request', surprise ? 'True' : 'False', surprise],
    ]);
    for (const [x, w, name, tone] of [[8, 98, '動いている', 'good'], [108, 104, '停止中', 'muted'], [214, 98, '動いている', 'good']] as const) pen.box(x, 14, w, 34, { tone, fill: tone, soft: true }, 2).text(x + w / 2, 31, name, { size: 13, bold: true });
    pen.arrow(at, 92, at, 56, { tone: 'blue', weight: 4 }).text(at + 12, 82, '押した', { at: 'start', tone: 'blue', bold: true });
    pen.line(8, 156, 312, 156, { tone: 'line', weight: 3 });
    if (surprise) pen.line(at, 104, 216, 104, { tone: 'warn', weight: 4, dash: true }).text(188, 120, '預かったまま', { tone: 'warn', size: 13, bold: true });
    if (moves !== undefined) {
      const tone = surprise ? 'warn' : 'accent';
      pen.box(moves, 134, 30, 16, { tone, fill: tone, soft: true }, 3).dot(moves + 7, 153, 3.5, { fill: 'ink' }).dot(moves + 23, 153, 3.5, { fill: 'ink' }).arrow(moves + 36, 142, moves + 58, 142, { tone, weight: 3 });
    }
    pen.text(160, 174, moves === undefined ? '台車は動かない' : surprise ? '再開したとたんに動く' : '押した所で動く', { bold: true, tone: surprise ? 'warn' : 'ink' });
    return {
      pen,
      head: surprise ? '押した覚えのないころに、台車が動く' : moves === undefined ? '停止中に押した分は使われない' : 'ふつうに 1 回動く',
      note: press !== 'during' ? '停止中ではないので、合図はすぐ使われます。捨てる処理があっても困りません。'
        : surprise ? '物理更新が止まっている間も、Update は合図を預かります。再開して最初の物理更新が、それを使いました。' : '再開するときに預かった合図を捨てました。止めている間の押し間違いが、あとで効くことはありません。',
    };
  },
});

/** 20 回押したとき、FixedUpdate で数えた回数の見込み(平均)。 */
export const expectedCount = (fps: number, reserve: boolean) => reserve ? 20 : 20 * (1000 / fps) / 20;

const counters = scene({
  title: '20 回押したら、二つの数はどうなりそうか',
  alt: 'Update と FixedUpdate で数えた回数の見込みを比べる棒グラフ',
  controls: [
    { type: 'pick', name: 'fps', label: '目標のコマ数（毎秒）', options: [['100', '100'], ['50', '50'], ['20', '20']], value: '100' },
    { type: 'pick', name: 'way', label: '書き方', options: [['direct', '直接見る'], ['reserve', '預かる']], value: 'direct' },
  ],
  draw({ fps, way }) {
    const fixed = expectedCount(+fps, way === 'reserve');
    const x = (count: number) => 14 + count * 5.4;
    const pen = new Pen(176);
    for (const [y, name, count, tone] of [[38, 'Update', 20, 'blue'], [108, 'FixedUpdate', fixed, fixed === 20 ? 'good' : 'warn']] as const) {
      pen.text(14, y - 14, name, { at: 'start', bold: true, tone }).box(x(0), y, count * 5.4, 34, { tone, fill: tone, soft: true }, 2).text(x(count) - 8, y + 17, count, { at: 'end', bold: true, size: 18 });
    }
    pen.line(x(20), 14, x(20), 152, { tone: 'earth', dash: true, weight: 2.5 }).text(x(20) + 6, 162, '押した 20 回', { tone: 'earth', size: 13, bold: true });
    return {
      pen,
      head: `1 コマ約 ${1000 / +fps} ms、FixedUpdate は ${fixed} 回の見込み`,
      note: way === 'reserve' ? 'どの速さでも、押した数とそろうはずです。そろわなければ、捨てる場所を見直します。'
        : fixed === 20 ? '平均では合います。ただし実際のコマの長さは揺れるので、0 回と 2 回が混ざることもあります。' : '平均した見込みです。実際の回数は毎回違いますが、20 とは食い違うはずです。',
    };
  },
});

/** 長押しが決まるコマの時刻。1 コマの長さの倍数のうち、500 に届く最初の時刻。 */
export const crossesAt = (frameMs: number) => Math.ceil(500 / frameMs) * frameMs;

const crossing = scene({
  title: 'ちょうど 500 のコマは、いつもあるか',
  alt: 'コマごとに増える時間の目盛りと、500 ミリ秒の境目',
  controls: [{ type: 'range', name: 'frame', label: '1 コマの長さ', min: 60, max: 200, step: 10, value: 120, unit: ' ms' }],
  draw({ frame }) {
    const hit = crossesAt(frame);
    const exact = hit === 500;
    const x = (ms: number) => 18 + ms * .42;
    const pen = new Pen(160).line(x(0), 76, x(700), 76, { tone: 'line', weight: 4 });
    for (let ms = frame; ms <= 700; ms += frame) {
      const first = ms === hit;
      pen.dot(x(ms), 76, first ? 10 : 6, { tone: first ? 'accent' : 'blue', fill: first ? 'accent' : 'blue', soft: !first });
    }
    pen.line(x(500), 34, x(500), 112, { tone: 'earth', weight: 3, dash: true }).text(x(500), 18, '境目 500', { tone: 'earth', bold: true });
    pen.arrow(x(hit), 128, x(hit), 92, { tone: 'accent', weight: 3 }).text(x(hit), 144, `${hit} ms`, { tone: 'accent', bold: true });
    return {
      pen,
      head: exact ? '== 500 でも長押しになる' : '== 500 では、長押しにならない',
      note: exact ? 'この長さなら、ちょうど 500 のコマがあります。ほかの長さでも同じだと思い込まないようにします。'
        : `丸は 500 を飛び越えます。「500 に届いた」かつ「まだ出していない」なら、${hit} ms のコマで一度だけ出せます。`,
    };
  },
});

const cover = scene({
  title: '見えない絵が、指を受け止めていないか',
  alt: '指、手前の絵、ボタンを横から見た図',
  controls: [
    { type: 'pick', name: 'image', label: '手前の透明な絵', options: [['yes', 'ある'], ['no', 'ない']], value: 'yes' },
    { type: 'pick', name: 'ray', label: 'その絵の Raycast Target', options: [['on', 'オン'], ['off', 'オフ']], value: 'on' },
  ],
  draw({ image, ray }) {
    const blocked = image === 'yes' && ray === 'on';
    const pen = new Pen(254).window(6, 170, 308, '手前の絵の Image', image === 'yes'
      ? [['Color の A（濃さ）', 0], ['Raycast Target', ray === 'on' ? '✓' : '□', ray === 'on']] : [['（絵はない）', '']]).text(36, 24, '指', { bold: true }).dot(36, 84, 17, { tone: 'blue', fill: 'blue', soft: true });
    pen.box(256, 46, 22, 76, { tone: blocked ? 'muted' : 'good', fill: blocked ? 'muted' : 'good', soft: true, weight: 3 }, 4).text(267, 24, 'ボタン', { bold: true });
    if (image === 'yes') pen.box(150, 36, 14, 96, { tone: blocked ? 'warn' : 'muted', fill: 'paper', dash: true, weight: 2.5 }, 2).text(157, 18, '透明な絵', { bold: true, tone: blocked ? 'warn' : 'muted' });
    pen.arrow(58, 84, blocked ? 144 : 250, 84, { tone: blocked ? 'warn' : 'good', weight: 5 });
    pen.text(160, 154, blocked ? 'ボタンには届かない' : 'ボタンに届く', { bold: true, tone: blocked ? 'warn' : 'good' });
    return {
      pen,
      head: blocked ? '画面では見えていても、押せない' : '押した合図がボタンに届く',
      note: blocked ? '透明でも、指を受け止める設定なら手前の絵が受け取ります。FixedUpdate をいくら直しても変わりません。'
        : image === 'yes' ? '絵は手前にあっても、指を素通しします。飾りの絵は、オフにしておくと安全です。' : '手前に何もありません。これで押せないなら、ボタン自身の設定を見ます。',
    };
  },
});

type Job = 'chime' | 'light' | 'meter';
type Sign = 'press' | 'hold' | 'release';
/** 2 コマ目から 4 コマ押したとき、仕事が動くコマ。 */
export const workFrames = (sign: Sign) => ({ press: [1], hold: [1, 2, 3, 4], release: [5] })[sign];
export const fits = (job: Job, sign: Sign) => ({ chime: 'press', light: 'hold', meter: 'release' })[job] === sign;

const choose = scene({
  title: '仕事に合わない合図をつなぐと',
  alt: '8 コマのうち指が乗っているコマと、選んだ合図で仕事が動くコマ',
  controls: [
    { type: 'pick', name: 'job', label: '仕事', options: [['chime', '1 回鳴らす'], ['light', '照らし続ける'], ['meter', '押した長さを出す']], value: 'chime' },
    { type: 'pick', name: 'sign', label: 'つなぐ合図', options: [['press', '▼ 押した'], ['hold', '■ 乗っている'], ['release', '▲ 離した']], value: 'hold' },
  ],
  draw({ job, sign }) {
    const ok = fits(job, sign);
    const frames = workFrames(sign);
    const pen = new Pen(176).text(4, 42, '指', { at: 'start', size: 13 }).text(4, 108, '仕事', { at: 'start', size: 13 });
    for (let frame = 0; frame < 8; frame++) {
      const x = 46 + frame * 34;
      const on = frames.includes(frame);
      const tone = ok ? 'good' : 'warn';
      pen.text(x + 15, 12, frame, { size: 13, tone: 'muted' });
      pen.box(x, 26, 30, 32, { tone: frame > 0 && frame < 5 ? 'blue' : 'line', fill: frame > 0 && frame < 5 ? 'blue' : 'paper', soft: true, weight: 1.5 }, 2);
      pen.box(x, 78, 30, 60, { tone: on ? tone : 'line', fill: on ? tone : 'paper', soft: true, weight: on ? 3 : 1 }, 3);
      if (!on) continue;
      if (job === 'chime') pen.bell(x + 15, 106, tone);
      if (job === 'light') pen.dot(x + 15, 108, 8, { tone, fill: tone }).line(x + 15, 92, x + 15, 86, { tone }).line(x + 15, 124, x + 15, 130, { tone });
      if (job === 'meter') pen.text(x + 15, 108, frame - 1, { tone, bold: true, size: 18 });
    }
    pen.text(160, 160, ok ? '○ 仕事と合っている' : '× 仕事と合っていない', { bold: true, tone: ok ? 'good' : 'warn' });
    return {
      pen,
      head: job === 'chime' ? `チャイムが ${frames.length} 回鳴る` : job === 'light' ? `${frames.length} コマだけ光る` : `出た長さ: ${frames.map((frame) => frame - 1).join('、')} コマ`,
      note: ok ? '合図の出るコマと、仕事をしたいコマがそろいました。'
        : job === 'chime' ? (sign === 'hold' ? '指が乗っている間、毎コマ鳴らし直します。「鳴り過ぎる」なら、この組み合わせを疑います。' : '鳴るのは 1 回ですが、離すまで鳴りません。押した人には「遅れて鳴る」と感じられます。')
          : job === 'light' ? '光るのは 1 コマだけです。短過ぎて、目には「光らない」と見えることがあります。' : sign === 'press' ? '押した瞬間には、まだ長さが 0 です。いつ試しても 0 が出ます。' : '途中の長さを毎コマ出しています。最後の一つだけが欲しいなら、離した合図を待ちます。',
    };
  },
});

export const scenes = { edges, missed, expire, hold, interp, tap, pause, counters, crossing, cover, choose };
