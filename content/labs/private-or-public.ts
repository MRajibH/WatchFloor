import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'private-or-public', engine: 'sort', mode: 'groups', title: 'Inside or outside?', minutes: 7,
  summary: 'Ten addresses from a firewall log. Say at a glance which ones can exist on the internet.',
  prompt: 'Private ranges are 10.x.x.x, 172.16.x.x to 172.31.x.x, and 192.168.x.x. Two more ranges are special: 127.x.x.x and 169.254.x.x.',
  groups: [{ id: 'priv', label: 'Private' }, { id: 'pub', label: 'Public' }, { id: 'spec', label: 'Special' }],
  passMark: 9,
  goals: [
    { id: 'all', text: 'Sort all ten addresses', hints: ['Look only at the first one or two numbers.', '10 and 192.168 are always private.', 'Choose a button for each address until the counter reaches 10.'] },
    { id: 'good', text: 'Get at least 9 right the first time', hints: ['172 is the tricky one: only 16 to 31 are private.', '127 is the computer itself. 169.254 is what a device gives itself when DHCP fails.', '172.20 is private, and 172.40 is public.'] },
  ],
  debrief: 'You will do this hundreds of times a week. A public address in a log leads to questions about who owns it. A private one leads to your own DHCP and DNS logs.',
  items: [
    { id: 'a', text: '`10.20.10.14`', answer: 'priv', why: 'Everything that starts with 10 is private.' },
    { id: 'b', text: '`203.0.113.10`', answer: 'pub', why: 'None of the private ranges. (This block is kept for examples in books and courses.)' },
    { id: 'c', text: '`192.168.1.1`', answer: 'priv', why: 'Most home routers use this one.' },
    { id: 'd', text: '`172.20.4.9`', answer: 'priv', why: '20 lies between 16 and 31.' },
    { id: 'e', text: '`172.40.4.9`', answer: 'pub', why: '40 is outside 16 to 31. This mistake is common, even in firewall rules.' },
    { id: 'f', text: '`127.0.0.1`', answer: 'spec', why: 'Loopback: the computer talking to itself. It never travels over a cable.' },
    { id: 'g', text: '`169.254.12.7`', answer: 'spec', why: 'Link-local. The device got no answer from DHCP and chose an address by itself.' },
    { id: 'h', text: '`198.51.100.66`', answer: 'pub', why: 'Public. If a warehouse computer talks to it at night, find out who owns it.' },
    { id: 'i', text: '`10.255.255.1`', answer: 'priv', why: 'Still inside 10.0.0.0/8.' },
    { id: 'j', text: '`192.186.1.1`', answer: 'pub', why: 'Look closely: 186, not 168. Attackers enjoy this kind of similarity.' },
  ],
};

export default lab;
