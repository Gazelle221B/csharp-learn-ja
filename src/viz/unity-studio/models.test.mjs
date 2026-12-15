// 図の計算から C# の例と同じ書式の文字を作り、code/unity-studio の .out と比べます。
// 図・本文・例が同じ数を見せていることと、つまみのどの組み合わせでも描けることを確かめます。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as importing from './scenes/01-import.ts';
import * as lifetime from './scenes/02-lifetime.ts';
import * as input from './scenes/03-input.ts';
import * as animation from './scenes/04-animation.ts';
import * as navigation from './scenes/05-navigation.ts';
import * as layout from './scenes/06-layout.ts';
import * as sound from './scenes/07-sound.ts';
import * as budget from './scenes/08-budget.ts';

const out = (file) => readFileSync(new URL(`../../../code/unity-studio/${file}.out`, import.meta.url), 'utf8')
  .replace(/\r\n?/g, '\n').replace(/\n$/, '');
const same = (file, lines) => assert.equal(lines.join('\n'), out(file));

test('01: 花瓶の束を読んだだけでは別にした絵がない', () => {
  const { bundles } = importing.scenes;
  assert.match(bundles.draw({ loaded: 'vase' }).head, /絵が足りない/);
  assert.match(bundles.draw({ loaded: 'pattern' }).head, /花瓶を取り出せない/);
  assert.match(bundles.draw({ loaded: 'both' }).head, /模様のついた花瓶/);
});

test('02: 音量 0 と記録なしを区別し、決定したときだけつまみの値を使う', () => {
  const { preferences } = lifetime.scenes;
  for (let volume = 0; volume <= 10; volume++) {
    for (const [action, expected] of [['save', volume], ['cancel', 3], ['reset', 5]]) {
      const { pen, head } = preferences.draw({ volume, action });
      assert.equal(head, `次に開くと音量は ${expected}`);
      assert.equal(pen.svg(preferences.alt).includes('記録なし'), action === 'reset');
    }
  }
});

test('01: 大きさ、基準点、上書き、Pixels Per Unit', () => {
  same('01-import/size', [
    ['A cm のファイル', .01, 1, 1], ['B m と読み違え', 1, 1, 1], ['C 置いた後に 2 倍', .01, 1, 2], ['D 係数も Scale も 2', .01, 2, 2],
  ].map(([name, ...rest]) => `${name}: ${importing.vaseMeters(...rest).toFixed(2)} m`));
  same('01-import/pivot', [0, 50, 100].flatMap((percent) => {
    const bottom = importing.bottomOf(0, 40, percent);
    return [`基準点が下から ${percent}%`, `  花瓶の底 ${bottom} cm、足りない高さ ${0 - bottom} cm`];
  }));
  same('01-import/override', [['はじめ', 80, 5, 120], ['プレハブを 90 と 7 にした', 90, 7, 120], ['B の上書きを外した', 90, 7, undefined]]
    .flatMap(([title, height, light, own]) => [title, `  A ${importing.used(height)} cm 明るさ ${light}`, `  B ${importing.used(height, own)} cm 明るさ ${light}`]));
  same('01-import/ex1', [['矢印', 128], ['地図', 256], ['時計', 512]].map(([name, pixels]) => {
    const needed = pixels / .5;
    assert.equal(importing.spriteSize(pixels, needed), .5);
    return `${name}: 今 ${importing.spriteSize(pixels, 100).toFixed(2)}、必要な値 ${needed}`;
  }));
});

