/** Runs the independent checks side by side and prints only what matters. */
import { spawn } from 'node:child_process';

const checks: [string, string[]][] = [['types', ['tsc', '--noEmit']], ['lint', ['eslint', '--cache', '.']], ['tests', ['vitest', 'run']]];
const results = await Promise.all(checks.map(([name, args]) => new Promise<boolean>((done) => {
  const started = Date.now();
  let text = '';
  const run = spawn('npx', args, { env: { ...process.env, NO_COLOR: '1' } });
  run.stdout.on('data', (d) => (text += d));
  run.stderr.on('data', (d) => (text += d));
  run.on('close', (code) => {
    console.log(`${code === 0 ? 'ok  ' : 'FAIL'} ${name} (${((Date.now() - started) / 1000).toFixed(1)} s)`);
    if (code !== 0) console.log(text.trim());
    done(code === 0);
  });
})));
process.exit(results.every(Boolean) ? 0 : 1);
