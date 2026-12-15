import { Pen, type Tone } from '../draw.ts';
import { scene } from '../lab.ts';

/** 0〜100% の設定を dB にする。0% は Audio Mixer の下限 -80 にそろえる。 */
export const toDb = (percent: number) => percent <= 0 ? -80 : Math.max(-80, 20 * Math.log10(percent / 100));
/** -80〜0 を等分しただけの、まちがった換算。 */
export const evenDb = (percent: number) => -80 + 80 * percent / 100;
/** dB から、波の高さの倍率へ戻す。 */
export const amplitude = (db: number) => db <= -80 ? 0 : 10 ** (db / 20);

const wave = [0, 40, 0, -40];
export const mixedAt = (time: number, count: number, delay: number) =>
  Array.from({ length: count }, (_, i) => wave[(time + i * delay) % wave.length]!).reduce((sum, value) => sum + value, 0);
export const peakOf = (count: number, delay: number) =>
  Math.max(...wave.map((_, time) => Math.abs(mixedAt(time, count, delay))));

/** 声は開始時刻を含み、終了時刻を含まない。同時刻なら、終えた人を先に引く。 */
export function duckEvents(voices: [number, number][], counted: boolean) {
  const events = voices.flatMap(([from, to]) => [{ second: from, change: 1 }, { second: to, change: -1 }])
    .sort((a, b) => a.second - b.second || a.change - b.change);
  let speaking = 0;
  return events.map(({ second, change }) => {
    speaking += change;
    return { second, speaking, db: (counted ? speaking > 0 : change > 0) ? -12 : 0 };
  });
}
/** 1 個 500 ms のチャイム。同時に max 個まで鳴らす。 */
export function accept(times: number[], max: number) {
  let endings: number[] = [];
  return times.map((now) => {
    endings = endings.filter((end) => end > now);
    const plays = endings.length < max;
    if (plays) endings.push(now + 500);
    return plays;
  });
}

const signed = (db: number) => db.toFixed(1).replace('-0.0', '0.0');

const chain = scene({
  title: '声と BGM が、出口へ着くまで',
  alt: 'BGM と説明の声がそれぞれのつまみを通り、Master で合わさる図',
  controls: [
    { type: 'range', name: 'music', label: 'BGM の設定', min: 0, max: 100, step: 10, value: 80, unit: '%' },
    { type: 'pick', name: 'duck', label: '説明中に BGM を', options: [['off', 'そのまま'], ['on', '12 dB 下げる']], value: 'off' },
    { type: 'range', name: 'master', label: 'Master の設定', min: 0, max: 100, step: 10, value: 100, unit: '%' },
  ],
  draw({ music, duck, master }) {
    const total = toDb(master);
    const bgm = Math.max(-80, toDb(music) + (duck === 'on' ? -12 : 0) + total);
    const voice = total;
    const pen = new Pen(236);
    const row = (y: number, name: string, tone: Tone, boxes: [string, string][], db: number) => {
      pen.text(8, y - 40, name, { at: 'start', tone, bold: true });
      boxes.forEach(([label, value], i) => {
        const x = 8 + i * 74;
        pen.box(x, y - 24, 62, 48, { tone, fill: tone, soft: true }, 5).text(x + 31, y - 9, label, { size: 13 }).text(x + 31, y + 10, value, { size: 13, bold: true });
        pen.arrow(x + 62, y, x + 73, y, { tone, weight: 2 });
      });
      const loud = amplitude(db);
      pen.line(8 + boxes.length * 74, y, 232, y, { tone, weight: 2 });
      pen.box(236, y - 34, 76, 68, { tone: 'line', fill: 'panel', weight: 1 }, 4);
      pen.points(Array.from({ length: 35 }, (_, i) => [240 + i * 2, y + Math.sin(i * .72) * 28 * loud]), { tone, weight: 2.5 });
    };
    row(66, 'BGM', 'violet', [['設定', `${signed(toDb(music))}`], ['説明中', duck === 'on' ? '-12.0' : '0.0'], ['Master', signed(total)]], bgm);
    row(176, '説明の声', 'good', [['声', '0.0'], ['Master', signed(total)]], voice);
    pen.text(274, 18, '出口の波', { size: 13, tone: 'muted' });
    return {
      pen,
      head: `BGM ${signed(bgm)} dB、声 ${signed(voice)} dB`,
      note: master === 0 ? 'Master が 0% なので、両方とも聞こえません。声が出ないときは、声だけでなく出口まで調べます。'
        : duck === 'on' ? '設定の 12 dB 下に BGM を沈めました。Master は両方に効くので、声との差は変わりません。'
          : music >= 80 ? '声と BGM が近い高さです。Master を下げると両方が小さくなり、差は残ります。' : 'BGM の設定を下げれば声は目立ちます。ただし説明が終わっても、BGM は小さいままです。',
    };
  },
});

