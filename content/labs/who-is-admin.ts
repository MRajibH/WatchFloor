import { file } from '../../src/lib/engines/shell/fs.ts';
import { webWorld } from '../datasets/web-server.ts';
import type { TerminalLab } from './types.ts';
import { lookup } from '../../src/lib/engines/shell/fs.ts';
import type { World } from '../../src/lib/engines/shell/types.ts';

const admins = (w: World) => { const f = lookup({ ...w, user: 'root' }, '/etc/group'); return 'node' in f && f.node.type === 'file' ? (/^sudo:x:27:(.*)$/m.exec(f.node.content)?.[1] ?? '').split(',').filter(Boolean) : []; };
const hash = (w: World, user: string) => { const f = lookup({ ...w, user: 'root' }, '/etc/shadow'); return 'node' in f && f.node.type === 'file' ? (new RegExp(`^${user}:([^:]*):`, 'm').exec(f.node.content)?.[1] ?? '') : ''; };

const lab: TerminalLab = {
  id: 'who-is-admin', engine: 'terminal', title: 'One administrator too many', minutes: 30,
  summary: 'Tomasz approved two administrators for this server. Check who really has that power, and take it away from those who should not.',
  intro: 'It is Friday 22 January, 09:05. The approved list is in the file admins.txt in your home folder. Compare it with what the server says.',
  world: () => webWorld({ home: { 'admins.txt': file('Approved administrators for lf-web-01\nLast checked: 11 January 2027, Tomasz\n\nt.zielinski\ntrainee\n\nThe account "deploy" copies new versions of the website.\nIt does not need administrator rights.\n', { owner: 'trainee', group: 'trainee', time: 'Jan 11 09:30' }) } }),
  goals: [
    { id: 'list', text: 'Read the approved list', hints: ['It is a text file in your home folder.', 'cat prints a file.', 'Type `cat admins.txt`.'] },
    { id: 'real', text: 'Show who is a member of the group `sudo`', hints: ['Groups are listed in /etc/group.', 'getent looks up one group for you.', 'Type `getent group sudo`.'] },
    { id: 'stranger', text: 'Which administrator is on nobody’s list?', hints: ['Compare the two lists name by name.', 'deploy is known, although it should not be an administrator. One name is completely unknown.', 'It is sysupdate. The name was chosen to look boring.'] },
    { id: 'when', text: 'Find out when this account appeared', hints: ['A new user gets a home folder. When was the folder made?', 'Use ls with -l for details and -d for the folder itself.', 'Type `ls -ld /home/sysupdate`. It says Jan 22 02:39, in the middle of the night.'] },
    { id: 'lock', text: 'Lock its password, but do not delete the account: it is evidence', hints: ['usermod changes a user, and it needs sudo.', 'The option -L means lock.', 'Type `sudo usermod -L sysupdate`.'] },
    { id: 'remove', text: 'Take administrator rights away from both accounts that should not have them', hints: ['gpasswd -d takes one user out of one group.', 'You need it twice: for sysupdate, and for deploy.', 'Type `sudo gpasswd -d sysupdate sudo` and then `sudo gpasswd -d deploy sudo`.'] },
  ],
  checks: {
    list: (r) => /Approved administrators/.test(r.out),
    real: (r) => /sudo:x:27:.*sysupdate/.test(r.out),
    when: (r) => /Jan 22 02:39/.test(r.out) || /Jan 22 02:39:20.*sysupdate/.test(r.out),
    lock: (r) => hash(r.world, 'sysupdate').startsWith('!'),
    remove: (r) => admins(r.world).sort().join() === 't.zielinski,trainee',
  },
  answers: { stranger: { label: 'Which administrator is on nobody’s list?', accept: /^sysupdate$/i } },
  debrief: 'You found an account that an intruder made at 02:39 in the night, and you took away its power without destroying the evidence. An open question remains: how did somebody get in to create it? Keep that in mind. The answer is in lesson 7.',
};

export default lab;
