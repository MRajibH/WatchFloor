import { controllerEvents } from '../datasets/windows-events.ts';
import { filterEvents } from '../../src/lib/engines/events.ts';
import type { EventLab } from './types.ts';

const all = controllerEvents();
const noor = filterEvents(all, { log: '', ids: '4769', text: 'n.haddad', audit: '' }).map((e) => e.no);

const lab: EventLab = {
  id: 'too-many-tickets', engine: 'events', title: 'Five tickets in two seconds', minutes: 40,
  summary: 'Twenty minutes from the log of the domain controller. Among the normal requests, one account asks for tickets that its owner never needed.',
  intro: 'These events come from LF-DC-01, Tuesday 26 January, 10:36 to 10:57. Noor’s laptop has the address 10.20.10.19. Remember the time from the last log: the visitor became an administrator there at 10:44:20.',
  from: 'Security log of LF-DC-01',
  events: controllerEvents,
  goals: [
    { id: 'noor', text: 'Show only the service tickets that Noor’s account asked for', hints: ['A request for a service ticket is event 4769.', 'Combine the ID with a word: the account name.', 'Write `4769` into Event IDs and `n.haddad` into the words field, and press Filter.'] },
    { id: 'many', text: 'Count the services that were asked for within two seconds', hints: ['Look at the times. One ticket at 10:38 is normal: the file server.', 'The others are at 10:45:02 and 10:45:03.', 'There are `5` of them, and all belong to service accounts.'] },
    { id: 'weak', text: 'Find the ticket with the weak encryption', hints: ['Open the tickets one by one and read Ticket Encryption Type.', '0x12 is AES and strong. 0x17 is RC4 and weak. You can also search for the word 0x17.', 'It is event 9402147.'] },
    { id: 'whose', text: 'Name the service account whose password is now in danger', hints: ['The same event says it: Service Name.', 'You met this account this morning, in a group where it did not belong.', 'It is `svc-labels`.'] },
    { id: 'used', text: 'Check whether somebody has already used this account: from which address did `svc-labels` itself ask for tickets?', hints: ['Clear the filter and search for svc-labels.', 'Now you want the events in which it is the Account Name, and not the Service Name.', 'All its own requests come from `10.20.20.61`, the label server. That is normal.'] },
    { id: 'typo', text: 'Someone failed twice at 10:41. Read the failure code and decide what it was', hints: ['A failed first step in Kerberos is event 4771.', 'The field is called Failure Code. The code for a wrong password begins with 0x1.', 'It is `0x18`, a wrong password. Two mistakes, then success, from the usual computer: a typing mistake.'] },
    { id: 'ntlm', text: 'Find the old device that does not use Kerberos at all', hints: ['The controller writes a different event when it checks a password for NTLM: 4776.', 'The field Source Workstation names the device.', 'It is `LF-SCAN-02`, the scanner in the post room.'] },
  ],
  tasks: [
    { goal: 'noor', kind: 'filter', prompt: 'Show only the service tickets (4769) that `n.haddad` asked for.', shows: noor },
    { goal: 'many', kind: 'answer', prompt: 'How many services were asked for within two seconds?', accept: /^(5|five)$/i },
    { goal: 'weak', kind: 'select', prompt: 'Open the ticket with the weak encryption.', accept: all.filter((e) => e.fields.some(([, f]) => f.some(([k, v]) => k === 'Ticket Encryption Type' && v === '0x17'))).map((e) => e.no) },
    { goal: 'whose', kind: 'answer', prompt: 'Which service account is in danger?', accept: /^(lanternfish\\)?svc-labels$/i },
    { goal: 'used', kind: 'answer', prompt: 'From which address did svc-labels itself ask for tickets?', accept: /^(::ffff:)?10\.20\.20\.61$/ },
    { goal: 'typo', kind: 'answer', prompt: 'Two attempts failed at 10:41. What is the failure code?', accept: /^(0x18|24)$/i },
    { goal: 'ntlm', kind: 'answer', prompt: 'Which device still uses NTLM?', accept: /^lf-scan-02$/i },
  ],
  debrief: 'Any account may ask for a ticket to any service. That is how Kerberos works, and the attack hides in it: take the ticket home, and guess the password there in peace. Nobody has used svc-labels yet, so you are in time. Priya changes its password today, to a long random one, and Tomasz switches the account to AES. Until this morning it was a domain administrator. This is why the order of your work matters.',
};

export default lab;