test('01: 絵の幅とマスの間隔を分けて調べる', () => {
  const { tiles } = importing.scenes;
  for (const [ppu, gap, result] of [
    ['16', '0', '重なり 1'], ['32', '0', 'すき間なし'], ['64', '0', 'すき間 0.5'],
    ['16', '0.25', '重なり 0.75'], ['32', '0.25', 'すき間 0.25'], ['64', '0.25', 'すき間 0.75'],
  ]) {
    const { head, pen } = tiles.draw({ ppu, gap });
    assert.ok(head.endsWith(result), head);
    const boxes = [...pen.body.matchAll(/<rect x="([^"]+)" y="[^"]+" width="([^"]+)"/g)];
    assert.equal(boxes.length, 6);
    // 最初の3枚が絵、後の3枚がマス。表示した値と実際に描いた幅を照合する。
    assert.equal(+boxes[0][2], 64 * 32 / +ppu);
    assert.equal(+boxes[1][1] - +boxes[0][1], 64 * (1 + +gap));
    assert.equal(+boxes[3][2], 64);
  }
});

test('02: 生存の確かめ方、保存された値、改名', () => {
  const yes = (value) => value ? 'True' : 'False';
  assert.ok(out('02-lifetime/null-check').startsWith(
    `board == null: ${yes(lifetime.equalsNull('gone'))}\nboard is null: ${yes(lifetime.isNull('gone'))}\n`));
  same('02-lifetime/saved', [
    `前からある看板 ${lifetime.savedValue('before', 5)}`, `新しく付けた看板 ${lifetime.savedValue('after', 5)}`,
    '実行中 1', `止めた後 ${lifetime.savedValue('before', 5)}`,
  ]);
  same('02-lifetime/ex2', [['名前を変える前の保存', { old: 9 }], ['変えた後の保存', { now: 10, old: 9 }], ['保存なし', {}]]
    .map(([name, saved]) => `${name}: ${lifetime.loadHour(saved, true)} 時`));
  assert.equal(lifetime.loadHour({ old: 9 }, false), 8);
  assert.deepEqual([1, 2, 3].map((play) => lifetime.staticStart(play, false)), [0, 3, 6]);
});

test('03: 押した瞬間、取りこぼし、期限、間の表示', () => {
  const names = { press: '押した瞬間', hold: '押し続け', release: '離した瞬間', none: '-' };
  same('03-input/edges', Array.from({ length: 6 }, (_, frame) => `${frame} コマ目: ${names[input.edgeAt(frame, 1, 3)]}`));
  for (const [file, reserve] of [['missed', false], ['reserve', true]]) {
    same(`03-input/${file}`, [10, 20, 50].map((ms) => `1 コマ ${ms} ms: ${input.ringCount(ms, reserve)} 回鳴る`));
  }
  for (let ms = 10; ms <= 60; ms += 10) assert.equal(input.ringCount(ms, true), 1);
  same('03-input/expire', [120, 240, 320].map((ms) => {
    const wait = input.waitFor(ms);
    return `${ms} ms に押す: ${wait <= 100 ? `${wait} ms 待って鳴る` : '期限切れ'}`;
  }));
  same('03-input/ex2', [25, 30, 35, 40, 45].map((ms) => {
    const { current, shown } = input.shownAt(ms);
    return `${ms} ms: 物理 ${current} cm、表示 ${shown} cm`;
  }));
});

