/**
 * Runs after `next build`:
 * 1. builds the search index from the finished pages
 * 2. adds a content security policy to every page
 * The policy lists the exact fingerprint of each inline script, so a script
 * that somebody manages to inject will not run.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { close, createIndex } from 'pagefind';

const out = join(import.meta.dirname, '..', 'out');
if (!existsSync(out)) throw new Error('out/ is missing. Run next build first.');

const { index } = await createIndex({});
if (!index) throw new Error('The search index could not be created.');
const added = await index.addDirectory({ path: out });
const written = await index.writeFiles({ outputPath: join(out, 'pagefind') });
const problems = [...added.errors, ...written.errors];
if (problems.length) throw new Error(problems.join('\n'));
await close();

const pages = readdirSync(out, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html') && !f.startsWith('pagefind'));
for (const page of pages) {
  const path = join(out, page);
  const html = readFileSync(path, 'utf8');
  const hashes = new Set([...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]!).digest('base64')}'`));
  const policy = [
    "default-src 'none'",
    `script-src 'self' 'wasm-unsafe-eval' ${[...hashes].join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:", "font-src 'self'", "connect-src 'self'", "worker-src 'self' blob:", "manifest-src 'self'", "base-uri 'none'", "form-action 'none'",
  ].join('; ');
  const tag = `<meta http-equiv="Content-Security-Policy" content="${policy}"/>`;
  const next = html.replace(/<head>|<head\s[^>]*>/, (head) => head + tag);
  if (next === html) throw new Error(`No <head> in ${page}`);
  writeFileSync(path, next);
}
console.log(`postbuild: ${added.page_count} pages in the search index, security policy on ${pages.length} pages`);
