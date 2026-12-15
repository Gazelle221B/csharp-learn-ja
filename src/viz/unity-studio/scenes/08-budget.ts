import { Pen } from '../draw.ts';
import { scene } from '../lab.ts';

/** 毎秒 rate 個、1 個は life 秒で消え、max 個を越えたら出さない。50 ms ごとの粒の数を返す。 */
export function aliveCounts(rate: number, life: number, max: number, seconds: number) {
  const ends: number[] = [];
  const counts: number[] = [];
  let born = 0;
  for (let now = 0; now < seconds * 1000; now += 50) {
    for (; born * 1000 / rate <= now; born++) {
      const at = born * 1000 / rate;
      while (ends.length && ends[0]! <= at) ends.shift();
      if (ends.length < max) ends.push(at + life * 1000);
    }
    counts.push(ends.filter((end) => end > now).length);
  }
  return counts;
}

export function longest(cpu: number, gpu: number, goal: number) {
  const ms = Math.max(cpu, gpu);
  return { ms, where: cpu > gpu ? 'CPU' : 'GPU', fits: ms <= goal };
}

export const runs = {
  before: [29, 28, 30, 62, 29, 28, 30, 61, 27],
  after: [35, 36, 35, 36, 35, 36, 35, 37, 35],
};
export function summary(frames: number[]) {
  const sorted = [...frames].sort((a, b) => a - b);
  return {
    average: Math.floor(frames.reduce((sum, ms) => sum + ms, 0) / frames.length),
    middle: sorted[Math.floor(sorted.length / 2)]!,
    longest: sorted.at(-1)!,
    over: frames.filter((ms) => ms > 33).length,
  };
}

const particles = scene({
  title: '紙ふぶきは、同時に何枚飛んでいるか',
  alt: '6 秒間の粒の数を示す折れ線と、上限の線',
  controls: [
    { type: 'range', name: 'rate', label: '毎秒出す数', min: 5, max: 40, step: 5, value: 20, unit: ' 枚' },
    { type: 'range', name: 'life', label: '1 枚の寿命', min: 1, max: 5, value: 3, unit: ' 秒' },
    { type: 'range', name: 'max', label: 'Max Particles', min: 20, max: 200, step: 10, value: 100, unit: ' 枚' },
  ],
  draw({ rate, life, max }) {
    const counts = aliveCounts(rate, life, max, 6);
    const steady = Math.max(...counts);
    const x = (index: number) => 40 + index * 2.25;
    const y = (count: number) => 166 - count * .72;
    const pen = new Pen(318).window(6, 212, 308, 'Particle System で見る欄', [
      ['Rate over Time', rate], ['Start Lifetime', life], ['Max Particles', max, rate * life > max],
    ]);
    for (const line of [0, 50, 100, 150, 200]) pen.line(40, y(line), 312, y(line), { tone: 'line', weight: 1 }).text(34, y(line), line, { at: 'end', size: 12, tone: 'muted' });
    pen.points([[x(0), y(0)], ...counts.map((count, i): [number, number] => [x(i), y(count)]), [x(119), y(0)]], { tone: 'accent', fill: 'accent', soft: true, weight: 3 });
    pen.line(40, y(max), 312, y(max), { tone: 'earth', weight: 2.5, dash: true }).text(310, y(max) + (max > 180 ? 12 : -10), '上限', { at: 'end', tone: 'earth', bold: true, size: 13 });
    for (let second = 0; second <= 6; second++) pen.text(x(second * 20), 184, second, { size: 13, tone: 'muted' });
    pen.text(176, 199, '秒', { size: 12, tone: 'muted' });
    const wanted = rate * life;
    return {
      pen,
      head: `いちばん多いとき ${steady} 枚`,
      note: wanted > max ? `${rate} × ${life} = ${wanted} 枚にはならず、上限の ${max} 枚で止まります。新しい紙が出ない間があるので、出方が途切れて見えることがあります。`
        : `${life} 秒たつと、生まれる数と消える数がつり合います。${rate} × ${life} = ${wanted} 枚です。`,
    };
  },
});

