import { labWorld } from '../datasets/lab-world.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'meet-the-system', engine: 'terminal', title: 'Ask a computer who it is', minutes: 12,
  summary: 'Your first time in a terminal. Ask a Linux computer five questions and read its answers.',
  intro: 'A terminal is a conversation. You type a command, press Enter, and the computer answers. Start with whoami.',
  world: () => labWorld(),
  goals: [
    { id: 'who', text: 'Find out which user you are', hints: ['The command is a question written as one word.', 'Who am I?', 'Type `whoami` and press Enter.'] },
    { id: 'kernel', text: 'Show the kernel and its version', hints: ['The command is short for “Unix name”.', 'Add -a to see everything.', 'Type `uname -a`.'] },
    { id: 'look', text: 'List what is in the top folder of the system', hints: ['The top folder is written as a single slash.', 'The command to list files is ls.', 'Type `ls /`.'] },
    { id: 'version', text: 'Read the file `/etc/os-release` and give the version number', hints: ['The command cat prints a file.', 'Type `cat /etc/os-release` and look for VERSION_ID.', 'The answer is a number with a dot, such as 24.04.'] },
    { id: 'denied', text: 'Try to read `/etc/shadow`, the file that holds password hashes, and see what the kernel says', hints: ['Use cat again.', 'You should be refused. That is the goal here.', 'Type `cat /etc/shadow`.'] },
  ],
  checks: {
    who: (r) => r.argv[0] === 'whoami' && r.code === 0,
    kernel: (r) => r.argv[0] === 'uname' && r.argv.some((a) => a === '-a' || a === '-r'),
    look: (r) => r.argv[0] === 'ls' && r.argv.includes('/'),
    denied: (r) => r.line.includes('/etc/shadow') && /Permission denied/.test(r.out),
  },
  answers: { version: { label: 'Which version of Ubuntu is this?', accept: /^(ubuntu\s*)?24\.04(\.3)?(\s*lts)?$/i } },
  debrief: 'Those are the first questions a responder asks on any unknown machine: who am I, what is this, and what may I see? The refusal at the end was the kernel doing its job.',
};

export default lab;
