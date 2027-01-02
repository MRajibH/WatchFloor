import { capture, tls } from '../datasets/capture.ts';
import type { PacketLab } from './types.ts';

const pc = '10.20.10.27';
const hello = (name: string, versions: string, groups: string, share: string, size: string) => {
  const t = tls(`Client Hello (SNI=${name})`, [['Message', 'Client Hello (1)'], ['Server name', name], ['Versions offered', versions], ['Groups offered', groups], ['Key share', `${share}, ${size}`]], name);
  return { ...t, f: { ...t.f, 'tls.handshake.type': 1 } };
};
const shake = (info: string, type: number | number[], fields: [string, string][]) => ({ ...tls(info, fields), f: { 'tls.handshake.type': type } });
const data = (sample: string) => tls('Application Data', [['Encrypted data', sample]]);

const lab: PacketLab = {
  id: 'three-hellos', engine: 'packets', title: 'Three ways to say hello', minutes: 30,
  summary: 'One laptop opens three connections within a minute. Read the greetings, and say for each connection what a listener learns today, and what a patient one could learn in ten years.',
  intro: 'You sit on the line, as a listener would. All three connections are encrypted. But the greeting comes before the encryption, and it tells more than most people think. Open a packet and read its TLS layer.',
  packets: () => {
    const c = capture();
    const [portal, rates, track] = ['203.0.113.10', '198.51.100.30', '203.0.113.11'];
    c.open(0, pc, portal, 52100, 443);
    c.tcp(0.0135, { from: pc, to: portal, sp: 52100, dp: 443, flags: 'PSH, ACK', seq: 1, ack: 1, data: 1788, app: hello('portal.lanternfish.example', 'TLS 1.3, TLS 1.2', 'X25519MLKEM768, x25519, secp256r1, secp384r1', 'X25519MLKEM768', '1216 bytes') });
    c.tcp(0.026, { from: portal, to: pc, sp: 443, dp: 52100, flags: 'PSH, ACK', seq: 1, ack: 1789, data: 3290, app: shake('Server Hello, Application Data', 2, [['Message', 'Server Hello (2)'], ['Version', 'TLS 1.3'], ['Cipher suite', 'TLS_AES_256_GCM_SHA384'], ['Key share', 'X25519MLKEM768, 1120 bytes'], ['Everything after this', 'encrypted, also the certificate']]) });
    c.tcp(0.0274, { from: pc, to: portal, sp: 52100, dp: 443, flags: 'PSH, ACK', seq: 1789, ack: 3291, data: 410, app: data('3e 91 0c d7 58 aa 41 f2 …') });
    c.tcp(0.0391, { from: portal, to: pc, sp: 443, dp: 52100, flags: 'PSH, ACK', seq: 3291, ack: 2199, data: 1460, app: data('b0 17 6d 24 e9 83 5c 0f …') });
    c.open(20, pc, rates, 52114, 443, 0.03);
    c.tcp(20.0315, { from: pc, to: rates, sp: 52114, dp: 443, flags: 'PSH, ACK', seq: 1, ack: 1, data: 1788, app: hello('rates.baltic-ports.example', 'TLS 1.3, TLS 1.2', 'X25519MLKEM768, x25519, secp256r1, secp384r1', 'X25519MLKEM768', '1216 bytes') });
    c.tcp(20.062, { from: rates, to: pc, sp: 443, dp: 52114, flags: 'PSH, ACK', seq: 1, ack: 1789, data: 3104, app: shake('Server Hello, Certificate, Server Key Exchange, Server Hello Done', [2, 11, 12, 14], [['Message', 'Server Hello (2)'], ['Version', 'TLS 1.2'], ['Cipher suite', 'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256'], ['Certificate for', 'rates.baltic-ports.example, erp.baltic-ports.example, vpn-backup.baltic-ports.example'], ['Issued by', 'Harbour Trust TLS CA E5'], ['Key exchange', 'secp256r1, 65 bytes']]) });
    c.tcp(20.0638, { from: pc, to: rates, sp: 52114, dp: 443, flags: 'PSH, ACK', seq: 1789, ack: 3105, data: 126, app: shake('Client Key Exchange, Change Cipher Spec, Encrypted Handshake Message', 16, [['Message', 'Client Key Exchange (16)'], ['Key exchange', 'secp256r1, 65 bytes']]) });
    c.tcp(20.0944, { from: rates, to: pc, sp: 443, dp: 52114, flags: 'PSH, ACK', seq: 3105, ack: 1915, data: 51, app: tls('Change Cipher Spec, Encrypted Handshake Message', [['From here on', 'encrypted']]) });
    c.tcp(20.096, { from: pc, to: rates, sp: 52114, dp: 443, flags: 'PSH, ACK', seq: 1915, ack: 3156, data: 388, app: data('91 fe 20 7b c6 34 d8 11 …') });
    c.open(41, pc, track, 52131, 443);
    c.tcp(41.0134, { from: pc, to: track, sp: 52131, dp: 443, flags: 'PSH, ACK', seq: 1, ack: 1, data: 1792, app: hello('tracking.lanternfish.example', 'TLS 1.3, TLS 1.2', 'X25519MLKEM768, x25519, secp256r1, secp384r1', 'X25519MLKEM768 and x25519', '1216 and 32 bytes') });
    c.tcp(41.0259, { from: track, to: pc, sp: 443, dp: 52131, flags: 'PSH, ACK', seq: 1, ack: 1793, data: 2610, app: shake('Server Hello, Application Data', 2, [['Message', 'Server Hello (2)'], ['Version', 'TLS 1.3'], ['Cipher suite', 'TLS_AES_256_GCM_SHA384'], ['Key share', 'x25519, 32 bytes'], ['Everything after this', 'encrypted, also the certificate']]) });
    c.tcp(41.0272, { from: pc, to: track, sp: 52131, dp: 443, flags: 'PSH, ACK', seq: 1793, ack: 2611, data: 402, app: data('0d 7a e3 59 14 bb 90 6e …') });
    return c.packets();
  },
  goals: [
    { id: 'hellos', text: 'Show only the three Client Hellos', hints: ['The filter field is tls.handshake.type. Every kind of message has a number.', 'The Client Hello is number 1.', 'Type `tls.handshake.type == 1`.'] },
    { id: 'old', text: 'Find the answer of the server that still speaks TLS 1.2', hints: ['The server decides on the version in its Server Hello.', 'Use the filter `tls.handshake.type == 2` and open the three answers.', 'It is packet 12, from 198.51.100.30.'] },
    { id: 'leak', text: 'That answer gives away the name of a backup entrance. Which one?', hints: ['In TLS 1.2, the certificate travels unencrypted. Everybody on the way can read it.', 'Open the TLS layer of packet 12 and read the line “Certificate for”.', 'The answer is `vpn-backup.baltic-ports.example`.'] },
    { id: 'future', text: 'Which of the three sites is protected against somebody who records today and opens it in ten years?', hints: ['It depends on the key exchange that the **server** has chosen. Look at the Server Hellos.', 'You are looking for a name with MLKEM in it.', 'Only the portal chose X25519MLKEM768. The answer is `portal.lanternfish.example`.'] },
    { id: 'size', text: 'How many bytes is the key share of the client for that new method?', hints: ['Look into the first Client Hello.', 'The line is called “Key share”.', 'The answer is `1216`. The old one needed 32.'] },
  ],
  tasks: [
    { goal: 'hellos', kind: 'filter', prompt: 'Show only the three Client Hellos.', shows: [4, 11, 19] },
    { goal: 'old', kind: 'select', prompt: 'In which packet does a server choose TLS 1.2?', accept: [12] },
    { goal: 'leak', kind: 'answer', prompt: 'Which backup entrance does this certificate give away?', accept: /^(https?:\/\/)?vpn-backup(\.baltic-ports\.example)?\/?$/i },
    { goal: 'future', kind: 'answer', prompt: 'Which site is safe against “record now, open later”?', accept: /^(https?:\/\/)?portal(\.lanternfish\.example)?\/?$/i },
    { goal: 'size', kind: 'answer', prompt: 'How many bytes is the key share of X25519MLKEM768, from the client?', accept: /^1[,.]?216( ?bytes)?$/i },
  ],
  debrief: 'The laptop offered the same modern things each time. The servers chose. One of them still speaks TLS 1.2 and shows its certificate to everybody, with the names of two more systems in it. The tracking site speaks TLS 1.3, but with an old key exchange. Only the portal is also prepared for tomorrow. You learned all of this without opening a single encrypted byte, and an attacker can do the same.',
};

export default lab;