const db = scene({
  title: 'スライダーの 50% を、何 dB にするか',
  alt: '0 から 100% までの設定を dB に直した二本の線と、選んだ位置の波の高さ',
  controls: [{ type: 'range', name: 'percent', label: '音量の設定', min: 0, max: 100, step: 5, value: 50, unit: '%' }],
  draw({ percent }) {
    const good = toDb(percent);
    const even = evenDb(percent);
    const x = (value: number) => 42 + value * 1.6;
    const y = (value: number) => 22 - value * 2;
    const pen = new Pen(304).window(6, 220, 308, 'スクリプトから渡す値', [['スライダーの値', (percent / 100).toFixed(2)], ['SetFloat の 2 つ目', signed(good), true]]);
    for (const line of [0, -20, -40, -60, -80]) pen.line(42, y(line), 202, y(line), { tone: 'line', weight: 1 }).text(36, y(line), line, { at: 'end', size: 12, tone: 'muted' });
    pen.points([[x(0), y(-80)], [x(100), y(0)]], { tone: 'warn', dash: true, weight: 2.5 });
    pen.points(Array.from({ length: 101 }, (_, i) => [x(i), y(toDb(i))]), { tone: 'accent', weight: 3 });
    pen.line(x(percent), y(0), x(percent), y(-80), { tone: 'muted', weight: 1, dash: true });
    pen.dot(x(percent), y(good), 6, { tone: 'accent', fill: 'accent' }).box(x(percent) - 5, y(even) - 5, 10, 10, { tone: 'warn', fill: 'warn' }, 1);
    pen.text(x(50), 204, '設定 0% から 100%', { size: 13, tone: 'muted' });
    for (const [top, tone, name, value] of [[40, 'accent', '● 換算', good], [134, 'warn', '■ 等分', even]] as const) {
      pen.text(262, top - 24, name, { tone, bold: true });
      pen.box(216, top - 10, 96, 58, { tone: 'line', fill: 'panel', weight: 1 }, 4);
      pen.points(Array.from({ length: 45 }, (_, i) => [220 + i * 2, top + 19 + Math.sin(i * .6) * 25 * amplitude(value)]), { tone, weight: 2.5 });
    }
    return {
      pen,
      head: `換算 ${signed(good)} dB、等分 ${signed(even)} dB`,
      note: percent === 0 ? '0 は計算に入れられないので、下限の -80 と決めます。'
        : percent === 100 ? '両端だけは一致します。端だけ確かめると、等分のまちがいに気付けません。'
          : `波の高さは、換算なら元の ${percent}%、等分なら ${(amplitude(even) * 100).toFixed(1)}% です。等分だと、つまみを少し下げただけで聞こえなくなります。`,
    };
  },
});

