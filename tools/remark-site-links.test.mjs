import test from 'node:test';
import assert from 'node:assert/strict';
import { remarkSiteLinks } from './remark-site-links.mjs';

test('段落まるごとのリンクだけを大きな操作対象にする', () => {
  const entry = () => ({ type: 'link', url: '/unity/rendering/', children: [{ type: 'text', value: '光' }] });
  const alone = { type: 'paragraph', children: [entry()], data: { hProperties: { id: 'unit' } } };
  const inline = { type: 'paragraph', children: [entry(), { type: 'text', value: 'を試す' }] };
  const adjacent = { type: 'paragraph', children: [entry(), entry()] };
  remarkSiteLinks({ base: '/site/' })({ type: 'root', children: [alone, inline, adjacent] });
  assert.deepEqual(alone.data.hProperties, { id: 'unit', 'data-standalone-link': '' });
  assert.equal(inline.data, undefined);
  assert.equal(adjacent.data, undefined);
  for (const paragraph of [alone, inline, adjacent]) assert.equal(paragraph.children[0].url, '/site/unity/rendering/');
});
