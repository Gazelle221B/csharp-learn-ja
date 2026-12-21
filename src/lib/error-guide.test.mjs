import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from 'astro/markdown';
import { errorGuide } from '../data/error-guide.mjs';
import {
  chooseErrorGuide, chooseRuntimeGuide, guideAfterPages, guideLearnPages, learnLink, parseRuntimeError, splitCode, stoppedAtText,
} from './error-guide.mjs';
import { firstOnPage, guideAnchors, reachedGuidePages } from './error-guide-pages.mjs';
import { readingOrder, readingTrack } from './reading-order.mjs';

const docs = fileURLToPath(new URL('../content/docs/', import.meta.url));
const entries = readdirSync(docs, { recursive: true }).filter((file) => /\.(?:mdx|md)$/.test(file)).map((file) => {
  const { frontmatter: data, content: body } = parseFrontmatter(readFileSync(join(docs, file), 'utf8'));
  const filePath = file.split(sep).join('/');
  const id = data.slug ?? filePath.replace(/\.(?:mdx|md)$/, '').replace(/\/index$/, '');
  return { id, filePath, data, body };
}).filter(({ data }) => !data.draft);
const pageIds = new Set(entries.map(({ id }) => id));

const error = (id, line = 1) => ({ severity: 'error', id, message: '', line, column: 1 });
const warning = (id) => ({ severity: 'warning', id, message: '', line: 1, column: 1 });

test('表: 番号は重ならず、各項目がそろっている', () => {
  assert.equal(new Set(errorGuide.map(({ id }) => id)).size, errorGuide.length);
  for (const { id, checks, learn, english, sample } of errorGuide) {
    // コンパイルエラーは番号、実行時の例外はランナーが書く型の名前
    assert.match(id, /^(?:CS\d{4}|System(?:\.[A-Z]\w*)*\.[A-Z]\w*Exception)$/);
    assert.ok(english.trim(), id);
    assert.ok(sample.trim(), id);
    assert.ok(typeof learn === 'string' && learn, id);
    assert.ok(Array.isArray(checks) && checks.length, id);
  }
});

test('表: means は 60 字以内の日本語 1 文', () => {
  for (const { id, means } of errorGuide) {
    assert.ok([...means].length <= 60, `${id} ${[...means].length} 字`);
    assert.match(means, /[ぁ-んァ-ン一-龠]/, id);
    assert.ok(means.endsWith('。'), id);
    assert.equal(means.split('。').length, 2, `${id} は 1 文にする`);
    assert.equal(means.split('`').length % 2, 1, `${id} の \` が閉じていない`);
  }
});

test('表: 問いは 3 つまで、文は閉じている', () => {
  for (const { id, checks } of errorGuide) {
    assert.ok(checks.length <= 3, `${id} の問いは ${checks.length} 個`);
    for (const { text } of checks) {
      assert.ok(text.endsWith('。') || text.endsWith('）。'), `${id}: ${text}`);
      assert.equal(text.split('`').length % 2, 1, `${id}: ${text}`);
    }
  }
});

test('表: learn と after のページが実在する', () => {
  for (const { id, learn, checks } of errorGuide) {
    assert.ok(pageIds.has(learn), `${id} の learn ${learn} がありません`);
    for (const { after } of checks) if (after) assert.ok(pageIds.has(after), `${id} の after ${after} がありません`);
  }
});

/** ページの見出し(## と ###)の文字。コードの囲みの中は除く。 */
function headingTexts(id) {
  const { body } = entries.find((entry) => entry.id === id);
  let fenced = false;
  // 画面の見出しは `&lt;` などを文字に戻して出るので、同じ形で比べる
  const decode = (text) => text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
  return body.split(/\r?\n/).flatMap((line) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const match = !fenced && line.match(/^#{2,3} (.+?)\s*$/);
    return match ? [decode(match[1])] : [];
  });
}

test('表: section は learn のページの見出しにある', () => {
  for (const { id, learn, section } of errorGuide) {
    assert.ok(typeof section === 'string' && section, id);
    assert.ok(headingTexts(learn).includes(section), `${id} の section「${section}」が ${learn} の見出しにありません`);
  }
});

test('表: どの番号にも、after の無い問いが 1 つはある(コースのページでも確かめる所が空にならない)', () => {
  for (const { id, checks } of errorGuide) {
    assert.ok(checks.some(({ after }) => !after), id);
    assert.ok(chooseErrorGuide([error(id)]).checks.length >= 1, id);
  }
});