test('04: 矢印の表、出口の時刻、残った合図、調べる順', () => {
  let now = '待機';
  same('04-animation/table', ['歩く', '呼ぶ', '止まる', '呼ぶ', '歩く'].map((sign) => {
    const next = animation.nextState(now, sign);
    const line = `${now} に ${sign} → ${next ?? now}${next ? '' : '(矢印なし)'}`;
    now = next ?? now;
    return line;
  }));
  same('04-animation/exit', [[300, null], [300, .8], [900, null], [900, .8]]
    .map(([sign, exit]) => `${sign} ms に合図、${exit ? `${exit} で` : '待たない'}: ${animation.leaveAt(sign, exit)} ms`));
  same('04-animation/trigger', [['そのまま', false], ['戻るときに消す', true]].map(([name, reset]) => {
    const starts = animation.waves([0, 300, 600], reset);
    return `${name}: ${starts.length} 回(${starts.join('、')} ms から)`;
  }));
  same('04-animation/ex1', ['待機', '手を振る', '移動', '待機', '待機']);
  assert.deepEqual(animation.checkOrder('None', ['非常停止'], ['会釈'], ['止まる']), []);
  assert.deepEqual(animation.checkOrder('Next State then Current State', ['非常停止'], ['会釈'], ['止まる']),
    ['非常停止', '止まる', '会釈']);
  same('04-animation/ex2', ['None', 'Current State', 'Next State', 'Current State then Next State', 'Next State then Current State']
    .flatMap((source) => [source, '  ' + (animation.checkOrder(source, ['非常停止'], ['会釈'], ['止まる']).join(' → ') || 'なし')]));
  assert.equal(animation.leaveAt(900, .8), 1800);
  assert.equal(animation.leaveAt(2500, .8), 2800);
  assert.equal(animation.leaveAt(3400, 3.5), 3500);
  assert.equal(animation.leaveAt(3600, 3.5), Infinity);
  for (const exit of [0, .333, .75]) {
    for (let sign = 0; sign <= 5000; sign += 50) {
      const leave = animation.leaveAt(sign, exit);
      assert.ok(leave >= sign && leave < Math.max(sign, exit * 1000) + 1000 && leave >= exit * 1000 - 1, `${sign} ${exit}`);
    }
  }
  assert.equal(animation.reactAt(100, 400, false), 400);
  assert.equal(animation.reactAt(100, 400, true), 100);
});

test('05: 扉の幅、到着の判断、近い床、立ち往生', () => {
  same('05-navigation/door', [80, 110, 200].map((door) => {
    const lane = navigation.laneOf(door, 50);
    return `扉 ${door} cm: ${lane > 0 ? `中心の道幅 ${lane} cm` : '道ができない'}`;
  }));
  same('05-navigation/arrive', [[true, 0], [false, 600], [false, 250], [false, 40]].flatMap(([pending, left], i) => {
    const say = (busy) => navigation.judge(busy, 'Complete', left) === '到着' ? '到着' : 'まだ';
    return [`${i + 1} 回目 残り ${left} cm`, `  距離だけ: ${say(false)}`, `  計算中も見る: ${say(pending)}`];
  }));
  same('05-navigation/sample', [[420, 50], [420, 5], [390, 50]].map(([target, range]) => {
    const found = navigation.nearest(target, range);
    return `${target} cm から ${range} cm 以内: ${found ? `${found.name} ${found.point} cm` : '見つからない'}`;
  }));
  same('05-navigation/ex1', [[true, 'Complete', 0], [false, 'Complete', 300], [false, 'Complete', 50], [false, 'Partial', 300], [false, 'Partial', 20], [false, 'Invalid', 0]]
    .map((args) => navigation.judge(...args)));
  same('05-navigation/ex2', Object.entries(navigation.records).map(([name, left]) => {
    const found = navigation.stuckAt(left, 3);
    return `${name}: ${found ? `${found} 回目の記録で停止と判断` : '進んでいる'}`;
  }));
});

test('06: アンカー、ピボット、Canvas Scaler、セーフエリア', () => {
  same('06-layout/anchor', [640, 400, 900].flatMap((screen) => [`画面の幅 ${screen}`,
    `  中央のピン: 右のすき間 ${layout.rightGap(screen, 'center')}`, `  右端のピン: 右のすき間 ${layout.rightGap(screen, 'right')}`]));
  same('06-layout/stretch', [['帯(左右に伸びる)', 0, 1, 0, -40, .5], ['札 左が基準', .5, .5, 0, 160, 0], ['札 中央が基準', .5, .5, 0, 160, .5], ['札 右が基準', .5, .5, 0, 160, 1]]
    .map(([name, ...rest]) => {
      const { left, right } = layout.edgesOf(400, ...rest);
      return `${name}: ${left} から ${right}`;
    }));
  same('06-layout/scaler', [0, .5, 1].map((match) => {
    const scale = layout.scaleOf(960, 640, match);
    return `Match ${match.toFixed(1)}: ${scale.toFixed(2)} 倍、幅 100 → ${(100 * scale).toFixed(0)}`;
  }));
  same('06-layout/ex2', [...Object.values(layout.phones), { name: '欠けなし', width: 1600, height: 900, safe: { x: 0, y: 0, width: 1600, height: 900 } }]
    .map(({ name, width, height, safe }) => {
      const { left, right, bottom, top } = layout.percentOf(width, height, safe);
      return `${name}: 横 ${left}〜${right}%、縦 ${bottom}〜${top}%`;
    }));
});

