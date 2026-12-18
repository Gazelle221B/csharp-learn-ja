import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { join, relative, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { hasVisual } from './check-visuals.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const mediaDirectory = join(root, 'src/assets/media');
const docsDirectory = join(root, 'src/content/docs');

// Vite resolves asset imports at build time. Here each one becomes its own file URL,
// so media.ts can be imported as it is and every path is checked by Node.
registerHooks({
  load(url, context, nextLoad) {
    if (/\.(?:webp|mp4)$/.test(url)) {
      return { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify(url)};` };
    }
    return nextLoad(url, context);
  },
});
const { mediaItems } = await import('../src/data/media.ts');
const entries = Object.entries(mediaItems);

const processor = createProcessor({ format: 'mdx', remarkPlugins: [remarkFrontmatter] });
function figuresIn(source) {
  const found = [];
  (function visit(node) {
    if ((node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') && node.name === 'MediaFigure') {
      found.push(node.attributes.find(({ name }) => name === 'id')?.value);
    }
    node.children?.forEach(visit);
  })(processor.parse(source));
  return found;
}

test('絵と動画は 79 件で、どれも説明があり、大きすぎない', () => {
  assert.equal(entries.length, 79);
  assert.deepEqual(
    entries.filter(([, item]) => item.video).map(([id]) => id).sort(),
    ['async-await', 'csharp-build-flow', 'double-buffer', 'events', 'graph-routes', 'inheritance-extend', 'polymorphism-dispatch', 'queue-vs-stack', 'record-with-copy', 'string-immutable', 'switch-tracks', 'tuple-unpack', 'value-and-reference', 'when-all-any', 'yield-dispenser'],
  );
  for (const [id, { image, video, alt, caption }] of entries) {
    assert.ok(alt?.trim(), `${id}: alt がありません`);
    assert.ok(caption?.trim(), `${id}: caption がありません`);
    assert.equal(image, pathToFileURL(join(mediaDirectory, `${id}.webp`)).href, `${id}: 画像の名前が id と違います`);
    assert.ok(statSync(fileURLToPath(image)).size <= 150 * 1024, `${id}: webp が 150 KB を超えています`);
    if (video === undefined) continue;
    assert.equal(video, pathToFileURL(join(mediaDirectory, `${id}.mp4`)).href, `${id}: 動画の名前が id と違います`);
    assert.ok(statSync(fileURLToPath(video)).size <= 400 * 1024, `${id}: mp4 が 400 KB を超えています`);
  }
});

test('絵・動画・説明は、ほかの項目と重ならない', () => {
  const files = entries.flatMap(([, { image, video }]) => [image, video].filter(Boolean));
  const contents = files.map((url) => createHash('sha256').update(readFileSync(fileURLToPath(url))).digest('hex'));
  for (const [name, values] of [
    ['ファイルの中身', contents],
    ['alt', entries.map(([, item]) => item.alt)],
    ['caption', entries.map(([, item]) => item.caption)],
  ]) {
    assert.equal(new Set(values).size, values.length, `${name}が重なっています`);
  }
});

test('src/assets/media に使っていないファイルがない', () => {
  const used = new Set(entries.flatMap(([, { image, video }]) => [image, video].filter(Boolean)));
  const unused = readdirSync(mediaDirectory).filter((file) => !used.has(pathToFileURL(join(mediaDirectory, file)).href));
  assert.deepEqual(unused, []);
});

test('MediaFigure の id はすべて実在し、79 件すべてがページで使われる', () => {
  const used = new Set();
  for (const entry of readdirSync(docsDirectory, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.mdx')) continue;
    const absolute = join(entry.parentPath, entry.name);
    const file = relative(docsDirectory, absolute).split(sep).join('/');
    for (const id of figuresIn(readFileSync(absolute, 'utf8'))) {
      assert.ok(Object.hasOwn(mediaItems, id), `${file}: id "${id}" は src/data/media.ts にありません`);
      used.add(id);
    }
  }
  assert.deepEqual([...used].sort(), Object.keys(mediaItems).sort());
});

test('ページの図の点検は、id のある MediaFigure だけを絵と数える', () => {
  assert.equal(hasVisual('<MediaFigure id="loops" />'), true);
  assert.equal(hasVisual('<MediaFigure />'), false);
  assert.equal(hasVisual('<MediaFigure id="" />'), false);
});
