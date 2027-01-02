import { file } from '../../src/lib/engines/shell/fs.ts';
import { certs } from '../datasets/certs.ts';
import { tlsWorld } from '../datasets/tls-world.ts';
import type { TerminalLab } from './types.ts';

const mine = { owner: 'trainee', group: 'staff', time: 'Mar 11 09:05' };
const inventory = `where,used_for,method,owner
customer portal,key exchange,X25519MLKEM768,hosting company
customer portal,certificate,ECDSA P-256,hosting company
tracking site,certificate,RSA-2048,Tomasz
label server,certificate,RSA-2048,Tomasz
SSH access to servers,sign-in keys,Ed25519,Tomasz
VPN to Nordhafen Cranes,key exchange,DH group 24,Nordhafen and Tomasz
VPN for home offices,key exchange,ECDH P-256,Tomasz
partner interface,signed tokens,ECDSA P-256,Farhan
backups,encryption,AES-256-GCM,Tomasz
software updates,signature,RSA-3072,Farhan
staff passwords,password hashing,Argon2id,Farhan
`;
const schedule = `NIST, Transition Timelines, as of 30 December 2026 (shortened)

method                                         new use allowed
DH groups 22, 23, 24, and DSA                  no longer
elliptic curves below 384 bits                 better not, and over after 2027
  (P-256, Ed25519)
RSA from 2048 bits, P-384, P-521               yes until the end of 2028, then better not.
                                               The planned end is after 2032
AES, SHA-256, and longer                       yes
ML-KEM, ML-DSA, SLH-DSA                        yes, this is where the journey goes
an old method together with ML-KEM             yes
`;

const lab: TerminalLab = {
  id: 'audit-before-monday', engine: 'terminal', title: 'The audit before Monday', minutes: 45,
  summary: 'From Monday on, Chrome refuses certificates from some authorities. Look at the three servers of Lanternfish, find the one that is affected, and say what must be replaced first in the whole company.',
  intro: 'It is Thursday 11 March, 09:15. `openssl s_client -connect NAME:443 </dev/null` opens a connection and shows everything about it. The part `</dev/null` means “I have nothing to send”, so that the tool ends at once. Your home folder holds `inventory.csv`, a list of every place where Lanternfish uses a key, and `schedule.txt`, with the dates from NIST.',
  world: () => tlsWorld('Thu Mar 11 09:15:40 2027', { 'inventory.csv': file(inventory, mine), 'schedule.txt': file(schedule, mine), 'portal-new.pem': file(certs.portalNew.pem + certs.caE5.pem, mine), 'between-new.pem': file(certs.caE5.pem, mine) }, 'new'),
  goals: [
    { id: 'portal', text: 'Open a connection to `portal.lanternfish.example` and look at all of it', hints: ['The tool is openssl s_client. It needs a name and a port.', 'The port for HTTPS is 443.', 'Type `openssl s_client -connect portal.lanternfish.example:443 </dev/null`.'] },
    { id: 'chain', text: 'Chrome refuses authorities whose own key is P-256. Which authority in this chain is it?', hints: ['OpenSSL has another name for P-256: prime256v1. Look at the part “Certificate chain”.', 'Number 0 is the portal itself. Number 1 is the authority that signed it. Read the line with PKEY below number 1.', 'The answer is `Harbour Trust TLS CA E2`.'] },
    { id: 'old', text: 'Find the server that refuses TLS 1.3', hints: ['Look at tracking and labels in the same way. The option -brief gives a short answer.', 'The line is called “Protocol version”.', 'Type `openssl s_client -brief -connect labels.lanternfish.example:443 </dev/null`.'] },
    { id: 'count', text: 'How many rows in the inventory use P-256 or Ed25519?', hints: ['grep can look for two words at once, with -E and a | between them. -c counts.', 'Put the pattern into quotes, so that the shell does not take the | for itself.', 'Type `grep -cE "P-256|Ed25519" inventory.csv`. The answer is `4`.'] },
    { id: 'first', text: 'One row uses something that is no longer allowed at all. With which partner?', hints: ['Read schedule.txt from the top. The first line is the worst.', 'Look for group 24 in the inventory.', 'Type `grep "group 24" inventory.csv`. The answer is `Nordhafen Cranes`.'] },
    { id: 'new', text: 'The hosting company has sent a new certificate. Check its chain and its name before it goes live', hints: ['The same check as last week, with openssl verify.', 'You need -untrusted with between-new.pem, and -verify_hostname with the name of the portal.', 'Type `openssl verify -untrusted between-new.pem -verify_hostname portal.lanternfish.example portal-new.pem`.'] },
  ],
  checks: {
    portal: (r) => /0 s:CN=portal\.lanternfish\.example/.test(r.out) && /Certificate chain/.test(r.out),
    old: (r) => r.argv[1] === 's_client' && /labels\.lanternfish\.example/.test(r.line) && /TLSv1\.2|protocol version/.test(r.out),
    new: (r) => /portal-new\.pem: OK/.test(r.out) && /-verify_hostname portal\.lanternfish\.example/.test(r.line),
  },
  answers: {
    chain: { label: 'Which authority in the chain of the portal has a P-256 key of its own?', accept: /^(harbour trust )?(tls )?(ca )?e2$/i },
    count: { label: 'How many rows use P-256 or Ed25519?', accept: /^(4|four)$/i },
    first: { label: 'With which partner do you use something that is no longer allowed?', accept: /nordhafen/i },
  },
  debrief: 'You have done a real audit: one thing with a date on it, the portal, and the new certificate is checked before Monday. One thing that must end at once, the VPN with group 24. Four places that need a plan for this year. And the rest, which has time until 2028. Notice what you did not do: you did not replace everything in a panic. Write this down on one page, and you have the portfolio piece of this module.',
};

export default lab;
