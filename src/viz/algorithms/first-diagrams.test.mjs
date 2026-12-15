import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as pages from './first-diagrams.ts';
import {
  biasInputs, binaryLooks, boundaryLooks, fibTree, handshakes, mergeSortEvents, routeCalls, routeMap, routeTable,
  sortSteps, sortedTickets, tournament,
} from './first-model.ts';
import { barWidth, parseCells, routePoints } from './first-still.ts';

const { cost, search, sort, divide, reuse } = pages;
const all = Object.entries(pages).flatMap(([page, figures]) =>
  Object.entries(figures).map(([name, figure]) => ({ name: `${page}.${name}`, figure })));
const out = (file) => readFileSync(new URL(`../../../code/algorithms/${file}.out`, import.meta.url), 'utf8').replaceAll('\r', '');

/** マスの列を、書かれた値だけの文字列に戻す */
const values = (row) => parseCells(row[1]).filter(({ gap }) => !gap).map(({ text }) => text);
const marked = (row, mark) => parseCells(row[1]).filter(({ gap }) => !gap)
  .flatMap((cell, index) => (cell.mark === mark ? [index] : []));
const bar = (figure, group, label) => figure.groups[group][1].find(([name]) => name === label)[1];

test('マスの書き方を読み取る', () => {
  assert.deepEqual(parseCells('39? | _ 3x 工事='), [
    { text: '39', mark: '?' }, { text: '', gap: true }, { text: '' }, { text: '3', mark: 'x' }, { text: '工事', mark: '=' },
  ]);
  assert.deepEqual(parseCells(''), []);
  assert.equal(barWidth(0, 10), 0);
  assert.equal(barWidth(5, 10), 50);
  assert.equal(barWidth(1, 100000), 1);
});

test('どの図にも説明があり、使った記号は凡例にある', () => {
  for (const { name, figure } of all) {
    assert.ok(figure.summary.length > 20, name);
    if (figure.kind === 'cells') {
      const used = new Set(figure.rows.flatMap(([, source]) => parseCells(source).flatMap(({ mark }) => mark ?? [])));
      assert.deepEqual(new Set(Object.keys(figure.legend ?? {})), used, name);
    } else if (figure.kind === 'paths') {
      assert.equal(new Set(figure.routes).size, figure.routes.length, name);
      for (const route of figure.routes) {
        assert.deepEqual(routePoints(route).at(-1), { x: figure.size - 1, y: figure.size - 1 }, `${name}: ${route}`);
      }
    } else if (figure.kind !== 'bars') {
      const ids = figure.rows.map((row) => row.map(({ id }) => id));
      for (const [from, to] of figure.edges) {
        const row = ids.findIndex((items) => items.includes(from));
        assert.ok(row >= 0 && ids[row + 1]?.includes(to), `${name}: ${from} → ${to}`);
      }
    }
  }
});

test('第 1 回: 勝ち抜き戦・握手・暦の数が計算と合う', () => {
  let left = 9;
  for (const row of cost.knockout.rows) {
    assert.equal(values(row).length, left);
    left = Math.trunc((left + 1) / 2);
  }
  assert.equal(cost.triangle.rows.flatMap((row) => values(row).filter(Boolean)).length, 28);
  assert.equal(cost.triangle.rows.flatMap((row) => marked(row, '=')).length, 6);
  for (const [title, figureBars] of cost.twice.groups.slice(3)) {
    assert.deepEqual(figureBars.map(([, value]) => value), [8 * 7 / 2, 16 * 15 / 2], title);
  }
  assert.match(out('01-cost/doubling'), /n = 160: 比例 160、二重 12720/);
  assert.equal(bar(cost.dropped, 1, '本当の回数'), 12720);
  const birthday = out('01-cost/birthday').match(/\d+ (?=回|個)/g).map(Number);
  assert.deepEqual(birthday, [8, 5, 367, 435, 30, 367]);
  assert.deepEqual(cost.trade.groups.map(([, items]) => items.map(([, value]) => value)), [[8, 5], [435, 30], [0, 367]]);
});

