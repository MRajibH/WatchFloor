import { signinTables } from '../datasets/signins.ts';
import type { SiemLab } from './types.ts';

const lab: SiemLab = {
  id: 'first-hunt', engine: 'siem', title: 'Hunt with six questions', minutes: 40,
  summary: 'The sign-in table of one morning is loaded in a working SIEM console. Ask six questions, each building on the last, until you know who was broken into.',
  intro: 'It is Wednesday 20 January 2027, 12:00 UTC. Write a query and run it. Any query that gives the right result is accepted, not only ours.',
  tables: signinTables,
  goals: [
    { id: 'fail', text: 'Show only the failed sign-ins', hints: ['The step that filters rows is called where.', 'Compare the column Result with the text "failure". Use two equals signs.', 'SigninEvents | where Result == "failure"'] },
    { id: 'night', text: 'How many failed sign-ins happened before 06:00?', hints: ['Join two tests with and.', 'A time is written as datetime(2027-01-20 06:00). End with the step count.', 'SigninEvents | where Result == "failure" and Time < datetime(2027-01-20 06:00) | count'] },
    { id: 'top', text: 'Count the failures for each address, with the highest first', hints: ['summarize count() by a column makes one row for each value.', 'The new column is called count_. Sort by it.', 'SigninEvents | where Result == "failure" | summarize count() by Address | sort by count_ desc'] },
    { id: 'spread', text: 'For each address with failures, count how many *different* users it tried, with the highest first', hints: ['dcount() counts different values.', 'Give the new column a name: Users = dcount(User).', 'SigninEvents | where Result == "failure" | summarize Users = dcount(User) by Address | sort by Users desc'] },
    { id: 'success', text: 'Did the suspicious address ever succeed? Show Time, User, and App of its successful sign-ins, oldest first', hints: ['Filter for the address and for success.', 'project chooses the columns, and sort by Time asc puts the oldest first.', 'SigninEvents | where Address == "192.0.2.150" and Result == "success" | project Time, User, App | sort by Time asc'] },
    { id: 'real', text: 'Where does the real owner of that account normally sign in from? Show the different addresses and devices of this user, without the attacker', hints: ['distinct removes repeated rows.', 'Filter for the user, and exclude the address with !=.', 'SigninEvents | where User == "l.moreau" and Address != "192.0.2.150" | distinct Address, Device'] },
  ],
  tasks: [
    { goal: 'fail', prompt: 'Show only the failed sign-ins.', starter: 'SigninEvents\n| take 10', solution: 'SigninEvents | where Result == "failure"' },
    { goal: 'night', prompt: 'How many failed sign-ins happened before 06:00?', starter: 'SigninEvents\n| where Result == "failure"\n', solution: 'SigninEvents | where Result == "failure" and Time < datetime(2027-01-20 06:00) | count' },
    { goal: 'top', prompt: 'Count the failures for each address, highest first.', starter: 'SigninEvents\n| where Result == "failure"\n| summarize ', solution: 'SigninEvents | where Result == "failure" | summarize count() by Address | sort by count_ desc, Address asc' },
    { goal: 'spread', prompt: 'For each address with failures, how many *different* users did it try? Highest first.', starter: 'SigninEvents\n| where Result == "failure"\n| summarize Users = ', solution: 'SigninEvents | where Result == "failure" | summarize Users = dcount(User) by Address | sort by Users desc, Address asc' },
    { goal: 'success', prompt: 'Did the suspicious address ever succeed? Show Time, User, and App, oldest first.', starter: 'SigninEvents\n| where Address == ""\n', solution: 'SigninEvents | where Address == "192.0.2.150" and Result == "success" | project Time, User, App | sort by Time asc', ordered: true },
    { goal: 'real', prompt: 'Where does the owner of that account normally sign in from? Show the different addresses and devices, without the attacker.', starter: 'SigninEvents\n| where User == ""\n', solution: 'SigninEvents | where User == "l.moreau" and Address != "192.0.2.150" | distinct Address, Device' },
  ],
  debrief: 'You found password spraying: one address, one attempt for each of 38 users, about once a minute. No single account had more than one failure, so nobody was locked out and no simple rule would have fired. Only counting *different users* made it visible. Next: reset the account, end its sessions, and check what was opened in Files.',
};

export default lab;
