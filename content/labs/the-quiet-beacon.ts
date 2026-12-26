import { capture, httpReply, httpRequest, tls } from '../datasets/capture.ts';
import type { PacketLab } from './types.ts';

const [W, D, X, P] = ['10.20.30.3', '10.20.20.53', '198.51.100.66', '203.0.113.10'];

const lab: PacketLab = {
  id: 'the-quiet-beacon', engine: 'packets', title: 'Case: the quiet beacon', minutes: 30,
  summary: 'The warehouse computer LF-WH-003 was recorded for 25 minutes during the night. Nobody was there. Find out what it was doing.',
  intro: 'LF-WH-003 is 10.20.30.3. The company portal is 203.0.113.10, and the DNS server is 10.20.20.53. Everything else needs an explanation. Use the filter, and write down what you find.',
  packets: () => {
    const c = capture();
    const beat = (t: number, port: number, reply: string) => {
      c.open(t, W, X, port, 80, 0.082);
      c.tcp(t + 0.084, { from: W, to: X, sp: port, dp: 80, flags: 'PSH, ACK', seq: 1, ack: 1, data: 122, app: httpRequest('POST', 'cdn-sync.example', '/ping', [['User-Agent', 'updater/1.0'], ['Body', 'id=LF-WH-003&user=d.reyes']]) });
      c.tcp(t + 0.17, { from: X, to: W, sp: 80, dp: port, flags: 'PSH, ACK', seq: 1, ack: 123, data: 40 + reply.length, app: httpReply(200, 'OK', [['Body', reply]]) });
    };
    c.dns(2.1, W, D, 50901, 'portal.lanternfish.example'); c.dns(2.112, W, D, 50901, 'portal.lanternfish.example', P);
    c.open(2.12, W, P, 52110, 443);
    c.tcp(2.135, { from: W, to: P, sp: 52110, dp: 443, flags: 'PSH, ACK', seq: 1, ack: 1, data: 517, app: tls('Client Hello', [['Message', 'Client Hello'], ['Server name', 'portal.lanternfish.example']], 'portal.lanternfish.example') });
    c.dns(60, W, D, 50902, 'cdn-sync.example'); c.dns(60.09, W, D, 50902, 'cdn-sync.example', X);
    beat(60.1, 52111, 'sleep 300');
    c.dns(200.4, W, D, 50903, 'time.lanternfish.example'); c.dns(200.41, W, D, 50903, 'time.lanternfish.example', '10.20.20.10');
    beat(360.2, 52112, 'sleep 300');
    beat(660.1, 52113, 'sleep 300');
    c.dns(700.2, W, D, 50904, 'portal.lanternfish.example'); c.dns(700.21, W, D, 50904, 'portal.lanternfish.example', P);
    beat(960.3, 52114, 'get stock-list.csv');
    c.open(962, W, X, 52115, 80, 0.082);
    c.tcp(962.1, { from: W, to: X, sp: 52115, dp: 80, flags: 'PSH, ACK', seq: 1, ack: 1, data: 1446, app: httpRequest('POST', 'cdn-sync.example', '/up', [['User-Agent', 'updater/1.0'], ['Content-Length', '48213'], ['Body', 'name=stock-list.csv&data=c2t1LG5hbWUscXR5LHZhbHVl…']]) });
    c.tcp(962.4, { from: X, to: W, sp: 80, dp: 52115, flags: 'PSH, ACK', seq: 1, ack: 48214, data: 45, app: httpReply(200, 'OK', [['Body', 'thanks']]) });
    beat(1260.2, 52116, 'sleep 300');
    return c.packets();
  },
  goals: [
    { id: 'who', text: 'Find the address outside the company that this computer keeps contacting', hints: ['Ignore the portal and the DNS server.', 'Look at the Destination column for an address that comes back again and again.', 'The answer is `198.51.100.66`.'] },
    { id: 'name', text: 'Which name did the computer look up to find it?', hints: ['Filter for dns.', 'Look for the answer that contains the address you found.', 'The answer is `cdn-sync.example`.'] },
    { id: 'rhythm', text: 'Show only the start of each connection to that address, and look at the times', hints: ['Combine two tests: the address, and SYN without ACK.', 'Use ip.dst for the address, tcp.flags.syn, and tcp.flags.ack.', 'Type `ip.dst == 198.51.100.66 && tcp.flags.syn == 1 && tcp.flags.ack == 0`.'] },
    { id: 'every', text: 'How many seconds lie between two regular calls?', hints: ['Compare the times 60, 360, and 660.', 'The server also says it in its answer.', 'The answer is `300`.'] },
    { id: 'order', text: 'Find the packet in which the server gives a different order', hints: ['Most answers say “sleep 300”. One does not.', 'Filter for http and open the answers after 900 seconds.', 'It is packet 32.'] },
    { id: 'stolen', text: 'Which file was sent out?', hints: ['After the new order, there is a larger POST.', 'Read the body of the request to /up.', 'The answer is `stock-list.csv`.'] },
  ],
  tasks: [
    { goal: 'who', kind: 'answer', prompt: 'Which unknown address does the computer contact?', accept: /^198\.51\.100\.66$/ },
    { goal: 'name', kind: 'answer', prompt: 'Which name was looked up for it?', accept: /^cdn-sync\.example\.?$/i },
    { goal: 'rhythm', kind: 'filter', prompt: 'Show only the first packet of each connection to it.', shows: [9, 16, 21, 28, 33, 38] },
    { goal: 'every', kind: 'answer', prompt: 'How many seconds are there between two regular calls?', accept: /^300(\s*s(econds)?)?$/i },
    { goal: 'order', kind: 'select', prompt: 'Which packet contains a different order?', accept: [32] },
    { goal: 'stolen', kind: 'answer', prompt: 'Which file was sent out?', accept: /^stock-list\.csv$/i },
  ],
  debrief: 'You found a beacon, the order, and the theft. Next steps in real life: isolate LF-WH-003, search the DNS log for every other computer that asked for cdn-sync.example, and tell the responder. Then write it up for your portfolio: fact, evidence, how sure you are, and what should happen now.',
};

export default lab;
