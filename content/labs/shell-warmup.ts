import { lookup } from '../../src/lib/engines/shell/fs.ts';
import { webWorld } from '../datasets/web-server.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'shell-warmup', engine: 'terminal', title: 'Find your feet on a server', minutes: 20,
  summary: 'You are signed in to a copy of LF-WEB-01, the server behind the customer portal. Look around, move about, and leave a note.',
  intro: 'There is no mouse and no desktop here, only you and the prompt. Before you type, read the prompt: it says who you are, which computer this is, and which folder you are in.',
  world: () => webWorld({ attacked: false }),
  goals: [
    { id: 'where', text: 'Show the full path of the folder you are in', hints: ['The command is short for “print working directory”.', 'Three letters: p, w, d.', 'Type `pwd`.'] },
    { id: 'move', text: 'Go to the folder `/var/log`, where Linux keeps its logs', hints: ['The command is short for “change directory”.', 'Start the path with a slash, because it begins at the very top.', 'Type `cd /var/log`. Watch how the prompt changes.'] },
    { id: 'list', text: 'List what is here, with details, the newest first', hints: ['ls lists. Two options are missing.', '-l gives details, and -t sorts by time. You can join them.', 'Type `ls -lt`.'] },
    { id: 'peek', text: 'Look at only the last 5 lines of `auth.log`', hints: ['Printing the whole file would fill the screen.', 'The command for the end of a file is tail.', 'Type `tail -n 5 auth.log`.'] },
    { id: 'home', text: 'Go back to your home folder with the shortest command there is', hints: ['The command that moves you has a default.', 'Type it without any path.', 'Type `cd`.'] },
    { id: 'note', text: 'Create a folder called `notes`, and in it a file `today.txt` with a sentence of your own', hints: ['mkdir makes a folder. echo prints text, and > sends it into a file.', 'First `mkdir notes`, then echo with your sentence in quotes, and > notes/today.txt.', 'Type `mkdir -p notes` and then `echo "My first note on a server" > notes/today.txt`.'] },
  ],
  checks: {
    where: (r) => r.argv[0] === 'pwd',
    move: (r) => r.world.cwd === '/var/log',
    list: (r) => r.argv[0] === 'ls' && /l/.test(r.argv.slice(1).join('')) && /t/.test(r.argv.filter((a) => a.startsWith('-')).join('')) && /auth\.log/.test(r.out),
    peek: (r) => r.argv[0] === 'tail' && r.out.split('\n').length === 5 && /lf-web-01/.test(r.out),
    home: (r) => r.line === 'cd' && r.world.cwd === r.world.home,
    note: (r) => { const f = lookup(r.world, `${r.world.home}/notes/today.txt`); return 'node' in f && f.node.type === 'file' && f.node.content.trim().length > 3; },
  },
  debrief: 'You moved, looked, and wrote on a server without a single window. Most of the world’s servers are run in exactly this way, often from another continent.',
};

export default lab;
