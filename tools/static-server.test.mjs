import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { startStaticServer } from './static-server.mjs';

const body = '0123456789';
let directory;
let site;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'static-server-'));
  await writeFile(join(directory, 'clip.mp4'), body);
  await writeFile(join(directory, 'empty.mp4'), '');
  site = await startStaticServer({ root: directory });
});

after(async () => {
  await site?.close();
  if (directory) await rm(directory, { recursive: true, force: true });
});

async function get(file, range, method = 'GET') {
  const response = await fetch(site.url + file, { method, headers: range ? { Range: range } : {} });
  return {
    status: response.status,
    type: response.headers.get('content-type'),
    accept: response.headers.get('accept-ranges'),
    length: response.headers.get('content-length'),
    contentRange: response.headers.get('content-range'),
    text: await response.text(),
  };
}

const whole = { status: 200, type: 'video/mp4', accept: 'bytes', length: '10', contentRange: null, text: body };

test('Range がなければ、Accept-Ranges を付けて全体を返す', async () => {
  assert.deepEqual(await get('clip.mp4'), whole);
});

test('1 つの範囲は、その部分だけを 206 で返す', async () => {
  const cases = [
    ['bytes=0-3', 0, 3],
    ['bytes=4-', 4, 9],
    ['bytes=-4', 6, 9],
    ['bytes=9-9', 9, 9],
    ['bytes=8-100', 8, 9],
    ['bytes=-100', 0, 9],
  ];
  for (const [range, start, end] of cases) {
    assert.deepEqual(await get('clip.mp4', range), {
      status: 206,
      type: 'video/mp4',
      accept: 'bytes',
      length: String(end - start + 1),
      contentRange: `bytes ${start}-${end}/10`,
      text: body.slice(start, end + 1),
    }, range);
  }
});

test('満たせない範囲や壊れた範囲は 416 を返す', async () => {
  for (const range of ['bytes=10-', 'bytes=20-30', 'bytes=5-2', 'bytes=-0', 'bytes=-', 'bytes=a-b', 'bytes=']) {
    const response = await get('clip.mp4', range);
    assert.equal(response.status, 416, range);
    assert.equal(response.contentRange, 'bytes */10', range);
    assert.equal(response.text, '', range);
  }
  for (const range of ['bytes=0-', 'bytes=-1']) {
    const response = await get('empty.mp4', range);
    assert.equal(response.status, 416, range);
    assert.equal(response.contentRange, 'bytes */0', range);
  }
});

test('複数の範囲、ほかの単位、HEAD では Range を使わない', async () => {
  assert.deepEqual(await get('clip.mp4', 'bytes=0-1,4-5'), whole);
  assert.deepEqual(await get('clip.mp4', 'items=0-1'), whole);
  assert.deepEqual(await get('clip.mp4', 'bytes=0-3', 'HEAD'), { ...whole, text: '' });
});
