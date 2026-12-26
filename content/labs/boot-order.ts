import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'boot-order', engine: 'sort', mode: 'order', title: 'Start the computer', minutes: 5,
  summary: 'A laptop was switched on, and seven things happened. Put them in order.',
  prompt: 'Move the steps into the order in which they happen. Ask what each step needs before it can work.',
  passMark: 7,
  goals: [{ id: 'order', text: 'Put all seven steps in the right order', hints: ['The program on the main board always comes first.', 'The kernel cannot start services before it is in memory, and it cannot get there without the bootloader.', 'Order: firmware, bootloader, kernel, services, sign-in, app into memory, processor runs it.'] }],
  debrief: 'Investigators use this order. Malware that starts early in the chain is harder to see and harder to remove, so “when does it start?” is one of the first questions they ask.',
  items: [
    { id: 'a', text: 'The firmware wakes the screen, the keyboard, and the disk', why: 'It is the only program that is there before anything is loaded.' },
    { id: 'b', text: 'The bootloader is found on the disk and its signature is checked', why: 'Secure Boot refuses a bootloader that has been changed.' },
    { id: 'c', text: 'The kernel is copied into memory and takes control', why: 'From here on, every program has to ask the kernel.' },
    { id: 'd', text: 'Background services start, including the security software', why: 'Many of them run before anyone signs in.' },
    { id: 'e', text: 'Someone types a password and a session begins', why: 'Programs now run with that person’s rights.' },
    { id: 'f', text: "The app's code is copied from the disk into memory", why: 'A program must be in memory before it can run.' },
    { id: 'g', text: "The processor works through the app's instructions", why: 'Now it is a running process.' },
  ],
};

export default lab;
