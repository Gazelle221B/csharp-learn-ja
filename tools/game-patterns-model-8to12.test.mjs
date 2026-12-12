// ゲームプログラミングのパターン 第8〜12回の図が使う計算(src/viz/game-patterns/*-model.ts)から、
// C# の例と同じ書式の文字を作り、code/game-patterns の .out と比べます。
// 図・本文・例が同じ数を見せていることを確かめるためのテストです。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as component from '../src/viz/game-patterns/component-model.ts';
import * as typeObject from '../src/viz/game-patterns/type-object-model.ts';
import * as prototype from '../src/viz/game-patterns/prototype-model.ts';
import * as sandbox from '../src/viz/game-patterns/subclass-sandbox-model.ts';
import * as bytecode from '../src/viz/game-patterns/bytecode-model.ts';

const out = (file) => readFileSync(new URL(`../code/game-patterns/${file}`, import.meta.url), 'utf8')
  .replace(/\r\n?/g, '\n').replace(/\n$/, '');

// ---- 第8回 コンポーネント -------------------------------------------------------------------------------

test('big.cs: 写して作ったヒツジだけが柵を越える', () => {
  assert.equal(component.bigTrace().map((frame) => component.ranchLine(frame)).join('\n'), out('08-component/big.out'));
});

test('parts.cs・message.cs・ex1.cs: 部品を組み合わせた物', () => {
  const lines = (things, frames, options) => component.ranchTrace(things, frames, options).map(component.ranchLine).join('\n');
  assert.equal(lines(component.partsThings, 5), out('08-component/parts.out'));
  assert.equal(lines(component.messageThings, 5, { messages: true }), out('08-component/message.out'));
  assert.equal(lines(component.lambThings, 3), out('08-component/ex1.out'));
  assert.equal(component.ranchTrace(component.fireflyThings, 4)
    .map((frame) => `${component.ranchLine(frame)}  位置 ${frame.things[2].position}`).join('\n'), out('08-component/ex2.out'));
});

test('order.cs: 部品を呼ぶ順で、描く位置が変わる', () => {
  const block = (title, parts) => [title, ...component.orderTrace(parts).lines.map(({ frame, field, position }) => `  ${frame}: ${field}  位置 ${position}`)];
  assert.equal([...block('Wander → Walk → Look の順', component.goodOrder), ...block('Look → Wander → Walk の順', component.badOrder)].join('\n'),
    out('08-component/order.out'));
});

// ---- 第9回 型オブジェクト -------------------------------------------------------------------------------

test('subclass.cs: switch が知らない種類は作れない', () => {
  const show = (layout) => [`並び ${layout}`, ...typeObject.subclassMake(layout)];
  assert.equal([...show('#@#'), ...show('#~@')].join('\n'), out('09-type-object/subclass.out'));
});

test('type-object.cs: 種類のオブジェクトを指すブロック', () => {
  const frames = typeObject.hitTrace(typeObject.baseKinds, '#~@#', 4);
  assert.equal(['左から 1 番目と 4 番目は同じ種類のオブジェクト: True', ...frames.map(({ frame, drawn, score }) => `${frame}: ${drawn}  点 ${score}`)].join('\n'),
    out('09-type-object/type-object.out'));
});

test('data.cs・ex1.cs: 文字から種類を読む', () => {
  const play = (kinds, layout) => {
    const frames = typeObject.hitTrace(kinds, layout);
    return `  並び ${layout} を全部崩すのに ${frames.length} フレーム、点 ${frames.at(-1).score}`;
  };
  const block = (title, text) => [title, ...typeObject.loadKinds(text).map(typeObject.kindLine), play(typeObject.loadKinds(text), '@~#')];
  assert.equal([...block('1 つ目の文字を読む', typeObject.firstData), ...block('かたい の硬さを 2 に変えた文字を読む', typeObject.tunedData)].join('\n'),
    out('09-type-object/data.out'));
  const wood = typeObject.loadKinds('ふつう,#,1,10\nかたい,@,3,30\n木,=,2,20');
  assert.equal([...wood.map(typeObject.kindLine), play(wood, '=#=')].join('\n'), out('09-type-object/ex1.out'));
});

