/**
 * Copies the Python and SQL runtimes out of node_modules into public/vendor,
 * so labs load them from this site and not from someone else's server.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const jobs = [
  {
    from: 'node_modules/pyodide',
    to: 'public/vendor/pyodide',
    files: ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'],
  },
  {
    from: 'node_modules/sql.js/dist',
    to: 'public/vendor/sqljs',
    files: ['sql-wasm.js', 'sql-wasm.wasm'],
  },
];

for (const job of jobs) {
  const pkgPath = job.from.endsWith('dist') ? join(root, job.from, '../package.json') : join(root, job.from, 'package.json');
  const version = (JSON.parse(readFileSync(pkgPath, 'utf8')) as { version: string }).version;
  const stamp = join(root, job.to, '.version');
  if (existsSync(stamp) && readFileSync(stamp, 'utf8') === version) continue;
  mkdirSync(join(root, job.to), { recursive: true });
  for (const file of job.files) cpSync(join(root, job.from, file), join(root, job.to, file));
  writeFileSync(stamp, version);
  console.log(`vendor: ${job.to} ${version}`);
}