const overlap = scene({
  title: '同じチャイムを重ねると、波が枠を越える',
  alt: '足し合わせた波と、高さ 100 の上限、越えて欠ける部分',
  controls: [
    { type: 'range', name: 'count', label: '同時に鳴らす数', min: 1, max: 4, value: 3, unit: ' 個' },
    { type: 'range', name: 'delay', label: 'ずらす幅', min: 0, max: 3, value: 0, unit: ' 目盛り' },
  ],
  draw({ count, delay }) {
    const peak = peakOf(count, delay);
    const x = (time: number) => 44 + time * 33;
    const y = (value: number) => 110 - value * .55;
    const pen = new Pen(220).box(44, y(100), 264, y(-100) - y(100), { tone: 'good', fill: 'good', soft: true, weight: 1.5, dash: true }, 0);
    pen.text(38, y(100), 100, { at: 'end', size: 13, tone: 'good' }).text(38, y(0), 0, { at: 'end', size: 13 }).text(38, y(-100), -100, { at: 'end', size: 12, tone: 'good' });
    const points = Array.from({ length: 9 }, (_, time): [number, number] => [x(time), y(mixedAt(time, count, delay))]);
    pen.line(44, y(0), 308, y(0), { tone: 'line' });
    if (peak > 100) {
      const cut = 33 * (1 - 100 / peak);
      for (const [px, py] of points) {
        const value = (110 - py) / .55;
        if (Math.abs(value) > 100) pen.points([[px - cut, y(Math.sign(value) * 100)], [px, py], [px + cut, y(Math.sign(value) * 100)]], { tone: 'warn', fill: 'warn' });
      }
    }
    pen.points(points, { tone: peak > 100 ? 'warn' : 'accent', weight: 3 });
    return {
      pen,
      head: `最大 ${peak}${peak > 100 ? '（上と下が欠ける）' : ''}`,
      note: peak > 100 ? '枠の外にとがった部分が、平らに切り取られます。元のチャイムにない、割れた音になります。'
        : count > 1 && delay > 0 ? 'ずらすと、山と谷が重なり合います。実際の音は形が複雑なので、ずらす幅は耳で確かめます。'
          : count === 1 ? '1 個の高さは 40 です。上下とも、枠まで余裕があります。' : `1 個の高さは 40 です。${count} 個を同じ時刻に重ねると、40 が ${count} 回足されます。`,
    };
  },
});

const duck = scene({
  title: '二人の説明が重なったとき、BGM をいつ戻すか',
  alt: '二本の説明の声が流れる区間と、そのときの BGM の大きさ',
  controls: [
    { type: 'range', name: 'second', label: '二人目が話し始める時刻', min: 2, max: 7, value: 3, unit: ' 秒' },
    { type: 'pick', name: 'mode', label: '戻し方', options: [['hasty', '声が終わるたびに戻す'], ['counted', '誰も話さなくなったら戻す']], value: 'hasty' },
  ],
  draw({ second, mode }) {
    const voices: [number, number][] = [[1, 5], [second, second + 5]];
    const events = duckEvents(voices, mode === 'counted');
    const x = (time: number) => 18 + time * 23.5;
    const pen = new Pen(216);
    voices.forEach(([from, to], i) => {
      pen.box(x(from), 24 + i * 34, x(to) - x(from), 28, { tone: 'good', fill: 'good', soft: true }, 4).text((x(from) + x(to)) / 2, 38 + i * 34, `声 ${i + 1}`, { tone: 'good', bold: true });
    });
    pen.text(8, 108, 'BGM の大きさ', { at: 'start', tone: 'violet', bold: true });
    const level = (value: number) => value === 0 ? 124 : 160;
    const line: [number, number][] = [[x(0), level(0)]];
    let now = 0;
    for (const [index, { second: at, db: next }] of events.entries()) {
      if (events[index + 1]?.second === at) continue;
      line.push([x(at), level(now)], [x(at), level(next)]);
      now = next;
    }
    line.push([x(12.5), level(now)]);
    const bad = mode === 'hasty' && second < 5;
    if (bad) pen.box(x(5), 116, x(second + 5) - x(5), 52, { tone: 'warn', fill: 'warn', soft: true, dash: true }, 2).text((x(5) + x(second + 5)) / 2, 150, '声が負ける', { tone: 'warn', bold: true, size: 13 });
    pen.points(line, { tone: 'violet', weight: 4 }).line(x(0), 184, x(12.5), 184, { tone: 'line' });
    for (let time = 0; time <= 12; time += 2) pen.text(x(time), 200, time, { size: 13, tone: 'muted' });
    return {
      pen,
      head: bad ? `5 秒から ${second + 5} 秒まで、声と BGM が重なる` : '声の間は、BGM が 12 dB 下がっている',
      note: bad ? '声 1 が終わったとき、声 2 はまだ続いています。それでも BGM を戻してしまいました。'
        : second >= 5 ? '二つの声が重ならないので、どちらの戻し方でも同じです。重なる時刻を試さないと、まちがいが見つかりません。'
          : '話している人数を数え、0 になったときだけ戻しました。',
    };
  },
});