test('07: 音量の換算、波の重なり、BGM を戻す時刻、同時の数', () => {
  same('07-sound/db', [100, 50, 10, 1, 0].map((percent) =>
    `${percent}%: 換算 ${sound.toDb(percent).toFixed(1)} dB、等分 ${sound.evenDb(percent).toFixed(1)} dB`));
  same('07-sound/overlap', [...[1, 2, 3].map((count) => `${count} 個同時: 最大 ${sound.peakOf(count, 0)}`),
    `3 個を 1 目盛りずつずらす: 最大 ${sound.peakOf(3, 1)}`]);
  // 同じ時刻に話者が交代したときも、次の声が終わるまでは音を下げておく。
  for (const counted of [false, true]) {
    const events = sound.duckEvents([[1, 5], [5, 10]], counted);
    assert.equal(events.filter(({ second }) => second === 5).at(-1).db, -12);
    assert.equal(events.at(-1).db, 0);
  }
  const voices = [[1, 5], [3, 8]];
  const hasty = sound.duckEvents(voices, false);
  same('07-sound/duck', sound.duckEvents(voices, true).flatMap(({ second, speaking, db }, i) =>
    [`${second} 秒 話している声 ${speaking}`, `  すぐ戻す ${hasty[i].db} dB、数える ${db} dB`]));
  const times = [0, 100, 200, 500, 550, 600];
  same('07-sound/ex2', sound.accept(times, 2).map((plays, i) => `${times[i]} ms: ${plays ? '鳴らす' : '見送る'}`));
});

test('08: 粒の数、長いほうの時間、前後の比較', () => {
  const limit = budget.scenes.particles.controls.find(({ name }) => name === 'max');
  assert.ok(limit.min <= 50 && 50 <= limit.max && (50 - limit.min) % limit.step === 0, '本文の上限 50 枚を選べる');
  same('08-budget/alive', [100, 50].map((max) => {
    const counts = budget.aliveCounts(20, 3, max, 5).filter((_, i) => i % 20 === 19);
    return `上限 ${max}: ${counts.join(' → ')} 枚`;
  }));
  same('08-budget/longest', [['会場だけ', 12, 18], ['紙ふぶき', 14, 41], ['来場者 100 人', 38, 20]].map(([name, cpu, gpu]) => {
    const { ms, where, fits } = budget.longest(cpu, gpu, 33);
    return `${name}: 長いほう ${ms} ms、${fits ? '収まる' : `${where} から調べる`}`;
  }));
  same('08-budget/compare', [['変更前', budget.runs.before], ['変更後', budget.runs.after]].flatMap(([name, frames]) => {
    const { average, middle, longest, over } = budget.summary(frames);
    return [name, `  平均 ${average} ms`, `  真ん中 ${middle} ms、最長 ${longest} ms`, `  33 ms を越えた数 ${over} / ${frames.length}`];
  }));
  for (const [rate, life, max] of [[5, 1, 20], [15, 5, 200], [35, 3, 60], [40, 5, 200]]) {
    assert.equal(Math.max(...budget.aliveCounts(rate, life, max, 6)), Math.min(max, rate * life));
  }
});

