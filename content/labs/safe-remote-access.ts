import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'safe-remote-access', engine: 'sort', mode: 'groups', title: 'Working from anywhere, safely', minutes: 7,
  summary: 'Nine situations from people who work outside the office. Say what is fine and what needs to change.',
  prompt: 'Think about who else is on the network, and what would happen if a password were stolen.',
  groups: [{ id: 'fine', label: 'This is fine' }, { id: 'change', label: 'This needs to change' }],
  passMark: 8,
  goals: [
    { id: 'all', text: 'Judge all nine situations', hints: ['HTTPS protects content, even on open Wi-Fi.', 'Ask what one stolen password would open.', 'Choose a button for each situation until the counter reaches 9.'] },
    { id: 'good', text: 'Get at least 8 right the first time', hints: ['Unknown devices and ignored warnings are never fine.', 'A shared VPN account cannot be traced to a person.', 'Five of the nine need to change.'] },
  ],
  debrief: 'Notice how often the answer depended on identity and not on the network. That idea has a name, zero trust, and you will study it in module 6.',
  items: [
    { id: 'a', text: 'Lucas reads the news over HTTPS on café Wi-Fi', answer: 'fine', why: 'The content is encrypted. The café can see which sites Lucas visits, not what is read there.' },
    { id: 'b', text: 'A browser shows a certificate warning in a hotel, and Lucas clicks “continue anyway”', answer: 'change', why: 'Someone may be in the middle. In a hotel it is often only the sign-in page of the Wi-Fi, but never type a password after such a warning.' },
    { id: 'c', text: 'All drivers share one VPN account', answer: 'change', why: 'Nobody can say who did what, and one driver who leaves takes the key along.' },
    { id: 'd', text: 'The VPN asks for a password and a passkey', answer: 'fine', why: 'A stolen password alone opens nothing.' },
    { id: 'e', text: 'The VPN gateway was last updated two years ago', answer: 'change', why: 'VPN gateways face the internet and are a favourite target. They belong at the top of the update list.' },
    { id: 'f', text: 'Once connected to the VPN, any laptop can reach every server', answer: 'change', why: 'Give each person access to what they need. One stolen laptop should not reach everything.' },
    { id: 'g', text: 'Ingrid uses the phone’s own mobile connection instead of open Wi-Fi', answer: 'fine', why: 'A good habit, and simple.' },
    { id: 'h', text: 'A driver installs a free VPN app from an advert “for more security”', answer: 'change', why: 'All of the traffic now goes through a company nobody knows. A free VPN has to earn money somehow.' },
    { id: 'i', text: 'The office Wi-Fi uses WPA3, and guests have a separate network', answer: 'fine', why: 'Strong encryption, and visitors cannot reach the servers.' },
  ],
};

export default lab;