test('表: 受け取る側の言い方は「メソッドが受け取る値」にそろえる', () => {
  for (const { id, checks } of errorGuide) {
    for (const { text } of checks) assert.ok(!text.includes('メソッドを作った所'), `${id}: ${text}`);
  }
  for (const id of ['CS1503', 'CS7036']) {
    assert.ok(errorGuide.find((entry) => entry.id === id).checks.some(({ text }) => text.includes('メソッドが受け取る値')), id);
  }
});

test('表: means は一部の出方を前提にしない', () => {
  const means = (id) => errorGuide.find((entry) => entry.id === id).means;
  // int を受け取る所に 1.5 を渡すときのように、変え方を書けば変えられる出方もある
  assert.ok(means('CS1503').includes('自動では'));
  // using を書いていないなど、作ってあっても今の場所から見えない出方もある
  for (const id of ['CS0246', 'CS1061']) {
    assert.ok(means(id).includes('この場所'), id);
    assert.ok(!means(id).includes('どこにも'), id);
  }
  // プロパティの get でも出る
  assert.ok(!means('CS0161').includes('メソッド'));
});

test('表: CS0117 と CS7036 の前提なしの問いは、英語の文の名前を手がかりにする', () => {
  for (const id of ['CS0117', 'CS7036']) {
    const plain = errorGuide.find((entry) => entry.id === id).checks.filter(({ after }) => !after).map(({ text }) => text);
    assert.ok(plain.some((text) => text.includes("英語の文で `'` に挟まれた")), id);
  }
  // new C { X = 1 } のように . の無い出方もある
  const cs0117 = errorGuide.find((entry) => entry.id === 'CS0117').checks.filter(({ after }) => !after);
  assert.ok(cs0117.every(({ text }) => !text.includes('`.`')), 'CS0117');
  // 抜けた値の確かめも残す
  assert.ok(errorGuide.find((entry) => entry.id === 'CS7036').checks.some(({ text, after }) => !after && text.includes('必要な値')));
});

test('表: after のページは読む順が決まる学習パスにある(コースでは出せない)', () => {
  const ordered = new Set(readingOrder(entries).map(({ id }) => id));
  for (const page of guideAfterPages) {
    assert.ok(ordered.has(page), `${page} は読む順にありません`);
    assert.equal(readingTrack(page), 'path', page);
  }
});

test('表: 03-hello-world の説明表と同じ言い回しを使う', () => {
  const lesson = readFileSync(join(docs, 'get-started/03-hello-world.mdx'), 'utf8');
  const rows = [...lesson.matchAll(/^\| (CS\d{4}) \| (.+?) \|/gm)];
  assert.ok(rows.length >= 4);
  for (const [, id, meaning] of rows) {
    const entry = errorGuide.find((item) => item.id === id);
    assert.ok(entry, `${id} が表にありません`);
    assert.ok(entry.means.includes(meaning), `${id}: 「${entry.means}」に「${meaning}」が入っていない`);
  }
});

test('選ぶ: 1 件目のエラーだけを番号で引く', () => {
  const chosen = chooseErrorGuide([error('CS0103'), error('CS1002', 2)]);
  assert.equal(chosen?.id, 'CS0103');
  assert.equal(chosen.index, 0);
  assert.equal(chosen.more, true);
  assert.equal(chosen.learn, 'get-started/03-hello-world');
  assert.equal(chosen.means, errorGuide.find(({ id }) => id === 'CS0103').means);
});

test('選ぶ: 警告は飛ばし、表示する位置は元の並びで返す', () => {
  const chosen = chooseErrorGuide([warning('CS0219'), error('CS1002')]);
  assert.equal(chosen?.id, 'CS1002');
  assert.equal(chosen.index, 1);
  assert.equal(chosen.more, false);
  assert.equal(chooseErrorGuide([warning('CS0219')]), null);
});

test('選ぶ: 知らない番号やエラー無しでは何も出さない', () => {
  assert.equal(chooseErrorGuide([]), null);
  assert.equal(chooseErrorGuide([error('CS9999')]), null);
  // 1 件目が知らない番号なら、2 件目が表にあっても出さない
  assert.equal(chooseErrorGuide([error('CS9999'), error('CS0103')]), null);
});

