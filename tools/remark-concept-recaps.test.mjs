import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createProcessor } from '@mdx-js/mdx';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { remarkCourseCheckpoint } from './remark-course-checkpoint.mjs';
import { excludeAIAnswers } from '../src/lib/ai/exclude-answers.mjs';
import { addConceptRecaps, remarkConceptRecaps } from './remark-concept-recaps.mjs';

function prior(id, peek = [id], terms = []) {
  return { concept: { id, name: id, peek, terms }, target: { slug: 'get-started/teach', title: '学ぶページ', heading: '見出し', anchor: '見出し' } };
}

function recapData(items) {
  return Object.fromEntries(items.map(({ concept }) => [concept.id, { recap: 'ここで思い出せます。', example: 'Console.WriteLine(1);' }]));
}

function nodes(tree, predicate) {
  const found = [];
  function visit(node) {
    if (predicate(node)) found.push(node);
    for (const child of node.children ?? []) visit(child);
  }
  visit(tree);
  return found;
}

function triggers(tree) {
  return nodes(tree, (node) => node.attributes?.some(({ name }) => name === 'data-nav-recap'));
}

const processor = createProcessor();

test('recaps require prior learning and text, use exact inline spellings, and occur once', () => {
  const items = [prior('foreach'), prior('if')];
  const tree = processor.parse('`foreach (int n in numbers)` と `if`。\n\n`foreach`。\n\n`foreach`。\n\n`future`。');
  const selected = addConceptRecaps(tree, items, { foreach: recapData(items).foreach });
  assert.deepEqual(selected, ['foreach']);
  assert.equal(triggers(tree).length, 1);
  assert.equal(triggers(tree)[0].children[0].value, 'foreach');
  const card = nodes(tree, (node) => node.name === 'aside')[0];
  assert.ok(card.attributes.some(({ name, value }) => name === 'role' && value === 'dialog'));
  assert.ok(card.attributes.some(({ name }) => name === 'data-ai-exclude'));
  assert.equal(nodes(card, (node) => node.name === 'a')[0].attributes.find(({ name }) => name === 'href').value,
    '/csharp-learn-ja/get-started/teach/#' + encodeURIComponent('見出し'));
});

test('recaps skip headings, links, code blocks, quiz, exercise, problem and excluded panels', () => {
  const item = prior('foreach', ['foreach'], ['繰り返し']);
  const forbidden = [
    '# `foreach`', '[`foreach`](./)', '```csharp\nforeach\n```',
    '<Quiz>\n\n`foreach`\n\n</Quiz>', '<Exercise>\n\n`foreach`\n\n</Exercise>', '<Problem>\n\n`foreach`\n\n</Problem>',
    '<div data-ai-exclude>\n\n`foreach`\n\n</div>', '<aside className="tldr">\n\n`foreach`\n\n</aside>',
    '<section aria-label="学習目標">\n\n`foreach`\n\n</section>', '<Checkpoint>\n\n`foreach`\n\n</Checkpoint>',
  ];
  const tree = processor.parse(forbidden.join('\n\n'));
  assert.deepEqual(addConceptRecaps(tree, [item], recapData([item])), []);
  assert.equal(triggers(tree).length, 0);
});

test('oldest concepts win paragraph and page budgets, independently of occurrence order', () => {
  const items = Array.from({ length: 12 }, (_, index) => prior(`term${index}`));
  const tree = processor.parse('`term11` と `term0`。\n\n' + items.slice(1, 11).map(({ concept }) => '`' + concept.id + '`。').join('\n\n'));
  assert.deepEqual(addConceptRecaps(tree, items, recapData(items)), items.slice(0, 8).map(({ concept }) => concept.id));
  assert.equal(triggers(tree).length, 8);
  assert.equal(nodes(tree, (node) => node.name === 'aside').length, 8);
});

test('excluded containers also exclude deeply nested inline code and terms', () => {
  const item = prior('foreach', ['foreach'], ['繰り返し']);
  const containers = [
    ['Quiz', ''], ['Exercise', ''], ['Problem', ''], ['summary', ''],
    ['a', ' href="./"'], ['h2', ''], ['div', ' data-ai-exclude'],
    ['aside', ' className="tldr"'], ['section', ' aria-label="学習目標"'],
    ['Checkpoint', ''], ['LearningCheckpoint', ''], ['div', ' data-checkpoint'],
    ['section', ' aria-label="ここまでの整理"'],
  ];
  for (const [name, attributes] of containers) {
    const tree = processor.parse(`<${name}${attributes}>\n\n<div>\n\n<p><span><strong>繰り返し <code>foreach</code></strong></span></p>\n\n</div>\n\n</${name}>`);
    assert.deepEqual(addConceptRecaps(tree, [item], recapData([item])), [], name);
    assert.equal(triggers(tree).length, 0, name);
  }
  const tree = processor.parse('# **繰り返し**\n\n[**繰り返し** `foreach`](./)');
  assert.deepEqual(addConceptRecaps(tree, [item], recapData([item])), []);
});

test('the remark entry point attaches cards to Markdown and MDX documents', () => {
  const transform = remarkConceptRecaps();
  for (const extension of ['md', 'mdx']) {
    const tree = processor.parse('`Console.WriteLine` を使います。');
    transform(tree, { path: `/project/src/content/docs/get-started/04-variables-and-types.${extension}` });
    assert.equal(nodes(tree, (node) => node.attributes?.some(({ name }) => name === 'data-nav-recap')
      || Object.hasOwn(node.data?.hProperties ?? {}, 'data-nav-recap')).length, 1, extension);
  }
});