const frame = scene({
  title: '1 コマの時間を、CPU と GPU に分ける',
  alt: 'CPU と GPU の仕事の長さを示す二本の棒と、目標の時間',
  controls: [
    { type: 'range', name: 'cpu', label: 'CPU の仕事', min: 2, max: 50, step: 2, value: 14, unit: ' ms' },
    { type: 'range', name: 'gpu', label: 'GPU の仕事', min: 2, max: 50, step: 2, value: 40, unit: ' ms' },
    { type: 'pick', name: 'goal', label: '目標', options: [['33', '毎秒 30 コマ（33 ms）'], ['16', '毎秒 60 コマ（16 ms）']], value: '33' },
  ],
  draw({ cpu, gpu, goal }) {
    const limit = +goal;
    const { ms, where, fits } = longest(cpu, gpu, limit);
    const x = (value: number) => 48 + value * 5.2;
    const pen = new Pen(196);
    for (const [y, name, value, tone] of [[46, 'CPU', cpu, 'blue'], [108, 'GPU', gpu, 'violet']] as const) {
      pen.text(40, y + 18, name, { at: 'end', bold: true, tone }).box(x(0), y, x(value) - x(0), 36, { tone, fill: tone, soft: true, weight: value === ms ? 4 : 1.5 }, 3);
      pen.text(Math.max(x(value) / 2 + 24, 76), y + 18, `${value} ms`, { bold: true });
    }
    pen.line(x(limit), 30, x(limit), 160, { tone: 'earth', weight: 3, dash: true }).text(x(limit), 16, `目標 ${limit} ms`, { tone: 'earth', bold: true });
    if (!fits) pen.box(x(limit), 30, x(ms) - x(limit), 130, { tone: 'warn', fill: 'warn', soft: true, weight: 0 }, 0);
    pen.arrow(x(0), 174, x(ms), 174, { tone: fits ? 'good' : 'warn', weight: 3 });
    return {
      pen,
      head: fits ? `長いほう ${ms} ms、収まる` : `長いほう ${ms} ms、${where} から調べる`,
      note: fits ? '二本とも目標の内側です。ただし、平均が収まっていても、ときどき越えるコマがないかは別に確かめます。'
        : cpu > limit && gpu > limit ? '両方が越えています。長いほうを直しても、もう片方で止まります。'
          : `${where === 'CPU' ? 'GPU' : 'CPU'} の仕事を短くしても、1 コマは ${ms} ms のままです。つまみを動かして確かめてください。`,
    };
  },
});

const compare = scene({
  title: 'どの数字で比べると、結論が変わるか',
  alt: '変更前と変更後の 9 コマ分の時間を並べた棒グラフ',
  controls: [{
    type: 'pick', name: 'by', label: '比べる数字', value: 'average',
    options: [['average', '平均'], ['middle', '真ん中'], ['longest', '最長'], ['over', '33 ms 越えの数']],
  }],
  draw({ by }) {
    const before = summary(runs.before);
    const after = summary(runs.after);
    const pen = new Pen(206);
    const y = (ms: number) => 176 - ms * 2.1;
    const mark = (by === 'over') ? undefined : by;
    for (const [left, name, frames, stats] of [[14, '変更前', runs.before, before], [172, '変更後', runs.after, after]] as const) {
      frames.forEach((ms, i) => {
        const over = ms > 33;
        const tone = over ? 'warn' : 'blue';
        pen.box(left + i * 15, y(ms), 11, y(0) - y(ms), { tone, fill: tone, soft: !(by === 'over' && over), weight: 1.5 }, 1);
      });
      pen.line(left - 4, y(33), left + 134, y(33), { tone: 'earth', weight: 2, dash: true });
      if (mark) pen.line(left - 4, y(stats[mark]), left + 134, y(stats[mark]), { tone: 'accent', weight: 4 });
      const text = mark ? `${stats[mark]} ms` : `${stats.over} / 9`;
      pen.text(left + 65, 24, text, { size: 18, bold: true, tone: 'accent' }).text(left + 65, 192, name, { bold: true });
    }
    const text = mark ? `${before[mark]} → ${after[mark]} ms` : `${before.over} → ${after.over} コマ`;
    return {
      pen,
      head: `${{ average: '平均', middle: '真ん中', longest: '最長', over: '33 ms 越え' }[by]} ${text}`,
      note: by === 'average' ? 'わずかに速くなったように見えます。9 コマすべてが 33 ms の点線を越えたことは、平均に表れません。'
        : by === 'middle' ? '変更前のふだんのコマは 29 ms でした。変更後は、ふだんから点線を越えています。'
          : by === 'longest' ? '大きな引っ掛かりは消えました。良くなった面も確かにあります。'
            : '目標を越えたコマは 2 から 9 へ増えました。平均か最長だけを見ていたら、良くなったと思うところです。',
    };
  },
});

