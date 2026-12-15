// 「データの扱い方とアルゴリズム」第 1〜5 回の図の計算(first-model.ts)から、
// C# の例と同じ書式の文字を作り、code/algorithms の .out と比べます。
// 図・本文・例が同じ数を見せていることを確かめるためのテストです。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as m from './first-model.ts';

const out = (file) => readFileSync(new URL(`../../../code/algorithms/${file}`, import.meta.url), 'utf8')
  .replace(/\r\n?/g, '\n').replace(/\n$/, '');
const tenths = (now, before) => {
  const value = Math.floor(now * 10 / before);
  return `${Math.floor(value / 10)}.${value % 10}`;
};

test('01 count.cs と doubling.cs: 4 つの仕事の手数', () => {
  const { constant, linear, pairs, rounds } = m.taskCounts(8);
  assert.equal([
    'n = 8', `一定(1 番目を読む): ${constant} 回`, `比例(1 枚ずつ配る): ${linear} 回`,
    `二重(全員と握手): ${pairs} 回`, `対数(勝ち抜き戦): ${rounds} 回戦`,
  ].join('\n'), out('01-cost/count.out'));
  assert.equal(m.handshakes(8).length, pairs);

  const lines = [];
  let before;
  for (const n of [10, 20, 40, 80, 160]) {
    const now = m.taskCounts(n);
    lines.push(`n = ${n}: 比例 ${now.linear}、二重 ${now.pairs}、対数 ${now.rounds}`);
    if (before) {
      lines.push(`  前の n と比べて 比例 ${tenths(now.linear, before.linear)} 倍、二重 ${tenths(now.pairs, before.pairs)} 倍、対数 +${now.rounds - before.rounds}`);
    }
    before = now;
  }
  assert.equal(lines.join('\n'), out('01-cost/doubling.out'));
});

test('01 umbrella.cs: 見つかる位置で見る本数が変わる', () => {
  const lines = ['赤', '緑', '紫'].map((color) => {
    const { index, looked } = m.scan(m.umbrellas, color);
    return `${color}: ${looked} 本見て、${index >= 0 ? `${index} 番で見つかった` : '見つからない'}`;
  });
  assert.equal(lines.join('\n'), out('01-cost/umbrella.out'));
});

test('01 birthday.cs: 全員と比べる・暦に印を付ける', () => {
  const report = (name, days) => {
    const arrivals = m.birthdayArrivals(days);
    const pairHit = arrivals.find(({ pairMatch }) => pairMatch !== null);
    const boxHit = arrivals.find(({ boxMatch }) => boxMatch);
    const compares = (pairHit ?? arrivals.at(-1)).compares;
    const looks = (boxHit ?? arrivals.at(-1)).looks;
    const answer = (hit) => hit ? '同じ日あり' : '同じ日なし';
    return [
      name,
      `  全員と比べる: ${answer(pairHit)}、比べた ${compares} 回`,
      `  暦に印を付ける: ${answer(boxHit)}、見た ${looks} 回、印の箱 ${m.calendarBoxes} 個`,
    ];
  };
  assert.equal([
    ...report('A 組(6 人)', m.birthdayGroups.a), ...report('B 組(30 人)', m.birthdayGroups.b),
  ].join('\n'), out('01-cost/birthday.out'));
});

test('02 linear.cs と binary.cs: 見た回数', () => {
  const linear = m.linearLooks(m.unsortedTickets, 64);
  assert.equal(`64 番は ${linear.found} 番の位置。${linear.looks.length} 枚見た`, out('02-search/linear.out'));

  const binary = m.binaryLooks(m.sortedTickets, 47);
  const lines = binary.looks.map(({ lo, hi, mid, value }, i) =>
    `${i + 1} 回目: 範囲 ${lo}〜${hi - 1} の真ん中 ${mid} 番 = ${value}`);
  lines.push(`47 番は ${binary.found} 番の位置。${binary.looks.length} 回見た`);
  assert.equal(lines.join('\n'), out('02-search/binary.out'));

  const exercise = [3, 70, 47, 50].map((target) => {
    const { looks, found } = m.binaryLooks(m.sortedTickets, target);
    return `${target}: ${found >= 0 ? `${found} 番` : 'ない'}、${looks.length} 回見た`;
  });
  assert.equal(exercise.join('\n'), out('02-search/ex1.out'));
});

