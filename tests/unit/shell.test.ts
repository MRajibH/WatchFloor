import { createHash } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { sha256 } from '@/lib/engines/sha256.ts';
import { dir, file, lookup, newMode } from '@/lib/engines/shell/fs.ts';
import { runLine } from '@/lib/engines/shell/run.ts';
import type { World } from '@/lib/engines/shell/types.ts';

let w: World;
beforeEach(() => {
  const mine = { owner: 'trainee', group: 'staff' };
  w = {
    host: 'lf-lab', system: 'Linux lf-lab 6.8.0 x86_64 GNU/Linux', user: 'trainee', uid: 1000, groups: ['staff'], home: '/home/trainee', cwd: '/home/trainee', sudo: true, date: 'Thu Jan 14 09:12:40 2027',
    root: dir({
      home: dir({ trainee: dir({ 'notes.txt': file('one\ntwo\ntwo\nThree\n', mine), '.secret': file('hid\n', mine), logs: dir({ 'a.log': file('ok 1\nfail 2\nfail 3\n', mine), 'b.log': file('ok 9\n', mine) }, mine) }, mine) }),
      etc: dir({ shadow: file('root:x\n', { mode: 0o600 }), passwd: file('root:x:0:0\ntrainee:x:1000:1000\n') }),
      private: dir({ 'x.txt': file('x') }, { mode: 0o700 }),
    }),
    procs: [{ pid: 1, ppid: 0, user: 'root', cpu: 0, mem: 0.1, start: '08:00', command: '/sbin/init' }, { pid: 900, ppid: 1, user: 'trainee', cpu: 91, mem: 2, start: '08:30', command: './miner' }],
    sockets: [{ proto: 'tcp', state: 'LISTEN', local: '0.0.0.0:22', peer: '0.0.0.0:*', process: 'sshd' }], interfaces: [{ name: 'eth0', mac: '02:00:00:00:00:0e', ip: '10.20.10.14', prefix: 24 }], gateway: '10.20.10.1', neighbours: [],
    hosts: { 'lanternfish.example': { ip: '203.0.113.10', ms: 12, ttl: 57, route: [['10.20.10.1', '', 1], ['203.0.113.10', '', 12]] } },
    dns: { server: '10.20.20.53', records: [{ name: 'lanternfish.example', type: 'A', ttl: 300, value: '203.0.113.10' }, { name: 'www.lanternfish.example', type: 'CNAME', ttl: 300, value: 'lanternfish.example' }] }, history: [],
  };
});
const out = (line: string) => runLine(line, w).out;

it.each(['', 'abc', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'কলম'.repeat(40)])('sha256 agrees with Node (%#)', (t) => expect(sha256(t)).toBe(createHash('sha256').update(t).digest('hex')));

