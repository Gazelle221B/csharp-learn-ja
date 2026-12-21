import assert from 'node:assert/strict';
import { test } from 'node:test';
import { concepts } from '../src/data/concepts.mjs';
import { checkLessons, loadLessons, orderLessons, usedConcepts } from './check-concepts.mjs';
import { buildNavigationData, teachingTargets } from './navigation-data.mjs';
import { parseLesson } from './concept-sources.mjs';

function lesson(slug, body = '', order = 0) {
  const file = 'src/content/docs/' + slug + '.mdx';
  return { slug, file, order, ...parseLesson('---\ntitle: 例\nsidebar:\n  order: ' + order + '\n---\n\n' + body, file) };
}

function fence(body) {
  return '```csharp\n' + body + '\n```';
}

test('sorts the C# paths, course weeks, and Unity series in their own reading order', () => {
  const input = [
    lesson('course/week9/first', '', -1),
    lesson('get-started/first', '', 1),
    lesson('course/week9'),
    lesson('control-flow/first', '', 1),
    lesson('course/week2/second', '', 2),
    lesson('get-started/second', '', 2),
    lesson('course/week2/first', '', 1),
    lesson('course/final-project'),
    lesson('unity/basics/second', '', 2),
    lesson('unity/basics'),
    lesson('unity/basics/first', '', 1),
    lesson('course/week2'),
  ];
  const ordered = orderLessons(input);
  assert.deepEqual(ordered.path.map(({ slug }) => slug), [
    'get-started/first', 'get-started/second', 'control-flow/first',
  ]);
  assert.deepEqual(ordered.course.map(({ slug }) => slug), [
    'course/week2', 'course/week2/first', 'course/week2/second',
    'course/week9', 'course/week9/first', 'course/final-project',
  ]);
  assert.deepEqual(ordered.unity.map(({ slug }) => slug), [
    'unity/basics', 'unity/basics/first', 'unity/basics/second',
  ]);
});