const limit = scene({
  title: '続けて押されたチャイムを、何個まで鳴らすか',
  alt: '8 回の依頼を時間順に並べ、鳴らした音の長さと見送った依頼を示した図',
  controls: [
    { type: 'range', name: 'every', label: '押す間隔', min: 50, max: 300, step: 50, value: 100, unit: ' ms' },
    { type: 'range', name: 'max', label: '同時に鳴らす数', min: 1, max: 4, value: 2, unit: ' 個' },
  ],
  draw({ every, max }) {
    const times = Array.from({ length: 8 }, (_, i) => i * every);
    const plays = accept(times, max);
    const x = (ms: number) => 12 + ms * .112;
    const pen = new Pen(216);
    times.forEach((ms, i) => {
      const y = 18 + i * 22;
      if (plays[i]) pen.box(x(ms), y - 8, 56, 16, { tone: 'accent', fill: 'accent', soft: true }, 3).dot(x(ms), y, 5, { tone: 'accent', fill: 'accent' });
      else pen.line(x(ms) - 5, y - 5, x(ms) + 5, y + 5, { tone: 'warn', weight: 3 }).line(x(ms) + 5, y - 5, x(ms) - 5, y + 5, { tone: 'warn', weight: 3 });
    });
    for (let ms = 0; ms <= 2500; ms += 500) pen.text(x(ms) + (ms ? 0 : 4), 204, ms, { size: 13, tone: 'muted' });
    const count = plays.filter(Boolean).length;
    return {
      pen,
      head: `8 回のうち ${count} 回鳴らし、${8 - count} 回見送る`,
      note: count === 8 ? '全部鳴らせました。押す間隔が短くなると、同時に鳴る数が上限に届きます。'
        : '● から伸びる棒が 500 ms のチャイム、× が見送った依頼です。棒が終わった所で、また鳴らせるようになります。',
    };
  },
});

const stops = ['source', 'group', 'master', 'ear'] as const;
/** 音が届いている段の数。0 なら、出る所で止まっている。 */
export const reached = (closed: 'none' | typeof stops[number]) => closed === 'none' ? 4 : stops.indexOf(closed);

const meters = scene({
  title: 'メーターは、どこまで動いているか',
  alt: 'AudioSource、声の組、Master、耳の四段に並べた音のメーター',
  controls: [{ type: 'pick', name: 'closed', label: '仕込む原因', options: [['source', '再生していない'], ['group', '声の組が Mute'], ['master', 'Master が 0%'], ['ear', '耳がない'], ['none', '原因なし']], value: 'group' }],
  draw({ closed }) {
    const until = reached(closed);
    const pen = new Pen(264);
    [['AudioSource', '再生中か、素材があるか'], ['声の組', 'Mute、音量、Output'], ['Master', '全体の音量'], ['AudioListener', '耳が一つあるか']].forEach(([name, hint], i) => {
      const y = 8 + i * 64;
      const on = i < until;
      const stop = i === until;
      pen.box(8, y, 206, 50, { tone: stop ? 'warn' : on ? 'good' : 'line', fill: stop ? 'warn' : 'panel', soft: stop, weight: stop ? 4 : 2, dash: !on && !stop }, 5)
        .text(20, y + 17, name!, { at: 'start', bold: true }).text(20, y + 36, hint!, { at: 'start', size: 13, tone: 'muted' });
      for (let bar = 0; bar < 7; bar++) pen.box(226 + bar * 12, y + 34 - bar * 4, 8, 12 + bar * 4, { tone: on ? 'good' : 'line', fill: on ? 'good' : 'paper', weight: 1 }, 1);
      if (i < 3) pen.arrow(110, y + 50, 110, y + 63, { tone: i < until ? 'good' : 'line', weight: 3 });
    });
    return {
      pen,
      head: closed === 'none' ? '耳まで届いた。残りは端末の音量' : `${['AudioSource ', '声の組', 'Master ', 'AudioListener '][until]}を調べる`,
      note: { source: '最初の段から動きません。ミキサーをいくら触っても音は出ないので、再生する処理と素材を見ます。', group: '出る側では鳴っています。組で止まっているので、Mute と Output の選び違いを見ます。', master: '声の組までは動いています。声だけでなく BGM も聞こえないはずです。', ear: 'Master まで動いています。シーンに AudioListener があるかと、Game ビューの消音を見ます。', none: '四段とも動いています。それでも聞こえなければ、端末の音量や出力先を確かめます。' }[closed],
    };
  },
});

