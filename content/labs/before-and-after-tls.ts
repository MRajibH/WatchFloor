import { capture, httpReply, httpRequest, tls } from '../datasets/capture.ts';
import type { PacketLab } from './types.ts';

const lab: PacketLab = {
  id: 'before-and-after-tls', engine: 'packets', title: 'The same sign-in, twice', minutes: 15,
  summary: 'Amara signs in to an old training site over HTTP, and then to the portal over HTTPS. Look at what a listener could steal.',
  intro: 'Imagine that you are the stranger on the same Wi-Fi. Everything in this list is yours to read. How far do you get?',
  packets: () => {
    const c = capture();
    const [a, d, h, p] = ['10.20.10.14', '10.20.20.53', '192.0.2.61', '203.0.113.10'];
    c.dns(0, a, d, 50411, 'training.example'); c.dns(0.013, a, d, 50411, 'training.example', h);
    c.open(0.02, a, h, 51500, 80, 0.028);
    c.tcp(0.05, { from: a, to: h, sp: 51500, dp: 80, flags: 'PSH, ACK', seq: 1, ack: 1, data: 214, app: httpRequest('POST', 'training.example', '/login', [['Content-Type', 'application/x-www-form-urlencoded'], ['Body', 'user=a.okafor&password=Harbour22']]) });
    c.tcp(0.081, { from: h, to: a, sp: 80, dp: 51500, flags: 'PSH, ACK', seq: 1, ack: 215, data: 160, app: httpReply(302, 'Found', [['Location', '/courses'], ['Set-Cookie', 'session=7f31c9d2']]) });
    c.dns(6, a, d, 50412, 'portal.lanternfish.example'); c.dns(6.011, a, d, 50412, 'portal.lanternfish.example', p);
    c.open(6.02, a, p, 51501, 443);
    c.tcp(6.034, { from: a, to: p, sp: 51501, dp: 443, flags: 'PSH, ACK', seq: 1, ack: 1, data: 517, app: tls('Client Hello', [['Message', 'Client Hello'], ['Server name', 'portal.lanternfish.example'], ['Versions', 'TLS 1.3, TLS 1.2']], 'portal.lanternfish.example') });
    c.tcp(6.047, { from: p, to: a, sp: 443, dp: 51501, flags: 'PSH, ACK', seq: 1, ack: 518, data: 2890, app: tls('Server Hello, Application Data', [['Message', 'Server Hello'], ['Version', 'TLS 1.3'], ['Certificate', 'sent encrypted']]) });
    c.tcp(6.05, { from: a, to: p, sp: 51501, dp: 443, flags: 'PSH, ACK', seq: 518, ack: 2891, data: 322, app: tls('Application Data', [['Encrypted data', '8f 1c e0 47 b2 9d 33 0a 61 f8 …']]) });
    c.tcp(6.063, { from: p, to: a, sp: 443, dp: 51501, flags: 'PSH, ACK', seq: 2891, ack: 840, data: 1460, app: tls('Application Data', [['Encrypted data', 'c4 77 19 ee 02 5b d8 9f 40 13 …']]) });
    return c.packets();
  },
  goals: [
    { id: 'steal', text: 'Steal the password from the HTTP sign-in', hints: ['Find the POST request.', 'Open its HTTP layer and read the body.', 'The answer is `Harbour22`.'] },
    { id: 'cookie', text: 'Find the packet with the session cookie', hints: ['The server sends it after the sign-in.', 'Look for Set-Cookie in the answer to the POST.', 'It is packet 7.'] },
    { id: 'name', text: 'Which site name can you still read in the HTTPS connection?', hints: ['Look at the Client Hello.', 'The field is called Server name.', 'The answer is `portal.lanternfish.example`.'] },
    { id: 'tls', text: 'Show only the encrypted conversation on port 443', hints: ['Filter by port.', 'The field is tcp.port.', 'Type `tcp.port == 443`.'] },
  ],
  tasks: [
    { goal: 'steal', kind: 'answer', prompt: 'What is the password from the HTTP sign-in?', accept: /^Harbour22$/ },
    { goal: 'cookie', kind: 'select', prompt: 'Which packet carries the session cookie?', accept: [7] },
    { goal: 'name', kind: 'answer', prompt: 'Which site name is still readable in the HTTPS connection?', accept: /^portal\.lanternfish\.example$/i },
    { goal: 'tls', kind: 'filter', prompt: 'Show only the conversation on port 443.', shows: [10, 11, 12, 13, 14, 15, 16] },
  ],
  debrief: 'Over HTTP you got the password and the session. With the session cookie alone, you could have continued as Amara without any password. Over HTTPS you learned the name of the site, the time, and the size. Defenders use exactly those three to find malware, even when they cannot read it.',
};

export default lab;