test('02 unsorted.cs と boundary.cs: 並んでいない列と境目', () => {
  const place = (index) => index >= 0 ? `${index} 番の位置` : '見つからない';
  const sorted = [...m.unsortedTickets].sort((a, b) => a - b);
  assert.equal([
    `順に探す: 9 番は ${place(m.linearLooks(m.unsortedTickets, 9).found)}`,
    `半分ずつ: 9 番は ${place(m.binaryLooks(m.unsortedTickets, 9).found)}`,
    `並べ替えた後: ${sorted.join(' ')}`,
    `半分ずつ: 9 番は ${place(m.binaryLooks(sorted, 9).found)}`,
  ].join('\n'), out('02-search/unsorted.out'));

  const lines = [['列', m.heights, 150], ['列', m.heights, 149], ['列', m.heights, 170], ['空の列', [], 150]]
    .map(([name, line, x]) => {
      const start = m.boundaryLooks(line, x).start;
      const end = m.boundaryLooks(line, x + 1).start;
      return `${name}で ${x} cm: ${start < end ? `${start} 番から ${end - start} 人` : `いない。入るなら ${start} 番`}`;
    });
  assert.equal(lines.join('\n'), out('02-search/boundary.out'));
});

test('03 selection・insertion・bubble・compare.cs: 途中の並びと手数', () => {
  const passes = (method) => m.sortSteps(method, m.sortInputs.scattered).filter(({ passEnd }) => passEnd)
    .map(({ array }) => array.join(' '));
  const total = (method, input) => m.sortSteps(method, input).at(-1);

  const selection = passes('selection');
  const selectionLines = out('03-sort/selection.out').split('\n');
  assert.deepEqual(selection, selectionLines.slice(1, -1).map((line) => line.split(' → ')[1]));
  const selectionEnd = total('selection', m.sortInputs.scattered);
  assert.equal(`比べた ${selectionEnd.compares} 回、入れ替えた ${selectionEnd.moves} 回`, selectionLines.at(-1));

  const insertionLines = out('03-sort/insertion.out').split('\n');
  assert.deepEqual(passes('insertion'), insertionLines.slice(1, -1).map((line) => line.split(' → ')[1]));
  const insertionEnd = total('insertion', m.sortInputs.scattered);
  assert.equal(`比べた ${insertionEnd.compares} 回、ずらした ${insertionEnd.moves} 回`, insertionLines.at(-1));

  const bubbleLines = out('03-sort/bubble.out').split('\n');
  assert.deepEqual(passes('bubble'), bubbleLines.slice(1, -1).map((line) => line.split(' → ')[1]));
  const bubbleEnd = total('bubble', m.sortInputs.scattered);
  assert.equal(`比べた ${bubbleEnd.compares} 回、入れ替えた ${bubbleEnd.moves} 回`, bubbleLines.at(-1));

  const sortedInput = [1, 2, 3, 4, 5, 6, 7, 8];
  const compare = [['選ぶ', 'selection'], ['入れる', 'insertion'], ['隣と入れ替え', 'bubble']].map(([name, method]) => {
    const { compares, moves } = total(method, sortedInput);
    return `${name}: 比べた ${compares} 回、動かした ${moves} 回`;
  });
  assert.equal([`入力: ${sortedInput.join(' ')}`, ...compare].join('\n'), out('03-sort/compare.out'));
});

test('03 stable.cs: 同じ地区の中の順番', () => {
  const show = (list) => list.map(({ name, area }) => `${name}${area}`).join(' ');
  const end = (method) => show(m.parcelPasses(method).at(-1).list);
  const stable = [...m.parcels].sort((a, b) => a.area - b.area);
  assert.equal([
    `届いた順: ${show(m.parcels)}`, `選ぶ並べ替え: ${end('selection')}`,
    `入れる並べ替え: ${end('insertion')}`, `OrderBy: ${show(stable)}`,
  ].join('\n'), out('03-sort/stable.out'));
});

test('04 merge-two.cs と merge-sort.cs: 合わせる手数', () => {
  const two = m.mergePicks([3, 9, 14, 20], [5, 9, 11, 30, 31]);
  const lines = two.picks.filter(({ compared }) => compared).map(({ left, right, from, value }) =>
    `左 ${left} と右 ${right} → ${from === 'left' ? '左' : '右'}の ${value}`);
  assert.equal([...lines, `できた束: ${two.merged.join(' ')}`, `比べた ${two.compares} 回`].join('\n'), out('04-divide/merge-two.out'));

  const { events, compares, depth } = m.mergeSortEvents(m.divideInput);
  const trace = events.map(({ kind, lo, hi, depth: level, values }) => {
    const pad = '  '.repeat(level);
    if (kind === 'merge') return `${pad}合わせる → ${values.join(' ')}`;
    const half = Math.floor((hi - lo) / 2);
    return `${pad}分ける ${values.slice(0, half).join(' ')} | ${values.slice(half).join(' ')}`;
  });
  trace.push(`比べた ${compares} 回、借りた箱 ${m.divideInput.length} 個、深さ ${depth}`);
  assert.equal(trace.join('\n'), out('04-divide/merge-sort.out'));
});

