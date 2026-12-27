import { webWorld } from '../datasets/web-server.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'a-night-in-the-log', engine: 'terminal', title: 'Case: a night in the log', minutes: 45,
  summary: 'You have a strange account, a false service, and a second server with the same guest. The sign-in log of LF-WEB-01 knows how it started. Rebuild the night.',
  intro: 'The file is /var/log/auth.log. It has about 300 lines. Work with grep, awk, sort, and uniq, and write down the times as you go. You will need them for the report.',
  world: () => webWorld(),
  goals: [
    { id: 'normal', text: 'First learn what is normal: show all successful sign-ins', hints: ['A successful sign-in contains the word Accepted.', 'grep keeps the lines with a certain word.', 'Type `grep Accepted /var/log/auth.log`.'] },
    { id: 'count', text: 'How many sign-ins failed in total?', hints: ['They contain the word Failed.', 'grep -c counts matching lines.', 'Type `grep -c Failed /var/log/auth.log`. The answer is 227.'] },
    { id: 'source', text: 'Count the failures for each address, highest first', hints: ['The address is not always in the same column, but it always looks like four numbers with dots.', 'grep -oE prints only the matching part: \'[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+\'', "Type `grep Failed /var/log/auth.log | grep -oE '[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+' | sort | uniq -c | sort -rn`."] },
    { id: 'user', text: 'Did the attacker get in? Name the account', hints: ['Look for the attacker’s address among the successful sign-ins.', 'Type `grep Accepted /var/log/auth.log | grep 198.51.100.77`.', 'The first one is deploy. The second, sysupdate, did not exist before that night.'] },
    { id: 'time', text: 'At what time exactly did the first successful sign-in from that address happen?', hints: ['It is on the same line.', 'The time is the third part of the line.', 'It is 02:38:51.'] },
    { id: 'after', text: 'What did the attacker do with administrator rights? Show the sudo commands of that night', hints: ['Every sudo command is written to the same log, with the word COMMAND.', 'Keep only the lines from the early morning of 22 January.', "Type `grep COMMAND /var/log/auth.log | grep 'Jan 22 02'`."] },
    { id: 'gone', text: 'When did the attacker’s last session end?', hints: ['Look for “session closed” and the second account.', 'Type `grep "session closed for user sysupdate" /var/log/auth.log`.', 'It ended at 02:58:21.'] },
  ],
  checks: {
    normal: (r) => /Accepted publickey for t\.zielinski/.test(r.out) && !/Failed/.test(r.out),
    source: (r) => /^\s*212 198\.51\.100\.77/.test(r.out),
    after: (r) => /COMMAND=\/usr\/sbin\/useradd/.test(r.out) && /telemetry-helper/.test(r.out) && !/f\.karim/.test(r.out),
  },
  answers: {
    count: { label: 'How many sign-ins failed in total?', accept: /^227$/ },
    user: { label: 'Which account did the attacker get into first?', accept: /^deploy$/i },
    time: { label: 'When exactly was the first successful sign-in from the attacker? (hh:mm:ss)', accept: /^0?2:38:51$/ },
    gone: { label: 'When did the last session of the attacker end? (hh:mm:ss)', accept: /^0?2:58:21$/ },
  },
  debrief: 'The night in one paragraph: from 02:11, one address guessed passwords 212 times. At 02:38:51 it got into “deploy”. Within 50 seconds it had created “sysupdate” and made it an administrator. At 02:53 it installed the false service, and at 02:58 it left. The cause was a weak password on an account that never needed one. Write this down as your timeline.',
};

export default lab;