test('parent.cs・ex2.cs: 親の種類から受け継ぐ', () => {
  const block = (title, text) => [title, ...typeObject.loadWithParents(text).map(typeObject.kindLine)];
  assert.equal([...block('1 つ目の文字を読む', typeObject.parentData),
    ...block('かたい の硬さだけを 4 に変えて読む', typeObject.parentData.replace('かたい,@,3,', 'かたい,@,4,'))].join('\n'),
  out('09-type-object/parent.out'));
  assert.equal(typeObject.loadWithParents('ふつう,#,1,10,\nかたい,@,3,30,\n金,$,,100,かたい\n銅,&,2,,かたい').map(typeObject.kindLine).join('\n'),
    out('09-type-object/ex2.out'));
});

test('behavior.cs: 動きはコードに用意し、データは名前で選ぶ', () => {
  const frames = typeObject.hitTrace(typeObject.behaviorKinds, '#*@#', 3);
  assert.equal([`読めない種類: ${typeObject.unreadKind.name}(動き「${typeObject.unreadKind.effect}」はコードに用意されていない)`,
    ...frames.map(({ frame, drawn, score }) => `${frame}: ${drawn}  点 ${score}`)].join('\n'), out('09-type-object/behavior.out'));
});

// ---- 第10回 プロトタイプ --------------------------------------------------------------------------------

test('prototype.cs・ex1.cs: 見本を写して置く', () => {
  const park = prototype.placements.map((placement) => prototype.place(placement));
  assert.equal([`公園: ${prototype.drawPark(park)}`, ...park.map(({ name, x, size }) => `  ${name} 位置 ${x} ${size} 段`),
    `棚の ちび は変わらない: 位置 ${prototype.shelf[0].x} ${prototype.shelf[0].size} 段`].join('\n'), out('10-prototype/prototype.out'));
  assert.equal(`公園: ${prototype.drawPark(prototype.exercisePlacements.map((placement) => prototype.place(placement)))}`, out('10-prototype/ex1.out'));
});

test('shallow.cs・deep.cs・ex2.cs: リストまで写すかどうか', () => {
  const lines = (result) => [result.sample, result.left, result.right].map(prototype.decoratedLine);
  const shallow = prototype.decorate({ deep: false });
  const deep = prototype.decorate({ deep: true });
  assert.equal([...lines(shallow), `見本と左の写しは同じリストを指す: ${shallow.sameList ? 'True' : 'False'}`].join('\n'), out('10-prototype/shallow.out'));
  assert.equal([...lines(deep), `見本と左の写しは同じリストを指す: ${deep.sameList ? 'True' : 'False'}`].join('\n'), out('10-prototype/deep.out'));
  assert.equal(lines(prototype.decorate({ deep: true, items: ['バケツの帽子', 'にんじんの鼻'], xs: [1, 6], added: '手袋' })).join('\n'),
    out('10-prototype/ex2.out'));
});

test('compare.cs: 写した物と、種類を指す物', () => {
  const { copies, sample, pointing, kind } = prototype.compareAfterChange();
  assert.equal([`写した雪だるま: ${copies[0]} 段と ${copies[1]} 段(棚の見本は ${sample} 段)`,
    `種類を指す雪だるま: ${pointing[0]} 段と ${pointing[1]} 段(種類は ${kind} 段)`].join('\n'), out('10-prototype/compare.out'));
});

// ---- 第11回 サブクラス・サンドボックス -------------------------------------------------------------------

const stageLines = (steps) => [`はじめ → ${sandbox.drawStage(sandbox.newStage())}`,
  ...steps.flatMap(({ trick, stage, refused }) => [...refused.map((color) => `  使えない色: ${color}`), `${trick.name} → ${sandbox.drawStage(stage)}`])].join('\n');

test('direct.cs・sandbox.cs・rule.cs: 道具を通して舞台をさわる', () => {
  assert.equal(stageLines(sandbox.perform(sandbox.directProgram, { edge: 'none', forgetApplause: ['回る'] })), out('11-subclass-sandbox/direct.out'));
  assert.equal(stageLines(sandbox.perform(sandbox.sandboxProgram)), out('11-subclass-sandbox/sandbox.out'));
  assert.equal(stageLines(sandbox.perform(sandbox.sandboxProgram, { edge: 'bounce' })), out('11-subclass-sandbox/rule.out'));
});

