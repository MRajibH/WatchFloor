import { encoders } from '../../src/lib/engines/encode.ts';
import type { EncoderLab } from './types.ts';

const notes = ['Door 4 is open', 'password: Harbour22', 'https://portal.lanternfish.example/?next=/admin', 'call 198.51.100.66 every 5 min'];

const lab: EncoderLab = {
  id: 'decode-the-note', engine: 'encoder', title: 'Read the hidden notes', minutes: 12,
  summary: 'Four strange pieces of text were found on a warehouse computer. Undo each encoding until you can read them.',
  goals: [
    { id: 'n1', text: 'Read note 1', hints: ['Look at the symbols: only 0 to 9 and a to f, in pairs.', 'Pairs of hex digits are bytes.', 'Press “Hex”.'] },
    { id: 'n2', text: 'Read note 2', hints: ['Letters, digits, and an equals sign at the end.', 'An equals sign at the end is a strong clue for Base64.', 'Press “Base64”.'] },
    { id: 'n3', text: 'Read note 3', hints: ['Percent signs followed by two characters appear in web addresses.', '%3A is a colon and %2F is a slash.', 'Press “URL encoding”.'] },
    { id: 'n4', text: 'Read note 4, which has two layers', hints: ['Start with the outside. What do the symbols look like?', 'After the first step the text ends with an equals sign.', 'Press “Hex”, then “Base64”.'] },
  ],
  puzzles: [
    { goal: 'n1', from: 'Found in a text file called todo.txt:', given: encoders.hex(notes[0]!), layers: ['hex'], answer: notes[0]! },
    { goal: 'n2', from: 'Found in a script that connects to the file server:', given: encoders.base64(notes[1]!), layers: ['base64'], answer: notes[1]! },
    { goal: 'n3', from: 'Found in the browser history:', given: encoders.url(notes[2]!), layers: ['url'], answer: notes[2]! },
    { goal: 'n4', from: 'Found inside a program nobody remembers installing:', given: encoders.hex(encoders.base64(notes[3]!)), layers: ['hex', 'base64'], answer: notes[3]! },
  ],
  debrief: 'Note 2 is the most common of all: a password “hidden” with Base64. It takes one second to read, so treat encoded passwords as open passwords. Attackers also stack encodings, as in note 4, to slip past simple searches.',
};

export default lab;