/** 1 m までは 0 dB、その先は距離が 2 倍になるごとに約 6 dB 下がる。 */
export const farDb = (meters: number) => -20 * Math.log10(Math.max(1, meters));

const distance = scene({
  title: '遠くの声を、組の音量で補うと',
  alt: '距離とともに下がる声の大きさの線と、近くと今の場所での大きさ',
  controls: [
    { type: 'range', name: 'meters', label: '来場者までの距離', min: 1, max: 16, value: 8, unit: ' m' },
    { type: 'range', name: 'boost', label: '声の組を上げる', min: 0, max: 18, step: 6, value: 18, unit: ' dB' },
  ],
  draw({ meters, boost }) {
    const here = farDb(meters) + boost;
    const x = (m: number) => 40 + (m - 1) * 17.6;
    const y = (level: number) => 84 - level * 3.6;
    const pen = new Pen(222).box(40, 10, 272, y(0) - 10, { tone: 'warn', fill: 'warn', soft: true, weight: 0 }, 0).text(306, 24, '割れるおそれ', { at: 'end', tone: 'warn', bold: true, size: 13 });
    for (const level of [0, -12, -24]) pen.line(40, y(level), 312, y(level), { tone: 'line', weight: 1 }).text(34, y(level), level, { at: 'end', size: 13, tone: 'muted' });
    pen.points(Array.from({ length: 61 }, (_, i): [number, number] => [x(1 + i / 4), y(farDb(1 + i / 4) + boost)]), { tone: 'good', weight: 4 });
    pen.dot(x(1), y(boost), 7, { tone: boost ? 'warn' : 'good', fill: boost ? 'warn' : 'good' }).dot(x(meters), y(here), 9, { tone: 'accent', fill: 'accent' });
    for (const m of [1, 4, 8, 12, 16]) pen.text(x(m), 192, `${m} m`, { size: 13, tone: 'muted' });
    pen.text(Math.min(298, x(meters)), y(here) + 20, '今ここ', { tone: 'accent', bold: true, size: 13 });
    return {
      pen,
      head: `${meters} m では ${here.toFixed(1)} dB、1 m では ${boost.toFixed(1)} dB`,
      note: boost ? '遠くに合わせて組を上げたので、近くの人には大き過ぎます。AudioSource の距離の設定を先に見直します。'
        : '距離が 2 倍になるたびに、約 6 dB 下がります。会場のどこまで聞かせたいかを、先に決めます。',
    };
  },
});

/** 8 本までの枠に声が残るか。数が小さい Priority から先に枠へ入る。同じなら、音の小さい声が負ける。 */
export const voiceStays = (chimes: number, priority: number) => priority < 128 || chimes < 8;

const voices = scene({
  title: '鳴らせる数が埋まると、どの音が消えるか',
  alt: '8 個の枠と、枠に入ったチャイム、説明の声',
  controls: [
    { type: 'range', name: 'chimes', label: '鳴っているチャイム', min: 4, max: 12, value: 10, unit: ' 個' },
    { type: 'pick', name: 'priority', label: '声の Priority', options: [['128', '128（初めの値）'], ['0', '0（いちばん優先）']], value: '128' },
  ],
  draw({ chimes, priority }) {
    const stays = voiceStays(chimes, +priority);
    const inside = Math.min(8 - (stays ? 1 : 0), chimes);
    const names = [...(stays ? ['声'] : []), ...Array<string>(inside).fill('')];
    const pen = new Pen(250).text(8, 14, '同時に鳴らせる 8 個の枠', { at: 'start', size: 13, bold: true });
    for (let i = 0; i < 8; i++) {
      const x = 8 + i % 4 * 77;
      const y = 28 + Math.floor(i / 4) * 64;
      const name = names[i];
      const tone = name === undefined ? 'line' : name ? 'good' : 'accent';
      pen.box(x, y, 70, 56, { tone, fill: name === undefined ? 'paper' : tone, soft: true, weight: name ? 4 : 2, dash: name === undefined }, 5);
      if (name) pen.text(x + 35, y + 28, '声', { bold: true, size: 18 }); else if (name === '') pen.bell(x + 35, y + 26, 'accent');
    }
    const left = chimes - inside;
    pen.text(8, 174, '枠に入れなかった音', { at: 'start', size: 13, bold: true });
    if (!stays) pen.box(8, 188, 62, 48, { tone: 'warn', fill: 'warn', soft: true, weight: 4 }, 5).text(39, 212, '声', { bold: true, size: 18, tone: 'warn' });
    for (let i = 0; i < left; i++) pen.bell((stays ? 22 : 92) + i * 30, 210, 'muted');
    if (stays && !left) pen.text(8, 208, 'なし', { at: 'start', tone: 'muted' });
    return {
      pen,
      head: stays ? '声は枠に残った' : '声が枠からあふれた',
      note: !stays ? '全部が同じ優先度だと、小さい音から外れます。この模型では、声がチャイムより少し小さいとしました。'
        : priority === '0' ? '声の数を小さくしたので、先に枠へ入ります。それでもチャイムが多ければうるさいので、数も減らします。' : 'まだ枠に空きがあるので、優先度は関係しません。人が増えた日にだけ現れる不具合です。',
    };
  },
});