test('補助の図 01〜04: 切り分けた原因、名簿の扱い、合図、矢印の順', () => {
  // 花瓶のせいなら暗さが花瓶に付いて動き、場所のせいなら右に残る。
  assert.deepEqual(['none', 'same', 'swap'].map((trial) => importing.darkSide('material', trial)), ['右', 'なし', '左']);
  assert.deepEqual(['none', 'same', 'swap'].map((trial) => importing.darkSide('light', trial)), ['右', '右', '右']);

  const boards = ['入口', '展示室', '空', '出口'];
  const lit = lifetime.visit('eq').flatMap((result, i) => result === '光る' ? [boards[i]] : []);
  same('02-lifetime/ex1', [...lit.map((name) => `${name} を光らせる`), `名簿に残った数 ${lit.length}`]);
  assert.equal(lifetime.visit('is')[1], '止まる');
  assert.deepEqual([['scene', false], ['scene', true], ['list', false], ['list', true]].map((args) => lifetime.countLeft(...args)), [1, 0, 0, 0]);
  assert.deepEqual(['inside', 'only', 'both'].map(lifetime.keepsLink), [true, false, true]);
  assert.deepEqual(['public', 'serialize', 'plain', 'static', 'map'].map(lifetime.isSaved), [true, true, false, false, false]);
  assert.deepEqual([lifetime.registered(3, false), lifetime.registered(3, true)], [3, 1]);

  // 自作の調べ方は、コマの境目に指が乗っているときだけ気付く。
  for (let start = 0; start <= 60; start += 5) {
    for (let length = 5; length <= 40; length += 5) {
      const seen = [0, 20, 40, 60, 80, 100].some((ms) => ms >= start && ms < start + length);
      assert.equal(input.samplesFinger(start, length), seen, `${start} ${length}`);
    }
  }
  assert.deepEqual(['before', 'during', 'after'].map((press) => input.jumpsOnResume(press, false)), [false, true, false]);
  assert.equal(input.jumpsOnResume('during', true), false);
  assert.deepEqual([100, 50, 20].map((fps) => input.expectedCount(fps, false)), [10, 20, 50]);
  assert.deepEqual([100, 120, 200].map(input.crossesAt), [500, 600, 600]);
  for (const [job, sign] of [['chime', 'press'], ['light', 'hold'], ['meter', 'release']]) {
    assert.deepEqual(['press', 'hold', 'release'].filter((other) => input.fits(job, other)), [sign]);
  }

  assert.deepEqual([[true, false], [false, true], [true, true]].map((signs) => animation.passes(...signs, true)), [false, false, true]);
  assert.deepEqual([[true, false], [false, true], [true, true]].map((signs) => animation.passes(...signs, false)), [true, true, true]);
  assert.deepEqual([animation.firstArrow('walk', ['歩く', '呼ぶ']), animation.firstArrow('wave', ['歩く', '呼ぶ']), animation.firstArrow('walk', ['呼ぶ'])], ['移動', '手を振る', '手を振る']);
  assert.deepEqual([animation.startsFor('trigger'), animation.startsFor('left')], [[0], [0, 800, 1600]]);
});