test('ex1.cs・ex2.cs: 新しい芸と、使える色の見張り', () => {
  assert.equal(stageLines(sandbox.perform([sandbox.walkThree, sandbox.roundTrip])), out('11-subclass-sandbox/ex1.out'));
  assert.equal(stageLines(sandbox.perform([sandbox.spotlight, sandbox.purple], { onlyAllowed: true })), out('11-subclass-sandbox/ex2.out'));
});

test('helpers.cs: 照明の道具を照明係に分ける', () => {
  const lines = sandbox.helpersTrace();
  assert.equal([`はじめ → ${sandbox.drawStage(sandbox.newStage())}`, ...lines.map(({ name, stage }) => `${name} → ${sandbox.drawStage(stage)}`),
    `照明の動き: ${lines.at(-1).stage.lightLog.join('→')}`].join('\n'), out('11-subclass-sandbox/helpers.out'));
});

// ---- 第12回 バイトコード --------------------------------------------------------------------------------

const traceLines = (steps) => steps.map(({ name, stack }) => `  ${name} → ${bytecode.stackText(stack)}`);

test('hardcoded.cs: switch に書いた効果だけが動く', () => {
  assert.equal(bytecode.hardcodedTrace().map(({ square, position, coins }) => `${square} → 位置 ${position}  コイン ${coins}`).join('\n'),
    out('12-bytecode/hardcoded.out'));
});

test('vm.cs: 数の並びを読んでスタックで計算する', () => {
  const doubled = bytecode.run(bytecode.doubleCoinsCode, { position: 0, coins: 3 });
  const forward = bytecode.run(bytecode.forwardCode, doubled.player);
  assert.equal(['コイン2倍  はじめ コイン 3', ...traceLines(doubled.steps), `  おわり コイン ${doubled.player.coins}`,
    '5-2 マス進む  はじめ 位置 0', ...traceLines(forward.steps), `  おわり 位置 ${forward.player.position}`].join('\n'), out('12-bytecode/vm.out'));
});

test('assemble.cs・ex1.cs・ex2.cs: 文字の命令を数の並びに直す', () => {
  const { code } = bytecode.assemble(bytecode.doubleCoinsText);
  assert.deepEqual(code, bytecode.doubleCoinsCode);
  const doubled = bytecode.run(code, { position: 0, coins: 3 });
  assert.equal([`コイン2倍 → 数の並び ${code.join(' ')}`, ...traceLines(doubled.steps), `  おわり コイン ${doubled.player.coins}`,
    `書きまちがい → ${bytecode.assemble(bytecode.typoText).error}`].join('\n'), out('12-bytecode/assemble.out'));
  const back = bytecode.run(bytecode.assemble(bytecode.backText).code, { position: 6, coins: 0 });
  assert.equal(['はじめ 位置 6', ...traceLines(back.steps), `おわり 位置 ${back.player.position}`].join('\n'), out('12-bytecode/ex1.out'));
  const triple = bytecode.run(bytecode.assemble(bytecode.tripleText).code, { position: 0, coins: 4 });
  assert.equal([...traceLines(triple.steps), `おわり コイン ${triple.player.coins}`].join('\n'), out('12-bytecode/ex2.out'));
});

test('board.cs: マスの命令を文字で書いた盤', () => {
  assert.equal(bytecode.boardTrace().map(({ roll, landed, ran, player, goal }) =>
    `さいころ ${roll} → 位置 ${player.position}  コイン ${player.coins}${ran ? `  (位置 ${landed} のマスの命令を動かした)` : ''}${goal ? '  ゴール' : ''}`).join('\n'),
  out('12-bytecode/board.out'));
});

test('guard.cs: まちがった命令でも止まらないように見張る', () => {
  assert.equal(bytecode.guardTrace().map(({ name, result, player }) => `${name} → ${result}  位置 ${player.position}`).join('\n'),
    out('12-bytecode/guard.out'));
});