function halves(list, target, rows) {
  let lo = 0;
  let hi = list.length;
  for (const row of rows) {
    const shown = values(row).map(Number);
    assert.deepEqual(shown, list);
    const outside = list.flatMap((_, index) => (index < lo || index >= hi ? [index] : []));
    assert.deepEqual(marked(row, 'x'), outside, row[0]);
    if (lo >= hi) return;
    const mid = Math.trunc((lo + hi) / 2);
    const found = list[mid] === target;
    assert.ok(marked(row, found ? '!' : '?').includes(mid), row[0]);
    if (list[mid] < target) lo = mid + 1;
    else hi = mid;
  }
}

test('第 2 回: 捨てた範囲と真ん中が、半分ずつ探す計算と合う', () => {
  const tickets = values(search.halve47.rows[0]).map(Number);
  halves(tickets, 47, search.halve47.rows);
  halves(tickets, 50, search.halve50.rows);
  halves(tickets, 70, search.ex1.rows);
  halves([52, 17, 88, 31, 64, 9, 75, 40], 9, search.unsorted.rows);
  const atLeast = (list, x) => list.filter((value) => value < x).length;
  const heights = values(search.edges.rows[0]).map(Number);
  assert.deepEqual([150, 151, 149, 170].map((x) => atLeast(heights, x)), [3, 6, 3, 8]);
  for (const [row, x] of [[search.edges.rows[0], 150], [search.edges.rows[1], 151], [search.missing.rows[0], 149],
    [search.missing.rows[1], 170], [search.ex2.rows[0], 70], [search.ex2.rows[1], 71], [search.ex2.rows[2], 80]]) {
    assert.equal(marked(row, 'x').length, atLeast(values(row).map(Number), x), row[0]);
  }
  for (const [title, items] of search.repay.groups) {
    const times = Number(title.match(/\d+/)[0]);
    assert.deepEqual(items.map(([, value]) => value), [16 * times, 50 + 5 * times]);
  }
  assert.equal(Math.floor(Math.log2(16)) + 1, bar(search.counts, 0, '半分ずつ'));
  assert.equal(Math.floor(Math.log2(1000)) + 1, bar(search.counts, 1, '半分ずつ'));
});

test('第 3 回: 周ごとの並びが、実行した出力と合う', () => {
  const rounds = (file) => out(file).split('\n').filter((line) => line.includes('→')).map((line) => line.split('→ ')[1].trim());
  assert.deepEqual(sort.selection.rows.slice(1).map((row) => values(row).join(' ')), rounds('03-sort/selection'));
  assert.deepEqual(sort.insertion.rows.slice(1).map((row) => values(row).join(' ')), rounds('03-sort/insertion'));
  assert.equal(values(sort.bubblePass.rows.at(-1)).join(' '), rounds('03-sort/bubble')[0]);
  assert.deepEqual(sort.twoRounds.rows.map((row) => values(row).join(' ')),
    [rounds('03-sort/selection')[1], rounds('03-sort/insertion')[1], rounds('03-sort/bubble')[1]]);
  const list = values(sort.bubblePass.rows[0]).map(Number);
  for (const [index, row] of sort.bubblePass.rows.slice(0, 5).entries()) {
    assert.deepEqual(values(row).map(Number), list);
    assert.deepEqual(marked(row, '?'), [index, index + 1]);
    if (list[index] > list[index + 1]) [list[index], list[index + 1]] = [list[index + 1], list[index]];
  }
  assert.match(out('03-sort/stable'), /選ぶ並べ替え: B1 D1 C2 A2 E3/);
  assert.deepEqual(values(sort.overtaken.rows[2]).map((text) => text.replace('/', '')), ['B1', 'D1', 'C2', 'A2', 'E3']);
});

test('第 4 回: 戻らず左を先に呼ぶと空の区間を繰り返す', () => {
  const lo = 3;
  let hi = 4;
  const calls = Array.from({ length: 3 }, () => {
    const call = `Sort(${lo}, ${hi})`;
    hi = Math.trunc((lo + hi) / 2);
    return call;
  });
  assert.deepEqual(divide.endless.rows.map(([node]) => node.label), calls);
});