test('applies previews on their page only and requires a link to the teaching page', () => {
  const use = fence('foreach (int n in numbers) { }');
  const preview = lesson('get-started/preview', '順に取り出します。[詳しい説明](../teach/)\n\n' + use);
  const ordered = {
    path: [preview, lesson('get-started/early', use), lesson('get-started/teach', use)],
    course: [], unity: [],
  };
  const registry = [{
    id: 'foreach', name: 'foreach', code: [/\bforeach\s*\(/],
    preview: ['get-started/preview'], introducedIn: { path: 'get-started/teach' },
  }];
  const report = checkLessons(ordered, registry);
  assert.deepEqual(report.findings.map(({ page, status }) => [page, status]), [
    ['get-started/early', 'early'],
  ]);
  ordered.path[0] = lesson('get-started/preview', use);
  assert.throws(() => checkLessons(ordered, registry), /学ぶページへのリンク/);
});

test('inherits the path into Unity and keeps course knowledge independent', () => {
  const use = fence('foreach (int n in numbers) { }\nvoid OnValidate() {}');
  const ordered = {
    path: [lesson('get-started/teach', use)],
    course: [lesson('course/week0', use), lesson('course/week2/teach', use)],
    unity: [lesson('unity', use)],
  };
  const registry = [
    { id: 'foreach', name: 'foreach', code: [/\bforeach\s*\(/],
      introducedIn: { path: 'get-started/teach', course: 'course/week2/teach' } },
    { id: 'callback', name: 'OnValidate', code: [/\bOnValidate\s*\(/], introducedIn: {} },
    { id: 'path-only', name: 'path only', code: [/\bOnValidate\s*\(/],
      introducedIn: { path: 'get-started/teach' } },
  ];
  const report = checkLessons(ordered, registry);
  assert.deepEqual(report.findings.map(({ track, concept, status }) => [track, concept, status]), [
    ['path', 'callback', 'untaught'],
    ['course', 'foreach', 'early'],
    ['course', 'callback', 'untaught'],
    ['course', 'path-only', 'missing-track'],
    ['course', 'callback', 'untaught'],
    ['course', 'path-only', 'missing-track'],
    ['unity', 'callback', 'untaught'],
  ]);
});

test('limits course prerequisites to the paths and lesson that use them', () => {
  const use = fence('var random = new Random(42);\nvar pattern = new Regex("A");\nSpan<int> values;');
  const ordered = {
    path: [
      lesson('get-started/first', use), lesson('practice/project', use),
      lesson('advanced/02-reflection-and-attributes', use), lesson('advanced/03-source-generators', use),
    ],
    course: [lesson('course/week4'), lesson('course/week7')],
    unity: [lesson('unity', use)],
  };
  const registry = [
    { id: 'random', name: 'Random', code: [/\bnew Random\b/],
      introducedIn: { course: 'course/week4' } },
    { id: 'regex', name: 'Regex', code: [/\bnew Regex\b/],
      introducedIn: { course: 'course/week7' } },
    { id: 'span', name: 'Span', code: [/\bSpan</], introducedIn: {} },
  ];
  assert.deepEqual(checkLessons(ordered, registry).findings.map(({ page, concept }) => [page, concept]), [
    ['get-started/first', 'random'], ['get-started/first', 'regex'], ['get-started/first', 'span'],
    ['practice/project', 'regex'], ['practice/project', 'span'],
    ['advanced/02-reflection-and-attributes', 'regex'], ['advanced/02-reflection-and-attributes', 'span'],
    ['advanced/03-source-generators', 'span'],
    ['unity', 'random'], ['unity', 'regex'], ['unity', 'span'],
  ]);
});

test('treats Unity Basics and the explained Unity callbacks as known on game pattern pages only', () => {
  const use = fence('void Update() { }\nvoid FixedUpdate() { }\nvoid LateUpdate() { }\nvar pool = new ObjectPool();');
  const ordered = {
    path: [lesson('get-started/first', use), lesson('game-patterns/01-game-loop', use)],
    course: [],
    unity: ['unity/basics/01-game-objects-and-scripts', 'unity/movement/02-physics', 'unity/movement/04-orbit-camera',
      'unity/object-management/03-reusing-objects'].map((slug) => lesson(slug)),
  };
  const registry = [
    { id: 'unity-update', name: 'Update', code: [/\bvoid\s+Update\s*\(/],
      introducedIn: { unity: 'unity/basics/01-game-objects-and-scripts' } },
    { id: 'fixed-update', name: 'FixedUpdate', code: [/\bvoid\s+FixedUpdate\s*\(/],
      introducedIn: { path: 'game-patterns/01-game-loop', unity: 'unity/movement/02-physics' } },
    { id: 'unity-late-update', name: 'LateUpdate', code: [/\bvoid\s+LateUpdate\s*\(/],
      introducedIn: { unity: 'unity/movement/04-orbit-camera' } },
    { id: 'unity-object-pool', name: 'ObjectPool', code: [/\bnew\s+ObjectPool\b/],
      introducedIn: { unity: 'unity/object-management/03-reusing-objects' } },
  ];
  assert.deepEqual(checkLessons(ordered, registry).findings.map(({ page, concept }) => [page, concept]), [
    ['get-started/first', 'unity-update'], ['get-started/first', 'fixed-update'],
    ['get-started/first', 'unity-late-update'], ['get-started/first', 'unity-object-pool'],
    ['game-patterns/01-game-loop', 'unity-object-pool'],
  ]);
});

test('on Unity pages, a concept that Unity also teaches follows the Unity order, even if a path teaches it', () => {
  // FixedUpdate is taught in game-patterns (a path) and in Movement 2: Basics 1 must not use it.
  const use = fence('private void FixedUpdate() { }\nforeach (var x in xs) { }');
  const ordered = {
    path: [lesson('get-started/first'), lesson('game-patterns/01-game-loop')],
    course: [],
    unity: [lesson('unity/basics/01-game-objects-and-scripts', use), lesson('unity/movement/02-physics', use)],
  };
  const registry = [
    { id: 'fixed-update', name: 'FixedUpdate', code: [/\bvoid\s+FixedUpdate\s*\(/],
      introducedIn: { path: 'game-patterns/01-game-loop', unity: 'unity/movement/02-physics' } },
    // A C# concept (taught on a path only) is still known in Unity; check:tiers checks it against C# Associate.
    { id: 'foreach', name: 'foreach', code: [/\bforeach\s*\(/], introducedIn: { path: 'get-started/first' } },
  ];
  assert.deepEqual(checkLessons(ordered, registry).findings.map(({ page, concept, status, target }) => [page, concept, status, target]), [
    ['unity/basics/01-game-objects-and-scripts', 'fixed-update', 'early', 'unity/movement/02-physics'],
  ]);
});

test('distinguishes term links, physical lines, quiz snippets, and masked code', () => {
  const use = [
    '[デリゲート](../teach/)',
    '',
    fence('// foreach (x in xs)\nConsole.WriteLine("foreach (x in xs)");\nforeach (int x in xs) { }'),
    '',
    '<Quiz questions={[{q:"問題", choices:["`foreach (int n in numbers)`","いいえ"], explain:\n"foreach (int n in numbers) で順に読みます"}]} />',
  ].join('\n');
  const ordered = {
    path: [lesson('get-started/early', use), lesson('get-started/teach')],
    course: [], unity: [],
  };
  const registry = [{
    id: 'foreach', name: 'foreach', code: [/\bforeach\s*\(/], terms: ['デリゲート'],
    introducedIn: { path: 'get-started/teach' },
  }];
  const report = checkLessons(ordered, registry);
  assert.deepEqual(report.findings.map(({ line, kind }) => [line, kind]), [[12, 'fence'], [15, 'quiz'], [16, 'quiz']]);
  assert.equal(report.prose[0].link, '../teach/');
  assert.equal(report.prose[0].line, 7);
});

test('matches typed tuples and lambdas without mistaking parameters or switch arms for them', () => {
  const snippets = [
    'int Add(int x, int y) => x + y;',
    'int n = tag switch { 1 => 2, _ => 0 };',
    '(int Left, int Right) pair = (1, 2);',
    'foreach (var (name, count) in stock) { }',
    'var names = items.Select(item => item.Name);',
  ];
  const ids = new Set(['tuple', 'lambda', 'expression-body', 'switch-expression']);
  const registry = concepts.filter(({ id }) => ids.has(id)).map((item) => ({
    ...item, introducedIn: { path: 'get-started/teach' }, preview: [],
  }));
  const report = checkLessons({
    path: [lesson('get-started/early', fence(snippets.join('\n'))), lesson('get-started/teach')],
    course: [], unity: [],
  }, registry);
  assert.deepEqual(report.findings.map(({ concept, line }) => [concept, line]), [
    ['expression-body', 8], ['switch-expression', 9], ['tuple', 10], ['tuple', 11], ['lambda', 12],
  ]);
});

test('Unity studio inherits Basics only and still checks untaught and advanced Unity APIs', () => {
  const use = fence('void Update() {}\nvoid LateUpdate() {}\nvar pool = new ObjectPool();\nvoid OnValidate() {}');
  const ordered = {
    path: [lesson('get-started/first', use), lesson('unity-studio', use), lesson('unity-studio/03-input', use)],
    course: [],
    unity: [lesson('unity/basics/01-game-objects-and-scripts'), lesson('unity/movement/04-orbit-camera'),
      lesson('unity/object-management/03-reusing-objects')],
  };
  const registry = [
    { id: 'unity-update', name: 'Update', code: [/\bvoid\s+Update\s*\(/],
      introducedIn: { unity: 'unity/basics/01-game-objects-and-scripts' } },
    { id: 'unity-late-update', name: 'LateUpdate', code: [/\bvoid\s+LateUpdate\s*\(/],
      introducedIn: { unity: 'unity/movement/04-orbit-camera' } },
    { id: 'unity-object-pool', name: 'ObjectPool', code: [/\bnew\s+ObjectPool\b/],
      introducedIn: { unity: 'unity/object-management/03-reusing-objects' } },
    { id: 'unknown', name: 'OnValidate', code: [/\bOnValidate\s*\(/], introducedIn: {} },
  ];
  const report = checkLessons(ordered, registry);
  assert.equal(report.findings.length, 10);
  for (const page of ['unity-studio', 'unity-studio/03-input']) {
    assert.deepEqual(report.findings.filter((entry) => entry.page === page).map(({ concept }) => concept),
      ['unity-late-update', 'unity-object-pool', 'unknown']);
  }
});

test('course review stays available before a later path introduction without excusing unrelated paths', () => {
  const use = fence('JsonDocument.Parse(input);');
  const registry = [{ id: 'json', name: 'JSON', code: [/\bJsonDocument\.Parse\b/],
    introducedIn: { path: 'web-apps/04-json', course: 'course/week4' } }];
  const ordered = { path: [lesson('practice/02-todo', use), lesson('advanced/03-source-generators', use),
    lesson('database/01-first', use), lesson('web-apps/04-json', use)],
  course: [lesson('course/week4')], unity: [] };
  assert.deepEqual(checkLessons(ordered, registry).findings.map(({ page, status }) => [page, status]),
    [['database/01-first', 'early']]);
});

test('new path teaching locations and scoped prerequisite links resolve to explained lessons', () => {
  const ordered = loadLessons();
  const targets = teachingTargets(ordered);
  for (const [id, slug, heading] of [
    ['json', 'web-apps/04-json', 'C# の値を本文にして、もう一度読む'],
    ['nameof', 'design-lab/02-cases', '希望と棚を混ぜずに試す'],
    ['split-options', 'design-lab/08-project', 'まず、判定に渡せる形にする'],
    ['fixed-update', 'game-patterns/01-game-loop', 'Unity で使う'],
    ['input-action', 'unity-studio/03-input', '手元の Unity で、遅い PC を作る'],
    ['unity-particle-system', 'unity-studio/08-budget', '空中に、いま何枚あるか'],
    ['unity-late-update', 'unity-studio/02-lifetime', '空のシーンで確かめる'],
    ['unity-former-field-name', 'unity-studio/02-lifetime', '名前を変えても、9 時を失わない'],
  ]) {
    assert.ok(targets.get(id).some((target) => target.track === 'path' && target.slug === slug && target.heading === heading));
  }
  const { byPage } = buildNavigationData();
  assert.ok(byPage.get('practice/02-todo').prior.some(({ concept, target }) => concept.id === 'json' && target.track === 'course'));
  assert.ok(byPage.get('unity-studio/02-lifetime').prior.some(({ concept, target }) =>
    concept.id === 'component' && target.slug === 'unity/basics/01-game-objects-and-scripts'));
  assert.ok(!byPage.get('web-apps/04-json').prior.some(({ concept }) => concept.id === 'component'));
  assert.ok(!byPage.get('unity-studio/03-input').prior.some(({ concept }) => concept.id === 'unity-object-pool'));
  const studio = byPage.get('unity-studio/03-input').prior;
  assert.equal(studio.filter(({ concept }) => concept.id === 'fixed-update').length, 1);
  assert.equal(studio.find(({ concept }) => concept.id === 'fixed-update').target.slug, 'game-patterns/01-game-loop');
});

test('finds TimeSpan on its own in both the Unity track and the C# path', () => {
  const use = fence('TimeSpan delay = default;');
  const registry = concepts.filter(({ id }) => ['date-and-time-types', 'clock-time'].includes(id));
  const taught = 'advanced/06-immutable-text-and-time';
  const clock = 'unity/basics/01-game-objects-and-scripts';
  const ordered = {
    path: [lesson('get-started/early', use), lesson(taught, use), lesson('advanced/07-http-and-json', use)],
    course: [lesson('course/week0', use)],
    unity: [lesson('unity', use), lesson(clock, use), lesson('unity/basics/02-building-a-graph', use)],
  };
  assert.deepEqual(checkLessons(ordered, registry).findings.map(({ page, concept, status }) => [page, concept, status]), [
    ['get-started/early', 'date-and-time-types', 'early'],
    ['course/week0', 'date-and-time-types', 'missing-track'],
    ['unity', 'clock-time', 'early'],
  ]);
  const clockTime = registry.filter(({ id }) => id === 'clock-time');
  const used = (page, track) => [...usedConcepts(page, track, clockTime, new Map())];
  assert.deepEqual(used(ordered.unity[2], 'unity'), ['clock-time']);
  assert.deepEqual(used(ordered.path[2], 'path'), []);
});

test('finds the HTTP timeout check by the type of InnerException, not by the type name alone', () => {
  const registry = concepts.filter(({ id }) => id === 'http-timeout');
  const ordered = {
    path: [
      lesson('get-started/filter', fence('catch (OperationCanceledException ex) when (ex.InnerException is TimeoutException) { }'), 1),
      lesson('get-started/pattern', fence('if (ex is { InnerException: TimeoutException }) { }'), 2),
      lesson('get-started/other', fence('throw new TimeoutException();\ncatch (TimeoutException) { }'), 3),
      lesson('get-started/quiz', '<Quiz questions={[{q:"問題", choices:["`TimeoutException`","いいえ"], explain:"違います"}]} />', 4),
      lesson('advanced/07-http-and-json'),
    ],
    course: [], unity: [],
  };
  assert.deepEqual(checkLessons(ordered, registry).findings.map(({ page }) => page), ['get-started/filter', 'get-started/pattern']);
});