const share = scene({
  title: '会場全体の 300 枚を、何か所で分けるか',
  alt: '1 マスを 10 枚として、30 マスの枠に必要な枚数を並べた図',
  controls: [
    { type: 'range', name: 'places', label: '紙ふぶきを出す場所', min: 1, max: 5, value: 3, unit: ' か所' },
    { type: 'range', name: 'rate', label: '1 か所が毎秒出す数', min: 10, max: 60, step: 10, value: 40, unit: ' 枚' },
    { type: 'range', name: 'life', label: '1 枚の寿命', min: 1, max: 4, value: 4, unit: ' 秒' },
  ],
  draw({ places, rate, life }) {
    const total = places * rate * life;
    const pen = new Pen(206);
    const shown = Math.min(60, total / 10);
    pen.box(8, 12, 152, 168, { tone: 'earth', weight: 3, dash: true }, 4).text(84, 194, '300 枚の枠', { tone: 'earth', bold: true });
    for (let i = 0; i < shown; i++) {
      const column = Math.floor(i / 6);
      const over = i >= 30;
      const tone = over ? 'warn' : 'accent';
      pen.box((over ? 22 : 14) + column * 29, 20 + (i % 6) * 26, 23, 20, { tone, fill: tone, soft: true, weight: 1.5 }, 2);
    }
    if (total > 600) pen.text(312, 194, `ほか ${total - 600} 枚`, { at: 'end', tone: 'warn', bold: true });
    else if (total > 300) pen.text(240, 194, `枠の外 ${total - 300} 枚`, { tone: 'warn', bold: true });
    return {
      pen,
      head: `${places} × ${rate} × ${life} = ${total} 枚${total > 300 ? `（${total - 300} 枚多い）` : ''}`,
      note: total > 300 ? '出す場所、毎秒の数、寿命のどれを減らしても枠に入ります。見た目をいちばん壊さないものから試します。'
        : 'この組み合わせなら 300 枚に収まります。300 は練習用の数です。自分の端末で測って決めます。',
    };
  },
});

/** 紙 1 枚の一辺が size のとき、塗る広さの合計。 */
export const painted = (count: number, size: number) => count * size * size;
const spots = [[34, 34], [86, 58], [52, 96], [108, 118], [38, 150], [84, 30], [112, 72], [66, 130], [30, 70], [98, 154], [60, 60], [80, 104], [110, 40], [44, 122], [72, 158], [100, 92]] as const;

const cover = scene({
  title: '少ない大きな紙と、たくさんの小さな紙',
  alt: 'スマホの画面に重なる半透明の紙と、枚数と塗る広さを比べる二本の棒',
  controls: [
    { type: 'range', name: 'count', label: '紙の枚数', min: 2, max: 16, step: 2, value: 4, unit: ' 枚' },
    { type: 'range', name: 'size', label: '紙の一辺', min: 10, max: 60, step: 10, value: 60 },
  ],
  draw({ count, size }) {
    const area = painted(count, size);
    const pen = new Pen(206).box(10, 8, 124, 184, { tone: 'ink', fill: 'panel', weight: 4 }, 12);
    for (const [x, y] of spots.slice(0, count)) pen.box(Math.min(130 - size, Math.max(14, x + 10 - size / 2)), Math.min(186 - size, Math.max(14, y + 8 - size / 2)), size, size, { tone: 'accent', fill: 'accent', soft: true, weight: 1.5 }, 2);
    for (const [y, name, value, max, tone] of [[40, '動かす枚数', count, 16, 'blue'], [122, '塗る広さの合計', area, 57600, 'violet']] as const) {
      pen.text(152, y, name, { at: 'start', bold: true, tone }).box(152, y + 14, 156, 30, { tone: 'line', weight: 1 }, 2).box(152, y + 14, Math.max(2, 156 * value / max), 30, { tone, fill: tone, soft: true }, 2).text(308, y + 58, value, { at: 'end', size: 13, bold: true });
    }
    return {
      pen,
      head: `${count} 枚 × ${size} × ${size} = ${area}`,
      note: size >= 40 ? '重なった所は、紙の数だけ何度も塗ります。枚数をそのままに一辺を半分にすると、塗る広さは 4 分の 1 です。'
        : '小さな紙なら、枚数を増やしても塗る広さはあまり増えません。その代わり、動かす仕事は枚数の分だけ増えます。',
    };
  },
});

