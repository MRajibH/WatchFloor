import { dir, file } from '../../src/lib/engines/shell/fs.ts';
import { certs } from '../datasets/certs.ts';
import { tlsWorld } from '../datasets/tls-world.ts';
import type { TerminalLab } from './types.ts';

const mine = { owner: 'trainee', group: 'staff', time: 'Mar 04 09:20' };
const pem = (...list: string[]) => file(list.join(''), mine);

const lab: TerminalLab = {
  id: 'why-the-site-warns', engine: 'terminal', title: 'Why does the browser warn?', minutes: 40,
  summary: 'Customers see a red page instead of their parcels. Look into five certificates with the real tool, find out what is wrong with each of them, and check the new one before it goes live.',
  intro: 'It is Thursday 4 March, 09:30. Tomasz has put five certificates into the folder `certs`. The file `between.pem` holds the certificates of the two issuing authorities. Type `openssl x509 -in FILE -noout -subject -dates` to read one. Without `-noout`, the tool also prints the whole certificate again.',
  world: () => tlsWorld('Thu Mar 4 09:30:12 2027', {
    certs: dir({
      'portal.pem': pem(certs.portal.pem), 'tracking.pem': pem(certs.tracking.pem), 'invoices.pem': pem(certs.invoices.pem), 'login.pem': pem(certs.login.pem), 'labels.pem': pem(certs.labels.pem),
      'between.pem': pem(certs.caE2.pem, certs.caE5.pem), 'lanternfish-root.pem': pem(certs.lfRoot.pem), 'tracking-new.pem': pem(certs.trackingNew.pem),
    }, mine),
  }, 'old'),
  goals: [
    { id: 'look', text: 'Read the name and the dates of `tracking.pem`', hints: ['The tool is openssl x509. The option -in names the file.', 'Add -noout, -subject, and -dates.', 'Type `cd certs` and then `openssl x509 -in tracking.pem -noout -subject -dates`.'] },
    { id: 'expired', text: 'Let openssl check it against the chain, and read the error', hints: ['openssl verify follows the issuers up to a root that this computer trusts.', 'The certificates in between must be handed to it with -untrusted.', 'In the folder certs, type `openssl verify -untrusted between.pem tracking.pem`.'] },
    { id: 'selfmade', text: 'One certificate carries the name of our portal, but nobody vouches for it. Which file is it?', hints: ['Check all the files at once. A star stands for any name.', 'Look for the words “self-signed”: subject and issuer are the same.', 'Type `openssl verify -untrusted between.pem *.pem`. The answer is `invoices.pem`.'] },
    { id: 'stranger', text: 'One certificate is perfectly valid and still not ours. Which name does it stand for?', hints: ['“OK” from openssl verify means: a trusted authority has confirmed the name. It does not say that it is your name.', 'Read the names in login.pem with -ext subjectAltName.', 'Type `openssl x509 -in login.pem -noout -ext subjectAltName`. The answer is `portal.lanternfish-login.example`.'] },
    { id: 'inside', text: 'The label server has a certificate from our own authority. Make openssl accept it', hints: ['This computer does not know the root of Lanternfish. That is normal: the whole world should not trust it.', 'The option -CAfile names a root that you trust for this one check.', 'Type `openssl verify -CAfile lanternfish-root.pem labels.pem`.'] },
    { id: 'new', text: 'Check `tracking-new.pem` before Tomasz installs it: is the chain complete, and does the name fit?', hints: ['The same check as before, with one more option for the name.', 'The option is -verify_hostname, followed by the name of the site.', 'Type `openssl verify -untrusted between.pem -verify_hostname tracking.lanternfish.example tracking-new.pem`.'] },
  ],
  checks: {
    look: (r) => r.argv[0] === 'openssl' && /CN=tracking\.lanternfish\.example/.test(r.out) && /notAfter=Mar {1,2}3 23:59:59 2027/.test(r.out),
    expired: (r) => /error 10 at 0 depth lookup: certificate has expired\nerror \S*tracking\.pem/.test(r.out),
    inside: (r) => /labels\.pem: OK/.test(r.out),
    new: (r) => /tracking-new\.pem: OK/.test(r.out) && /-verify_hostname tracking\.lanternfish\.example/.test(r.line),
  },
  answers: {
    selfmade: { label: 'Which file carries our name, but was signed only by itself?', accept: /^(certs\/)?invoices(\.pem)?$/i },
    stranger: { label: 'For which name was `login.pem` issued?', accept: /^(https?:\/\/)?(portal\.)?lanternfish-login\.example\/?$/i },
  },
  debrief: 'Three reasons for a red page, and one without any. The tracking certificate was one day too old: nobody attacked you, somebody forgot a date. The self-made one could be a stranger in the middle, or a test server that somebody put online. The internal one is fine, for those who know its root. And the dangerous one gave no warning at all: a real certificate for a name that only looks like ours. Report it, and have it blocked.',
};

export default lab;