test('第 4 回: 束・仕切り・回数が、実行した出力と合う', () => {
  const merged = out('04-divide/merge-sort');
  for (const part of ['3 6', '1 8', '2 7', '4 5', '1 3 6 8', '2 4 5 7', '1 2 3 4 5 6 7 8']) {
    assert.match(merged, new RegExp(`合わせる → ${part}\\n`));
  }
  assert.equal(divide.up.rows.map(([, , note]) => Number(note.match(/\d+/)[0])).reduce((a, b) => a + b), 17);
  assert.match(merged, /比べた 17 回/);
  assert.equal(values(divide.rest.rows[1]).join(' '), out('04-divide/merge-two').match(/できた束: (.+)/)[1]);
  assert.match(out('04-divide/partition'), new RegExp(`^${values(divide.partition.rows.at(-1)).join(' ')}、`));
  assert.match(out('04-divide/quick-sort'), /^基準 4: 3 1 2 \[4\] 7 8 5 6/);
  const counts = out('04-divide/bias').match(/比べた \d+/g).map((text) => Number(text.slice(4)));
  const shown = divide.biased.groups.map(([, items]) => items.map(([, value]) => value));
  assert.deepEqual([...shown[2], ...shown[0], ...shown[1]], counts);
  for (const row of divide.cutoff.rows) assert.deepEqual(values(row), values(divide.cutoff.rows[0]));
});

test('第 5 回: 表と、聞かれた回数が計算と合う', () => {
  const ask = Array.from({ length: 6 }, () => Array(6).fill(0));
  let calls = 0;
  const routes = (r, c) => {
    calls++;
    ask[r][c]++;
    return r === 0 || c === 0 ? 1 : routes(r - 1, c) + routes(r, c - 1);
  };
  assert.equal(routes(5, 5), 252);
  assert.equal(calls, bar(reuse.calls, 0, '記録なし'));
  assert.deepEqual(reuse.repeated.rows.map((row) => values(row).map(Number)), ask.slice(1).map((row) => row.slice(1)));
  const grid = reuse.memoGrid.rows.map((row) => values(row).map((text) => Number(text || 1)));
  for (let r = 1; r < 6; r++) for (let c = 1; c < 6; c++) assert.equal(grid[r][c], grid[r - 1][c] + grid[r][c - 1]);
  const lines = out('05-reuse/routes-table').split('\n').map((line) => line.trim().split(/\s+/));
  for (const [r, row] of reuse.filling.rows.entries()) {
    for (const [c, text] of values(row).entries()) if (text) assert.equal(text.replace('工事', '#'), lines[r][c]);
  }
  const best = out('05-reuse/ex2').split('\n')[1].trim().split(/\s+/).slice(1);
  for (const row of reuse.coins.rows) assert.deepEqual(values(row).slice(0, 8), best.slice(0, 8));
  assert.deepEqual(out('05-reuse/memo-trap').match(/\d+(?= 回)/g).map(Number), reuse.trap.groups[0][1].map(([, value]) => value));
  assert.equal(values(reuse.wrongOrder.rows[1]).join(' '), out('05-reuse/fib-table').split('\n')[0].trim());
});

test('第 1 回: 回戦が増える人数と、30・300・3000 人の比べる回数', () => {
  const people = values(cost.plateau.rows[0]).map(Number);
  const rounds = people.map((n) => tournament(n).length - 1);
  assert.deepEqual(values(cost.plateau.rows[1]).map(Number), rounds);
  const grows = rounds.flatMap((count, index) => (index > 0 && count > rounds[index - 1] ? [index] : []));
  for (const row of cost.plateau.rows) assert.deepEqual(marked(row, '>'), grows, row[0]);
  for (const [label, value] of cost.tenfold.groups[0][1]) {
    const n = Number(label.match(/\d+/)[0]);
    assert.equal(value, n * (n - 1) / 2, label);
  }
  assert.equal(handshakes(30).length, 435);
});

