// ゲームプログラミングのパターン 第18〜19回の図が使う計算(src/viz/game-patterns/*-model.ts)から、
// C# の例と同じ書式の文字を作り、code/game-patterns の .out と比べます。
// 図・本文・例が同じ数を見せていることを確かめるためのテストです。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as singleton from '../src/viz/game-patterns/singleton-model.ts';
import * as locator from '../src/viz/game-patterns/service-locator-model.ts';

const out = (file) => readFileSync(new URL(`../code/game-patterns/${file}`, import.meta.url), 'utf8')
  .replace(/\r\n?/g, '\n').replace(/\n$/, '');

// ---- 第18回 シングルトン --------------------------------------------------------------------------------

test('two-books.cs・singleton.cs: 2 冊の予約帳と、1 冊の予約帳', () => {
  const block = (mode) => {
    const { steps, made } = singleton.bookTrace(mode);
    return [...steps.map(singleton.bookLine), `予約帳を作った数: ${made}`, `受付と売店は同じ予約帳を使う: ${made === 1 ? 'True' : 'False'}`];
  };
  assert.equal(block('two').join('\n'), out('18-singleton/two-books.out'));
  assert.equal(block('one').join('\n'), out('18-singleton/singleton.out'));
  // 2 冊なら区画 3 を 2 組に貸し、1 冊なら 2 組目は断る
  assert.deepEqual(singleton.bookTrace('two').steps.map((step) => step.ok), [true, true, true]);
  assert.deepEqual(singleton.bookTrace('one').steps.map((step) => step.ok), [true, false, true]);
});

test('anywhere.cs: どこからでも書き換えられるまき置き場', () => {
  const { changes, ends } = singleton.woodTrace();
  assert.equal(ends.map((logs, i) => {
    const history = changes.filter((change) => change.night === i + 1).map((change) => change.value).join(' → ');
    return `${i + 1} 晩目: まき ${logs} 本(思っていた数 ${singleton.expectedLogs[i]})  ${history}`;
  }).join('\n'), out('18-singleton/anywhere.out'));
  const code = readFileSync(new URL('../code/game-patterns/18-singleton/anywhere.cs', import.meta.url), 'utf8');
  // 図に出す「Woodpile.Instance を書き換えるクラス」は、例のコードと同じ
  for (const name of singleton.woodClasses) assert.match(code, new RegExp(`class ${name}\\s*\\{\\s*public void \\w+\\(\\) => Woodpile\\.Instance\\.Logs`));
});

test('dice.cs・pass-in.cs: 分け合うさいころと、引数で渡すさいころ', () => {
  const { rolls, total } = singleton.diceTrace(1);
  assert.equal([...rolls.map(singleton.rollLine), `さいころを振った回数: ${total}`].join('\n'), out('18-singleton/dice.out'));
  // 見回りが振らなければ、当たりは 4 回目になる(スライダーの 0 回)
  assert.deepEqual(singleton.diceTrace(0).rolls.filter((roll) => roll.result === '当たり').map((roll) => roll.name), ['くじ 4 回目']);
  const { game, tests } = singleton.passInTrace();
  assert.equal([...game.map((line, i) => `ゲーム ${i + 1} 回目: ${line}`),
    ...tests.map((item) => `テスト「${item.name}」: ${item.actual} → ${item.actual === item.expected ? '合格' : '不合格'}`)].join('\n'),
  out('18-singleton/pass-in.out'));
});

test('order.cs: 先に使われると、設定を変える前の区画の数で作られる', () => {
  const early = singleton.orderTrace(true);
  const text = out('18-singleton/order.out');
  assert.ok(text.includes(`(予約帳を作りました。区画 ${early.count} つ)`));
  assert.ok(text.endsWith(`予約帳の区画の数: ${early.count}(設定は ${early.settings})`));
  assert.equal(singleton.orderTrace(false).count, 8);
});

// ---- 第19回 サービスロケーター ---------------------------------------------------------------------------

test('direct.cs・locator.cs: 直接使う形と、案内所に聞く形', () => {
  assert.equal(['コントローラーあり:', ...locator.riverLines('pad'), 'コントローラーなし(体験版のパソコン):',
    ...locator.riverLines(null, 'コントローラーがつながっていません')].join('\n'), out('19-service-locator/direct.out'));
  assert.equal(['コントローラーのある機械:', ...locator.riverLines('pad'), 'コントローラーのない機械:', ...locator.riverLines('screen')].join('\n'),
    out('19-service-locator/locator.out'));
  assert.equal(['コントローラーのある機械:', ...locator.riverLines('pad'), 'コントローラーのない機械:', ...locator.riverLines('screen')].join('\n'),
    out('19-service-locator/pass-in.out'));
});

test('missing.cs・null-object.cs: 登録し忘れと、何もしない代役', () => {
  assert.equal(['振動係を登録しないで始める:', ...locator.riverLines(null)].join('\n'), out('19-service-locator/missing.out'));
  assert.equal(['振動係を登録しないで始める:', ...locator.riverLines('none'), `何もしない振動係が受けた頼み: ${locator.strengths().length} 回`,
    'コントローラーをつないで登録する:', ...locator.riverLines('pad')].join('\n'), out('19-service-locator/null-object.out'));
});

test('logged.cs・test.cs: 記録を足す代役と、テストの代役', () => {
  assert.equal(['ふつうに遊ぶ:', ...locator.riverLines('pad'), '記録を足す:', ...locator.riverLines('pad'), `記録: ${locator.logEntries().join('・')}`].join('\n'),
    out('19-service-locator/logged.out'));
  const written = locator.strengths().join(', ');
  assert.equal([...locator.riverLines('recording'), `書き留めた強さ: ${written}`, `テスト「岩 3・急流 1・ゴール 5」: ${written === '3, 1, 5' ? '合格' : '不合格'}`].join('\n'),
    out('19-service-locator/test.out'));
});

test('ex1.cs・ex2.cs: 何もしない写真係と、記録する写真係', () => {
  assert.equal(['写真係を登録しないで下る:', `何もしない写真係が受けた頼み: ${locator.tripScenes.length} 回`, '写真係を登録して下る:',
    ...locator.tripScenes.map((scene) => `  パシャ: ${scene}`)].join('\n'), out('19-service-locator/ex1.out'));
  assert.equal([...locator.loggedScenes.map((scene) => `  パシャ: ${scene}`), `記録: ${locator.loggedScenes.join('・')}`].join('\n'),
    out('19-service-locator/ex2.out'));
});
