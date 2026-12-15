import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { diagram, trace } from './last-figures.ts';
import { figures as hash } from './last-hash.ts';
import { figures as links } from './last-links.ts';
import { figures as ends } from './last-ends.ts';
import { figures as tree } from './last-tree.ts';
import { figures as priority } from './last-priority.ts';
import { figures as routes } from './last-routes.ts';

const text = path => readFileSync(new URL(path, import.meta.url), 'utf8')
  .trimEnd().replaceAll('\r', '');
const output = name => text('../../../code/algorithms/' + name + '.out');
const last = figure => Object.values(figure.steps.at(-1).values);
const pages = {
  '06-hash': hash, '07-links': links, '08-ends': ends, '09-tree': tree,
  '10-priority': priority, '11-routes': routes,
};

test('分岐・並行・合流と、指定した親だけを結ぶ', () => {
  const map = diagram('経路', [['根','0']], [['左','1'],['右','2']],
    [['左の下','3'],['右の下','4']], [['残す','5',[1]],['孤立','6',[]]],
    [['合流','7']]);
  assert.deepEqual(map.edges, [
    ['r0c0','r1c0'], ['r0c0','r1c1'], ['r1c0','r2c0'], ['r1c1','r2c1'],
    ['r2c1','r3c0'], ['r3c0','r4c0'], ['r3c1','r4c0'],
  ]);
  assert.deepEqual(priority.up.edges.filter(([from]) => from.startsWith('r1')), [
    ['r1c0','r2c0'], ['r1c0','r2c1'], ['r1c1','r2c2'],
  ]);
  assert.throws(() => trace('不足', '説明', [['入力']], [['開始', [0], []]]), /欄数/);
});

for (const [page, figures] of Object.entries(pages)) {
  test(page + ' の図と本文が対応し、どの段階にも全欄の値がある', () => {
    const mdx = text('../../content/docs/algorithms/' + page + '.mdx');
    const references = [...mdx.matchAll(/(?:diagram|props)=\{f\.(\w+)\}/g)];
    assert.deepEqual(references.map(match => match[1]).sort(), Object.keys(figures).sort());
    for (const [key, figure] of Object.entries(figures)) {
      assert.ok(figure.summary.length > 0);
      const ids = figure.rows.flat().map(cell => cell.id);
      assert.equal(new Set(ids).size, ids.length);
      const prop = figure.steps ? 'props' : 'diagram';
      assert.ok(mdx.includes(prop + '={f.' + key + '}'));
      for (const step of figure.steps ?? []) {
        assert.ok(step.note && step.active.length);
        assert.ok(step.active.every(id => ids.includes(id)));
        assert.deepEqual(Object.keys(step.values), ids);
        assert.ok(Object.values(step.values).every(value => value.length > 0));
      }
    }
  });
}

test('段階図の照合、曲順、走査を実行結果と比べる', () => {
  assert.equal(last(hash.loop).at(-1).split(' → ').map(i => '[' + i + ']').join('') + ' なし',
    output('06-hash/probe').split('\n')[1]);
  assert.equal(last(links.splice).at(-1).replaceAll(' → ', '\n'),
    output('07-links/back').split('\n').slice(1).join('\n'));
  assert.equal(last(tree.walk).at(-1).replaceAll('　', '\n'), output('09-tree/grow'));
  assert.equal(last(routes.dfs)[3].replaceAll('、','\n'),
    output('11-routes/visit').split('\n').slice(0, 4).join('\n'));
});

test('区間の最大値、ヒープの交換、更新された到着時間を出力と比べる', () => {
  const peaks = ends.slide.steps.slice(2).map(step => step.values.r4c0);
  assert.deepEqual(peaks, output('08-ends/peaks').split('\n').map(line => line.at(-1) + '人'));
  assert.equal(priority.up.steps.slice(1).map(step =>
    step.values.r3c0.replaceAll('　',' ')).join('\n'), output('10-priority/up'));
  assert.equal(last(priority.down).at(-1).replaceAll('　',' '),
    output('10-priority/down').split('\n')[1]);
  assert.deepEqual(last(routes.cost).slice(1, 4),
    output('11-routes/time').split('\n').slice(1, 4).map(line => line.split(' ')[1]));
});