test('補助の図 05〜08: 升目、立ち往生、画面の端、音の控え、紙の広さ', () => {
  assert.deepEqual([[40, 10], [45, 15], [45, 20], [40, 20]].map(([from, size]) => navigation.freeCells(from, 20, size).length), [2, 1, 0, 1]);
  assert.deepEqual([navigation.reaches(1, .5), navigation.reaches(.5, .5)], [false, true]);
  for (const list of Object.values(navigation.records)) {
    const hit = navigation.stuckCounts(list, true).indexOf(3);
    assert.equal(hit < 0 ? undefined : hit + 1, navigation.stuckAt(list, 3));
  }

  same('06-layout/ex1', [640, 400].flatMap((screen) => [`画面の幅 ${screen}`,
    ...layout.bar(screen).map(({ name, left, right }) => `  ${name}: ${left} から ${right}`)]));
  assert.deepEqual(['tall', 'wide', 'square'].map((shape) => layout.cornerGap(shape, 'center')), [{ x: 20, y: 20 }, { x: 240, y: -200 }, { x: 140, y: -140 }]);
  assert.deepEqual([layout.placed(true, 40, 0), layout.placed(false, 40, 0)], [80, 120]);

  const db = (value) => value.toFixed(1).replace('-0.0', '0.0');
  same('07-sound/ex1', [`設定 100% ふだん: ${db(sound.toDb(100))} dB`, `設定 50% ふだん: ${db(sound.toDb(50))} dB`,
    `設定 50% 説明中: ${db(sound.withDuck(50, true))} dB`, `設定 0% 説明中: ${db(sound.withDuck(0, true))} dB`]);
  assert.equal(sound.withDuck(0, false), -92);
  same('07-sound/ex2', [0, 100, 200, 500, 550, 600].map((ms, i) => `${ms} ms: ${sound.ringing(i).length < 2 ? '鳴らす' : '見送る'}`));
  assert.deepEqual(['source', 'group', 'master', 'ear', 'none'].map(sound.reached), [0, 1, 2, 3, 4]);
  assert.ok(Math.abs(sound.farDb(8) - sound.farDb(4) + 6.02) < .01);
  assert.deepEqual([sound.voiceStays(7, 128), sound.voiceStays(8, 128), sound.voiceStays(12, 0)], [true, false, true]);

  assert.equal(budget.painted(4, 60), budget.painted(16, 30));
  assert.deepEqual(['leave', 'destroy', 'reuse'].map((way) => budget.leftovers(5, way)), [5, 0, 1]);
  assert.deepEqual([budget.waiting(12, 30), budget.waiting(40, 30), budget.waiting(12, 60)], [{ budget: 33, wait: 21 }, { budget: 33, wait: 0 }, { budget: 17, wait: 5 }]);
});

const all = [importing, lifetime, input, animation, navigation, layout, sound, budget].flatMap(({ scenes }) => Object.entries(scenes));
const choices = ({ type, min, max, step = 1, options }) => type === 'pick' ? options.map(([value]) => value)
  : Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);

test('図: つまみのすべての組み合わせで、数が壊れず、文字が枠に入る', () => {
  for (const [name, scene] of all) {
    for (const control of scene.controls) assert.ok(choices(control).includes(control.value), `${name}: 最初の値`);
    const combos = scene.controls.reduce((list, control) =>
      list.flatMap((values) => choices(control).map((value) => ({ ...values, [control.name]: value }))), [{}]);
    for (const values of combos) {
      const { pen, head, note } = scene.draw(values);
      const where = `${name} ${JSON.stringify(values)}`;
      const svg = pen.svg(scene.alt);
      assert.doesNotMatch(svg + head + note, /NaN|undefined|Infinity/, where);
      for (const [, y, height] of svg.matchAll(/<rect x="[^"]+" y="([^"]+)" width="[^"]+" height="([^"]+)"/g)) {
        assert.ok(+y >= 0 && +y + +height <= pen.height, `${where}: 箱が ${y} から ${height} で、枠の ${pen.height} を越える`);
      }
      assert.ok(note.length <= 100, `${where}: 説明が長い`);
      for (const [, x, y, anchor, size, text] of svg.matchAll(/<text x="([^"]+)" y="([^"]+)" text-anchor="(\w+)"[^>]*? font-size="([\d.]+)"[^>]*>([^<]*)</g)) {
        const width = [...text].reduce((sum, char) => sum + (char.charCodeAt(0) < 256 ? .56 : 1), 0) * +size;
        const left = +x - width * { start: 0, middle: .5, end: 1 }[anchor];
        assert.ok(left >= -1 && left + width <= 321 && +y >= +size / 2 - 1 && +y <= pen.height - +size / 2 + 1, `${where}: 「${text}」がはみ出す`);
      }
    }
  }
});