test('第 2 回: 残る枚数・約束・戻る人数・ずらす枚数', () => {
  let left = 1000;
  for (const [label, value] of search.shrink.groups[0][1]) {
    assert.equal(value, left, label);
    left = Math.trunc(left / 2);
  }
  assert.equal(left, 0);

  const heights = values(search.promise.rows[0]).map(Number);
  const { looks, start } = boundaryLooks(heights, 150);
  const states = [{ lo: 0, hi: heights.length }, ...looks.slice(1), { lo: start, hi: start }];
  assert.equal(states.length, search.promise.rows.length);
  for (const [index, row] of search.promise.rows.entries()) {
    const { lo, hi } = states[index];
    assert.deepEqual(values(row).map(Number), heights);
    assert.deepEqual(marked(row, 'x'), heights.flatMap((_, i) => (i < lo ? [i] : [])), row[0]);
    assert.deepEqual(marked(row, '='), heights.flatMap((_, i) => (i >= hi ? [i] : [])), row[0]);
    assert.equal(row[2], `lo = ${lo}、hi = ${hi}`);
  }

  const back = search.walkBack.rows[0];
  const found = Math.trunc((0 + values(back).length) / 2);
  assert.deepEqual(marked(back, '?'), [found]);
  assert.equal(marked(back, '>').length, found);

  const before = values(search.insertCost.rows[0]).filter(Boolean).map(Number);
  const place = before.filter((value) => value < 20).length;
  assert.deepEqual(values(search.insertCost.rows[1]).map(Number), [...before.slice(0, place), 20, ...before.slice(place)]);
  assert.equal(marked(search.insertCost.rows[1], '>').length, before.length - place);
  assert.equal(boundaryLooks(before, 20).looks.length, 3);

  const byNumber = values(search.otherKey.rows[0]).map((text) => text.split('/'));
  const byName = values(search.otherKey.rows[1]).map((text) => text.split('/').reverse());
  assert.deepEqual(byNumber.map(([number]) => Number(number)), byNumber.map(([number]) => Number(number)).sort((a, b) => a - b));
  assert.deepEqual(byName, byNumber.toSorted((a, b) => a[1].localeCompare(b[1], 'ja')));
});

test('第 3 回: 右端の 1 は、1 周に 1 席ずつ左へ動く', () => {
  const list = values(sort.turtle.rows[0]).map(Number);
  for (let round = 0; round < list.length; round++) {
    const row = sort.turtle.rows.find(([label]) => label === (round ? `${round} 周目のあと` : 'はじめ'));
    if (row) assert.deepEqual(values(row).map(Number), list, row[0]);
    assert.equal(list.indexOf(1), list.length - 1 - round);
    for (let i = 0; i < list.length - 1 - round; i++) {
      if (list[i] > list[i + 1]) [list[i], list[i + 1]] = [list[i + 1], list[i]];
    }
  }
});

test('第 4 回: 右端を基準に仕切ると、同じ値の順が逆になる', () => {
  const cards = values(divide.ties.rows[0]).map((text) => text.split('/'));
  let edge = 0;
  for (let i = 0; i < cards.length - 1; i++) {
    if (Number(cards[i][1]) < Number(cards.at(-1)[1])) {
      [cards[edge], cards[i]] = [cards[i], cards[edge]];
      edge++;
    }
  }
  [cards[edge], cards[cards.length - 1]] = [cards.at(-1), cards[edge]];
  assert.deepEqual(values(divide.ties.rows[2]), cards.map((card) => card.join('/')));
  const stable = values(divide.ties.rows[0]).toSorted((a, b) => Number(a.split('/')[1]) - Number(b.split('/')[1]));
  assert.deepEqual(values(divide.ties.rows[1]), stable);
});

test('第 5 回: 6 通り・記録ありで聞かれた回数・工事が終わった表', () => {
  const small = (r, c) => (r === 0 || c === 0 ? 1 : small(r - 1, c) + small(r, c - 1));
  assert.equal(reuse.six.routes.length, small(reuse.six.size - 1, reuse.six.size - 1));

  const ask = Array.from({ length: 6 }, () => Array(6).fill(0));
  const memo = new Map();
  let computed = 0;
  const routes = (r, c) => {
    ask[r][c]++;
    const key = `${r},${c}`;
    if (memo.has(key)) return memo.get(key);
    computed++;
    const value = r === 0 || c === 0 ? 1 : routes(r - 1, c) + routes(r, c - 1);
    memo.set(key, value);
    return value;
  };
  assert.equal(routes(5, 5), 252);
  assert.deepEqual(reuse.askedOnce.rows.map((row) => values(row).map(Number)), ask);
  assert.equal(ask.flat().reduce((a, b) => a + b), 51);
  assert.equal(computed, 35);

  const open = routeMap.map((row, r) => (r === 1 ? row.replace('#', '.') : row));
  const before = routeTable(routeMap);
  const after = routeTable(open);
  assert.equal(before[5][5].value, 31);
  assert.equal(after[5][5].value, 67);
  for (const [r, row] of reuse.opened.rows.entries()) {
    assert.deepEqual(values(row), after[r].map((cell) => (cell.blocked ? '工事' : String(cell.value))), row[0]);
    const changed = after[r].flatMap((cell, c) => (cell.value !== before[r][c].value ? [c] : []));
    assert.deepEqual([...marked(row, '>'), ...marked(row, '!')].sort(), changed, row[0]);
  }
  assert.deepEqual([fibTree(5, false), fibTree(5, true), fibTree(6, true)].map(({ nodes }) => nodes.length), [15, 9, 11]);
});