/** 合図を押した回数から、Hierarchy に残る紙ふぶきの数を出す。 */
export const leftovers = (presses: number, way: 'leave' | 'destroy' | 'reuse') => ({ leave: presses, destroy: 0, reuse: 1 })[way];

const pileup = scene({
  title: '終わった紙ふぶきは、どこへ行ったか',
  alt: 'Hierarchy に残った紙ふぶきの一覧',
  controls: [
    { type: 'range', name: 'presses', label: '合図を押した回数', min: 1, max: 6, value: 5, unit: ' 回' },
    { type: 'pick', name: 'way', label: '終わったら', options: [['leave', '何もしない'], ['destroy', '片付ける'], ['reuse', '取っておいて使う']], value: 'leave' },
  ],
  draw({ presses, way }) {
    const left = leftovers(presses, way);
    const rows: [string, string, boolean?][] = [['案内ロボット', '']];
    for (let i = 0; i < left; i++) rows.push([way === 'reuse' ? '紙ふぶき（休み中）' : '紙ふぶき(Clone)', way === 'reuse' ? '1 つだけ' : '粒 0 枚', way === 'leave']);
    const pen = new Pen(212).window(6, 6, 308, '全部消えた後の Hierarchy', rows);
    if (left < 2) pen.text(160, 150, way === 'destroy' ? '押すたびに作り、終わるたびに片付ける' : '同じ物を、次の合図でまた使う', { size: 13, tone: 'good', bold: true });
    return {
      pen,
      head: `見えない紙ふぶきが ${left} 個残っている`,
      note: { leave: '画面には何も見えません。それでも押した回数だけ物が増え、遊ぶほど重くなります。', destroy: '残りません。作ると片付けるを何度もくり返すので、続けて押す演出では引っ掛かることがあります。', reuse: '何回押しても 1 個のままです。前の紙が消える前に押されたらどうするかを、決めておきます。' }[way],
    };
  },
});

export function waiting(work: number, fps: number) {
  const budget = Math.round(1000 / fps);
  return { budget, wait: Math.max(0, budget - work) };
}

const wait = scene({
  title: '33 ms のうち、働いているのは何 ms か',
  alt: '3 コマ分の時間を、仕事と待ちに分けて並べた帯',
  controls: [
    { type: 'range', name: 'work', label: 'いちばん長い仕事', min: 4, max: 44, step: 4, value: 12, unit: ' ms' },
    { type: 'pick', name: 'fps', label: 'targetFrameRate', options: [['30', '30'], ['60', '60']], value: '30' },
  ],
  draw({ work, fps }) {
    const { budget, wait: rest } = waiting(work, +fps);
    const frame = work + rest;
    const s = 2.2;
    const pen = new Pen(202).text(8, 14, '1 秒のうちの、はじめの 3 コマ', { at: 'start', size: 13, tone: 'muted' });
    for (let i = 0; i < 3; i++) {
      const x = 10 + i * frame * s;
      pen.box(x, 32, work * s, 58, { tone: 'blue', fill: 'blue', soft: true }, 1);
      if (rest) pen.box(x + work * s, 32, rest * s, 58, { tone: 'muted', dash: true }, 1);
    }
    pen.text(10 + work * s / 2, 106, '仕事', { tone: 'blue', bold: true, size: 13 });
    if (rest * s > 20) pen.text(10 + (work + rest / 2) * s, frame * s > 60 ? 106 : 120, '待ち', { tone: 'muted', bold: true, size: 13 });
    pen.window(6, 138, 308, 'Profiler で読む名前', [['WaitForTargetFPS', rest ? `約 ${rest} ms` : '出ない', rest > 0]]);
    return {
      pen,
      head: rest ? `1 コマ 約 ${frame} ms のうち、${rest} ms は待っている` : `1 コマ ${frame} ms。待つ時間はない`,
      note: rest ? '待ちは余裕です。仕事を短くしても、待ちが伸びるだけで 1 コマは変わりません。速く見せたいなら、目標を変えます。'
        : `仕事が目標の約 ${budget} ms を使い切りました。ここで初めて、仕事を短くする意味が出ます。`,
    };
  },
});

export const scenes = { particles, frame, compare, share, cover, pileup, wait };
