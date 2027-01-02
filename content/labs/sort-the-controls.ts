import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'sort-the-controls', engine: 'sort', mode: 'groups', title: 'What does this control do?', minutes: 20,
  summary: 'Twelve controls from Lanternfish. Say for each one what it is there for: to stop, to notice, to repair, to scare off, to replace, or to tell people what to do.',
  prompt: 'Ask one question each time: what does this do for us, and when? Before the harm, during it, or after it?',
  groups: [{ id: 'prevent', label: 'Preventive: stops it' }, { id: 'detect', label: 'Detective: notices it' }, { id: 'correct', label: 'Corrective: repairs it' }, { id: 'deter', label: 'Deterrent: scares off' }, { id: 'comp', label: 'Compensating: stands in' }, { id: 'direct', label: 'Directive: says what to do' }],
  passMark: 9,
  goals: [
    { id: 'all', text: 'Put all twelve controls in a group', hints: ['There is no time limit. Read each one twice.', 'Ask whether it works before, during, or after the harm.', 'Choose a button for each control until the counter reaches 12.'] },
    { id: 'good', text: 'Get at least 9 right the first time', hints: ['If something is impossible because of the control, it is preventive. If it is only noticed, it is detective.', 'A warning sign stops nobody by force, so it is a deterrent. A written rule is directive.', 'If the normal protection is not possible, and something else takes its place, it is compensating. Bringing things back to normal is corrective.'] },
  ],
  debrief: 'You can now look at a list of controls and see its holes. Many companies have a lot that prevents, a little that detects, and nothing that repairs. In an audit, this table is often the first thing you draw.',
  items: [
    { id: 'a', text: 'Nobody can sign in to the customer database without a passkey', answer: 'prevent', why: 'Without it, the sign-in does not happen at all.' },
    { id: 'b', text: 'The firewall drops every connection from the internet to port 3389', answer: 'prevent', why: 'The attempt ends at the wall.' },
    { id: 'c', text: 'An alert rings when one account signs in from two countries within an hour', answer: 'detect', why: 'It stops nothing. It makes somebody look.' },
    { id: 'd', text: 'On the first Monday of each month, Tomasz compares the list of administrators with the approved one', answer: 'detect', why: 'A review by a person is a detective control, too. It finds what has gone wrong already.' },
    { id: 'e', text: 'The file server is brought back from last night’s backup', answer: 'correct', why: 'The harm is done. This brings you back to normal.' },
    { id: 'f', text: 'An infected laptop is wiped and set up again', answer: 'correct', why: 'It repairs, after something has been found.' },
    { id: 'g', text: 'A sign on the gate says: this yard is filmed', answer: 'deter', why: 'The sign stops nobody by force. It changes what a thief thinks. The camera itself is detective.' },
    { id: 'h', text: 'The sign-in screen warns: every access is recorded, and misuse is prosecuted', answer: 'deter', why: 'It speaks to people who still have a choice.' },
    { id: 'i', text: 'The old parcel scale cannot be updated any more, so it gets a network of its own, with one allowed connection', answer: 'comp', why: 'The right control would be the update. It is not possible, so another one takes its place.' },
    { id: 'j', text: 'The old accounting program knows no MFA, so it can be reached only through a sign-in page that does', answer: 'comp', why: 'Something else delivers the protection that the program itself cannot.' },
    { id: 'k', text: 'A policy says that customer data may not be copied to private devices', answer: 'direct', why: 'It tells people what to do. On its own it stops nobody, so it needs a technical partner.' },
    { id: 'l', text: 'Each new colleague gets a page that explains how to report a strange message', answer: 'direct', why: 'Instructions are directive controls. This one also makes your detection better.' },
  ],
};

export default lab;