const boot = scene({
  title: '保存した 50% が、起動の途中で消える',
  alt: '起動してからの時間の流れと、設定の音量が変わる線',
  controls: [{ type: 'pick', name: 'where', label: 'SetFloat を呼ぶ所', options: [['awake', 'Awake'], ['start', 'Start']], value: 'awake' }],
  draw({ where }) {
    const early = where === 'awake';
    const pen = new Pen(214);
    const level = (value: number) => value === 0 ? 44 : 92;
    for (const value of [0, -6]) pen.line(48, level(value), 312, level(value), { tone: 'line', weight: 1 }).text(42, level(value), value, { at: 'end', size: 13, tone: 'muted' });
    pen.points(early ? [[48, 44], [86, 44], [86, 92], [176, 92], [176, 44], [312, 44]] : [[48, 44], [250, 44], [250, 92], [312, 92]], { tone: early ? 'warn' : 'good', weight: 5 });
    [['Awake', 86], ['ミキサーの準備', 176], ['Start', 264]].forEach(([name, at], i) => {
      const on = i === (early ? 0 : 2);
      const tone = on ? 'accent' : i === 1 ? 'earth' : 'muted';
      pen.line(+at!, 20, +at!, 132, { tone, weight: on ? 3 : 1.5, dash: true }).text(+at!, 148, name!, { tone, bold: on || i === 1, size: 13 });
    });
    pen.text(early ? 86 : 264, 172, '-6 を渡す', { tone: 'accent', bold: true }).text(176, 172, early ? '0 に戻す' : '', { tone: 'earth', bold: true });
    pen.text(160, 200, early ? '聞こえるのは 0 dB' : '聞こえるのは -6 dB', { bold: true, tone: early ? 'warn' : 'good' });
    return {
      pen,
      head: early ? '起動した直後だけ、BGM が大きい' : '保存した 50% で始まる',
      note: early ? '渡した値は正しいのに、あとから来た準備が初めの値を入れました。スライダーに触ると、もう一度渡すので直って見えます。'
        : '準備が済んでから渡したので、上書きされません。計算ではなく、渡す時刻を直しました。',
    };
  },
});

/** 設定と、説明中の -12 を足す。clamp が false なら、下限を守り忘れた値になる。 */
export function withDuck(percent: number, clamp: boolean) {
  const db = toDb(percent) - 12;
  return clamp ? Math.max(-80, db) : db;
}

