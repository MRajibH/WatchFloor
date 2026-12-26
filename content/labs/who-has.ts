import { capture, httpReply, httpRequest } from '../datasets/capture.ts';
import type { PacketLab } from './types.ts';

const lab: PacketLab = {
  id: 'who-has', engine: 'packets', title: 'One address, two answers', minutes: 15,
  summary: 'Staff in the office say that web pages load slowly, and that a certificate warning appeared this morning. Look at the local traffic.',
  intro: 'The router is 10.20.10.1. Its real MAC address, according to the inventory, ends in 0a:01. Look at the ARP packets first.',
  packets: () => {
    const c = capture();
    const [r, a, f, x] = ['10.20.10.1', '10.20.10.14', '10.20.10.27', '02:9e:31:c0:66:66'];
    c.arp(0, 'who', r, a); c.arp(0.0005, 'is', r, a);
    c.dns(0.31, a, '10.20.20.53', 50122, 'news.example'); c.dns(0.324, a, '10.20.20.53', 50122, 'news.example', '192.0.2.44');
    c.arp(1.9, 'who', f, a); c.arp(1.9004, 'is', f, a);
    c.arp(4, 'is', r, a, x); c.arp(6, 'is', r, a, x); c.arp(8, 'is', r, a, x);
    c.open(8.4, a, '192.0.2.44', 51310, 80, 0.031);
    c.tcp(8.45, { from: a, to: '192.0.2.44', sp: 51310, dp: 80, flags: 'PSH, ACK', seq: 1, ack: 1, data: 74, app: httpRequest('GET', 'news.example', '/') });
    c.tcp(8.51, { from: '192.0.2.44', to: a, sp: 80, dp: 51310, flags: 'PSH, ACK', seq: 1, ack: 75, data: 980, app: httpReply(200, 'OK', [['Body', 'today in the news …']]) });
    c.arp(10, 'is', r, a, x);
    // After the false answers, the laptop's own outgoing frames go to the wrong device.
    return c.packets().map((p) => (p.no >= 10 && p.f['ip.src'] === a ? { ...p, f: { ...p.f, 'eth.dst': x }, layers: p.layers.map((l) => (l.name === 'Eth' ? { ...l, fields: l.fields.map(([k, v]) => [k, k === 'Destination' ? x : v] as [string, string]) } : l)) } : p));
  },
  goals: [
    { id: 'arp', text: 'Show only the ARP packets', hints: ['Use the filter box.', 'The filter is the name of the protocol.', 'Type `arp` and press Apply.'] },
    { id: 'false', text: 'Find a packet that gives a false answer about the router', hints: ['Look for “10.20.10.1 is at”.', 'Compare the MAC address with the one in the inventory. It should end in 0a:01.', 'Packets 7, 8, 9, and 15 are false. Choose one of them.'] },
    { id: 'mac', text: 'Write down the MAC address that pretends to be the router', hints: ['It is in the Info column of the false packet.', 'It ends in 66:66.', 'The answer is `02:9e:31:c0:66:66`.'] },
    { id: 'proof', text: 'Prove that the trick worked: find the laptop’s web request that went to the wrong device', hints: ['Clear the filter and look for the HTTP request.', 'Open its Eth layer. Whose MAC address is the destination?', 'It is packet 13, the GET request.'] },
  ],
  tasks: [
    { goal: 'arp', kind: 'filter', prompt: 'Show only the ARP packets with the filter.', shows: [1, 2, 5, 6, 7, 8, 9, 15] },
    { goal: 'false', kind: 'select', prompt: 'Choose one false answer about 10.20.10.1.', accept: [7, 8, 9, 15] },
    { goal: 'mac', kind: 'answer', prompt: 'Which MAC address pretends to be the router?', accept: /^02[:-]9e[:-]31[:-]c0[:-]66[:-]66$/i },
    { goal: 'proof', kind: 'select', prompt: 'Which packet shows the laptop’s web request going to the wrong device?', accept: [13] },
  ],
  debrief: 'You found ARP spoofing. Three signs gave it away: answers that nobody asked for, repeated every two seconds, and two MAC addresses for one IP address. On good switches a feature called Dynamic ARP Inspection stops it. HTTPS limits the damage, which is why the victims saw a certificate warning.',
};

export default lab;
