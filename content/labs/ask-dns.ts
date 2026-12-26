import { labWorld } from '../datasets/lab-world.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'ask-dns', engine: 'terminal', title: 'Question the directory', minutes: 15,
  summary: 'Use dig to ask DNS five questions about Lanternfish, and check a suspicious name from the log.',
  intro: 'dig asks a DNS server and shows the full answer. Write the name, and then the type of record you want.',
  world: () => { const w = labWorld(); w.dns.records.push({ name: 'x7f3a9.badname.example', type: 'A', ttl: 30, value: '198.51.100.66' }, { name: 'lanternfish-login.example', type: 'A', ttl: 60, value: '198.51.100.23' }); return w; },
  goals: [
    { id: 'a', text: 'Find the address of `portal.lanternfish.example`', hints: ['The type for an IPv4 address is A. It is also the default.', 'Write dig and then the name.', 'Type `dig portal.lanternfish.example`.'] },
    { id: 'mx', text: 'Find the mail server of `lanternfish.example`', hints: ['The type for mail is MX, for mail exchange.', 'Write the type after the name.', 'Type `dig lanternfish.example MX`.'] },
    { id: 'txt', text: 'Read the TXT record of `lanternfish.example`', hints: ['The type is TXT.', 'It says which server may send mail for this name.', 'Type `dig lanternfish.example TXT`.'] },
    { id: 'none', text: 'Ask for a name that does not exist, and read the status', hints: ['Invent any name.', 'The status tells you that the name does not exist.', 'Type `dig nothing.lanternfish.test`. The status is NXDOMAIN.'] },
    { id: 'evil', text: 'The DNS log shows `lanternfish-login.example`. Which address does it lead to?', hints: ['Look it up like any other name.', 'Use `dig +short lanternfish-login.example` for a short answer.', 'The answer is 198.51.100.23. You have seen it before, in your first alert.'] },
  ],
  checks: {
    a: (r) => r.argv[0] === 'dig' && /portal\.lanternfish\.example\.?\s.*203\.0\.113\.10/s.test(r.out),
    mx: (r) => r.argv[0] === 'dig' && /MX\s+10 mail/.test(r.out),
    txt: (r) => r.argv[0] === 'dig' && /v=spf1/.test(r.out),
    none: (r) => r.argv[0] === 'dig' && /NXDOMAIN/.test(r.out),
  },
  answers: { evil: { label: 'Which address does lanternfish-login.example lead to?', accept: /^198\.51\.100\.23$/ } },
  debrief: 'The false sign-in page and the attacker in your first alert share an address. You just connected two separate events with one DNS question. Analysts call this pivoting, and it is one of the most satisfying parts of the job.',
};

export default lab;