const bottom = scene({
  title: '引き算のあとで、床を突き抜けない',
  alt: '0 から -80 までの目盛りと、設定の値から 12 下げた矢印',
  controls: [
    { type: 'pick', name: 'percent', label: '来場者の設定', options: [['100', '100%'], ['50', '50%'], ['0', '0%']], value: '0' },
    { type: 'pick', name: 'clamp', label: '12 を引いたあと', options: [['no', 'そのまま'], ['yes', '-80 で止める']], value: 'no' },
  ],
  draw({ percent, clamp }) {
    const start = toDb(+percent);
    const end = withDuck(+percent, clamp === 'yes');
    const y = (db: number) => 18 - db * 2;
    const broken = end < -80;
    const pen = new Pen(232).line(100, y(0), 100, y(-80), { tone: 'muted', weight: 4 });
    for (const db of [0, -20, -40, -60, -80]) pen.line(92, y(db), 108, y(db), { tone: 'muted' }).text(84, y(db), db, { at: 'end', size: 13 });
    pen.floor(y(-80), 112, 312).text(8, y(-80) + 24, 'ミキサーの下限', { at: 'start', size: 13, tone: 'muted' });
    pen.dot(140, y(start), 8, { tone: 'violet', fill: 'violet' }).text(156, y(start) + (start === -80 ? -12 : 0), `設定 ${signed(start)}`, { at: 'start', tone: 'violet', bold: true });
    if (end < start) pen.arrow(124, y(start), 124, y(end), { tone: broken ? 'warn' : 'accent', weight: 5 });
    if (start > -80) pen.text(156, y(end) + 6, `説明中 ${signed(end)}`, { at: 'start', tone: 'accent', bold: true });
    else pen.text(156, broken ? y(-92) + 6 : y(-80) - 34, `説明中 ${signed(end)}`, { at: 'start', tone: broken ? 'warn' : 'accent', bold: true });
    return {
      pen,
      head: `設定 ${percent}%、説明中は ${signed(end)} dB`,
      note: broken ? 'つまみにない -92 ができました。引く前に下限を守っても、引いたあとで越えます。最後にもう一度止めます。'
        : start === -80 ? 'もう聞こえない設定なので、説明中も -80 のままです。' : '下限から遠いので、どちらの書き方でも同じです。0% を試さないと、抜けに気付けません。',
    };
  },
});

const presses = [0, 100, 200, 500, 550, 600];
/** at の時刻で、鳴っているチャイムの終わる時刻。片付けた後、足す前。 */
export function ringing(index: number) {
  let endings: number[] = [];
  for (let i = 0; i <= index; i++) {
    endings = endings.filter((end) => end > presses[i]!);
    if (i < index && endings.length < 2) endings.push(presses[i]! + 500);
  }
  return endings;
}

const queue = scene({
  title: '終わる時刻の控えを、一回ずつ見る',
  alt: '選んだ時刻に鳴っているチャイムの残りの長さと、終わる時刻の控え',
  controls: [{ type: 'range', name: 'turn', label: '押した順番', min: 1, max: 6, value: 4, unit: ' 回目' }],
  draw({ turn }) {
    const now = presses[turn - 1]!;
    const endings = ringing(turn - 1);
    const plays = endings.length < 2;
    const x = (ms: number) => 16 + ms * .26;
    const pen = new Pen(250).line(x(0), 138, x(1120), 138, { tone: 'line' });
    endings.forEach((end, i) => pen.box(x(end - 500), 34 + i * 36, 130, 28, { tone: 'accent', fill: 'accent', soft: true }, 3).text(now > end - 250 ? x(end - 500) + 8 : x(end) - 8, 48 + i * 36, `${end} まで`, { at: now > end - 250 ? 'start' : 'end', bold: true, size: 13 }));
    if (plays) pen.box(x(now), 34 + endings.length * 36, 130, 28, { tone: 'good', fill: 'good', soft: true, weight: 4 }, 3).text(x(now) + 65, 48 + endings.length * 36, '新しく鳴らす', { tone: 'good', bold: true, size: 13 });
    pen.line(x(now), 22, x(now), 138, { tone: 'earth', weight: 3, dash: true }).text(Math.max(40, x(now)), 11, `今 ${now} ms`, { tone: 'earth', bold: true });
    for (const ms of [0, 500, 1000]) pen.text(x(ms), 154, ms, { size: 13, tone: 'muted' });
    pen.window(6, 168, 308, 'endings の中身', [['数える直前', endings.length ? endings.join('、') : '空'], ['この回のあと', [...endings, ...(plays ? [now + 500] : [])].join('、'), plays]]);
    return {
      pen,
      head: `${now} ms: 鳴っているのは ${endings.length} 個。${plays ? '鳴らす' : '見送る'}`,
      note: plays ? (turn === 4 ? '500 で終わる 1 個目は、ちょうど今外れました。<= で外すので、同じ時刻なら空きができます。' : '2 個より少ないので鳴らし、終わる時刻を控えに足します。') : 'もう 2 個鳴っています。見送った分は、控えに足しません。',
    };
  },
});

export const scenes = { chain, db, overlap, duck, limit, meters, distance, voices, boot, bottom, queue };
