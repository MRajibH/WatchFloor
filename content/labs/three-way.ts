import { capture, tls } from '../datasets/capture.ts';
import type { PacketLab } from './types.ts';

const lab: PacketLab = {
  id: 'three-way', engine: 'packets', title: 'Open, closed, or silent', minutes: 15,
  summary: 'Farhan cannot reach two services on a server, but a third one works. Read the packets and explain the difference.',
  intro: 'Farhan’s computer is 10.20.10.27 and the server is 203.0.113.10. He tried three ports, one after another.',
  packets: () => {
    const c = capture();
    const [f, s] = ['10.20.10.27', '203.0.113.10'];
    c.open(0, f, s, 52001, 443);
    c.tcp(0.0131, { from: f, to: s, sp: 52001, dp: 443, flags: 'PSH, ACK', seq: 1, ack: 1, data: 517, app: tls('Client Hello', [['Message', 'Client Hello'], ['Server name', 'portal.lanternfish.example']], 'portal.lanternfish.example') });
    c.tcp(0.0262, { from: s, to: f, sp: 443, dp: 52001, flags: 'PSH, ACK', seq: 1, ack: 518, data: 1220, app: tls('Server Hello', [['Message', 'Server Hello'], ['Version', 'TLS 1.3']]) });
    c.tcp(4.1, { from: f, to: s, sp: 52002, dp: 21, flags: 'SYN' }); c.tcp(4.1118, { from: s, to: f, sp: 21, dp: 52002, flags: 'RST, ACK', ack: 1 });
    for (const t of [9, 10.01, 12.02, 16.05]) c.tcp(t, { from: f, to: s, sp: 52003, dp: 3389, flags: 'SYN' });
    return c.packets();
  },
  goals: [
    { id: 'syn', text: 'Show only the first packet of every attempt: SYN is set and ACK is not', hints: ['Two tests joined with &&.', 'The fields are tcp.flags.syn and tcp.flags.ack.', 'Type `tcp.flags.syn == 1 && tcp.flags.ack == 0`.'] },
    { id: 'open', text: 'Find the packet in which the server says “yes, come in”', hints: ['It carries two flags.', 'SYN, ACK is the invitation.', 'It is packet 2.'] },
    { id: 'closed', text: 'Find the packet in which the server says “nobody here”', hints: ['The flag means reset.', 'Look for RST.', 'It is packet 7.'] },
    { id: 'blocked', text: 'Which port never gave any answer?', hints: ['The same SYN is sent again and again.', 'The waiting time gets longer each time: 1, 2, 4 seconds.', 'The answer is `3389`.'] },
  ],
  tasks: [
    { goal: 'syn', kind: 'filter', prompt: 'Show the first packet of every attempt.', shows: [1, 6, 8, 9, 10, 11] },
    { goal: 'open', kind: 'select', prompt: 'Which packet says “yes”?', accept: [2] },
    { goal: 'closed', kind: 'select', prompt: 'Which packet says “nobody here”?', accept: [7] },
    { goal: 'blocked', kind: 'answer', prompt: 'Which port is blocked by a firewall?', accept: /^3389$/ },
  ],
  debrief: 'Three doors, three behaviours. Open: SYN, ACK. Closed: RST. Filtered: silence. Port 3389 is Remote Desktop, and it is good that the firewall hides it from everyone. Scanners read these same three signs.',
};

export default lab;
