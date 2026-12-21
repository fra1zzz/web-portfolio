import assert from 'node:assert/strict';
import { once } from 'node:events';
import { lstat, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { startServer } from '../server.mjs';

const quality = resolve(import.meta.dirname, '../.quality');
let root, server, port;

before(async () => {
  await mkdir(quality, { recursive: true });
  assert.ok((await lstat(quality)).isDirectory());
  root = await mkdtemp(join(quality, 'server-'));
  const files = {
    'index.html': 'English',
    'ru/index.html': 'Русский',
    'work/forma/index.html': 'Shop',
    'work/forma/style.css': 'demo styles',
    '404.html': 'Page missing',
    'robots.txt': 'User-agent: *',
    'sitemap.xml': '<urlset/>',
    'assets/video/demo.mp4': '0123456789',
    'assets/demo.webm': 'webm',
    'assets/main.mjs': 'module',
    'assets/image.webp': 'webp',
    'assets/image.jpg': 'jpeg',
    'assets/icon.svg': 'svg',
    'assets/fonts/text.woff2': 'font',
    'assets/fonts/OFL.txt': 'license',
    'assets/theme.css': 'style',
    'private.mjs': 'private',
    'assets/.hidden/main.mjs': 'private',
    'assets/config.json': 'private',
    'ru/private.mjs': 'private',
  };
  for (const [file, body] of Object.entries(files)) {
    const path = join(root, file);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, body);
  }
  server = startServer({ root, port: 0 });
  await once(server, 'listening');
  port = server.address().port;
});

after(async () => {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  if (root && dirname(root) === quality) await rm(root, { recursive: true });
});

// Keep the raw request target so HTTP clients don't normalize away dot segments.
async function get(path, headers = {}, method = 'GET') {
  const req = request({ host: '127.0.0.1', port, path, headers, method });
  req.end();
  const [res] = await once(req, 'response');
  const body = await res.setEncoding('utf8').toArray();
  return { status: res.statusCode, headers: res.headers, body: body.join('') };
}

test('only serves requests to the local preview', async () => {
  assert.equal(server.address().address, '127.0.0.1');
  assert.equal((await get('/', { host: 'example.invalid' })).status, 403);
  assert.equal((await get('/', {}, 'POST')).status, 405);
});

test('serves both languages, static pages and public metadata', async () => {
  for (const [path, content] of [
    ['/', 'English'], ['/index.html?x=1', 'English'],
    ['/ru/', 'Русский'], ['/ru/index.html', 'Русский'],
    ['/work/forma/?lang=ru', 'Shop'], ['/work/forma/style.css', 'demo styles'],
    ['/404.html', 'Page missing'], ['/robots.txt', 'User-agent: *'],
    ['/sitemap.xml', '<urlset/>'], ['/assets/fonts/OFL.txt', 'license'],
  ]) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.body, content, path);
  }
  const redirect = await get('/ru?from=home');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.location, '/ru/?from=home');
});

test('HEAD gives the correct MIME type and byte length without the file body', async () => {
  for (const [path, mime] of [
    ['/ru/', 'text/html; charset=utf-8'],
    ['/assets/main.mjs', 'text/javascript; charset=utf-8'],
    ['/assets/theme.css', 'text/css; charset=utf-8'],
    ['/assets/video/demo.mp4', 'video/mp4'],
    ['/assets/demo.webm', 'video/webm'],
    ['/assets/icon.svg', 'image/svg+xml'],
    ['/assets/image.webp', 'image/webp'],
    ['/assets/image.jpg', 'image/jpeg'],
    ['/assets/fonts/text.woff2', 'font/woff2'],
  ]) {
    const response = await get(path, {}, 'HEAD');
    assert.equal(response.status, 200, path);
    assert.equal(response.headers['content-type'], mime, path);
    assert.equal(response.headers['x-content-type-options'], 'nosniff');
    assert.equal(response.body, '');
    if (path === '/ru/') assert.equal(response.headers['content-length'], '14');
  }
});

test('rejects private paths, traversal, directory and malformed requests', async () => {
  for (const path of [
    '/private.mjs', '/ru/private.mjs', '/.git/config', '/assets/',
    '/assets/.hidden/main.mjs', '/assets/config.json', '/assets/missing.jpg',
    '/assets/../private.mjs', '/assets/%2e%2e/private.mjs',
    '/assets/..%5cprivate.mjs', '//assets/main.mjs', '/assets/%invalid',
    '/assets/main.mjs%00', '/assets/main.mjs:private.mjs',
  ]) {
    const response = await get(path);
    assert.equal(response.status, 404, path);
    assert.equal(response.body, 'Page missing', path);
  }
});

test('streams bounded, open and suffix byte ranges for video seeking', async () => {
  for (const [range, slice, content] of [
    ['bytes=2-5', '2-5', '2345'], ['bytes=7-', '7-9', '789'],
    ['bytes=-2', '8-9', '89'], ['bytes=9-20', '9-9', '9'],
  ]) {
    const response = await get('/assets/video/demo.mp4', { range });
    assert.equal(response.status, 206, range);
    assert.equal(response.headers['content-range'], `bytes ${slice}/10`);
    assert.equal(response.headers['accept-ranges'], 'bytes');
    assert.equal(response.headers['content-length'], String(content.length));
    assert.equal(response.body, content);
  }
});

test('rejects unsatisfiable ranges with the full file length', async () => {
  for (const range of ['bytes=10-', 'bytes=6-2', 'bytes=-0']) {
    const response = await get('/assets/video/demo.mp4', { range });
    assert.equal(response.status, 416, range);
    assert.equal(response.headers['content-range'], 'bytes */10');
  }
});
