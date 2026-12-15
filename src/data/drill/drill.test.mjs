import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { chapters, stages, placementIndex, placementStages, solutionFor, optionsFor, promptFor } from './index.mjs';
import { answerMatches, sheetSize, stageTotal, variantCount } from '../../lib/drill-model.mjs';

test('10章の地図・開始確認・既存レッスンに抜けや重複がない', () => {
  assert.equal(stages.length, stageTotal);
  assert.equal(chapters.length, 10);
  assert.deepEqual(chapters.flatMap(c => c.stages), stages);
  assert.deepEqual(placementStages.map(s => s.id), [5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
  assert.equal(new Set(stages.map(s => s.title)).size, stageTotal);
  for (const [index, stage] of stages.entries()) {
    assert.equal(stage.id, index + 1);
    assert.ok(stage.title && stage.intro && stage.page, stage.id);
    assert.ok(existsSync(new URL(`../../content/docs/${stage.page}.mdx`, import.meta.url)), stage.page);
  }
});

test('見本、1000問、開始確認に同じコードはなく、正解は選択肢に一つだけある', () => {
  const seen = new Map();
  for (const s of stages) {
    for (let i = 0; i <= placementIndex; i++) {
      const q = s.make(i);
      const where = `${s.id} / ${i}`;
      assert.deepEqual(s.make(i), q, where);
      for (const value of [q.code, q.answer, q.hint, q.why, promptFor(q)]) {
        assert.equal(typeof value, 'string', where);
        assert.equal(value, value.trim(), where);
        assert.ok(value.length > 0, where);
      }
      if (i === 0 || i === placementIndex) assert.equal(q.out, undefined, where);
      assert.equal(q.code.split('□').length, q.out === undefined ? 1 : 2, where);
      const code = solutionFor(q).replace(/\s+/gu, '');
      assert.equal(code.includes('□'), false);
      assert.equal(seen.get(code), undefined, `${seen.get(code)} と ${where} が重複`);
      seen.set(code, where);
      assert.doesNotMatch(q.answer, /[\r\n]/);
      if (q.choices) {
        const answers = optionsFor(q);
        assert.deepEqual(answers, optionsFor(q));
        assert.equal(answers.filter(a => answerMatches(a, q.answer)).length, 1, where);
        assert.ok(answers.length >= 2 && new Set(answers).size === answers.length, where);
      } else if (q.out !== undefined) {
        assert.match(q.answer, /^\d+$/, where);
      }
      if (q.out !== undefined) assert.equal(typeof q.out, 'string');
    }
  }
  assert.equal(seen.size, (variantCount * sheetSize + 2) * stageTotal);
});

test('5問の組を替えると答えも変わり、比較問題には真と偽がどちらも出る', () => {
  for (const s of stages) {
    const patterns = new Set();
    for (let set = 0; set < variantCount; set++) {
      const questions = Array.from({ length: sheetSize }, (_, i) => s.make(set * sheetSize + i + 1));
      const outputs = new Set(questions.map(q => q.out ?? q.answer));
      const answers = questions.map(q => q.answer);
      assert.ok(new Set(answers).size > 1, `段階${s.id}で同じ答えが続く`);
      if (s.id >= 16 && s.id <= 20) assert.deepEqual(outputs, new Set(['True', 'False']));
      patterns.add(answers.join(' '));
    }
    assert.ok(patterns.size >= 3, `段階${s.id}で答えの並びが重なる`);
  }
});