const numbers = (figure) => figure.groups.map(([, items]) => items.map(([, value]) => value));

test('第 1 回: 握手の内訳・周の数・最良と最悪・箱・座席', () => {
  assert.equal(handshakes(8).length, 28);
  assert.equal(handshakes(16).length, 28 + 28 + 8 * 8);
  const [byOne, byHalf] = cost.laps.rows.map((row) => values(row).map(Number));
  assert.deepEqual(byOne, Array.from({ length: 16 }, (_, i) => 16 - i));
  assert.deepEqual(byHalf, tournament(16));
  assert.deepEqual(cost.laps.rows.map(([, , note]) => note), [`${byOne.length - 1} 周`, `${byHalf.length - 1} 周`]);
  assert.deepEqual(numbers(cost.luck), [[1, 6], [1, 1000]]);
  assert.deepEqual(numbers(cost.boxes), [[6, 30, 300].map((n) => n * (n - 1) / 2), [367, 367, 367]]);
  assert.deepEqual(cost.seatsTwice.rows.flatMap((row) => values(row).map(Number)), Array.from({ length: 36 }, (_, i) => i + 1));
  for (const [r, row] of cost.seatsTwice.rows.entries()) assert.deepEqual(marked(row, '='), r < 3 ? [0, 1, 2] : []);
});

test('第 1〜3 回: 半分にする回数・標準のメソッドが返す位置・列の外へ出る j', () => {
  const [first, second] = cost.halvings.rows.map((row) => values(row).map(Number));
  assert.deepEqual([...first, ...second.slice(1)], tournament(1000));
  assert.equal(tournament(1000).length - 1, 10);

  const heights = values(search.edges.rows[0]).map(Number);
  const same = heights.flatMap((height, i) => (height === 150 ? [i] : []));
  for (const row of search.standard.rows) assert.deepEqual(values(row).map(Number), heights);
  assert.deepEqual(marked(search.standard.rows[0], '!'), [heights.indexOf(150)]);
  assert.deepEqual(marked(search.standard.rows[1], '?'), same);
  assert.deepEqual(marked(search.standard.rows[2], '!'), [boundaryLooks(heights, 150).start]);

  // 左端の「外」を位置 -1 と見て、j の指す席と比べる
  const js = [1, 0, -1];
  for (const [index, row] of sort.offEdge.rows.entries()) {
    assert.deepEqual(marked(row, js[index] < 0 ? 'x' : '?'), [js[index] + 1], row[0]);
    assert.ok(row[2].endsWith(`j = ${js[index]}`));
  }
});

test('第 2 回: 見た回数・範囲の動かし方・写しの位置・入れる場所', () => {
  const [tickets, counts] = search.looks.rows.map((row) => values(row).map(Number));
  assert.deepEqual(tickets, sortedTickets);
  assert.deepEqual(counts, tickets.map((ticket) => binaryLooks(tickets, ticket).looks.length));
  for (const row of search.looks.rows) {
    assert.deepEqual(marked(row, '!'), counts.flatMap((count, i) => (count === 1 ? [i] : [])));
    assert.deepEqual(marked(row, '>'), counts.flatMap((count, i) => (count === Math.max(...counts) ? [i] : [])));
  }
  const mid = Math.trunc((0 + 8) / 2);
  assert.deepEqual(marked(search.sides.rows[0], '?'), [mid]);
  assert.deepEqual(marked(search.sides.rows[1], '>'), [5, 6, 7]);
  assert.deepEqual(marked(search.sides.rows[2], '>'), [0, 1, 2, 3]);

  // hi を 15 から始めると、66 までは見つかり、70 だけ見つからない
  const from = (hi, target) => {
    let lo = 0;
    while (lo < hi) {
      const at = Math.trunc((lo + hi) / 2);
      if (sortedTickets[at] === target) return at;
      if (sortedTickets[at] < target) lo = at + 1;
      else hi = at;
    }
    return -1;
  };
  for (const [index, row] of search.lostEnd.rows.entries()) {
    assert.deepEqual(values(row).map(Number), sortedTickets);
    assert.deepEqual(marked(row, '>'), sortedTickets.flatMap((ticket, i) => (from(16 - index, ticket) === i ? [i] : [])));
  }

  const printed = out('02-search/unsorted');
  assert.equal(values(search.copied.rows[1]).join(' '), printed.match(/並べ替えた後: (.+)/)[1]);
  assert.deepEqual(search.copied.rows.map((row) => marked(row, '!')[0]), [5, 0]);
  assert.match(printed, /順に探す: 9 番は 5 番の位置[\s\S]*9 番は 0 番の位置/);

  const heights = values(search.edges.rows[0]).map(Number);
  for (const [index, x] of [149, 170].entries()) {
    const { start } = boundaryLooks(heights, x);
    assert.deepEqual(values(search.insertAt.rows[index]).map(Number), heights.toSpliced(start, 0, x));
    assert.deepEqual(marked(search.insertAt.rows[index], '!'), [start]);
  }
});

