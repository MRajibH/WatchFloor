import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'change-done-well', engine: 'sort', mode: 'order', title: 'The same change, done well', minutes: 20,
  summary: 'The label server needs its update a second time. Put the nine steps into an order in which nothing can go badly wrong.',
  prompt: 'Read the whole list first. Each step uses something that an earlier step has made.',
  passMark: 9,
  goals: [
    { id: 'order', text: 'Put the nine steps into the right order', hints: ['It begins with words on paper, and it ends with words on paper.', 'Nobody can approve something that has not been tried, and nobody can announce a date that has not been approved.', 'Describe, ask who is affected, try it on a copy, write the way back, get the approval, tell people, save and change, check, record.'] },
  ],
  debrief: 'This is change management, and it is a security control: it keeps the good changes from breaking things, and it makes the bad ones visible. A change that nobody has announced is either a mistake or an attacker. Without a list of changes, you cannot tell the two apart.',
  items: [
    { id: '1', text: 'Write down what will change, on which server, and why', why: 'Everything that follows refers to this text.' },
    { id: '2', text: 'With this description, ask who uses the server, and what stands still if it fails', why: 'This is the impact analysis. Daniel would have said: every parcel.' },
    { id: '3', text: 'Try the change on a copy that looks like the real server', why: 'Mistakes are free here.' },
    { id: '4', text: 'With what you learned on the copy, write down the way back, step by step', why: 'The backout plan. You write it before you need it, and not at night.' },
    { id: '5', text: 'Show the test result and the way back to the owner of the server, and get a yes', why: 'The approval. Who approves must be someone other than the one who does the work.' },
    { id: '6', text: 'Tell the warehouse the approved day and hour', why: 'The maintenance window. People can plan, and will not report a false alarm.' },
    { id: '7', text: 'At the announced hour, make a fresh backup, and then the change', why: 'A backup from last week brings back last week.' },
    { id: '8', text: 'Print one real label with the changed server. If it fails, go back', why: 'Check with the real task, and not only with “the service is running”.' },
    { id: '9', text: 'Write down the result, update the drawings, and close the request', why: 'The next person to look for a fault reads this first.' },
  ],
};

export default lab;
