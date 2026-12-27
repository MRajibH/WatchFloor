import { webWorld } from '../datasets/web-server.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'pipe-the-log', engine: 'terminal', title: 'Make 340 lines answer one question', minutes: 35,
  summary: 'Yesterday’s visits to the portal are in one long log. Build a pipe, one small step at a time, until you know who was up to no good, and whether they found something.',
  intro: 'You are in /var/log/nginx. Start with head -n 3 access.log to see what a line looks like. With awk, the visitor’s address is $1, the page is $7, the status is $9, and the size is $10.',
  world: () => webWorld({ attacked: false, tune: (w) => { w.cwd = '/var/log/nginx'; } }),
  goals: [
    { id: 'count', text: 'Count the lines in `access.log`', hints: ['wc counts words, lines, and characters.', 'One option limits it to lines.', 'Type `wc -l access.log`.'] },
    { id: 'column', text: 'Show only the addresses: the first part of every line', hints: ['awk picks parts of a line by their position.', 'The first part is $1. Put the program in single quotes.', "Type `awk '{print $1}' access.log`."] },
    { id: 'top', text: 'Extend it: count how often each address appears, with the highest number first', hints: ['uniq -c counts repeated lines, but only if they touch each other. So sort first.', 'The chain is awk, sort, uniq -c, sort -rn.', "Type `awk '{print $1}' access.log | sort | uniq -c | sort -rn`."] },
    { id: 'who', text: 'Which address made the most requests?', hints: ['It is on the first line of your result.', 'The number in front is 77.', 'It is 192.0.2.91.'] },
    { id: 'pages', text: 'Show which pages this address asked for', hints: ['First keep only its lines, then pick the page.', 'grep keeps lines, and awk prints $7.', "Type `grep 192.0.2.91 access.log | awk '{print $7}'`."] },
    { id: 'hit', text: 'Nearly all of its requests failed with 404. One did not. Which file did it get?', hints: ['Look for its lines with status 200.', "Try `grep 192.0.2.91 access.log | awk '$9 == 200 {print $7, $10}'`.", 'It is /backup/site-2026.tar.gz, about 18 megabytes.'] },
  ],
  checks: {
    count: (r) => /wc/.test(r.line) && /^\s*337\b/.test(r.out),
    column: (r) => /awk|cut/.test(r.line) && !r.line.includes('uniq') && r.out.split('\n').length === 337 && r.out.split('\n').every((l) => /^[\d.]+$/.test(l)),
    top: (r) => /uniq\s+-c/.test(r.line) && /^\s*77 192\.0\.2\.91/.test(r.out),
    pages: (r) => /wp-login/.test(r.out) && !/\[21\/Jan/.test(r.out) && r.out.split('\n').length >= 20 && !/\/portal\/orders/.test(r.out),
  },
  answers: { who: { label: 'Which address made the most requests?', accept: /^192\.0\.2\.91$/ }, hit: { label: 'Which file did the scanner get?', accept: /site-2026\.tar\.gz$/i } },
  debrief: 'A scanner tried 77 typical names within a few minutes, and one of them was a forgotten backup of the website. That is a real finding: the file has to go, and everything inside it, such as passwords, must be treated as stolen. You found it with four small tools and no program of your own.',
};

export default lab;
