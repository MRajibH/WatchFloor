import { labWorld } from '../datasets/lab-world.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'find-your-addresses', engine: 'terminal', title: 'Find every address', minutes: 12,
  summary: 'One computer has several addresses, and it knows several more. Find them all.',
  intro: 'On Linux, one command shows almost everything about the network: ip. Give it a second word to say what you want to see.',
  world: () => labWorld(),
  goals: [
    { id: 'addr', text: 'Show the addresses of this computer', hints: ['The command is ip, and the second word is short for address.', 'The word is addr.', 'Type `ip addr`.'] },
    { id: 'mac', text: 'Write down its MAC address', hints: ['Look at the line that starts with link/ether.', 'Six pairs of hex digits with colons between them.', 'It is 02:42:0a:14:0a:3c.'] },
    { id: 'route', text: 'Find the default gateway', hints: ['The second word is route.', 'Type `ip route` and look for the word default.', 'After `ip route`, the address behind “default via” is 10.20.10.1.'] },
    { id: 'neigh', text: 'Show the neighbours this computer has already spoken to', hints: ['Neighbours are stored in the ARP table.', 'The second word is short for neighbour.', 'Type `ip neigh`.'] },
    { id: 'v6', text: 'This computer also has an IPv6 address. What are its first four characters?', hints: ['Look at the output of the first command again.', 'The line starts with inet6.', 'They are fe80, which means “only for the local network”.'] },
  ],
  checks: { addr: (r) => r.argv[0] === 'ip' && /link\/ether/.test(r.out), neigh: (r) => r.argv[0] === 'ip' && /lladdr/.test(r.out) },
  answers: {
    mac: { label: 'What is the MAC address of eth0?', accept: /^02[:-]42[:-]0a[:-]14[:-]0a[:-]3c$/i },
    route: { label: 'What is the address of the default gateway?', accept: /^10\.20\.10\.1$/ },
    v6: { label: 'What are the first four characters of its IPv6 address?', accept: /^fe80:*$/i },
  },
  debrief: 'These three commands, ip addr, ip route, and ip neigh, are the first ones to type on any Linux machine you investigate. On Windows, use ipconfig /all, route print, and arp -a.',
};

export default lab;
