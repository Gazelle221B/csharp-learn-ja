import assert from 'node:assert/strict';
import { test } from 'node:test';
import { beginReturn, discardReturnedPage, isDetour, isSiteURL, pushReturn, readReturnState } from './return-model.mjs';

const siteURL = 'https://example.com/learn/';
const current = siteURL + 'current/';
const point = (id) => ({ url: siteURL + id + '/', title: id, heading: 'heading', offset: 123, ratio: .4 });

test('return stack keeps the newest five locations and returns them in reverse order', () => {
  let state = { stack: [] };
  for (let i = 0; i < 7; i++) state = pushReturn(state, point(String(i)));
  assert.deepEqual(state.stack.map(({ title }) => title), ['2', '3', '4', '5', '6']);
  state = beginReturn(state);
  assert.equal(state.pending.title, '6');
  assert.deepEqual(state.stack.map(({ title }) => title), ['2', '3', '4', '5']);
  state = beginReturn(state);
  assert.equal(state.pending.title, '5');
});

test('arriving through ordinary navigation removes the matching page including hash variants', () => {
  const state = { stack: [point('one'), point('two'), point('three')] };
  assert.deepEqual(discardReturnedPage(state, siteURL + 'two/#heading').stack.map(({ title }) => title), ['one', 'three']);
  assert.equal(discardReturnedPage(state, siteURL + 'other/').stack.length, 3);
});

test('only eligible unmodified same-site links to another page create detours', () => {
  const link = { href: '../other/#heading', current, siteURL, eligible: true };
  assert.equal(isDetour(link), true);
  for (const change of [
    { eligible: false }, { excluded: true }, { modified: true }, { download: true }, { target: '_blank' },
    { href: '#heading' }, { href: current + '?search=one#heading' },
    { href: 'https://external.example/learn/other/' }, { href: '/another-site/' }, { href: 'javascript:alert(1)' },
  ]) assert.equal(isDetour({ ...link, ...change }), false, JSON.stringify(change));
});

test('saved return data rejects malformed or off-site destinations', () => {
  const valid = point('one');
  const values = [valid, { ...valid, url: 'https://elsewhere.example/learn/' },
    { ...valid, url: siteURL.replace('/learn/', '/other/') },
    { ...valid, ratio: Infinity }, { ...valid, offset: '123' }, null];
  assert.deepEqual(readReturnState({ stack: values, pending: valid }, siteURL), { stack: [valid], pending: valid });
  assert.deepEqual(readReturnState({ stack: 'old-format', pending: values[1] }, siteURL), { stack: [] });
  assert.deepEqual(readReturnState(null, siteURL), { stack: [] });
});

test('site URLs allow the base itself and descendants with either trailing slash convention', () => {
  for (const base of ['https://example.com/csharp-learn-ja', 'https://example.com/csharp-learn-ja/']) {
    for (const pathname of ['/csharp-learn-ja', '/csharp-learn-ja/', '/csharp-learn-ja/lesson/']) {
      assert.equal(isSiteURL('https://example.com' + pathname, base), true, `${base} ${pathname}`);
    }
    for (const url of ['https://example.com/csharp-learn-ja-other/', 'https://example.com/csharp-learn-japan/',
      'https://elsewhere.example/csharp-learn-ja/', 'javascript:alert(1)']) {
      assert.equal(isSiteURL(url, base), false, `${base} ${url}`);
      assert.equal(isDetour({ href: url, current: base + '/current/', siteURL: base, eligible: true }), false);
      assert.deepEqual(readReturnState({ stack: [{ ...point('one'), url }] }, base), { stack: [] });
    }
  }
  assert.equal(isSiteURL('https://example.com/lesson/', 'https://example.com/'), true);
});

test('saved locations drop URL fragments while preserving the captured heading, offset and query', () => {
  const location = { ...point('one'), url: siteURL + 'one/?mode=read#old-heading' };
  const expected = { ...location, url: siteURL + 'one/?mode=read' };
  assert.deepEqual(pushReturn({ stack: [] }, location), { stack: [expected] });
  assert.deepEqual(readReturnState({ stack: [location], pending: location }, siteURL), { stack: [expected], pending: expected });
  assert.equal(location.url, siteURL + 'one/?mode=read#old-heading');
});