test('04 quick-sort.cs と bias.cs: 基準の決め方と深さ', () => {
  const quick = m.quickSortEvents(m.divideInput, 'right');
  const trace = quick.events.map(({ lo, depth, values, pivot }) => {
    const at = pivot - lo;
    const part = (items) => items.length ? items.join(' ') : '-';
    return `${'  '.repeat(depth - 1)}基準 ${values[at]}: ${part(values.slice(0, at))} [${values[at]}] ${part(values.slice(at + 1))}`;
  });
  trace.push(`できた: ${quick.sorted.join(' ')}`, `比べた ${quick.compares} 回、深さ ${quick.depth}`);
  assert.equal(trace.join('\n'), out('04-divide/quick-sort.out'));

  const bias = [['ばらばら', 'scattered'], ['整列済み', 'sorted'], ['全部同じ', 'same']].flatMap(([name, key]) => [
    name,
    ...[['基準は右端', 'right'], ['基準は真ん中', 'middle'], ['3 つに分ける', 'three']].map(([label, rule]) => {
      const { compares, depth } = m.quickSortEvents(m.biasInputs[key], rule);
      return `  ${label}: 比べた ${compares} 回、深さ ${depth}`;
    }),
  ]);
  assert.equal(bias.join('\n'), out('04-divide/bias.out'));
});

test('05 fib-calls.cs と fibTree: 同じ計算をくり返す回数', () => {
  const lines = [5, 10, 20, 25].map((n) => {
    const { value, calls, watched } = m.fibCalls(n);
    return `Fib(${n}) = ${value}、呼んだ ${calls} 回、うち Fib(3) が ${watched} 回`;
  });
  assert.equal(lines.join('\n'), out('05-reuse/fib-calls.out'));
  for (const n of [4, 5, 6]) {
    assert.equal(m.fibTree(n, false).nodes.length, m.fibCalls(n).calls);
    assert.equal(m.fibTree(n, true).nodes.length, 2 * n - 1);
    assert.equal(m.fibTree(n, true).nodes[0].value, m.fibCalls(n).value);
  }
});

test('05 routes-*.cs と memo-trap.cs: 道順の数え方', () => {
  const naive = m.routeCalls(6, 6);
  assert.equal([
    `道順 ${naive.total} 通り`, `Routes を呼んだ ${naive.calls} 回`, `そのうち (2, 2) を聞いた ${naive.asked} 回`,
  ].join('\n'), out('05-reuse/routes-naive.out'));
  const memo = m.routeCalls(6, 6, undefined, -1);
  assert.equal([
    `道順 ${memo.total} 通り`, `Routes を呼んだ ${memo.calls} 回、計算した ${memo.computed} 回`,
  ].join('\n'), out('05-reuse/routes-memo.out'));

  const table = m.routeTable(m.routeMap);
  const rows = table.map((row) => row.map(({ blocked, value }) => String(blocked ? '#' : value).padStart(4)).join(''));
  rows.push(`学校まで ${table.at(-1).at(-1).value} 通り`);
  assert.equal(rows.join('\n'), out('05-reuse/routes-table.out'));

  const trap = ['.#......', '#.......', '........', '........', '........', '........', '........', '........'];
  assert.equal([0, -1].map((empty) => {
    const { total, calls } = m.routeCalls(8, 8, trap, empty);
    return `印が ${empty}: ${total} 通り、呼んだ ${calls} 回`;
  }).join('\n'), out('05-reuse/memo-trap.out'));
});

test('05 地図のマス: 48px と文字の幅を下回らず、入る幅では全体を見せる', () => {
  for (const rem of [16, 20, 24, 32]) {
    for (let width = 240; width <= 1200; width++) {
      const { size, gap, large, scrolls } = m.mapCells(width, 6, rem);
      const at = `${width}px、1rem = ${rem}px`;
      assert.ok(size >= 48 && gap >= 0 && gap <= 3, at);
      // 「工事」の 2 文字(字間 -0.02em)と、左右の枠 1px ずつ
      assert.ok(size >= (large ? 1.15 : 0.95) * rem * 2 * 0.98 + 2, at);
      assert.equal(scrolls, size * 6 + gap * 5 > width, at);
      if (scrolls) assert.equal(size, Math.max(48, Math.ceil(31 * rem / 16)), at);
    }
  }
  assert.deepEqual(m.mapCells(304, 6, 16), { size: 48, gap: 3, large: true, scrolls: false }); // 320px の画面
  assert.deepEqual(m.mapCells(375, 6, 32), { size: 62, gap: 0, large: false, scrolls: false }); // 375px の画面、文字 200%
  assert.equal(m.mapCells(320, 6, 32).scrolls, true); // 320px の画面、文字 200%
  assert.equal(m.mapCells(660, 6, 16).size, 68);
});

test('05 ex2.cs: 硬貨の表', () => {
  const best = m.coinTable([1, 4, 6], 12);
  const line = out('05-reuse/ex2.out').split('\n')[1];
  assert.equal(`枚数${best.map((count) => String(count).padStart(3)).join('')}`, line);
});