test('選ぶ: after 付きの問いは、着いたページの分だけ出す', () => {
  const before = chooseErrorGuide([error('CS0103')]);
  assert.equal(before.checks.length, 2);
  assert.ok(!before.checks.some((text) => text.includes('変数')));
  const after = chooseErrorGuide([error('CS0103')], ['get-started/04-variables-and-types']);
  assert.equal(after.checks.length, 3);
  assert.equal(chooseErrorGuide([error('CS0165')]).checks.length, 1);
  assert.equal(chooseErrorGuide([error('CS0103')]).section, 'よくあるコンパイルエラー');
});

test('読む順: 学習パスでは、そのページより前に読み終えた after だけ(学ぶページ自身では出さない)', () => {
  assert.deepEqual(reachedGuidePages(entries, 'get-started/03-hello-world'), []);
  assert.deepEqual(reachedGuidePages(entries, 'get-started/04-variables-and-types'), []);
  assert.deepEqual(reachedGuidePages(entries, 'get-started/05-strings'), ['get-started/04-variables-and-types']);
  const methods = reachedGuidePages(entries, 'control-flow/06-methods');
  assert.ok(!methods.includes('control-flow/06-methods'));
  assert.ok(methods.includes('control-flow/01-if'));
  assert.ok(!methods.includes('oop/01-classes'));
  // oop/09 より前に読むページの after だけ(types/03-nullable などの後のページは入らない)
  const order = readingOrder(entries).map(({ id }) => id);
  const namespaces = order.indexOf('oop/09-namespaces');
  assert.deepEqual(new Set(reachedGuidePages(entries, 'oop/09-namespaces')),
    new Set(guideAfterPages.filter((id) => order.indexOf(id) < namespaces)));
  assert.ok(!reachedGuidePages(entries, 'oop/09-namespaces').includes('types/03-nullable'));
});

test('読む順: Unity は学習パスを読み終えた前提', () => {
  const unity = readingOrder(entries).find(({ id }) => readingTrack(id) === 'unity');
  assert.ok(unity);
  assert.deepEqual(new Set(reachedGuidePages(entries, unity.id)), new Set(guideAfterPages));
});

test('読む順: コース・リファレンス・毎日5問・不明なページでは after を出さない', () => {
  const course = entries.find(({ id }) => readingTrack(id) === 'course' && id !== 'course');
  assert.ok(course);
  for (const id of [course.id, 'reference/keywords', 'drill', 'about', undefined]) {
    assert.deepEqual(reachedGuidePages(entries, id), [], String(id));
  }
});

test('学ぶリンク: 別のページならそのページを開く', () => {
  const guide = { learn: 'get-started/03-hello-world', section: 'よくあるコンパイルエラー' };
  assert.deepEqual(learnLink(guide, 'get-started/04-variables-and-types', {}), { page: 'get-started/03-hello-world' });
  assert.deepEqual(learnLink(guide, undefined, {}), { page: 'get-started/03-hello-world' });
});

test('学ぶリンク: 今いるページなら見出しへ移り、見出しが無ければリンクを出さない', () => {
  const guide = { learn: 'get-started/03-hello-world', section: 'よくあるコンパイルエラー' };
  assert.deepEqual(learnLink(guide, guide.learn, { よくあるコンパイルエラー: 'よくあるコンパイルエラー' }),
    { anchor: 'よくあるコンパイルエラー', section: 'よくあるコンパイルエラー' });
  assert.equal(learnLink(guide, guide.learn, {}), null);
  assert.equal(learnLink(guide, guide.learn, { 演習: '演習' }), null);
  // 表の持ち物の名前(toString など)を見出しと取り違えない
  assert.equal(learnLink({ ...guide, section: 'toString' }, guide.learn, {}), null);
});

test('見出しの位置: 今いるページを学ぶページにする補足の見出しだけを集める', () => {
  const headings = [
    { text: '入力を受け取る', slug: 'input' },
    { text: 'よくあるコンパイルエラー', slug: 'errors' },
  ];
  assert.deepEqual(guideAnchors('get-started/03-hello-world', headings), { よくあるコンパイルエラー: 'errors' });
  assert.deepEqual(guideAnchors('get-started/04-variables-and-types', headings), {});
  assert.deepEqual(guideAnchors(undefined, headings), {});
  assert.deepEqual(guideAnchors('get-started/03-hello-world', []), {});
  // 実際のページの見出しで、そのページを学ぶページにする補足がみな位置を持つ
  // (ここでは見出しの文字を位置の代わりにする。生成された HTML の id は verify:browser -- --error-guide で確かめる)
  for (const page of guideLearnPages) {
    const anchors = guideAnchors(page, headingTexts(page).map((text) => ({ text, slug: text })));
    for (const { id, learn, section } of errorGuide) {
      if (learn === page) assert.deepEqual(learnLink({ learn, section }, page, anchors), { anchor: section, section }, id);
    }
  }
});

