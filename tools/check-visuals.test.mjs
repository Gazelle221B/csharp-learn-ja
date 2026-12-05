import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkVisuals, hasVisual } from './check-visuals.mjs';

test('counts rendered diagrams and both Markdown image syntaxes', () => {
  for (const source of [
    '<Viz id="step-diagram" caption="流れ" />',
    '<PathLessonMap path="types" />',
    '<KnowledgeMap descriptions />',
    '![説明](./picture.png)',
    '![説明][view]\n\n[view]: ./picture.png',
    '<img src="picture.png" alt="説明" />',
    '<svg role="img"><title>説明</title></svg>',
  ]) assert.equal(hasVisual(source), true, source);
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
  ]) assert.equal(hasVisual(source), false, source);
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
