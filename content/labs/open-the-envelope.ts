import { capture, httpReply, httpRequest } from '../datasets/capture.ts';
import type { PacketLab } from './types.ts';

const lab: PacketLab = {
  id: 'open-the-envelope', engine: 'packets', title: 'Open your first packet', minutes: 15,
  summary: 'A very short recording: one laptop asks an old printer page for its status. Take one packet apart, layer by layer.',
  intro: 'Each line is one packet. Choose a line to see its envelopes. The outer layer is at the top, and the message is at the bottom. This page uses plain HTTP, so you can read everything.',
  packets: () => {
    const c = capture();
    const [a, b] = ['10.20.10.14', '10.20.10.60'];
    c.arp(0, 'who', b, a); c.arp(0.0004, 'is', b, a);
    c.open(0.0007, a, b, 51022, 80, 0.0006);
    c.tcp(0.0021, { from: a, to: b, sp: 51022, dp: 80, flags: 'PSH, ACK', seq: 1, ack: 1, data: 86, app: httpRequest('GET', 'printer.lanternfish.example', '/status', [['User-Agent', 'Mozilla/5.0']]) });
    c.tcp(0.0043, { from: b, to: a, sp: 80, dp: 51022, flags: 'PSH, ACK', seq: 1, ack: 87, data: 131, app: httpReply(200, 'OK', [['Server', 'PrintServer 1.2'], ['Body', 'toner=12% paper=ok last_user=a.okafor']]) });
    c.tcp(0.0046, { from: a, to: b, sp: 51022, dp: 80, flags: 'ACK', seq: 87, ack: 132 });
    c.close(0.005, a, b, 51022, 80, 87, 132);
    return c.packets();
  },
  goals: [
    { id: 'request', text: 'Find the packet that carries the request for the page', hints: ['Look at the Protocol column. Most lines say TCP or ARP.', 'A browser asks for a page with the word GET.', 'It is packet 6. Choose it and press the button.'] },
    { id: 'port', text: 'Read the port number of the web server', hints: ['Open the TCP layer of the request.', 'You want the destination port.', 'The answer is `80`.'] },
    { id: 'toner', text: 'Read the answer: how much toner is left?', hints: ['The answer is in the next packet.', 'Open its HTTP layer and read the body.', 'The answer is `12%`.'] },
    { id: 'filter', text: 'Use the filter to show only the HTTP packets', hints: ['Type the name of the protocol into the filter box.', 'Small letters are fine.', 'Type `http` and press Apply.'] },
  ],
  tasks: [
    { goal: 'request', kind: 'select', prompt: 'Which packet asks for the page?', accept: [6] },
    { goal: 'port', kind: 'answer', prompt: 'Which port does the web server listen on?', accept: /^80$/ },
    { goal: 'toner', kind: 'answer', prompt: 'How much toner is left?', accept: /^12\s*%?$/ },
    { goal: 'filter', kind: 'filter', prompt: 'Show only the HTTP packets with the filter.', shows: [6, 7] },
  ],
  debrief: 'You read a complete conversation, including the name of the last person who used the printer. Nothing here was encrypted, so anyone on the same network could have read it too. That is why plain HTTP is a problem, even for a printer.',
};

export default lab;