test('学ぶページの一覧は、表の learn を重ねずに持つ', () => {
  assert.deepEqual(new Set(guideLearnPages), new Set(errorGuide.map(({ learn }) => learn)));
  assert.equal(new Set(guideLearnPages).size, guideLearnPages.length);
});

test('バッククオートで囲んだ所をコードとして分ける', () => {
  assert.deepEqual(splitCode('文の終わりの `;` がありません。'), [
    { code: false, text: '文の終わりの ' },
    { code: true, text: ';' },
    { code: false, text: ' がありません。' },
  ]);
  assert.deepEqual(splitCode('記号なし'), [{ code: false, text: '記号なし' }]);
});

test('ページごとのデータは 1 回だけ置く', () => {
  const page = {};
  assert.equal(firstOnPage(page), true);
  assert.equal(firstOnPage(page), false);
  assert.equal(firstOnPage({}), true);
});

test('表: Issue #127 の一覧にあるエラーと例外がそろい、警告は載せない', () => {
  const ids = new Set(errorGuide.map(({ id }) => id));
  const errors = ['CS1002', 'CS1010', 'CS0103', 'CS1503', 'CS0029', 'CS0266', 'CS0246', 'CS1061', 'CS0117', 'CS7036',
    'CS0161', 'CS0165', 'CS0120', 'CS0122', 'CS0019', 'CS8803'];
  const exceptions = ['NullReferenceException', 'FormatException', 'IndexOutOfRangeException', 'DivideByZeroException',
    'InvalidOperationException', 'ArgumentOutOfRangeException', 'Collections.Generic.KeyNotFoundException',
    'InvalidCastException', 'OverflowException'].map((name) => `System.${name}`);
  for (const id of [...errors, ...exceptions]) assert.ok(ids.has(id), `${id} が表にありません`);
  // 警告は実行を止めないので、補足を付けない
  for (const id of ['CS8602', 'CS0219']) assert.ok(!ids.has(id), `${id} は警告です`);
  assert.equal(ids.size, errors.length + exceptions.length);
});

// 本物のランナーが書いた標準エラー(npm run verify:browser で動かした見本の結果)
const stderrOf = {
  format: "System.FormatException: The input string 'abc' was not in a correct format.\n  at Program.cs:line 1",
  keyNotFound: "System.Collections.Generic.KeyNotFoundException: The given key 'Ann' was not present in the dictionary.\n  at Program.cs:line 2",
  // メソッドの中で止まると、止まった行が先に、呼び出した行が後に出る
  nested: 'System.DivideByZeroException: Attempted to divide by zero.\n  at Program.cs:line 5\n  at Program.cs:line 1',
  named: 'System.DivideByZeroException: Attempted to divide by zero.\n  at Show() in Program.cs:line 7\n  at Program.cs:line 1',
  // 自分で標準エラーに書いた行の後に、止まった例外が続く
  afterNote: "note\nSystem.FormatException: The input string 'x' was not in a correct format.\n  at Program.cs:line 2",
  unknown: 'System.NotSupportedException: Specified method is not supported.\n  at Program.cs:line 1',
};

test('例外を読む: 型の名前と、止まった行', () => {
  assert.deepEqual(parseRuntimeError(stderrOf.format), { id: 'System.FormatException', line: 1 });
  assert.deepEqual(parseRuntimeError(stderrOf.keyNotFound), { id: 'System.Collections.Generic.KeyNotFoundException', line: 2 });
  assert.deepEqual(parseRuntimeError(stderrOf.nested), { id: 'System.DivideByZeroException', line: 5 });
  assert.deepEqual(parseRuntimeError(stderrOf.named), { id: 'System.DivideByZeroException', line: 7 });
  assert.deepEqual(parseRuntimeError(stderrOf.afterNote), { id: 'System.FormatException', line: 2 });
  assert.deepEqual(parseRuntimeError(stderrOf.format.replaceAll('\n', '\r\n')), { id: 'System.FormatException', line: 1 });
  // 何回か動かす演習では、版の名前の行が先に来る
  assert.deepEqual(parseRuntimeError(`[TRIAL あり]\n${stderrOf.format}`), { id: 'System.FormatException', line: 1 });
  // 行が分からなければ、型の名前だけ
  assert.deepEqual(parseRuntimeError('System.FormatException: The input string \'abc\' was not in a correct format.'),
    { id: 'System.FormatException' });
  assert.deepEqual(parseRuntimeError('System.InvalidOperationException'), { id: 'System.InvalidOperationException' });
});

