import { laptopEvents } from '../datasets/windows-events.ts';
import type { EventLab } from './types.ts';

const lab: EventLab = {
  id: 'tuesday-on-the-laptop', engine: 'events', title: 'Tuesday morning, second by second', minutes: 45,
  summary: 'The event log of Noor’s laptop, from a copy that the visitor could not reach. Rebuild sixteen minutes from it.',
  intro: 'These are the events of LF-WS-019 from Tuesday 26 January, as the log server LF-LOG-01 received them. Filter by event ID or by a word, and open an event to read it. Empty the filter to see everything again.',
  from: 'Copy on LF-LOG-01',
  events: laptopEvents,
  goals: [
    { id: 'failed', text: 'Show only the sign-ins that failed', hints: ['A failed sign-in has its own event ID. It is one more than the ID of a successful one, 4624.', 'You can also use the Keywords field: Audit Failure.', 'Write `4625` into the field Event IDs and press Filter.'] },
    { id: 'first', text: 'Find the event with which it all began', hints: ['A program started another program. That is event 4688.', 'Filter for 4688 and the word powershell. Of the three hits, one is a daily job of the IT department, and one is what came afterwards.', 'It is at 10:42:07: explorer.exe started PowerShell with a hidden window. That is event 148262.'] },
    { id: 'site', text: 'Name the website from which the command fetched its instructions', hints: ['It is in the field Process Command Line of the event you have just found.', 'The PowerShell log has it as well: event 4104.', 'The name is `talent-portfolio.example`.'] },
    { id: 'again', text: 'Find the event that makes sure the program comes back', hints: ['It is a scheduled task. Creating one leaves an event of its own.', 'Filter for event ID 4698.', 'It is at 10:42:13, the only 4698 in the list: event 148266.'] },
    { id: 'account', text: 'Show the two events in which an account was made and became an administrator', hints: ['“A user account was created” and “a member was added to a local group” have two different IDs, both between 4700 and 4800.', 'The filter field takes several IDs with a comma, or a range.', 'Write `4720, 4732` and press Filter.'] },
    { id: 'name', text: 'Name the new account', hints: ['Open the event 4720 and read the part New Account.', 'It is the Account Name in that part, not the one under Subject.', 'It is called `svc_audio`.'] },
    { id: 'hide', text: 'Find the event that shows that somebody wanted to hide the traces', hints: ['When someone empties the Security log, Windows writes one last event about exactly that.', 'Its ID is 1102.', 'It is at 10:49:40: event 148277.'] },
  ],
  tasks: [
    { goal: 'failed', kind: 'filter', prompt: 'Show only the sign-ins that failed. Was that the attacker?', shows: laptopEvents().filter((e) => e.id === 4625).map((e) => e.no) },
    { goal: 'first', kind: 'select', prompt: 'Open the event with which it all began.', accept: laptopEvents().filter((e) => e.id === 4688 && e.time.endsWith('10:42:07')).map((e) => e.no) },
    { goal: 'site', kind: 'answer', prompt: 'From which website did the command fetch its instructions?', accept: /^(https?:\/\/)?talent-portfolio\.example(\/v)?\/?$/i },
    { goal: 'again', kind: 'select', prompt: 'Open the event that makes sure the program comes back.', accept: laptopEvents().filter((e) => e.id === 4698).map((e) => e.no) },
    { goal: 'account', kind: 'filter', prompt: 'Show the two events in which an account was made and became an administrator, and nothing else.', shows: laptopEvents().filter((e) => e.id === 4720 || e.id === 4732).map((e) => e.no) },
    { goal: 'name', kind: 'answer', prompt: 'What is the new account called?', accept: /^(lf-ws-019\\)?svc_audio$/i },
    { goal: 'hide', kind: 'select', prompt: 'Open the event that shows that somebody wanted to hide the traces.', accept: laptopEvents().filter((e) => e.id === 1102).map((e) => e.no) },
  ],
  debrief: 'You have the whole story: a pasted line at 10:42:07, a program five seconds later, a task that brings it back, a look around, a new administrator, and at 10:49:40 the attempt to wipe it all. The two failed sign-ins were only Noor typing too fast. The wiped log on the laptop would have told you almost nothing. The copy told you everything.',
};

export default lab;
