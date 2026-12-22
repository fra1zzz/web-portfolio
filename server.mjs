import { constants } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';

const pages = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'],
  ['/ru/', 'ru/index.html'], ['/ru/index.html', 'ru/index.html'],
  ['/404.html', '404.html'], ['/robots.txt', 'robots.txt'],
  ['/sitemap.xml', 'sitemap.xml'], ['/assets/fonts/OFL.txt', 'assets/fonts/OFL.txt'],
]);

const assets = {
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2',
  '.webm': 'video/webm', '.mp4': 'video/mp4',
  '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.gif': 'image/gif', '.ico': 'image/x-icon',
};
const types = {
  ...assets, '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
};

function publicPath(path) {
  if (pages.has(path)) return pages.get(path);
  if (/^\/(?:ru\/)?(?:vetta|forno|atlas|glyph|brief)\.html$/.test(path)) return path.slice(1);
  const demo = /^\/work\/(?:vetta|forno|atlas|glyph)\//.test(path);
  if (demo && path.endsWith('/')) path += 'index.html';
  const demoIndex = /^\/work\/(?:vetta|forno|atlas|glyph)\/[a-z][a-z-]*\.html$/.test(path);
  if (!demoIndex && (!(demo || path.startsWith('/assets/')) || !assets[extname(path).toLowerCase()])) return;
  // Only literal filename segments. Never normalize a raw URL into a public path.
  const parts = path.slice(1).split('/');
  if (parts.every(part => /^[\w-][\w.-]*$/.test(part) && !part.endsWith('.'))) {
    return parts.join('/');
  }
}

async function findFile(root, relative) {
  if (!relative) return;
  let path = root;
  try {
    const parts = relative.split('/');
    const name = parts.pop();
    for (const dir of parts) {
      path = join(path, dir);
      if (!(await lstat(path)).isDirectory()) return;
    }
    path = join(path, name);
    const stat = await lstat(path);
    if (stat.isFile() && stat.nlink === 1) return { path, stat };
  } catch (error) {
    if (!['ENOENT', 'ENOTDIR', 'ENAMETOOLONG'].includes(error.code)) throw error;
  }
}

async function serve(root, req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(req.headers.host)) return res.writeHead(403).end();
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end();

  const [path] = req.url.split('?', 1);
  if (path === '/ru') return res.writeHead(308, { Location: '/ru/' + req.url.slice(3) }).end();
  const requested = await findFile(root, publicPath(path));
  const file = requested ?? await findFile(root, '404.html');
  if (!file) return res.writeHead(404).end();

  const { size } = file.stat;
  const headers = {
    'Content-Type': types[extname(file.path).toLowerCase()],
    'Content-Length': size,
    'Accept-Ranges': 'bytes',
  };
  let status = requested ? 200 : 404;
  if (req.method === 'HEAD') return res.writeHead(status, headers).end();
  const range = requested && /^bytes=(\d*)-(\d*)$/i.exec(req.headers.range);
  let slice;
  if (range && (range[1] || range[2])) {
    const [, first, last] = range;
    const start = first ? Number(first) : Math.max(0, size - Number(last));
    const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
    if (start > end) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    status = 206;
    slice = { start, end };
    headers['Content-Length'] = end - start + 1;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }

  const handle = await open(file.path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    // Recheck identity before streaming in case the file changed during open.
    const current = await handle.stat();
    if (current.ino !== file.stat.ino || current.dev !== file.stat.dev || current.nlink !== 1) {
      return res.writeHead(404).end();
    }
    res.writeHead(status, headers);
    await pipeline(handle.createReadStream(slice), res);
  } finally {
    await handle.close();
  }
}

export function startServer({ root = import.meta.dirname, port = Number(process.env.PORT ?? 8188) } = {}) {
  return createServer((req, res) => {
    serve(root, req, res).catch(error => {
      if (res.destroyed) return;
      console.error('Preview failed', error.code);
      if (res.headersSent) res.destroy();
      else res.writeHead(500).end();
    });
  }).listen(port, '127.0.0.1');
}

if (process.argv[1] === import.meta.filename) {
  const server = startServer();
  server.once('listening', () => console.log(`http://127.0.0.1:${server.address().port}/`));
}