test('第 3 回: 1 枚だけずれた列の回数と、記号を変えた並び', () => {
  for (const [title, items] of sort.oneOff.groups) {
    const list = title.split(' ').map(Number);
    assert.deepEqual(items.map(([, value]) => value),
      ['insertion', 'bubble'].map((method) => sortSteps(method, list).at(-1).compares), title);
  }
  const insert = (stops) => {
    const list = [];
    for (const parcel of ['A/2地区', 'B/1地区', 'C/2地区', 'D/1地区', 'E/3地区']) {
      let j = list.length;
      while (j > 0 && !stops(Number(list[j - 1][2]), Number(parcel[2]))) j--;
      list.splice(j, 0, parcel);
    }
    return list;
  };
  assert.deepEqual(values(sort.orEqual.rows[0]), insert((left, key) => left <= key));
  assert.deepEqual(values(sort.orEqual.rows[1]), insert((left, key) => left < key));
});

test('第 4 回: 並びを変えた回数・深さ・早めにやめた回数', () => {
  const sorted = biasInputs.sorted;
  assert.deepEqual(numbers(divide.steady)[0],
    [...[biasInputs.scattered, sorted, sorted.toReversed()].map((list) => mergeSortEvents(list).compares), 16 * 4]);
  assert.deepEqual(numbers(divide.depths), [16, 10000].map((n) => [Math.ceil(Math.log2(n)), n - 1]));
  const printed = [...out('04-divide/ex2').matchAll(/呼んだ (\d+) 回、合わせた (\d+) 回、比べた (\d+) 回/g)].map((match) => match.slice(1).map(Number));
  assert.deepEqual(numbers(divide.saved), [0, 1, 2].map((i) => printed.map((line) => line[i])));
});

test('第 5 回: 大きさごとの回数・int の上限・0 通りの地図・聞かれないマス', () => {
  const sizes = [4, 6, 8, 10, 12];
  assert.deepEqual(numbers(reuse.sizes), [sizes.map((n) => routeCalls(n, n).calls), sizes.map((n) => routeCalls(n, n, undefined, -1).calls)]);
  const paths = (n) => routeTable(Array(n).fill('.'.repeat(n))).at(-1).at(-1).value;
  assert.deepEqual(numbers(reuse.limit), [[16, 17, 18].map(paths), [2 ** 31 - 1]]);

  const shown = (map) => routeTable(map).map((row) => row.map((cell) => (cell.blocked ? '工事' : String(cell.value))));
  assert.deepEqual(reuse.walled.rows.map(values), shown(['.#..', '#...', '....', '....']));
  assert.deepEqual(reuse.onlyAsked.rows.map(values), shown(routeMap));
  const asked = new Set();
  const visit = (r, c) => {
    const key = `${r},${c}`;
    if (r < 0 || c < 0 || asked.has(key)) return;
    asked.add(key);
    if (routeMap[r][c] === '#' || (r === 0 && c === 0)) return;
    visit(r - 1, c);
    visit(r, c - 1);
  };
  visit(5, 5);
  for (const [r, row] of reuse.onlyAsked.rows.entries()) {
    const open = [0, 1, 2, 3, 4, 5].filter((c) => routeMap[r][c] !== '#' && !asked.has(`${r},${c}`));
    assert.deepEqual(marked(row, '>'), open, row[0]);
  }
});
