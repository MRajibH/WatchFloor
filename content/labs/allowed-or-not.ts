import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'allowed-or-not', engine: 'sort', mode: 'groups', title: 'Allowed, or not?', minutes: 8,
  summary: 'Nine situations you will really meet. Decide whether to go ahead, stop, or ask first.',
  prompt: 'Judge the action, not the intention. Good intentions do not replace permission.',
  groups: [{ id: 'yes', label: 'Go ahead' }, { id: 'ask', label: 'Ask first' }, { id: 'no', label: 'Do not do it' }],
  passMark: 8,
  goals: [
    { id: 'all', text: 'Judge all nine situations', hints: ['Start with one question: who owns this system?', 'Then ask: did the owner agree, in writing, to this exact action?', 'Choose a button for each situation until the counter reaches 9.'] },
    { id: 'good', text: 'Get at least 8 right the first time', hints: ['“Ask first” is right when permission could exist but you do not have it yet.', "Your own equipment is fine. Someone else's is not, even when it is wide open.", 'A public bug bounty page is written permission, but only for what it lists.'] },
  ],
  debrief: 'This judgement is part of the job. Employers trust security people with powerful access, so they look for people who stop at the line without being told.',
  items: [
    { id: 'a', text: 'You scan your own laptop and your own router at home', answer: 'yes', why: 'You own both. (If you share the network with other people, tell them first.)' },
    { id: 'b', text: "Your neighbour's Wi-Fi has a weak password. You guess it, only to warn them", answer: 'no', why: 'Getting in without permission is the offence. You can warn them without trying it.' },
    { id: 'c', text: 'A company runs a public bug bounty programme that lists its shop. You test the shop', answer: 'yes', why: 'The programme is written permission. Stay with what it lists and follow its rules.' },
    { id: 'd', text: 'During a test you find a server that is not in the agreement', answer: 'ask', why: 'It may belong to someone else. Write to the client and wait for a written answer.' },
    { id: 'e', text: 'A shopping site shows order number 1041 in the address. You try 1042 and see a stranger’s order', answer: 'no', why: 'Even changing a number can count as access you were not given. If you notice such a thing by accident, stop, do not look further, and report it.' },
    { id: 'f', text: 'You practise on a deliberately weak web application inside your own virtual machine', answer: 'yes', why: 'That is what practice systems are for.' },
    { id: 'g', text: 'Your manager says on the phone: “Just test the supplier’s portal, they will not mind”', answer: 'ask', why: "Your manager cannot give away someone else's permission. You need it in writing from the supplier." },
    { id: 'h', text: 'You find a USB stick in the car park and want to know whose it is', answer: 'ask', why: 'Give it to IT or security. It may be a trap, and it may hold private data.' },
    { id: 'i', text: 'A friend forgot a social media password and asks you to break in', answer: 'no', why: 'The account runs on a system owned by the company. Your friend can use the official recovery page.' },
  ],
};

export default lab;
