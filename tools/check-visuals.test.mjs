import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkVisuals, hasVisual } from './check-visuals.mjs';

test('counts rendered diagrams and both Markdown image syntaxes', () => {
  for (const source of [
    '<Viz id="step-diagram" caption="流れ" />',
    '<PathLessonMap path="types" />',
    '<KnowledgeMap descriptions />',
    '<LearningPathMap />',
    '<TierCards />',
    '![説明](./picture.png)',
    '![説明][view]\n\n[view]: ./picture.png',
    '<img src="picture.png" alt="説明" />',
    '<svg role="img"><title>説明</title><path d="M0 0h10" /></svg>',
    '<Image src={picture} alt="説明" />',
  ]) assert.equal(hasVisual(source), true, source);
  assert.equal(hasVisual('<svg role="img"><title>説明</title><rect width="4" height="4"></rect></svg>', 'page.md'), true);
  assert.equal(hasVisual('<img src="picture.png" alt="説明">', 'page.md'), true);
});

test('examples, comments, imports and unresolved references do not hide missing visuals', () => {
  for (const source of [
    '```mdx\n<Viz id="sample" />\n```',
    '`<img src="sample.png" />`',
    'import { Viz } from "./components";\n\n文字だけ。',
    '{/* <Viz id="sample" /> */}',
    "{'<img src=\"sample.png\" />'}",
    '![説明][missing]',
    '[image]: ./picture.png',
    '<Run src="sample.cs" />',
    '<svg></svg>',
    '<svg role="img"><title>説明だけ</title></svg>',
    '<img alt="説明" />',
    '<img src="" alt="説明" />',
    '<Viz caption="id が無い" />',
  ]) assert.equal(hasVisual(source), false, source);
  assert.equal(hasVisual('<svg></svg>', 'page.md'), false);
  assert.equal(hasVisual('<img alt="説明">', 'page.md'), false);
  assert.equal(hasVisual('<img src="" alt="説明">', 'page.md'), false);
  assert.equal(hasVisual('<!-- <img src="sample.png"> -->', 'page.md'), false);
});

test('fails on missing visuals, obsolete exceptions, duplicate and nonexistent paths', () => {
  const pages = new Map([['lesson.mdx', true], ['later.mdx', false]]);
  assert.deepEqual(checkVisuals(pages, ['later.mdx']), []);
  assert.match(checkVisuals(pages, []).join('\n'), /絵がありません: later.mdx/);
  assert.match(checkVisuals(pages, ['lesson.mdx', 'later.mdx']).join('\n'), /絵があるので/);
  assert.match(checkVisuals(pages, ['absent.mdx', 'later.mdx']).join('\n'), /存在しません/);
  assert.match(checkVisuals(pages, ['later.mdx', 'later.mdx']).join('\n'), /重複/);
  assert.match(checkVisuals(pages, {}).join('\n'), /配列/);
});
