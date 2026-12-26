import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'order-the-breach', engine: 'sort', mode: 'order', title: 'Put the attack back in order', minutes: 6,
  summary: 'An investigator found seven traces on a different company, but the times were lost. Rebuild the story.',
  prompt: 'Move the traces until the attack makes sense from first to last. Ask of each one: what must have happened before this was possible?',
  passMark: 7,
  goals: [{ id: 'order', text: 'Put all seven traces in the order they happened', hints: ['Start with the only step that needs no access at all.', 'You cannot search a mailbox before you can sign in, and you cannot encrypt a server before you can reach it.', 'Order: staff list, fake message, sign-in, new program, admin account on the server, large upload, files renamed.'] }],
  debrief: 'You rebuilt a timeline from logic alone. Responders do exactly this, and then use log times to prove it. Notice how many steps came before the damage. Each one was a chance to stop it.',
  items: [
    { id: 'a', text: 'Someone downloaded the public staff list from the company website', why: 'Homework. No access needed.' },
    { id: 'b', text: 'Twelve staff received a message about a “parcel you must confirm”', why: 'The way in needs names, and the names came from the staff list.' },
    { id: 'c', text: 'One of those accounts signed in from an unknown device', why: 'One person entered a password on the fake page.' },
    { id: 'd', text: 'A new program on that laptop started to call the same address every ten minutes', why: 'Now the attacker can return without the password.' },
    { id: 'e', text: 'An administrator account opened the file server from that laptop', why: 'Moving to where the valuable data is.' },
    { id: 'f', text: '90 GB left the file server at two in the morning', why: 'Stealing comes before locking. A locked file cannot be read by the thief either.' },
    { id: 'g', text: 'Every file on the server was renamed to end in .locked', why: 'The loud part comes last, when there is nothing more to gain by hiding.' },
  ],
};

export default lab;