test('plain Markdown renders recap buttons, GFM and answer exclusions together', async () => {
  const markdown = await createMarkdownProcessor({
    syntaxHighlight: false,
    gfm: true,
    remarkPlugins: [excludeAIAnswers, remarkConceptRecaps],
  });
  const result = await markdown.render([
    '`Console.WriteLine` を使います。',
    '| 名前 | 値 |\n| --- | --- |\n| 入力 | 1 |',
    '出力\n\n```text\nANSWER\n```',
    '<details><summary>解答例</summary>ANSWER</details>',
  ].join('\n\n'), { fileURL: new URL('../src/content/docs/get-started/04-variables-and-types.md', import.meta.url) });
  assert.match(result.code, /<button[^>]*data-nav-recap=/);
  assert.match(result.code, /<aside[^>]*data-nav-card=/);
  assert.match(result.code, /<table>/);
  assert.match(result.code, /<div data-ai-exclude=""><pre><code class="language-text">ANSWER/);
  assert.match(result.code, /<details data-ai-exclude=""><summary>解答例<\/summary>/);
});

test('plain Markdown course checkpoints preserve the heading and insertion position', async () => {
  const markdown = await createMarkdownProcessor({ syntaxHighlight: false, remarkPlugins: [remarkCourseCheckpoint] });
  const result = await markdown.render('はじめに。\n\n## 今週の課題\n\n課題です。', {
    fileURL: new URL('../src/content/docs/course/week0/index.md', import.meta.url),
  });
  assert.match(result.code, /<div data-course-checkpoint=""><\/div>\s*<h2 id="今週の課題">/);
});

test('plain Markdown solution marking respects quoted attributes and existing exclusions', async () => {
  const markdown = await createMarkdownProcessor({ syntaxHighlight: false, remarkPlugins: [excludeAIAnswers] });
  const result = await markdown.render('<details title="a > b" data-ai-exclude><summary>解答例</summary>ANSWER</details>', {
    fileURL: new URL('../src/content/docs/example.md', import.meta.url),
  });
  assert.equal((result.code.match(/data-ai-exclude/g) ?? []).length, 1);
  assert.match(result.code, /title="a > b"/);
});

test('the first occurrence stays authoritative when its paragraph budget was used', () => {
  const items = [prior('old'), prior('recent')];
  const tree = processor.parse('`recent` と `old`。\n\n`recent`。');
  assert.deepEqual(addConceptRecaps(tree, items, recapData(items)), ['old']);
});

test('plain terms, list items and table cells receive triggers while preserving their text', () => {
  const items = [prior('arrays', [], ['配列']), prior('if'), prior('loops')];
  const tree = {
    type: 'root', children: [
      { type: 'paragraph', children: [{ type: 'text', value: 'この配列を読みます。' }] },
      { type: 'listItem', children: [{ type: 'inlineCode', value: 'if' }] },
      { type: 'tableCell', children: [{ type: 'inlineCode', value: 'loops' }] },
    ],
  };
  assert.deepEqual(addConceptRecaps(tree, items, recapData(items)), ['arrays', 'if', 'loops']);
  const children = tree.children[0].children;
  assert.equal(children[0].value, 'この');
  assert.equal(children[1].children[0].value, '配列');
  assert.equal(children[2].value, 'を読みます。');
});

test('a path concept already included in Unity prior data receives a card', () => {
  const item = prior('Console.WriteLine');
  const tree = processor.parse('`Console.WriteLine` を使います。');
  assert.deepEqual(addConceptRecaps(tree, [item], recapData([item])), ['Console.WriteLine']);
});

test('directive attribute objects are supported and marked answers stay excluded', () => {
  const item = prior('foreach');
  const tree = { type: 'root', children: [
    { type: 'containerDirective', name: 'note', attributes: {}, children: [
      { type: 'paragraph', children: [{ type: 'inlineCode', value: 'foreach' }] },
    ] },
  ] };
  assert.deepEqual(addConceptRecaps(tree, [item], recapData([item])), ['foreach']);
  const excludedTree = { type: 'root', children: [
    { type: 'containerDirective', name: 'note', attributes: { 'data-ai-exclude': '' }, children: [
      { type: 'paragraph', children: [{ type: 'inlineCode', value: 'foreach' }] },
    ] },
  ] };
  assert.deepEqual(addConceptRecaps(excludedTree, [item], recapData([item])), []);
});

test('generated native popover elements compile through MDX', async () => {
  const item = prior('foreach');
  const result = await createProcessor({ remarkPlugins: [() => (tree) => {
    addConceptRecaps(tree, [item], recapData([item]));
  }] }).process('`foreach` を使います。');
  assert.match(String(result), /popovertarget: "nav-recap-foreach"/);
  assert.match(String(result), /popover: "auto"/);
});

test('explicit inline code uses exact peek values and never plain term matching', () => {
  const items = [prior('arrays', [], ['配列']), prior('foreach')];
  const tree = processor.parse('<code>配列</code>\n\n<code>foreach</code>');
  assert.deepEqual(addConceptRecaps(tree, items, recapData(items)), ['foreach']);
});
