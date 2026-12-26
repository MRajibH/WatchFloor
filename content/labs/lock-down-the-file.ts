import { dir, file, lookup } from '../../src/lib/engines/shell/fs.ts';
import type { World } from '../../src/lib/engines/shell/types.ts';
import { labWorld } from '../datasets/lab-world.ts';
import type { TerminalLab } from './types.ts';

const mine = { owner: 'trainee', group: 'hr', time: 'Jan 15 16:20' };
const mode = (w: World, path: string) => { const f = lookup({ ...w, user: 'root' }, path); return 'node' in f ? f.node.mode & 0o777 : -1; };

const lab: TerminalLab = {
  id: 'lock-down-the-file', engine: 'terminal', title: 'Lock down the salary file', minutes: 15,
  summary: 'Noor from human resources asks for help. A shared folder was set up in a hurry, and too many people can open it.',
  intro: 'You own the files in /srv/share/hr for now, so you may change their permissions. Go there, look, and fix what is too open.',
  world: () => labWorld({
    groups: ['staff', 'sudo', 'hr'],
    root: { srv: dir({ share: dir({ hr: dir({ 'salaries.csv': file('name,monthly\nAmara Okafor,3100\nDaniel Reyes,2750\n', { ...mine, mode: 0o644 }), 'holiday-plan.txt': file('Daniel: 2 to 9 March\nAmara: 5 to 16 April\n', { ...mine, mode: 0o644 }), 'pay-run.sh': file('#!/bin/bash\n# starts the monthly payment\necho "paying staff"\n', { ...mine, mode: 0o777 }) }, { ...mine, mode: 0o755 }) }) }) },
  }),
  goals: [
    { id: 'look', text: 'Show the permissions of the files in `/srv/share/hr`', hints: ['ls lists files. One option adds the details.', 'The option is -l.', 'Type `ls -l /srv/share/hr`.'] },
    { id: 'salary', text: 'Make `salaries.csv` readable and writable for you, readable for the group, and closed to everyone else', hints: ['Three digits: you, group, others.', 'Read is 4, write is 2. So 6, 4, and 0.', 'Type `chmod 640 /srv/share/hr/salaries.csv`.'] },
    { id: 'find', text: 'Find the file that anyone at all may change', hints: ['Look for a w in the last group of three.', 'You can also ask: `find /srv/share/hr -type f -perm -002`.', 'It is the file whose permissions are rwxrwxrwx.'] },
    { id: 'script', text: 'Fix that file: only you may change or run it, the group may read it, and others get nothing', hints: ['You need read, write, and execute: 4 + 2 + 1.', 'So the digits are 7, 4, and 0.', 'Type `chmod 740 /srv/share/hr/pay-run.sh`.'] },
    { id: 'check', text: 'Check your work by listing the folder again', hints: ['Always look after you change something.', 'Use the same command as at the start.', 'Type `ls -l /srv/share/hr`.'] },
  ],
  checks: {
    look: (r) => r.argv[0] === 'ls' && /-rw.*salaries\.csv/.test(r.out),
    salary: (r) => mode(r.world, '/srv/share/hr/salaries.csv') === 0o640,
    script: (r) => mode(r.world, '/srv/share/hr/pay-run.sh') === 0o740,
    check: (r) => r.argv[0] === 'ls' && /-rw-r-----.*salaries\.csv/.test(r.out) && /-rwxr-----.*pay-run\.sh/.test(r.out),
  },
  answers: { find: { label: 'Which file may anyone change?', accept: /^(\/srv\/share\/hr\/)?pay-run\.sh$/i } },
  debrief: 'The salary file was a privacy problem. The script was worse: anyone could have added a line, and the next pay run would have obeyed it. When you review permissions, look for “others can write” first.',
};

export default lab;
