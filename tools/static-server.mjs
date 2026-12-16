import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { fileURLToPath } from 'node:url';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

/**
 * Read a Range header. Returns { start, end } (inclusive) for one byte range,
 * false when it cannot be satisfied, and undefined when the whole file should
 * be sent (no header, another unit, or several ranges).
 */
function parseRange(header, size) {
  const spec = /^bytes=(.*)$/i.exec(header ?? '')?.[1];
  if (spec === undefined || spec.includes(',')) return undefined;
  const [, first, last] = /^(\d*)-(\d*)$/.exec(spec.trim()) ?? [];
  if (!first && !last) return false;
  // "-N" means the last N bytes.
  const start = first ? Number(first) : Math.max(size - Number(last), 0);
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  // An end before the start also covers an empty file and "-0".
  return start <= end ? { start, end } : false;
}

/** Serve the built site using the same base path as GitHub Pages. */
export async function startStaticServer({
  root = fileURLToPath(new URL('../dist/', import.meta.url)),
  base = '/csharp-learn-ja/',
  port = 0,
} = {}) {
  root = path.resolve(root);
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (pathname === base.slice(0, -1)) {
        response.writeHead(302, { Location: base }).end();
        return;
      }
      if (!pathname.startsWith(base)) {
        response.writeHead(404).end('Not Found');
        return;
      }
      let file = path.resolve(root, pathname.slice(base.length));
      const relative = path.relative(root, file);
      if (relative.startsWith('..') || path.isAbsolute(relative)) {
        response.writeHead(403).end('Forbidden');
        return;
      }
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
      const info = await stat(file);
      if (!info.isFile()) {
        response.writeHead(404).end('Not Found');
        return;
      }
      // Range is defined for GET only. Browsers need it to seek in <video>.
      const range = request.method === 'GET' ? parseRange(request.headers.range, info.size) : undefined;
      if (range === false) {
        response.writeHead(416, {
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes */${info.size}`,
          'Content-Length': 0,
        }).end();
        return;
      }
      response.writeHead(range ? 206 : 200, {
        'Content-Type': mimeTypes[path.extname(file)] ?? 'application/octet-stream',
        'Content-Length': range ? range.end - range.start + 1 : info.size,
        ...(range && { 'Content-Range': `bytes ${range.start}-${range.end}/${info.size}` }),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-cache',
      });
      // pipeline also closes the file when the browser cancels a request mid-way.
      pipeline(createReadStream(file, range), response, () => {});
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 400).end('Not Found');
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  return {
    server,
    origin,
    url: origin + base,
    close: () => new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
      server.closeAllConnections();
    }),
  };
}