describe('shell', () => {
  it.each([
    ['pwd', '/home/trainee'], ['ls', 'logs/  notes.txt'], ['ls -a', 'logs/  notes.txt  .secret'], ['cat notes.txt | grep two | wc -l', '2'], ['sort notes.txt | uniq -c', '      1 Three\n      1 one\n      2 two'],
    ['grep -c fail logs/*.log', 'logs/a.log:2\nlogs/b.log:0'], ['grep -r fail logs | cut -d" " -f2', '2\n3'], ['grep -i three notes.txt', 'Three'], ['head -n 1 notes.txt', 'one'], ['tail -1 notes.txt', 'Three'],
    ['cat /etc/shadow', 'cat: /etc/shadow: Permission denied'], ['sudo cat /etc/shadow', 'root:x'], ['cd /private', 'cd: /private: Permission denied'], ['cat /private/x.txt', 'cat: /private/x.txt: Permission denied'],
    ['cd logs && pwd', '/home/trainee/logs'], ['cd nowhere && pwd', 'cd: nowhere: No such file or directory'], ['cd nowhere; echo still here', 'cd: nowhere: No such file or directory\nstill here'], ['echo "$USER on $HOSTNAME" # me', 'trainee on lf-lab'], ["echo '$USER'", '$USER'],
    ['find . -name "*.log"', './logs/a.log\n./logs/b.log'], ['find /etc -perm 600', '/etc/shadow'], ['dig +short www.lanternfish.example', 'lanternfish.example\n203.0.113.10'], ['echo hi | base64 | base64 -d', 'hi'], ['nope', 'nope: command not found. Type help to see what works here.'], ['whoami; sudo whoami; whoami', 'trainee\nroot\ntrainee'],
  ])('%s', (line, want) => expect(out(line).trimEnd()).toBe(want));
  it('writes, appends, copies, moves, and deletes', () => {
    out('echo a > new.txt'); out('echo b >> new.txt'); expect(out('cat new.txt')).toBe('a\nb');
    out('cp new.txt logs'); expect(out('cat logs/new.txt')).toBe('a\nb'); out('mv new.txt old.txt'); expect(out('ls')).toBe('logs/  old.txt  notes.txt'.split('  ').sort((a, b) => a.localeCompare(b)).join('  '));
    out('rm old.txt'); expect(out('cat old.txt')).toMatch(/No such file/); expect(out('rm logs')).toMatch(/Is a directory/); expect(out('echo x > /etc/passwd')).toMatch(/Permission denied/);
  });
  it('changes permissions only for the owner', () => {
    out('chmod 600 notes.txt'); expect(out('ls -l notes.txt')).toMatch(/^-rw------- 1 trainee/); expect(out('chmod 777 /etc/passwd')).toMatch(/not permitted/);
    out('chmod u-r notes.txt'); expect(out('cat notes.txt')).toMatch(/Permission denied/);
  });
  it('reads permission shorthand like chmod does', () => { expect(newMode(0o644, 'o-r')).toBe(0o640); expect(newMode(0o600, 'u+x,g=r')).toBe(0o740); expect(newMode(0o777, 'go=')).toBe(0o700); expect(newMode(0o644, '+x')).toBe(0o755); expect(newMode(0o644, 'zz')).toBeNull(); });
  it('stops processes, with permission', () => { expect(out('kill 1')).toMatch(/not permitted/); out('kill 900'); expect(w.procs).toHaveLength(1); });
  it('shows the network', () => { expect(out('ip route')).toBe('default via 10.20.10.1 dev eth0\n10.20.10.0/24 dev eth0 src 10.20.10.14'); expect(out('ping -c 2 lanternfish.example')).toMatch(/2 received, 0% packet loss/); expect(out('traceroute lanternfish.example').split('\n')).toHaveLength(3); expect(out('dig missing.example')).toMatch(/NXDOMAIN/); expect(out('ss -tulpn')).toMatch(/0.0.0.0:22.*sshd/); });
  it('checks files against a list, with the words of the real sha256sum', () => {
    out('sha256sum notes.txt logs/a.log > list.txt'); expect(out('sha256sum -c list.txt')).toBe('notes.txt: OK\nlogs/a.log: OK');
    out('echo x >> logs/a.log'); expect(out('sha256sum -c list.txt')).toBe('notes.txt: OK\nlogs/a.log: FAILED\nsha256sum: WARNING: 1 computed checksum did NOT match'); expect(runLine('sha256sum -c list.txt', w).code).toBe(1);
    expect(out('sha256sum --quiet -c list.txt')).toBe('logs/a.log: FAILED\nsha256sum: WARNING: 1 computed checksum did NOT match');
    expect(out('sha256sum -c notes.txt')).toBe('sha256sum: notes.txt: no properly formatted checksum lines found');
    out('rm logs/a.log'); expect(out('sha256sum -c list.txt')).toMatch(/logs\/a\.log: FAILED open or read[\s\S]*WARNING: 1 listed file could not be read/);
    out('sha256sum notes.txt > ok.txt'); out('echo junk >> ok.txt'); expect(out('sha256sum -c ok.txt')).toBe('notes.txt: OK\nsha256sum: WARNING: 1 line is improperly formatted'); expect(runLine('sha256sum -c ok.txt', w).code).toBe(0);
  });
  it('survives odd input', () => { for (const x of ['|', '&&', 'echo "', 'cat |', '> ', 'ls | | wc', '__proto__', 'constructor', 'cat __proto__']) expect(() => runLine(x, w)).not.toThrow(); expect('error' in lookup(w, '/constructor')).toBe(true); });
});
