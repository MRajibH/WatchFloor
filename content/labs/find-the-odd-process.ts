import { file, dir } from '../../src/lib/engines/shell/fs.ts';
import { labWorld } from '../datasets/lab-world.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'find-the-odd-process', engine: 'terminal', title: 'Find the process that does not belong', minutes: 15,
  summary: 'The fan of this computer has been loud all morning. Find out which program is responsible, record it, and stop it.',
  intro: 'Daniel from the warehouse says the computer is slow. Look at what is running, decide what does not belong, and keep a record before you stop it.',
  world: () => {
    const w = labWorld({ tmp: { '.cache': dir({ kworkerd: file('\u007fELF unknown program, talks to pool.example:3333', { owner: 'd.reyes', mode: 0o755, time: 'Jan 18 02:14' }), 'config.txt': file('pool=pool.example:3333\nthreads=all\n', { owner: 'd.reyes', time: 'Jan 18 02:14' }) }, { owner: 'd.reyes', time: 'Jan 18 02:14' }) } });
    w.procs.splice(5, 0, { pid: 988, ppid: 1, user: 'root', cpu: 0, mem: 0, start: '08:01', command: '[kworker/0:2]' }, { pid: 1077, ppid: 1, user: 'd.reyes', cpu: 97.4, mem: 11.8, start: '02:14', command: '/tmp/.cache/kworkerd' });
    return w;
  },
  goals: [
    { id: 'list', text: 'List every running process', hints: ['The command is short for “process status”.', 'Add aux to see the processes of all users.', 'Type `ps aux`.'] },
    { id: 'pid', text: 'Find the process that uses almost all of the processor', hints: ['Look at the %CPU column.', 'One line is near 100.', 'Its PID is the number in the second column of that line.'] },
    { id: 'where', text: 'Look at the hidden folder it runs from', hints: ['Its command shows a path that starts with /tmp.', 'Names that start with a dot are hidden from a plain ls.', 'Type `ls -la /tmp/.cache`.'] },
    { id: 'hash', text: 'Record its fingerprint before you touch it', hints: ['A fingerprint of a file is called a hash.', 'The command is sha256sum.', 'Type `sha256sum /tmp/.cache/kworkerd`.'] },
    { id: 'stop', text: 'Stop the process', hints: ['It belongs to another user, so you need administrator rights.', 'Put sudo in front of the command that stops a process.', 'Type `sudo kill 1077`.'] },
  ],
  checks: {
    list: (r) => r.argv[0] === 'ps' && /kworkerd/.test(r.out),
    where: (r) => r.argv[0] === 'ls' && /kworkerd/.test(r.out),
    hash: (r) => r.line.includes('sha256sum') && /[0-9a-f]{64}\s+.*kworkerd/.test(r.out),
    stop: (r) => !r.world.procs.some((p) => p.pid === 1077),
  },
  answers: { pid: { label: 'What is the PID of the process that does not belong?', accept: /^1077$/ } },
  debrief: 'It was a crypto miner: a program that uses other people’s electricity to earn money. The name copied a real kernel process, kworker, but real ones run as root, appear in square brackets, and never live in /tmp. You also recorded the hash first, so others can search for the same file.',
};

export default lab;
