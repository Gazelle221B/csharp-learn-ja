// Run the generated examples, practice sheets, placement tasks and all the
// alternatives that can be inserted into a blank using the actual site runner.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { stages, placementIndex, solutionFor } from '../src/data/drill/index.mjs';
import { startStaticServer } from './static-server.mjs';

const site = await startStaticServer();
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(site.url);
  await page.evaluate(async (url) => {
    window.runner = await import(url);
    if (!window.runner.isSupported()) throw new Error('ブラウザで C# を実行できません。');
    await window.runner.preload();
  }, site.url + 'runner/runner.js');
  let correct = 0, alternatives = 0;
  const failures = [];
  const run = (code) => page.evaluate((source) => window.runner.run(source, '', { timeoutMs: 10000 }), code);
  for (const stage of stages) {
    for (let n = 0; n <= placementIndex; n++) {
      const q = stage.make(n);
      const label = `段階${stage.id} / 問題${n}`;
      const expected = q.out ?? q.answer;
      const result = await run(solutionFor(q));
      const matches = (r) => r.ok && r.stdout.replace(/\r?\n$/, '') === expected;
      if (!matches(result)) {
        failures.push([label, expected, result.stdout, result.stderr, result.diagnostics]);
      } else correct++;
      if (q.out === undefined) continue;
      for (const choice of q.choices ?? []) {
        if (choice === q.answer) continue;
        const other = await run(q.code.replace('□', () => choice));
        if (other.timedOut || matches(other)) failures.push([label, choice, other.timedOut ? '時間切れ' : '別解も一致']);
        alternatives++;
      }
    }
    if (stage.id % 10 === 0) console.log(`検証済み ${stage.id}/${stages.length} 段階`);
  }
  for (const failure of failures) console.error(...failure);
  assert.equal(failures.length, 0, '正解の出力や空欄の選択肢を見直してください。');
  assert.equal(correct, stages.length * (placementIndex + 1));
  console.log(`C# の出力 ${correct} 件一致 / 他の選択肢 ${alternatives} 件で正解と区別`);
} finally {
  await browser?.close();
  await site.close();
}
