import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { labWorld } from '@content/datasets/lab-world.ts';
import { dir, file, lookup } from '@/lib/engines/shell/fs.ts';
import { runLine } from '@/lib/engines/shell/run.ts';

/** Learners copy what they learn here onto real servers. So the practice shell has to answer as Bash does. */
const files: Record<string, string> = {
  'a.log': 'Jan 22 02:11:03 web sshd[901]: Failed password for root from 198.51.100.77 port 41022 ssh2\nJan 22 02:11:05 web sshd[901]: Failed password for invalid user admin from 198.51.100.77 port 41024 ssh2\nJan 22 08:01:44 web sshd[940]: Accepted publickey for farhan from 10.20.10.27 port 50122 ssh2\nJan 22 08:03:10 web sshd[951]: Failed password for farhan from 10.20.10.27 port 50130 ssh2\n',
  'nums.txt': '10\n9\n100\n9\n-3\n', 'names.csv': 'amara,finance,31\ndaniel,warehouse,27\nnoor,hr,40\n\nfarhan,dev,29\n', 'conf': '# comment\nPort 22\n#PermitRootLogin prohibit-password\nPasswordAuthentication yes\n  Indented no\n', 'my file.txt': 'has spaces\n', 'empty': '', 'b.log': 'one\ntwo\nthree\n',
};
const owner = { owner: 'trainee', group: 'staff' };
const home = mkdtempSync(join(tmpdir(), 'wf-bash-'));
for (const [n, t] of Object.entries(files)) writeFileSync(join(home, n), t);
mkdirSync(join(home, 'sub')); writeFileSync(join(home, 'sub', 'c.log'), 'deep\n');

const world = () => { const w = plain(); const f = lookup(w, '/home/trainee'); if ('node' in f && f.node.type === 'dir') delete f.node.children['welcome.txt']; return w; };
const plain = () => labWorld({ home: { ...Object.fromEntries(Object.entries(files).map(([n, t]) => [n, file(t, owner)])), sub: dir({ 'c.log': file('deep\n', owner) }, owner) } });
const outside = mkdtempSync(join(tmpdir(), 'wf-script-'));
const real = (code: string) => {
  const path = join(outside, 's.sh');
  writeFileSync(path, code);
  const r = spawnSync('bash', ['--norc', path], { cwd: home, encoding: 'utf8', timeout: 5000, env: { ...process.env, HOME: home, LC_ALL: 'C', USER: 'trainee' } });
  return { out: r.stdout, code: r.status, err: r.stderr !== '' };
};
const mine = (code: string) => {
  const w = world();
  const home2 = lookup(w, '/home/trainee');
  if ('node' in home2 && home2.node.type === 'dir') home2.node.children['s.sh'] = file(code, owner);
  runLine('bash s.sh > .out 2> .err; echo $? > .code', w);
  const read = (n: string) => { const f = lookup(w, n); return 'node' in f && f.node.type === 'file' ? f.node.content : '?'; };
  return { out: read('.out'), code: Number(read('.code')), err: read('.err') !== '' };
};

const snippets = readFileSync(new URL('./bash-snippets.txt', import.meta.url), 'utf8').trim().split('\n');

const scripts = [
  `#!/bin/bash\n# counts failures\nset -euo pipefail\n\nlog="\${1:-a.log}"\n\nif [[ ! -r "$log" ]]; then\n  echo "Cannot read $log" >&2\n  exit 1\nfi\n\nwarn() {\n  echo "WARNING: $1"\n}\n\ntotal=$(grep -c "Failed" "$log")\necho "Failures: $total"\n\ngrep "Failed" "$log" | grep -oE '[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+' | sort | uniq -c | sort -rn |\nwhile read -r count address; do\n  if [ "$count" -ge 2 ]; then\n    warn "$address tried $count times"\n  else\n    echo "$address: $count"\n  fi\ndone\n`,
  `for name in amara \\\n  daniel; do\n  case_free=1\n  echo "$name"\ndone\necho "multi\nline text"\n`,
  `i=0\nwhile true\ndo\n  i=$((i+1))\n  if [ $i -eq 4 ]\n  then\n    break\n  fi\ndone\necho "stopped at $i"\n`,
];

describe('answers like Bash', () => {
  it.each([...snippets, ...scripts])('%s', (code) => expect(mine(code)).toEqual(real(code)));
});

describe('stays under control', () => {
  it('stops a loop that never ends', () => expect(runLine('while true; do echo x > /dev/null; done', world()).out).toMatch(/never ends/));
  it.each(['if', 'for', 'if true; then echo', 'while', 'done', '$(', '${', '((', '[[ a', 'echo "', "echo '", 'a() {', '}', 'fi', '&& x', '| x', 'x | | y', '>', '<', 'echo $((1/0))', 'echo ${bad!x}', '[ 1 -eq', '[ a -eq 1 ]', 'sudo', 'sudo sudo sudo id', 'read', 'exit', 'return', 'break', 'cd; cd -; cd ~x'])('survives %s', (line) => expect(() => runLine(line, world())).not.toThrow());
  it('keeps variables and functions between lines', () => { const w = world(); runLine('who=Noor; hi() { echo "Hi $1"; }', w); expect(runLine('hi $who', w).out).toBe('Hi Noor'); });
});
