import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from 'astro/markdown';
import { errorGuide } from '../data/error-guide.mjs';
import {
  chooseErrorGuide, chooseGuide, chooseRuntimeGuide, guideAfterPages, guideLearnPages, learnLink, splitCode, stoppedAtText,
} from './error-guide.mjs';
import { firstOnPage, guideAnchors, reachedGuidePages } from './error-guide-pages.mjs';
import { combineVariantRuns } from './grading.mjs';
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

test('表: learn・after・from・later のページが実在する', () => {
  for (const { id, learn, checks, later } of errorGuide) {
    assert.ok(pageIds.has(learn), `${id} の learn ${learn} がありません`);
    if (later) assert.ok(pageIds.has(later.learn), `${id} の later ${later.learn} がありません`);
    for (const { after, from } of checks) {
      if (after) assert.ok(pageIds.has(after), `${id} の after ${after} がありません`);
      if (from) assert.ok(pageIds.has(from), `${id} の from ${from} がありません`);
      assert.ok(!(after && from), `${id}: after と from は 1 つの問いに 1 つだけ`);
    }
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

test('表: section は learn のページの見出しにある(later も)', () => {
  for (const { id, learn, section, later } of errorGuide) {
    assert.ok(typeof section === 'string' && section, id);
    assert.ok(headingTexts(learn).includes(section), `${id} の section「${section}」が ${learn} の見出しにありません`);
    if (later) {
      assert.ok(headingTexts(later.learn).includes(later.section), `${id} の later.section「${later.section}」が ${later.learn} の見出しにありません`);
    }
  }
});

test('表: later の学ぶページは、読む順で learn より後', () => {
  const order = readingOrder(entries).map(({ id }) => id);
  for (const { id, learn, later } of errorGuide) {
    if (later) assert.ok(order.indexOf(learn) < order.indexOf(later.learn), id);
  }
});

test('表: どの番号にも、after も from も無い問いが 1 つはある(コースのページでも確かめる所が空にならない)', () => {
  for (const { id, checks } of errorGuide) {
    assert.ok(checks.some(({ after, from }) => !after && !from), id);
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
  // 「文字列」で学ぶ書式({number:Q} など)でも、「型変換」で学ぶ int.Parse でも出る
  assert.ok(means('System.FormatException').includes('読み取'));
  assert.ok(means('System.FormatException').includes('見た目を整える'));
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
    for (const { id, learn, section, later } of errorGuide) {
      for (const link of later ? [{ learn, section }, later] : [{ learn, section }]) {
        if (link.learn === page) assert.deepEqual(learnLink(link, page, anchors), { anchor: link.section, section: link.section }, id);
      }
    }
  }
});

test('学ぶページの一覧は、表の learn と later を重ねずに持つ', () => {
  assert.deepEqual(new Set(guideLearnPages),
    new Set(errorGuide.flatMap(({ learn, later }) => later ? [learn, later.learn] : [learn])));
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

/** ランナーが返す、実行を止めた例外(npm run verify:browser で本物のランナーの形を確かめる)。 */
const stopped = (type, line) => ({ ok: false, stdout: '', stderr: '', diagnostics: [], timedOut: false,
  exception: line ? { type, line } : { type } });

test('例外を選ぶ: 表にある型なら補足と止まった行を返す', () => {
  const chosen = chooseRuntimeGuide(stopped('System.FormatException', 1));
  const entry = errorGuide.find(({ id }) => id === 'System.FormatException');
  assert.equal(chosen?.id, 'System.FormatException');
  assert.equal(chosen.kind, 'runtime');
  assert.equal(chosen.line, 1);
  assert.equal(chosen.means, entry.means);
  assert.ok(!('more' in chosen) && !('index' in chosen));
  assert.equal(chooseRuntimeGuide(stopped('System.DivideByZeroException', 5))?.line, 5);
  assert.equal(chooseRuntimeGuide(stopped('System.Collections.Generic.KeyNotFoundException', 2))?.id,
    'System.Collections.Generic.KeyNotFoundException');
  // 行が分からなければ、行の 1 文は出さない
  assert.ok(!('line' in chooseRuntimeGuide(stopped('System.FormatException'))));
});

test('例外を選ぶ: 知らない型、止まっていない実行では何も出さない', () => {
  assert.equal(chooseRuntimeGuide(stopped('System.NotSupportedException', 1)), null);
  // 自分で作った例外の型(class Stop : Exception)
  assert.equal(chooseRuntimeGuide(stopped('Stop', 1)), null);
  assert.equal(chooseRuntimeGuide({ ok: true, stderr: '' }), null);
  assert.equal(chooseRuntimeGuide({ ok: false, stderr: '実行時間の上限に達しました。' }), null);
  // コンパイルエラーの番号は、例外としては引かない
  assert.equal(chooseRuntimeGuide(stopped('CS0103')), null);
});

test('例外を選ぶ: 標準エラーの文字は読まず、ランナーが返した止まった例外だけを使う', () => {
  // 例: Console.Error.WriteLine("System.FormatException: 前の記録"); の後に 0 で割る
  const note = { ...stopped('System.DivideByZeroException', 2),
    stderr: 'System.FormatException: 前の記録\nSystem.DivideByZeroException: Attempted to divide by zero.\n  at Program.cs:line 2' };
  assert.equal(chooseRuntimeGuide(note)?.id, 'System.DivideByZeroException');
  // 止まらなかった実行の標準エラーに例外の文があっても、出さない
  assert.equal(chooseRuntimeGuide({ ok: true, stderr: 'System.FormatException: x\n  at Program.cs:line 1' }), null);
  // 例: int.Parse("a\n  at Program.cs:line 99\nb"); 例外の文の中の「line 99」を止まった行にしない
  const multiline = { ...stopped('System.FormatException', 1),
    stderr: "System.FormatException: The input string 'a\n  at Program.cs:line 99\nb' was not in a correct format.\n  at Program.cs:line 1" };
  assert.equal(chooseRuntimeGuide(multiline)?.line, 1);
});

test('例外を選ぶ: 何回か動かす演習では、最初に止まった回の例外だけを見る', () => {
  const variants = [{ label: 'TRIAL あり', define: 'TRIAL' }, { label: 'TRIAL なし' }];
  // TRIAL の側は自分で作った例外(表に無い)で止まり、もう片方は int.Parse("abc") で止まる
  const combined = combineVariantRuns(variants, [stopped('Stop', 4), stopped('System.FormatException', 6)]);
  // 先頭に足した #define の 1 行を引いて、書いたコードの行に戻す
  assert.deepEqual(combined.exception, { type: 'Stop', line: 3 });
  assert.equal(chooseGuide(combined), null);
  // 最初の回が止まらなければ、次に止まった回の例外を見る。足した行の無い回は行をそのまま使う
  const ran = { ok: true, stdout: 'A\n', stderr: '', diagnostics: [], timedOut: false };
  const second = combineVariantRuns(variants, [ran, stopped('System.FormatException', 6)]);
  assert.deepEqual(second.exception, { type: 'System.FormatException', line: 6 });
  assert.equal(chooseGuide(second)?.id, 'System.FormatException');
  // どの回も止まらなければ、例外を持たない
  assert.ok(!('exception' in combineVariantRuns(variants, [ran, ran])));
});

test('1 回の結果に補足は 1 つ: コンパイルエラーを先に、無ければ止まった例外', () => {
  // 例: TRIAL の側に console.WriteLine("A");、もう片方に int.Parse("abc");
  const both = { ...stopped('System.FormatException', 1), diagnostics: [error('CS0103')] };
  const chosen = chooseGuide(both);
  assert.equal(chosen?.id, 'CS0103');
  assert.equal(chosen.kind, 'compile');
  // 1 件目のエラーが表に無い番号なら、止まった例外の補足にも替えない
  assert.equal(chooseGuide({ ...both, diagnostics: [error('CS9999')] }), null);
  // 警告だけなら、止まった例外を見る
  assert.equal(chooseGuide({ ...both, diagnostics: [warning('CS8602')] })?.id, 'System.FormatException');
  assert.equal(chooseGuide({ diagnostics: [warning('CS0219')] }), null);
});

test('例外を選ぶ: after 付きの問いは、着いたページの分だけ出す', () => {
  const queue = stopped('System.InvalidOperationException', 2);
  assert.equal(chooseRuntimeGuide(queue).checks.length, 1);
  assert.equal(chooseRuntimeGuide(queue, ['control-flow/05-collections']).checks.length, 2);
  assert.equal(chooseRuntimeGuide(queue, ['control-flow/05-collections', 'types/03-nullable']).checks.length, 3);
});

/** 学習パスのそのページで出す補足。 */
const guideOn = (page, type) => chooseRuntimeGuide(stopped(type, 1), reachedGuidePages(entries, page), page);

test('書式の例外: 「文字列」では書式の問いと書式の見出し、「型変換」から先では Parse の問いと Parse の見出し', () => {
  const strings = guideOn('get-started/05-strings', 'System.FormatException');
  assert.equal(strings.learn, 'get-started/05-strings');
  assert.equal(strings.section, '文字列補間と書式指定');
  assert.ok(strings.checks.some((text) => text.includes('書式')));
  assert.ok(!strings.checks.some((text) => text.includes('Parse')), '「文字列」では Parse をまだ学んでいない');
  // 「文字列」のページでは、まだ読んでいない「型変換」へ送らない
  assert.notEqual(strings.learn, 'get-started/07-type-conversion');
  for (const page of ['get-started/07-type-conversion', 'control-flow/01-if']) {
    const later = guideOn(page, 'System.FormatException');
    assert.equal(later.learn, 'get-started/07-type-conversion', page);
    assert.equal(later.section, '文字列を数値に変える', page);
    assert.equal(later.checks.length, 3, page);
  }
  // コースのページでは、前提なしの問いだけ
  const course = entries.find(({ id }) => readingTrack(id) === 'course' && id !== 'course');
  assert.equal(guideOn(course.id, 'System.FormatException').checks.length, 1);
});

test('範囲の外の例外: 「文字列」では Substring の始めの位置と長さを見る問いが出る', () => {
  const strings = guideOn('get-started/05-strings', 'System.ArgumentOutOfRangeException');
  assert.equal(strings.learn, 'get-started/05-strings');
  assert.equal(strings.section, 'よく使うメソッド');
  assert.equal(strings.checks.length, 2);
  assert.ok(strings.checks.some((text) => text.includes('Substring') && text.includes('始めの位置') && text.includes('長さ')));
  // 「文字列」より前のページ、どのページでも出る問いには、まだ学んでいない `[ ]` やリストを使わない
  for (const text of guideOn('get-started/04-variables-and-types', 'System.ArgumentOutOfRangeException').checks) {
    assert.ok(!text.includes('[ ]') && !text.includes('Substring') && !text.includes('リスト'), text);
  }
  const lists = guideOn('control-flow/05-collections', 'System.ArgumentOutOfRangeException');
  assert.equal(lists.learn, 'control-flow/05-collections');
  assert.equal(lists.section, 'List<T>: 増減できる配列');
  assert.equal(lists.checks.length, 3);
});

test('from の問いは学ぶページの中から、after の問いはそのページを読み終えてから出す', () => {
  // 03 の CS0103 の after(04)は 04 の中ではまだ出さない
  assert.equal(chooseErrorGuide([error('CS0103')], reachedGuidePages(entries, 'get-started/04-variables-and-types'),
    'get-started/04-variables-and-types').checks.length, 2);
  // 「文字列」より前では、from が「文字列」の問いは出さない
  assert.equal(guideOn('get-started/04-variables-and-types', 'System.FormatException').checks.length, 1);
  assert.equal(guideOn('get-started/04-variables-and-types', 'System.FormatException').learn, 'get-started/05-strings');
});

test('止まった行の 1 文', () => {
  assert.equal(stoppedAtText(5), '5 行目で止まりました。');
});
