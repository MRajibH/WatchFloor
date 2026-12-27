import { dir, file } from '../../src/lib/engines/shell/fs.ts';
import { webWorld } from '../datasets/web-server.ts';
import type { TerminalLab } from './types.ts';

const by = (owner: string, time: string, more: { size?: number; mode?: number } = {}) => ({ owner, group: owner, time, ...more });

const lab: TerminalLab = {
  id: 'find-the-files', engine: 'terminal', title: 'Five files, no idea where', minutes: 25,
  summary: 'Five requests from colleagues. Each needs one file, and nobody remembers where it is. Let the computer do the searching.',
  intro: 'find walks through every folder below a starting point and tests each file. Start at / to search everywhere. It will also bump into folders you may not open. Add 2>/dev/null at the end to hide those messages.',
  world: () => webWorld({
    attacked: false,
    root: {
      srv: dir({ exports: dir({ '2026': dir({ 'drivers-december.csv': file('id,name\n', by('f.karim', 'Dec 31 17:02')) }), '2027': dir({ 'drivers-january.csv': file('id,name,route\n88,S. Ito,Harbour North\n', by('f.karim', 'Jan 15 09:20')) }) }), tmp: dir({ 'old-build.tar': file('', by('deploy', 'Nov 12 03:10', { size: 734_003_200 })) }) }),
      opt: dir({ portal: dir({ 'reload.sh': file('#!/bin/bash\n# called after every update\nsystemctl reload nginx\n', { owner: 'root', group: 'root', mode: 0o777, time: 'Dec 02 11:40' }) }) }),
    },
  }),
  goals: [
    { id: 'name', text: 'Lucas needs `drivers-january.csv`. Find its full path', hints: ['Search from the top, by name.', 'The test is called -name.', 'Type `find / -name "drivers-january.csv" 2>/dev/null`.'] },
    { id: 'wild', text: 'He needs the older ones as well. Find every file whose name starts with `drivers-` and ends with `.csv`', hints: ['A star stands for any text.', 'Put the pattern in quotes, so that find gets it and not the shell.', 'Type `find / -name "drivers-*.csv" 2>/dev/null`.'] },
    { id: 'big', text: 'The disk is 72% full. Find every file larger than 100 megabytes', hints: ['The test is called -size.', '+100M means “more than 100 megabytes”.', 'Type `find / -type f -size +100M 2>/dev/null`.'] },
    { id: 'recent', text: 'Somebody changed the website settings. Find files in `/etc` that changed within the last day', hints: ['The test is called -mtime, for modification time, counted in days.', '-1 means “less than one day ago”.', 'Type `find /etc -type f -mtime -1 2>/dev/null`.'] },
    { id: 'open', text: 'Priya’s question: is there a file outside `/tmp` that *anyone* may change? Find it and name it', hints: ['Test the permission bit for “others may write”. It is 002.', 'Type `find / -type f -perm -002 2>/dev/null`.', 'It is reload.sh in /opt/portal, and it runs after every update.'] },
  ],
  checks: {
    name: (r) => r.argv[0] === 'find' && /^\/srv\/exports\/2027\/drivers-january\.csv$/m.test(r.out),
    wild: (r) => r.argv[0] === 'find' && /drivers-december\.csv/.test(r.out) && /drivers-january\.csv/.test(r.out),
    big: (r) => r.argv[0] === 'find' && r.argv.includes('-size') && /old-build\.tar/.test(r.out),
    recent: (r) => r.argv[0] === 'find' && /sites-enabled\/portal/.test(r.out) && !/nginx\.conf/.test(r.out),
  },
  answers: { open: { label: 'Which file may anyone change?', accept: /^(\/opt\/portal\/)?reload\.sh$/i } },
  debrief: 'The last one matters most. reload.sh runs as root after every update, and any user could have added a line to it. You searched a whole server for that mistake in one second. Keep that command.',
};

export default lab;
