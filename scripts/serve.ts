/** Serves the finished site from out/ the way a plain web host would. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '..', 'out');
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');
const port = Number(process.env.PORT ?? 3000);
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm', '.zip': 'application/zip', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let path = decodeURIComponent(url.pathname);
  if (base) {
    if (!path.startsWith(base)) return void res.writeHead(404).end('Not found');
    path = path.slice(base.length) || '/';
  }
  let file = normalize(join(root, path));
  if (!file.startsWith(root)) return void res.writeHead(400).end('Bad path');
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) return void res.writeHead(308, { Location: `${base}${path}/` }).end();
    file = join(file, 'index.html');
  }
  const found = existsSync(file);
  if (!found) file = join(root, '404.html');
  res.writeHead(found ? 200 : 404, {
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': path.startsWith('/_next/static/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  if (req.method === 'HEAD' || !existsSync(file)) return void res.end();
  createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`Serving out/ at http://localhost:${port}${base}/`));
