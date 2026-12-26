import type { SubnetLab } from './types.ts';

const lab: SubnetLab = {
  id: 'subnet-drill', engine: 'subnet', title: 'Subnet trainer', minutes: 25,
  summary: 'Four short rounds, from counting addresses to choosing the right network. Every answer is explained, and the questions never run out.',
  goals: [
    { id: 'count', text: 'Count: three right in a row', hints: ['Work out how many bits are left: 32 minus the number after the slash.', 'Double 2 that many times, then take away 2.', '/26 leaves 6 bits: 2, 4, 8, 16, 32, 64. Minus 2 is 62.'] },
    { id: 'near', text: 'Neighbours: three right in a row', hints: ['Find the start and end of the network of the first address.', 'A /25 network has 128 addresses, a /26 has 64, and a /27 has 32.', 'If the second address lies between start and end, they are neighbours.'] },
    { id: 'edge', text: 'Boundaries: three right in a row', hints: ['Networks start at multiples of their size.', 'For /27 the size is 32: 0, 32, 64, 96, 128, and so on.', 'Take the biggest multiple that is not above the last number of the address.'] },
    { id: 'fit', text: 'Best fit: three right in a row', hints: ['You need room for the devices plus 2.', 'Sizes are 4, 8, 16, 32, 64, 128, 256.', 'For 28 devices you need 30, so size 32, which is /27.'] },
  ],
  rounds: [{ goal: 'count', kind: 'mask', count: 3 }, { goal: 'near', kind: 'same', count: 3 }, { goal: 'edge', kind: 'range', count: 3 }, { goal: 'fit', kind: 'fit', count: 3 }],
  debrief: 'You can now look at an address and say which others are close to it. During an incident this answers an urgent question: which machines can the infected one reach directly?',
};

export default lab;