test('例外を読む: 1 つ目の例外の行だけを見て、次の例外の行番号は使わない', () => {
  const two = 'System.FormatException: first\nSystem.OverflowException: second\n  at Program.cs:line 9';
  assert.deepEqual(parseRuntimeError(two), { id: 'System.FormatException' });
  assert.equal(parseRuntimeError(`${stderrOf.unknown}\n${stderrOf.format}`).id, 'System.NotSupportedException');
});

test('例外を読む: 例外の行が無ければ null', () => {
  assert.equal(parseRuntimeError(''), null);
  assert.equal(parseRuntimeError('エントリポイントが見つかりませんでした。'), null);
  assert.equal(parseRuntimeError('note\n  at Program.cs:line 3'), null);
  // 「Exception」で終わらない名前や、途中に出る名前は例外の行ではない
  assert.equal(parseRuntimeError('Error: something'), null);
  assert.equal(parseRuntimeError('  System.FormatException: indented'), null);
});

test('例外を選ぶ: 表にある型なら補足と止まった行を返す', () => {
  const chosen = chooseRuntimeGuide({ ok: false, stderr: stderrOf.format });
  const entry = errorGuide.find(({ id }) => id === 'System.FormatException');
  assert.equal(chosen?.id, 'System.FormatException');
  assert.equal(chosen.line, 1);
  assert.equal(chosen.means, entry.means);
  assert.equal(chosen.learn, 'get-started/07-type-conversion');
  assert.equal(chosen.section, entry.section);
  assert.ok(!('more' in chosen) && !('index' in chosen));
  assert.equal(chooseRuntimeGuide({ ok: false, stderr: stderrOf.nested })?.line, 5);
  assert.equal(chooseRuntimeGuide({ ok: false, stderr: stderrOf.keyNotFound })?.id, 'System.Collections.Generic.KeyNotFoundException');
  // 行が分からなければ、行の 1 文は出さない
  assert.ok(!('line' in chooseRuntimeGuide({ ok: false, stderr: 'System.FormatException: x' })));
});

test('例外を選ぶ: 知らない型、成功した実行、例外の無い標準エラーでは何も出さない', () => {
  assert.equal(chooseRuntimeGuide({ ok: false, stderr: stderrOf.unknown }), null);
  // 1 つ目が知らない型なら、2 つ目が表にあっても出さない
  assert.equal(chooseRuntimeGuide({ ok: false, stderr: `${stderrOf.unknown}\n${stderrOf.format}` }), null);
  // 自分で例外の文を書き出しただけなら、止まっていない
  assert.equal(chooseRuntimeGuide({ ok: true, stderr: stderrOf.format }), null);
  assert.equal(chooseRuntimeGuide({ ok: false, stderr: '' }), null);
  assert.equal(chooseRuntimeGuide({ ok: false, stderr: '実行時間の上限に達しました。' }), null);
  // コンパイルエラーの番号は、例外としては引かない
  assert.equal(chooseRuntimeGuide({ ok: false, stderr: 'CS0103: x' }), null);
});

test('例外を選ぶ: after 付きの問いは、着いたページの分だけ出す', () => {
  const stderr = 'System.InvalidOperationException: Queue empty.\n  at Program.cs:line 2';
  assert.equal(chooseRuntimeGuide({ ok: false, stderr }).checks.length, 1);
  assert.equal(chooseRuntimeGuide({ ok: false, stderr }, ['control-flow/05-collections']).checks.length, 2);
  assert.equal(chooseRuntimeGuide({ ok: false, stderr }, ['control-flow/05-collections', 'types/03-nullable']).checks.length, 3);
});

test('止まった行の 1 文', () => {
  assert.equal(stoppedAtText(5), '5 行目で止まりました。');
});
