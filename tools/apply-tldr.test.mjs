import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { applyTldrMap, applyTldrToContent } from './apply-tldr.mjs';

test('inserts tldr block right after description and preserves body and other frontmatter', () => {
  const input = [
    '---',
    'title: サンプル',
    'description: 説明文です。',
    'sidebar:',
    '  order: 1',
    '---',
    '本文はそのまま残ります。',
    '',
  ].join('\n');

  const actual = applyTldrToContent(input, ['1行目', '2行目', '3行目']);
  const expected = [
    '---',
    'title: サンプル',
    'description: 説明文です。',
    'tldr:',
    "  - '1行目'",
    "  - '2行目'",
    "  - '3行目'",
    'sidebar:',
    '  order: 1',
    '---',
    '本文はそのまま残ります。',
    '',
  ].join('\n');

  assert.equal(actual, expected);
});

test('replaces existing tldr block without modifying other frontmatter or body', () => {
  const input = [
    '---',
    'title: サンプル',
    'description: 説明文です。',
    'tldr:',
    "  - '古い1行目'",
    "  - '古い2行目'",
    'sidebar:',
    '  order: 2',
    '---',
    '本文です。',
  ].join('\n');

  const actual = applyTldrToContent(input, ['新しい1行目']);
  const expected = [
    '---',
    'title: サンプル',
    'description: 説明文です。',
    'tldr:',
    "  - '新しい1行目'",
    'sidebar:',
    '  order: 2',
    '---',
    '本文です。',
  ].join('\n');

  assert.equal(actual, expected);
});

test('escapes single quotes in YAML single-quoted strings', () => {
  const input = [
    '---',
    'title: Quotes',
    'description: Quotes test',
    '---',
    'Body',
  ].join('\n');

  const actual = applyTldrToContent(input, ["It's 'quoted' text"]);
  const expected = [
    '---',
    'title: Quotes',
    'description: Quotes test',
    'tldr:',
    "  - 'It''s ''quoted'' text'",
    '---',
    'Body',
  ].join('\n');

  assert.equal(actual, expected);
});

test('preserves CRLF line endings', () => {
  const input = [
    '---',
    'title: CRLF',
    'description: CRLF test',
    '---',
    'Body line 1',
    'Body line 2',
    '',
  ].join('\r\n');

  const actual = applyTldrToContent(input, ['行A', '行B']);
  const expected = [
    '---',
    'title: CRLF',
    'description: CRLF test',
    'tldr:',
    "  - '行A'",
    "  - '行B'",
    '---',
    'Body line 1',
    'Body line 2',
    '',
  ].join('\r\n');

  assert.equal(actual, expected);
  assert.ok(!actual.replace(/\r\n/g, '').includes('\n'));
});

test('writes nothing when any entry fails validation or file is missing', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'apply-tldr-test-'));
  try {
    const validPath = path.join(dir, 'valid.mdx');
    const originalContent = [
      '---',
      'title: Valid',
      'description: Valid file',
      '---',
      'Untouched body',
    ].join('\n');
    await writeFile(validPath, originalContent, 'utf8');

    // Case 1: missing file in batch
    await assert.rejects(
      () => applyTldrMap({
        'valid.mdx': ['有効な行'],
        'missing.mdx': ['存在しない'],
      }, { cwd: dir }),
      /missing\.mdx/,
    );
    assert.equal(await readFile(validPath, 'utf8'), originalContent);

    // Case 2: 0 lines or > 3 lines
    await assert.rejects(
      () => applyTldrMap({
        'valid.mdx': [],
      }, { cwd: dir }),
      /between 1 and 3/,
    );
    await assert.rejects(
      () => applyTldrMap({
        'valid.mdx': ['1', '2', '3', '4'],
      }, { cwd: dir }),
      /between 1 and 3/,
    );
    assert.equal(await readFile(validPath, 'utf8'), originalContent);

    // Case 3: line exceeding 40 characters
    await assert.rejects(
      () => applyTldrMap({
        'valid.mdx': ['あ'.repeat(41)],
      }, { cwd: dir }),
      /exceeds 40 characters/,
    );
    assert.equal(await readFile(validPath, 'utf8'), originalContent);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
